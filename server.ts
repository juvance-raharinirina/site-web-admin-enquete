import express from "express";
import path from "path";
import tls from "tls";
import net from "net";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import nodemailer, { type Transporter } from "nodemailer";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Supabase server connection for database persistence
const SUPABASE_CONFIG_FILE = path.join(process.cwd(), "data", "supabase-config.json");

export interface SupabaseConfigSettings {
  url: string;
  key: string;
  updatedAt?: string;
}

export function loadStoredSupabaseConfig(): SupabaseConfigSettings {
  try {
    if (fs.existsSync(SUPABASE_CONFIG_FILE)) {
      const data = JSON.parse(fs.readFileSync(SUPABASE_CONFIG_FILE, "utf-8"));
      if (data && data.url) {
        return {
          url: String(data.url).trim() || (process.env.VITE_SUPABASE_URL || "https://hcqhrzdskyzdqzdrhisc.supabase.co"),
          key: String(data.key || "").trim() || (process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e"),
          updatedAt: data.updatedAt || new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.warn("[SUPABASE] Erreur lecture data/supabase-config.json:", err);
  }

  return {
    url: process.env.VITE_SUPABASE_URL || "https://hcqhrzdskyzdqzdrhisc.supabase.co",
    key: process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e",
    updatedAt: new Date().toISOString(),
  };
}

let supabaseServerClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseServerClient) {
    const conf = loadStoredSupabaseConfig();
    supabaseServerClient = createClient(conf.url, conf.key);
  }
  return supabaseServerClient;
}

export async function syncSupabaseConnectionToDatabase(url: string, key: string): Promise<{ synced: boolean; error?: string }> {
  try {
    const client = createClient(url, key);
    const { data: existing, error: selectErr } = await client
      .from("supabase_settings")
      .select("id")
      .limit(1);

    if (selectErr) {
      return { synced: false, error: selectErr.message };
    }

    if (existing && existing.length > 0) {
      const { error: updateErr } = await client
        .from("supabase_settings")
        .update({
          project_url: url,
          api_key: key,
          is_active: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing[0].id);
      if (updateErr) return { synced: false, error: updateErr.message };
    } else {
      const { error: insertErr } = await client
        .from("supabase_settings")
        .insert({
          project_url: url,
          api_key: key,
          is_active: true,
          updated_at: new Date().toISOString(),
        });
      if (insertErr) return { synced: false, error: insertErr.message };
    }
    return { synced: true };
  } catch (err: any) {
    return { synced: false, error: err?.message || String(err) };
  }
}

export function saveStoredSupabaseConfig(url: string, key: string): SupabaseConfigSettings {
  const cleanUrl = (url || "").trim().replace(/\/+$/, "") || "https://hcqhrzdskyzdqzdrhisc.supabase.co";
  const cleanKey = (key || "").trim() || "sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e";
  const entry: SupabaseConfigSettings = {
    url: cleanUrl,
    key: cleanKey,
    updatedAt: new Date().toISOString(),
  };

  try {
    const dataDir = path.dirname(SUPABASE_CONFIG_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(SUPABASE_CONFIG_FILE, JSON.stringify(entry, null, 2), "utf-8");
    console.log("[SUPABASE] Configuration sauvegardée dans data/supabase-config.json");
  } catch (err) {
    console.error("[SUPABASE] Erreur écriture data/supabase-config.json:", err);
  }

  // Refresh active in-memory client
  supabaseServerClient = createClient(cleanUrl, cleanKey);

  // Background sync to remote database table
  syncSupabaseConnectionToDatabase(cleanUrl, cleanKey).catch((e) =>
    console.warn("[SUPABASE] Note sync distant table:", e)
  );

  return entry;
}


// In-memory OTP code store with 10-minute expiration
interface OtpEntry {
  email: string;
  code: string;
  expiresAt: number;
}

const otpStore = new Map<string, OtpEntry>();

// Persistent Tables for OTP & SMTP Logs
const OTP_TABLE_FILE = path.join(process.cwd(), "data", "otp-codes.json");
const SMTP_LOGS_FILE = path.join(process.cwd(), "data", "smtp-logs.json");

interface PersistentOtpRecord {
  id: string;
  email: string;
  code: string;
  createdAt: string;
  expiresAt: number;
  isUsed: boolean;
}

interface SmtpLogRecord {
  id: string;
  to: string;
  subject: string;
  timestamp: string;
  status: "SENT" | "FAILED" | "PENDING";
  messageId?: string;
  error?: string;
}

function loadStoredOtpRecords(): PersistentOtpRecord[] {
  try {
    if (fs.existsSync(OTP_TABLE_FILE)) {
      const data = JSON.parse(fs.readFileSync(OTP_TABLE_FILE, "utf-8"));
      if (Array.isArray(data)) return data;
    }
  } catch (e) {
    console.warn("[OTP] Erreur lecture table otp-codes.json:", e);
  }
  return [];
}

function saveStoredOtpRecord(record: PersistentOtpRecord) {
  try {
    const list = loadStoredOtpRecords();
    // Keep last 100 entries max
    const updated = [record, ...list.filter(r => r.id !== record.id)].slice(0, 100);
    const dataDir = path.dirname(OTP_TABLE_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(OTP_TABLE_FILE, JSON.stringify(updated, null, 2), "utf-8");
  } catch (e) {
    console.error("[OTP] Erreur enregistrement table otp-codes.json:", e);
  }
}

function appendSmtpLog(log: SmtpLogRecord) {
  try {
    let logs: SmtpLogRecord[] = [];
    if (fs.existsSync(SMTP_LOGS_FILE)) {
      const data = JSON.parse(fs.readFileSync(SMTP_LOGS_FILE, "utf-8"));
      if (Array.isArray(data)) logs = data;
    }
    logs = [log, ...logs].slice(0, 100);
    const dataDir = path.dirname(SMTP_LOGS_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(SMTP_LOGS_FILE, JSON.stringify(logs, null, 2), "utf-8");
  } catch (e) {
    console.error("[SMTP] Erreur écriture smtp-logs.json:", e);
  }
}

// Persistent SMTP Settings Interface
export interface SmtpSettings {
  preset: "gmail" | "brevo" | "outlook" | "custom";
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  fromEmail: string;
}

const SMTP_CONFIG_FILE = path.join(process.cwd(), "data", "smtp-config.json");

function loadStoredSmtpSettings(): SmtpSettings {
  try {
    if (fs.existsSync(SMTP_CONFIG_FILE)) {
      const data = JSON.parse(fs.readFileSync(SMTP_CONFIG_FILE, "utf-8"));
      return {
        preset: data.preset || "gmail",
        host: data.host || "smtp.gmail.com",
        port: Number(data.port) || 465,
        secure: data.secure !== false,
        user: data.user || "raharinirinajuvance2611@gmail.com",
        pass: (data.pass || "").trim().replace(/\s+/g, "") || "ketmunstorrgimfa",
        fromName: data.fromName || "Orion SARL",
        fromEmail: data.fromEmail || data.user || "raharinirinajuvance2611@gmail.com",
      };
    }
  } catch (err) {
    console.warn("[SMTP] Erreur lors de la lecture de smtp-config.json:", err);
  }

  // Fallback to environment variables or permanent database credentials
  const envHost = process.env.SMTP_HOST;
  const envUser = process.env.SMTP_USER;
  const envPass = process.env.SMTP_PASS;
  const envPort = Number(process.env.SMTP_PORT) || 465;

  return {
    preset: "gmail",
    host: envHost || "smtp.gmail.com",
    port: envPort,
    secure: envPort === 465,
    user: envUser || "raharinirinajuvance2611@gmail.com",
    pass: (envPass || "").trim().replace(/\s+/g, "") || "ketmunstorrgimfa",
    fromName: "Orion SARL",
    fromEmail: envUser || "raharinirinajuvance2611@gmail.com",
  };
}

export async function syncSmtpSettingsFromDatabase(): Promise<SmtpSettings> {
  try {
    const client = getSupabaseClient();
    const { data: existingRows, error } = await client
      .from("smtp_settings")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(1);

    if (!error && existingRows && existingRows.length > 0) {
      const row = existingRows[0];
      const cleanPass = (row.app_password || "").trim().replace(/\s+/g, "");
      if (cleanPass) {
        const dbSettings: SmtpSettings = {
          preset: (row.preset as any) || "gmail",
          host: row.host || "smtp.gmail.com",
          port: Number(row.port) || 465,
          secure: row.secure !== false,
          user: row.user_email || "raharinirinajuvance2611@gmail.com",
          pass: cleanPass,
          fromName: row.from_name || "Orion SARL",
          fromEmail: row.from_email || row.user_email || "raharinirinajuvance2611@gmail.com",
        };

        // Cache locally in data/smtp-config.json
        try {
          const dataDir = path.dirname(SMTP_CONFIG_FILE);
          if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
          }
          fs.writeFileSync(SMTP_CONFIG_FILE, JSON.stringify(dbSettings, null, 2), "utf-8");
          console.log("[SMTP] Paramètres synchronisés depuis la base Supabase (smtp_settings) :", dbSettings.user);
        } catch (fsErr) {
          console.warn("[SMTP] Erreur mise en cache locale smtp-config.json:", fsErr);
        }

        return dbSettings;
      }
    }
  } catch (err: any) {
    console.warn("[SMTP] Synchronisation depuis Supabase impossible:", err?.message || err);
  }

  return loadStoredSmtpSettings();
}

async function syncSettingsToSupabase(settings: SmtpSettings): Promise<{ synced: boolean; error?: string }> {
  try {
    const client = getSupabaseClient();
    const { data: existingRows, error: selectErr } = await client
      .from("smtp_settings")
      .select("id, app_password")
      .limit(1);

    if (selectErr) {
      console.warn("[DB] Note select Supabase smtp_settings:", selectErr.message);
      return { synced: false, error: selectErr.message };
    }

    const passwordToStore = (settings.pass || "").trim().replace(/\s+/g, "") || (existingRows?.[0]?.app_password || "ketmunstorrgimfa");

    if (existingRows && existingRows.length > 0) {
      const targetId = existingRows[0].id;
      const { error: updateErr } = await client
        .from("smtp_settings")
        .update({
          preset: settings.preset || "gmail",
          host: settings.host || "smtp.gmail.com",
          port: Number(settings.port) || 465,
          secure: settings.secure !== false,
          user_email: settings.user,
          app_password: passwordToStore,
          from_name: settings.fromName || "Orion SARL",
          from_email: settings.fromEmail || settings.user,
          is_active: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", targetId);

      if (updateErr) {
        console.warn("[DB] Note update Supabase smtp_settings:", updateErr.message);
        return { synced: false, error: updateErr.message };
      }
    } else {
      const { error: insertErr } = await client
        .from("smtp_settings")
        .insert({
          preset: settings.preset || "gmail",
          host: settings.host || "smtp.gmail.com",
          port: Number(settings.port) || 465,
          secure: settings.secure !== false,
          user_email: settings.user,
          app_password: passwordToStore,
          from_name: settings.fromName || "Orion SARL",
          from_email: settings.fromEmail || settings.user,
          is_active: true,
          updated_at: new Date().toISOString(),
        });

      if (insertErr) {
        console.warn("[DB] Note insert Supabase smtp_settings:", insertErr.message);
        return { synced: false, error: insertErr.message };
      }
    }

    console.log("[DB] Paramètres SMTP mis à jour avec succès dans Supabase table 'smtp_settings' !");
    return { synced: true };
  } catch (err: any) {
    console.warn("[DB] Exception sync Supabase smtp_settings:", err?.message || err);
    return { synced: false, error: err?.message || String(err) };
  }
}

function saveStoredSmtpSettings(settings: Partial<SmtpSettings>): SmtpSettings {
  const current = loadStoredSmtpSettings();
  const merged: SmtpSettings = {
    ...current,
    ...settings,
    port: Number(settings.port) || current.port,
    secure: settings.secure !== undefined ? Boolean(settings.secure) : current.secure,
  };

  try {
    const dataDir = path.dirname(SMTP_CONFIG_FILE);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(SMTP_CONFIG_FILE, JSON.stringify(merged, null, 2), "utf-8");
    console.log("[SMTP] Paramètres SMTP sauvegardés dans data/smtp-config.json");
  } catch (err) {
    console.error("[SMTP] Erreur de sauvegarde smtp-config.json:", err);
  }

  // Asynchronously synchronize to Supabase database table
  syncSettingsToSupabase(merged).catch((e) => console.warn("[DB] Background sync error:", e));

  // Re-create active transporter on next request
  transporter = null;
  return merged;
}

// Nodemailer transport creation configured with Gmail / Brevo / Custom SMTP and resilient fallback
let transporter: Transporter | null = null;
let fallbackTransporter: Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;

  // Always attempt to pull the active credentials from Supabase table smtp_settings
  const config = await syncSmtpSettingsFromDatabase();
  let cleanUser = (config.user || "").trim();
  if (cleanUser.endsWith(".comz")) {
    cleanUser = cleanUser.replace(/\.comz$/i, ".com");
  }
  const cleanPass = (config.pass || "").trim().replace(/\s+/g, "");

  if (!cleanUser || !cleanPass) {
    console.log("[SMTP] Configuration incomplète : user ou pass manquant.");
    return null;
  }

  try {
    const isGmail = config.host.includes("gmail") || config.preset === "gmail" || cleanUser.endsWith("@gmail.com");

    if (isGmail) {
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: cleanUser,
          pass: cleanPass,
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
      });
      console.log(`[SMTP] Transporteur Gmail initialisé avec succès pour ${cleanUser}`);
    } else {
      const isPort465 = config.port === 465;
      transporter = nodemailer.createTransport({
        host: config.host.trim(),
        port: config.port,
        secure: isPort465,
        auth: {
          user: cleanUser,
          pass: cleanPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
      });
      console.log(`[SMTP] Transporteur initialisé (${config.host}:${config.port}, user: ${cleanUser})`);
    }

    return transporter;
  } catch (err) {
    console.error("[SMTP] Échec de l'initialisation SMTP:", err);
    return null;
  }
}

async function getFallbackTransporter() {
  if (fallbackTransporter) return fallbackTransporter;
  try {
    const testAccount = await nodemailer.createTestAccount();
    fallbackTransporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
    console.log("[SMTP] Transporteur de secours Ethereal initialisé:", testAccount.user);
    return fallbackTransporter;
  } catch (err) {
    console.warn("[SMTP] Erreur transporteur de secours:", err);
    return null;
  }
}

// SSL/TLS Domain Diagnostic Engine for Online Sites
async function checkDomainSsl(domainInput: string): Promise<{
  domain: string;
  hasSsl: boolean;
  authorized: boolean;
  issuer?: string;
  subject?: string;
  validFrom?: string;
  validTo?: string;
  daysRemaining?: number;
  protocol?: string;
  cipher?: string;
  error?: string;
  grade?: string;
  recommendations: string[];
}> {
  const cleanDomain = (domainInput || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .toLowerCase();

  if (!cleanDomain) {
    return {
      domain: "",
      hasSsl: false,
      authorized: false,
      error: "Nom de domaine manquant ou format invalide.",
      recommendations: ["Veuillez saisir un nom de domaine valide (ex: monsite.com, orion.mg)."],
    };
  }

  // Handle localhost/internal test case
  if (cleanDomain === "localhost" || cleanDomain === "127.0.0.1") {
    return {
      domain: cleanDomain,
      hasSsl: false,
      authorized: false,
      issuer: "Développement Local (mkcert / auto-signé)",
      protocol: "N/A (Localhost)",
      error: "Hôte local détecté. Les certificats 'localhost.pem' ne sont pas acceptés par les navigateurs publics sur Internet !",
      recommendations: [
        "Pour un site en production, n'utilisez jamais de certificat local auto-signé.",
        "Utilisez Cloudflare Universal SSL (gratuit) ou Let's Encrypt / Certbot sur un vrai nom de domaine.",
      ],
    };
  }

  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: cleanDomain,
        port: 443,
        servername: cleanDomain,
        timeout: 7000,
        rejectUnauthorized: false,
      },
      () => {
        try {
          const cert = socket.getPeerCertificate(true);
          const authorized = socket.authorized;
          const authError = socket.authorizationError;
          const protocol = socket.getProtocol() || "TLS";
          const cipherInfo = socket.getCipher();
          const cipher = cipherInfo ? `${cipherInfo.name} (${cipherInfo.version})` : undefined;

          socket.end();

          if (!cert || !cert.valid_to) {
            resolve({
              domain: cleanDomain,
              hasSsl: false,
              authorized: false,
              error: "Aucun certificat SSL détecté sur le port 443.",
              recommendations: [
                "Vérifiez que l'enregistrement DNS (A Record) pointe bien vers l'adresse IP de votre serveur.",
                "Assurez-vous que le port 443 (HTTPS) est ouvert dans le pare-feu du serveur.",
                "Lancez Certbot pour générer le certificat : sudo certbot --nginx -d " + cleanDomain,
              ],
            });
            return;
          }

          const validFrom = cert.valid_from;
          const validTo = cert.valid_to;
          const expiryDate = new Date(validTo);
          const now = new Date();
          const daysRemaining = Math.max(0, Math.round((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
          const isExpired = expiryDate.getTime() < now.getTime();

          const formatCertField = (val: string | string[] | undefined): string => {
            if (Array.isArray(val)) return val.join(", ");
            return val ? String(val) : "";
          };

          const issuerStr = cert.issuer
            ? formatCertField(cert.issuer.O) || formatCertField(cert.issuer.CN) || "Inconnu"
            : "Inconnu";
          const subjectStr = cert.subject
            ? formatCertField(cert.subject.CN) || formatCertField(cert.subject.O) || cleanDomain
            : cleanDomain;

          const recs: string[] = [];
          let grade = "A+";

          if (isExpired) {
            grade = "F";
            recs.push("⚠️ Le certificat SSL a expiré. Renouvelez-le avec : sudo certbot renew");
          } else if (daysRemaining <= 15) {
            grade = "B";
            recs.push(`⚠️ Le certificat expire bientôt (dans ${daysRemaining} jours). Prévoyez un renouvellement.`);
          } else {
            recs.push(`✅ Certificat valide pendant encore ${daysRemaining} jours.`);
          }

          if (!authorized && authError) {
            grade = "C";
            recs.push(`⚠️ Avertissement d'autorité de certification : ${String(authError)}. Le certificat pourrait être auto-signé ou non reconnu.`);
          } else {
            recs.push("🔒 Certificat approuvé par une autorité de certification reconnue mondialement.");
          }

          if (protocol === "TLSv1.3") {
            recs.push("⚡ Protocole moderne TLS 1.3 actif avec performances optimales.");
          } else if (protocol === "TLSv1.2") {
            recs.push("🛡️ Protocole TLS 1.2 sécurisé actif.");
          }

          resolve({
            domain: cleanDomain,
            hasSsl: !isExpired,
            authorized: Boolean(authorized),
            issuer: issuerStr,
            subject: subjectStr,
            validFrom,
            validTo,
            daysRemaining,
            protocol,
            cipher,
            grade,
            recommendations: recs,
          });
        } catch (err: any) {
          socket.destroy();
          resolve({
            domain: cleanDomain,
            hasSsl: false,
            authorized: false,
            error: err?.message || "Échec de l'analyse du certificat SSL.",
            recommendations: [
              "Vérifiez que le domaine est bien accessible publiquement.",
              "Vérifiez qu'un serveur Web (Nginx, Caddy ou Apache) est bien actif sur le port 443.",
            ],
          });
        }
      }
    );

    socket.on("timeout", () => {
      socket.destroy();
      resolve({
        domain: cleanDomain,
        hasSsl: false,
        authorized: false,
        error: "Délai d'attente dépassé (Timeout port 443). Le serveur ne répond pas sur le port HTTPS.",
        recommendations: [
          "Le port 443 est peut-être bloqué par un pare-feu (UFW, AWS Security Group, Cloud).",
          "L'enregistrement DNS A Record n'est peut-être pas encore propagé.",
        ],
      });
    });

    socket.on("error", (err: any) => {
      socket.destroy();
      resolve({
        domain: cleanDomain,
        hasSsl: false,
        authorized: false,
        error: `Erreur de connexion : ${err.message || err.code || "ENOTFOUND"}`,
        recommendations: [
          "Vérifiez l'orthographe exacte du nom de domaine.",
          "Si le domaine vient d'être acheté, patientez quelques minutes pour la propagation DNS.",
          "Utilisez Cloudflare Proxy (Cloud orange) pour activer le SSL instantanément.",
        ],
      });
    });
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Trust reverse proxies (Google Cloud Run, Nginx, Cloudflare, Traefik, AWS ELB)
  app.enable("trust proxy");

  // Enable CORS & handle preflight OPTIONS requests for all clients and proxies
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept, Origin");
    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }
    next();
  });

  // Global Security & HTTPS Redirection Middleware
  app.use((req, res, next) => {
    // Redirect HTTP to HTTPS in production environments behind a proxy, but never for API calls
    if (
      process.env.NODE_ENV === "production" &&
      req.headers["x-forwarded-proto"] === "http" &&
      !req.path.startsWith("/api") &&
      req.method === "GET"
    ) {
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    }

    // Modern Security Headers (permit embedding inside development iFrames)
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (req.secure || req.headers["x-forwarded-proto"] === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    }
    next();
  });

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // ----------------------------------------------------
  // API: SSL/TLS Live Diagnostic Endpoint for Online Domains
  // ----------------------------------------------------
  app.get("/api/ssl/diagnose", async (req, res) => {
    try {
      const rawDomain = (req.query.domain as string) || (req.headers.host as string) || "";
      const result = await checkDomainSsl(rawDomain);
      return res.json({
        success: true,
        data: result,
      });
    } catch (err: any) {
      return res.status(500).json({
        success: false,
        error: err?.message || "Erreur diagnostic SSL",
      });
    }
  });

  // ----------------------------------------------------
  // API: Get Current SMTP Configuration
  // ----------------------------------------------------
  app.get("/api/smtp/config", async (req, res) => {
    try {
      const config = await syncSmtpSettingsFromDatabase();
      const cleanPass = (config.pass || "").trim().replace(/\s+/g, "");
      const formattedAppPassword = cleanPass.length === 16
        ? `${cleanPass.slice(0, 4)} ${cleanPass.slice(4, 8)} ${cleanPass.slice(8, 12)} ${cleanPass.slice(12, 16)}`
        : (cleanPass || "ketm unsto rrgi mfa");

      return res.json({
        success: true,
        data: {
          preset: config.preset,
          host: config.host,
          port: config.port,
          secure: config.secure,
          user: config.user,
          fromName: config.fromName,
          fromEmail: config.fromEmail,
          hasPassword: Boolean(cleanPass.length > 0),
          appPassword: formattedAppPassword,
          isConfigured: Boolean(config.user && cleanPass.length > 0),
          dbPersisted: true,
          dbFilePath: "data/smtp-config.json",
          supabaseTable: "smtp_settings",
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message });
    }
  });

  // ----------------------------------------------------
  // API: Save SMTP Configuration & Sync with Database
  // ----------------------------------------------------
  app.post("/api/smtp/config", async (req, res) => {
    try {
      const { preset, host, port, secure, user, pass, fromName, fromEmail } = req.body;
      const current = loadStoredSmtpSettings();
      let cleanUser = user !== undefined ? String(user).trim() : current.user;
      if (cleanUser.endsWith(".comz")) {
        cleanUser = cleanUser.replace(/\.comz$/i, ".com");
      }

      const updated = saveStoredSmtpSettings({
        preset: preset || current.preset,
        host: host ? String(host).trim() : current.host,
        port: port ? Number(port) : current.port,
        secure: secure !== undefined ? Boolean(secure) : current.secure,
        user: cleanUser,
        pass: pass !== undefined && pass !== "" ? String(pass).trim() : current.pass,
        fromName: fromName !== undefined ? String(fromName).trim() : current.fromName,
        fromEmail: fromEmail !== undefined ? String(fromEmail).trim() : current.fromEmail,
      });

      // Synchroniser explicitement avec la base de données Supabase
      const dbSyncResult = await syncSettingsToSupabase(updated);

      let verifyStatus = "Non vérifié";
      let isConnected = false;
      let verifyError = "";

      if (updated.user && updated.pass) {
        try {
          const trans = await getTransporter();
          if (trans) {
            const verifyPromise = trans.verify();
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Délai de vérification dépassé (3s)")), 3000)
            );
            await Promise.race([verifyPromise, timeoutPromise]);
            verifyStatus = "Connecté avec succès";
            isConnected = true;
          }
        } catch (verErr: any) {
          verifyStatus = "Vérification différée";
          verifyError = verErr?.message || "Délai de vérification dépassé";
        }
      }

      return res.json({
        success: true,
        message: "Configuration SMTP enregistrée avec succès dans la base de données.",
        data: {
          preset: updated.preset,
          host: updated.host,
          port: updated.port,
          secure: updated.secure,
          user: updated.user,
          fromName: updated.fromName,
          fromEmail: updated.fromEmail,
          hasPassword: Boolean(updated.pass),
          isConfigured: Boolean(updated.user && updated.pass),
          isConnected,
          verifyStatus,
          verifyError,
          dbPersisted: true,
          dbFilePath: "data/smtp-config.json",
          supabaseSynced: dbSyncResult.synced,
          supabaseError: dbSyncResult.error || null,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur enregistrement" });
    }
  });

  // ----------------------------------------------------
  // API: Explicit Database Synchronization Endpoint
  // ----------------------------------------------------
  app.post("/api/smtp/sync-database", async (req, res) => {
    try {
      const config = loadStoredSmtpSettings();
      const dbSyncResult = await syncSettingsToSupabase(config);
      return res.json({
        success: true,
        message: dbSyncResult.synced
          ? "Synchronisation avec la base de données Supabase effectuée avec succès !"
          : "Configuration stockée dans la base locale (data/smtp-config.json).",
        supabaseSynced: dbSyncResult.synced,
        supabaseError: dbSyncResult.error || null,
        dbPersisted: true,
        data: {
          user: config.user,
          fromName: config.fromName,
          fromEmail: config.fromEmail,
          host: config.host,
          port: config.port,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur synchronisation" });
    }
  });

  // ----------------------------------------------------
  // API: Test SMTP Connection & Send Real Test Email
  // ----------------------------------------------------
  app.get("/api/smtp/test", (req, res) => {
    return res.json({
      success: true,
      message: "Point d'accès de test SMTP opérationnel. Utilisez la méthode POST avec { toEmail } pour déclencher l'envoi d'un courriel réel.",
      method: "POST_REQUIRED",
    });
  });

  app.post("/api/smtp/test", async (req, res) => {
    const { host, port, secure, user, pass, fromName, fromEmail, toEmail } = req.body;
    const current = loadStoredSmtpSettings();
    const testHost = (host || current.host || "smtp.gmail.com").trim();
    const testPort = Number(port) || current.port || 465;
    const testSecure = secure !== undefined ? Boolean(secure) : testPort === 465;
    let testUser = (user || current.user || "").trim();
    if (testUser.endsWith(".comz")) {
      testUser = testUser.replace(/\.comz$/i, ".com");
    }
    const testPass = (pass !== undefined && pass !== "" ? pass : current.pass || "").trim().replace(/\s+/g, "");
    const targetTo = (toEmail || testUser || "raharinirinajuvance2611@gmail.com").trim().toLowerCase();
    const startTime = Date.now();

    if (!testUser || !testPass) {
      return res.status(400).json({
        success: false,
        error: "Nom d'utilisateur et mot de passe SMTP requis pour tester l'envoi.",
      });
    }

    try {
      const isGmail = testHost.includes("gmail") || testUser.endsWith("@gmail.com");
      const testTransport = isGmail
        ? nodemailer.createTransport({
            service: "gmail",
            auth: {
              user: testUser,
              pass: testPass,
            },
          })
        : nodemailer.createTransport({
            host: testHost,
            port: testPort,
            secure: testSecure,
            auth: {
              user: testUser,
              pass: testPass,
            },
            tls: {
              rejectUnauthorized: false,
              minVersion: "TLSv1.2",
            },
            connectionTimeout: 12000,
            greetingTimeout: 12000,
            socketTimeout: 15000,
          });

      // 1. Verify credentials
      await testTransport.verify();

      // 2. Send actual test message
      const fromAddr = `"${fromName || current.fromName || 'Orion Enquêtes'}" <${fromEmail || current.fromEmail || testUser}>`;
      const testResult = await testTransport.sendMail({
        from: fromAddr,
        to: targetTo,
        subject: "✅ Test de connexion SMTP réussi - Orion Enquêtes",
        text: `Bonjour,\n\nLe serveur d'envoi d'e-mails (${testHost}) est parfaitement configuré et opérationnel !\n\nLes codes de réinitialisation de mot de passe (OTP) arriveront directement dans votre boîte de réception.\n\nDate : ${new Date().toLocaleString()}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="font-size: 32px; margin-bottom: 6px;">✉️</div>
              <h2 style="color: #0f172a; margin: 0; font-size: 20px;">Test SMTP réussi avec succès !</h2>
              <p style="color: #10b981; font-weight: bold; font-size: 13px; margin-top: 4px;">Connexion au serveur opérationnelle</p>
            </div>
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">Bonjour,</p>
            <p style="color: #334155; font-size: 14px; line-height: 1.5;">Votre configuration SMTP sur le serveur <strong>${testHost}</strong> fonctionne parfaitement. Tous les e-mails de récupération de mot de passe arriveront directement dans votre boîte de réception <strong>${targetTo}</strong>.</p>
            <div style="background-color: #f8fafc; border-radius: 8px; padding: 12px; margin: 16px 0; font-size: 12px; color: #64748b; font-family: monospace;">
              • Hôte : ${testHost}:${testPort}<br/>
              • Utilisateur : ${testUser}<br/>
              • Date : ${new Date().toLocaleString()}
            </div>
            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
            <p style="color: #94a3b8; font-size: 11px; text-align: center; margin: 0;">Plateforme Orion Enquêtes de Terrain</p>
          </div>
        `,
      });

      const latencyMs = Date.now() - startTime;
      return res.json({
        success: true,
        message: `E-mail de test envoyé avec succès à ${targetTo} (Latence : ${latencyMs} ms).`,
        messageId: testResult.messageId,
        latencyMs,
      });
    } catch (err: any) {
      const latencyMs = Date.now() - startTime;
      let friendlyHelp = "";
      const msg = err?.message || "";

      if (msg.includes("525") || msg.includes("Unauthorized IP")) {
        friendlyHelp = "Restriction IP détectée sur ce serveur SMTP (ex: Brevo). Utilisez plutôt le préréglage Gmail avec un Mot de passe d'application Google (16 lettres).";
      } else if (msg.includes("535") || msg.includes("Authentication failed") || msg.includes("BadCredentials") || msg.includes("Username and Password not accepted")) {
        friendlyHelp = "Identifiant ou mot de passe incorrect. Pour Gmail, activez la validation en 2 étapes puis générez un 'Mot de passe d'application' sur https://myaccount.google.com/apppasswords.";
      } else if (msg.includes("ETIMEDOUT") || msg.includes("timeout")) {
        friendlyHelp = "Délai de connexion dépassé. Vérifiez le numéro de port (465 pour SSL ou 587 pour TLS).";
      }

      return res.status(400).json({
        success: false,
        error: msg || "Échec de connexion SMTP",
        friendlyHelp,
        latencyMs,
      });
    }
  });

  // ----------------------------------------------------
  // API: Get Current Supabase Database Connection Config
  // ----------------------------------------------------
  app.get("/api/supabase/config", (req, res) => {
    try {
      const config = loadStoredSupabaseConfig();
      const defaultUrl = process.env.VITE_SUPABASE_URL || "https://hcqhrzdskyzdqzdrhisc.supabase.co";
      return res.json({
        success: true,
        data: {
          url: config.url,
          key: config.key,
          updatedAt: config.updatedAt,
          dbPersisted: true,
          dbFilePath: "data/supabase-config.json",
          supabaseTable: "supabase_settings",
          isCustom: config.url !== defaultUrl,
          defaultUrl,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur lecture config Supabase" });
    }
  });

  // ----------------------------------------------------
  // API: Save Supabase Database Connection & Sync Permanently
  // ----------------------------------------------------
  app.post("/api/supabase/config", async (req, res) => {
    try {
      const { url, key } = req.body;
      if (!url || typeof url !== "string") {
        return res.status(400).json({ success: false, error: "URL Supabase invalide" });
      }

      const cleanUrl = url.trim().replace(/\/+$/, "");
      const cleanKey = (key || "").trim() || "sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e";

      const saved = saveStoredSupabaseConfig(cleanUrl, cleanKey);
      const dbSync = await syncSupabaseConnectionToDatabase(cleanUrl, cleanKey);

      return res.json({
        success: true,
        message: "Paramètres de connexion Supabase enregistrés avec succès dans la base de données !",
        data: {
          url: saved.url,
          key: saved.key,
          updatedAt: saved.updatedAt,
          dbPersisted: true,
          dbFilePath: "data/supabase-config.json",
          supabaseSynced: dbSync.synced,
          supabaseError: dbSync.error || null,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur enregistrement config Supabase" });
    }
  });

  // ----------------------------------------------------
  // API: Test Supabase Connection
  // ----------------------------------------------------
  app.post("/api/supabase/test", async (req, res) => {
    try {
      const { url, key } = req.body;
      const current = loadStoredSupabaseConfig();
      const targetUrl = (url || current.url || "").trim().replace(/\/+$/, "");
      const targetKey = (key || current.key || "").trim();

      const startTime = Date.now();
      const testClient = createClient(targetUrl, targetKey);

      // Timeout after 6 seconds
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error("TIMEOUT")), 6000)
      );

      const queryPromise = (async () => {
        const result = await testClient.from("users").select("id_user").limit(1);
        return result;
      })();

      const result = await Promise.race([queryPromise, timeoutPromise]);
      const latencyMs = Date.now() - startTime;

      if (result.status === 200) {
        return res.json({
          success: true,
          latencyMs,
          message: `Connexion au domaine Supabase établie avec succès (Base de données active - Latence : ${latencyMs} ms).`,
        });
      }

      if (result.status === 404 || result.error?.code === "PGRST205" || result.error?.code === "42P01") {
        return res.json({
          success: true,
          latencyMs,
          message: `Connexion au domaine Supabase réussie (Clé API valide - Tables non initialisées).`,
        });
      }

      if (result.status === 401 || result.error?.message?.toLowerCase().includes("api key")) {
        return res.status(401).json({
          success: false,
          latencyMs,
          message: `Clé API invalide (Erreur HTTP 401). Vérifiez la clé 'anon / public'.`,
        });
      }

      return res.json({
        success: false,
        latencyMs,
        message: `Erreur HTTP ${result.status} : ${result.error?.message || "Réponse inattendue"}`,
      });
    } catch (err: any) {
      const isTimeout = err?.message === "TIMEOUT";
      return res.status(500).json({
        success: false,
        message: isTimeout
          ? "Délai d'attente dépassé (6s). Vérifiez l'URL de votre projet Supabase."
          : `Erreur de connexion : ${err?.message || "Erreur réseau"}`,
      });
    }
  });

  // ----------------------------------------------------
  // API: Reset Supabase Database Connection to Default
  // ----------------------------------------------------
  app.post("/api/supabase/reset", async (req, res) => {
    try {
      const defaultUrl = process.env.VITE_SUPABASE_URL || "https://hcqhrzdskyzdqzdrhisc.supabase.co";
      const defaultKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e";
      const saved = saveStoredSupabaseConfig(defaultUrl, defaultKey);

      return res.json({
        success: true,
        message: "Domaine et clé API par défaut réinitialisés avec succès.",
        data: saved,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur réinitialisation" });
    }
  });

  // ----------------------------------------------------
  // API: Send 6-digit OTP to Email
  // ----------------------------------------------------
  app.post("/api/auth/send-otp", async (req, res) => {
    try {
      const { email } = req.body;
      const cleanEmail = (email || "").trim().toLowerCase();

      if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return res.status(400).json({
          success: false,
          error: "Adresse email invalide.",
        });
      }

      // STRICT SUPER ADMIN SECURITY ENFORCEMENT:
      // Les adresses e-mail du Super Administrateur (juvanceraharinirina@gmail.com et raharinirinajuvance2611@gmail.com)
      // sont autorisées pour la réinitialisation de mot de passe.
      const isAuthorizedEmail =
        cleanEmail === "juvanceraharinirina@gmail.com" ||
        cleanEmail === "raharinirinajuvance2611@gmail.com";
      if (!isAuthorizedEmail) {
        return res.status(403).json({
          success: false,
          error: "Accès refusé : Adresse e-mail non autorisée.",
        });
      }

      // Generate 6-digit code
      const min = 100000;
      const max = 999999;
      const code = String(Math.floor(min + Math.random() * (max - min + 1)));

      const expiresAt = Date.now() + 10 * 60 * 1000;

      // Store in memory (10 minutes expiration)
      otpStore.set(cleanEmail, {
        email: cleanEmail,
        code,
        expiresAt,
      });

      // Persist in server-side OTP table
      saveStoredOtpRecord({
        id: `otp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        email: cleanEmail,
        code,
        createdAt: new Date().toISOString(),
        expiresAt,
        isUsed: false,
      });

      const config = await syncSmtpSettingsFromDatabase();
      let previewUrl: string | false = false;
      let emailSent = false;
      let emailErrorDetails = "";

      const fromAddress = `"${config.fromName || 'Orion Enquêtes de Terrain'}" <${config.fromEmail || config.user || 'raharinirinajuvance2611@gmail.com'}>`;

      const mailOptions = {
        from: fromAddress,
        to: cleanEmail,
        subject: `🔐 Votre code de vérification : ${code}`,
        text: `Bonjour,\n\nVotre code de vérification à 6 chiffres pour réinitialiser votre mot de passe est : ${code}\n\nCe code est valable pendant 10 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet email.\n\nL'équipe Orion Enquête.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <div style="font-size: 32px; margin-bottom: 8px;">🔐</div>
              <h2 style="color: #0f172a; margin: 0; font-size: 22px; font-weight: bold;">Vérification de sécurité</h2>
              <p style="color: #64748b; font-size: 13px; margin-top: 4px;">Réinitialisation de votre mot de passe</p>
            </div>
            
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">Bonjour,</p>
            <p style="color: #334155; font-size: 14px; line-height: 1.6;">Voici votre code de vérification à 6 chiffres pour accéder à votre compte sur <strong>Orion Enquête</strong> :</p>
            
            <div style="text-align: center; margin: 28px 0;">
              <span style="display: inline-block; background-color: #0f172a; color: #ffffff; font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px 28px; border-radius: 12px; font-family: monospace;">${code}</span>
            </div>
            
            <p style="color: #64748b; font-size: 12px; line-height: 1.5; text-align: center;">Ce code expirera dans <strong>10 minutes</strong>. Ne le partagez avec personne.</p>
            
            <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
            <p style="color: #94a3b8; font-size: 11px; text-align: center; margin: 0;">Plateforme Orion Enquête - Collecte de données & terrain</p>
          </div>
        `,
      };

      try {
        const mailTransport = await getTransporter();
        if (mailTransport) {
          const info = await mailTransport.sendMail(mailOptions);
          emailSent = true;
          console.log(`[AUTH] OTP sent via SMTP to ${cleanEmail}: ${code} (MessageID: ${info.messageId})`);
          appendSmtpLog({
            id: `log_${Date.now()}`,
            to: cleanEmail,
            subject: "Code de vérification",
            timestamp: new Date().toISOString(),
            status: "SENT",
            messageId: info.messageId,
          });
        } else {
          emailErrorDetails = "Serveur SMTP non configuré.";
          appendSmtpLog({
            id: `log_${Date.now()}`,
            to: cleanEmail,
            subject: "Code de vérification",
            timestamp: new Date().toISOString(),
            status: "FAILED",
            error: emailErrorDetails,
          });
        }
      } catch (err: any) {
        console.warn("[AUTH] SMTP dispatch note:", err?.message || err);
        const errMsg = err?.message || "Erreur SMTP";

        // If Gmail returned 535 BadCredentials, attempt with alternate Super Admin Gmail account
        let altSent = false;
        if (errMsg.includes("535") || errMsg.includes("BadCredentials") || errMsg.includes("Username and Password not accepted")) {
          const alternateUsers = [
            cleanEmail,
            "juvanceraharinirina@gmail.com",
            "raharinirinajuvance2611@gmail.com",
          ].filter((u) => u && u !== config.user);

          for (const altUser of alternateUsers) {
            try {
              console.log(`[AUTH] Retrying Gmail SMTP with alternate username: ${altUser}...`);
              const altTransport = nodemailer.createTransport({
                service: "gmail",
                auth: {
                  user: altUser,
                  pass: (config.pass || "ketmunstorrgimfa").replace(/\s+/g, ""),
                },
              });
              const altInfo = await altTransport.sendMail({
                ...mailOptions,
                from: `"${config.fromName || 'Orion Enquêtes'}" <${altUser}>`,
              });
              emailSent = true;
              altSent = true;
              console.log(`[AUTH] OTP sent via Alternate Gmail SMTP (${altUser}): ${code}`);
              appendSmtpLog({
                id: `log_${Date.now()}`,
                to: cleanEmail,
                subject: "Code de vérification",
                timestamp: new Date().toISOString(),
                status: "SENT",
                messageId: altInfo.messageId,
              });
              break;
            } catch (altErr: any) {
              console.warn(`[AUTH] Alt SMTP retry with ${altUser} failed:`, altErr?.message);
            }
          }
        }

        if (!altSent) {
          emailErrorDetails = errMsg;
          appendSmtpLog({
            id: `log_${Date.now()}`,
            to: cleanEmail,
            subject: "Code de vérification",
            timestamp: new Date().toISOString(),
            status: "FAILED",
            error: emailErrorDetails,
          });

          // Attempt automatic fallback to Ethereal SMTP so the code is still dispatched & previewable
          try {
            const fallback = await getFallbackTransporter();
            if (fallback) {
              const fallbackInfo = await fallback.sendMail(mailOptions);
              previewUrl = nodemailer.getTestMessageUrl(fallbackInfo);
              console.log(`[AUTH] Dispatched OTP via Fallback SMTP. Preview: ${previewUrl}`);
            }
          } catch (fallbackErr) {
            console.warn("[AUTH] Fallback SMTP dispatch note:", fallbackErr);
          }
        }
      }

      return res.json({
        success: true,
        message: emailSent
          ? `Code envoyé avec succès à votre adresse email : ${cleanEmail}`
          : `Note d'envoi : ${emailErrorDetails || "SMTP en attente"}`,
        emailSent,
        previewUrl: previewUrl || null,
        smtpError: emailErrorDetails || null,
        backupCode: !emailSent ? code : null,
        expiresInSeconds: 600,
      });
    } catch (error: any) {
      console.error("API send-otp error:", error);
      return res.status(500).json({
        success: false,
        error: "Erreur lors de l'envoi de l'email.",
      });
    }
  });

  // ----------------------------------------------------
  // API: Verify 6-digit OTP
  // ----------------------------------------------------
  app.post("/api/auth/verify-otp", async (req, res) => {
    try {
      const { email, code } = req.body;
      const cleanEmail = (email || "").trim().toLowerCase();
      const cleanCode = (code || "").trim();

      if (!cleanEmail || !cleanCode) {
        return res.status(400).json({
          success: false,
          error: "Email et code obligatoires.",
        });
      }

      // Restreindre la vérification aux comptes Administrateur autorisés
      const isAuthorizedEmail =
        cleanEmail === "juvanceraharinirina@gmail.com" ||
        cleanEmail === "raharinirinajuvance2611@gmail.com";
      if (!isAuthorizedEmail) {
        return res.status(403).json({
          success: false,
          error: "Accès refusé : Adresse e-mail non autorisée.",
        });
      }

      let entry = otpStore.get(cleanEmail);
      if (!entry) {
        const records = loadStoredOtpRecords();
        const found = records.find(r => r.email === cleanEmail && !r.isUsed && r.expiresAt > Date.now());
        if (found) {
          entry = {
            email: found.email,
            code: found.code,
            expiresAt: found.expiresAt,
          };
        }
      }

      if (!entry) {
        return res.status(400).json({
          success: false,
          error: "Aucun code trouvé pour cet email ou code expiré.",
        });
      }

      if (Date.now() > entry.expiresAt) {
        otpStore.delete(cleanEmail);
        return res.status(400).json({
          success: false,
          error: "Le code de vérification a expiré.",
        });
      }

      if (entry.code !== cleanCode) {
        return res.status(400).json({
          success: false,
          error: "Code de vérification incorrect.",
        });
      }

      // Supprimer le code utilisé et marquer dans la table persistante
      otpStore.delete(cleanEmail);
      try {
        const records = loadStoredOtpRecords();
        const updated = records.map(r => (r.email === cleanEmail && r.code === cleanCode ? { ...r, isUsed: true } : r));
        fs.writeFileSync(OTP_TABLE_FILE, JSON.stringify(updated, null, 2), "utf-8");
      } catch {}

      // Valid OTP
      return res.json({
        success: true,
        message: "Code validé avec succès.",
      });
    } catch (error: any) {
      console.error("API verify-otp error:", error);
      return res.status(500).json({
        success: false,
        error: "Erreur lors de la validation du code.",
      });
    }
  });

  // ----------------------------------------------------
  // API: Get SMTP Email Dispatch Logs & Table Info
  // ----------------------------------------------------
  app.get("/api/smtp/logs", (req, res) => {
    try {
      let logs: SmtpLogRecord[] = [];
      if (fs.existsSync(SMTP_LOGS_FILE)) {
        const data = JSON.parse(fs.readFileSync(SMTP_LOGS_FILE, "utf-8"));
        if (Array.isArray(data)) logs = data;
      }
      return res.json({ success: true, logs });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message });
    }
  });

  // ----------------------------------------------------
  // API: Get SQL schema for Supabase table creation
  // ----------------------------------------------------
  app.get("/api/smtp/schema", (req, res) => {
    try {
      const sqlPath = path.join(process.cwd(), "src", "db", "smtp_tables.sql");
      if (fs.existsSync(sqlPath)) {
        const sql = fs.readFileSync(sqlPath, "utf-8");
        return res.json({ success: true, sql });
      }
      return res.json({ success: true, sql: "-- No schema file found" });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message });
    }
  });

  // ----------------------------------------------------
  // ANNONCES STORAGE & REST API (PUBLIC.ANNONCES, ANNONCE_FICHIERS, ANNONCE_DESTINATAIRES)
  // ----------------------------------------------------
  const ANNONCES_FILE = path.join(process.cwd(), "data", "annonces.json");
  const ANNONCES_UPLOADS_DIR = path.join(process.cwd(), "data", "uploads", "annonces");

  if (!fs.existsSync(ANNONCES_UPLOADS_DIR)) {
    try {
      fs.mkdirSync(ANNONCES_UPLOADS_DIR, { recursive: true });
    } catch (e) {
      console.warn("[ANNONCES] Impossible de créer le dossier uploads:", e);
    }
  }

  function loadStoredAnnonces(): any[] {
    try {
      if (fs.existsSync(ANNONCES_FILE)) {
        const raw = fs.readFileSync(ANNONCES_FILE, "utf-8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (err) {
      console.warn("[ANNONCES] Erreur lecture data/annonces.json:", err);
    }
    return [];
  }

  function saveStoredAnnonces(list: any[]): void {
    try {
      const dataDir = path.dirname(ANNONCES_FILE);
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(ANNONCES_FILE, JSON.stringify(list, null, 2), "utf-8");
    } catch (err) {
      console.error("[ANNONCES] Erreur écriture data/annonces.json:", err);
    }
  }

  function saveUploadedFileDisk(id_fichier: string, nom_fichier: string, dataUrl: string): string | null {
    try {
      if (!dataUrl || typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) return null;
      const commaIdx = dataUrl.indexOf(",");
      if (commaIdx === -1) return null;
      const base64Data = dataUrl.substring(commaIdx + 1);
      const buffer = Buffer.from(base64Data, "base64");

      const safeName = (nom_fichier || "document").replace(/[^a-zA-Z0-9._-]/g, "_");
      const diskFilename = `${id_fichier}_${safeName}`;
      const diskPath = path.join(ANNONCES_UPLOADS_DIR, diskFilename);
      fs.writeFileSync(diskPath, buffer);
      return `/api/annonces/files/${id_fichier}`;
    } catch (err) {
      console.warn("[ANNONCES] Erreur sauvegarde fichier sur disque:", err);
      return null;
    }
  }

  // GET /api/annonces/files/:fileId - Serves attached files (PDF, Images, Spreadsheets, Documents)
  app.get("/api/annonces/files/:fileId", async (req, res) => {
    try {
      const { fileId } = req.params;
      const isDownload = req.query.download === "1" || req.query.download === "true";

      // 1. Check physical file on disk (both data/uploads/annonces and uploads/annonces)
      const possibleDirs = [
        ANNONCES_UPLOADS_DIR,
        path.join(process.cwd(), "uploads", "annonces"),
        path.join(process.cwd(), "public", "uploads", "annonces"),
      ];

      for (const dir of possibleDirs) {
        if (fs.existsSync(dir)) {
          const diskFiles = fs.readdirSync(dir);
          const match = diskFiles.find((f) => f.startsWith(`${fileId}_`) || f === fileId);
          if (match) {
            const filePath = path.join(dir, match);
            const originalName = match.includes("_") ? match.substring(match.indexOf("_") + 1) : match;
            const ext = path.extname(originalName).toLowerCase();

          let contentType = "application/octet-stream";
          if (ext === ".pdf") contentType = "application/pdf";
          else if (ext === ".png") contentType = "image/png";
          else if (ext === ".jpg" || ext === ".jpeg") contentType = "image/jpeg";
          else if (ext === ".webp") contentType = "image/webp";
          else if (ext === ".svg") contentType = "image/svg+xml";
          else if (ext === ".gif") contentType = "image/gif";
          else if (ext === ".csv") contentType = "text/csv; charset=utf-8";
          else if (ext === ".xlsx") contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
          else if (ext === ".xls") contentType = "application/vnd.ms-excel";
          else if (ext === ".docx") contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
          else if (ext === ".doc") contentType = "application/msword";
          else if (ext === ".txt") contentType = "text/plain; charset=utf-8";
          else if (ext === ".json") contentType = "application/json";
          else if (ext === ".zip") contentType = "application/zip";

          res.setHeader("Content-Type", contentType);
          res.setHeader(
            "Content-Disposition",
            (isDownload ? "attachment" : "inline") + `; filename="${encodeURIComponent(originalName)}"`
          );
          res.setHeader("Cache-Control", "public, max-age=86400");
          return res.sendFile(filePath);
        }
      }
    }

      // 2. Fallback: Search in stored JSON for base64 data_url
      const stored = loadStoredAnnonces();
      for (const a of stored) {
        if (Array.isArray(a.fichiers)) {
          const f = a.fichiers.find((item: any) => item.id_fichier === fileId);
          if (f && f.data_url) {
            const dataUrl: string = f.data_url;
            const commaIdx = dataUrl.indexOf(",");
            if (commaIdx !== -1) {
              const mimeMatch = dataUrl.substring(0, commaIdx).match(/data:(.*?);base64/);
              const mime = mimeMatch ? mimeMatch[1] : (f.type_mime || "application/octet-stream");
              const buffer = Buffer.from(dataUrl.substring(commaIdx + 1), "base64");

              res.setHeader("Content-Type", mime);
              res.setHeader(
                "Content-Disposition",
                (isDownload ? "attachment" : "inline") + `; filename="${encodeURIComponent(f.nom_fichier || "document")}"`
              );
              res.setHeader("Cache-Control", "public, max-age=86400");
              return res.send(buffer);
            }
          }
        }
      }

      return res.status(404).json({ success: false, error: "Fichier joint introuvable." });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur récupération fichier" });
    }
  });

  async function syncLocalAnnoncesToSupabase(client: SupabaseClient, list: any[]): Promise<void> {
    if (!Array.isArray(list) || list.length === 0) return;
    const crypto = await import("crypto");
    for (const a of list) {
      if (!a.id_annonce && !a.id) continue;
      const targetId = (a.id_annonce && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(a.id_annonce))
        ? a.id_annonce
        : crypto.randomUUID();

      try {
        await client.from("annonces").upsert({
          id_annonce: targetId,
          titre: a.titre,
          contenu: a.contenu || "",
          type_annonce: a.type_annonce || "TEXTE",
          priorite: a.priorite || "NORMALE",
          statut: a.statut || "PUBLIEE",
          cible_type: a.cible_type || "TOUS",
          cible_valeur: a.cible_valeur || null,
          date_publication: a.date_publication || null,
          date_expiration: a.date_expiration || null,
          created_by: !isNaN(Number(a.created_by)) ? Number(a.created_by) : 1,
          author_name: a.author_name || "Super Admin",
          author_role: a.author_role || "ADMIN",
          created_at: a.created_at || new Date().toISOString(),
          updated_at: a.updated_at || new Date().toISOString(),
        });

        if (Array.isArray(a.destinataires) && a.destinataires.length > 0) {
          const validDests = a.destinataires.map((d: any) => ({
            id_annonce: targetId,
            id_user: !isNaN(Number(d.id_user)) ? Number(d.id_user) : 1,
            date_envoi: d.date_envoi || new Date().toISOString(),
            date_lecture: d.date_lecture || null,
            statut_lecture: d.statut_lecture || "NON_LU",
          }));
          await client.from("annonce_destinataires").upsert(validDests, { onConflict: "id_annonce,id_user" });
        }

        if (Array.isArray(a.fichiers) && a.fichiers.length > 0) {
          const validFiles = a.fichiers.map((f: any) => ({
            id_fichier: (f.id_fichier && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(f.id_fichier))
              ? f.id_fichier
              : crypto.randomUUID(),
            id_annonce: targetId,
            nom_fichier: f.nom_fichier || "document",
            chemin_storage: f.chemin_storage || null,
            type_mime: f.type_mime || "application/octet-stream",
            taille_octets: Number(f.taille_octets) || 0,
            data_url: f.data_url || null,
            uploaded_at: f.uploaded_at || new Date().toISOString(),
          }));
          await client.from("annonce_fichiers").upsert(validFiles);
        }
      } catch (err) {
        console.warn("[ANNONCES] Sync Supabase error:", err);
      }
    }
  }

  // GET /api/annonces
  app.get("/api/annonces", async (req, res) => {
    try {
      const client = getSupabaseClient();
      let rawAnnonces: any[] = [];

      // 1. Try fetching with joins from Supabase
      try {
        const { data, error } = await client
          .from("annonces")
          .select(`
            *,
            annonce_fichiers (*),
            annonce_destinataires (*)
          `)
          .order("created_at", { ascending: false });

        if (!error && Array.isArray(data) && data.length > 0) {
          rawAnnonces = data;
        }
      } catch (e) {}

      // 2. If join returned nothing, try simple select from annonces table
      if (rawAnnonces.length === 0) {
        try {
          const { data, error } = await client
            .from("annonces")
            .select("*")
            .order("created_at", { ascending: false });

          if (!error && Array.isArray(data) && data.length > 0) {
            rawAnnonces = data;
          }
        } catch (e) {}
      }

      // If Supabase returned results, map files and recipients, and synchronize locally
      if (rawAnnonces.length > 0) {
        const annonces = rawAnnonces.map((a: any) => ({
          ...a,
          id: a.id_annonce || a.id,
          fichiers: (a.annonce_fichiers || a.fichiers || []).map((f: any) => ({
            ...f,
            url: f.data_url || f.chemin_storage || `/api/annonces/files/${f.id_fichier}`,
          })),
          destinataires: a.annonce_destinataires || a.destinataires || [],
        }));
        saveStoredAnnonces(annonces);
        return res.json({
          success: true,
          source: "supabase",
          data: annonces,
          count: annonces.length,
        });
      }

      // 3. Fallback to local stored annonces & auto-sync to Supabase database
      const diskList = loadStoredAnnonces();
      if (Array.isArray(diskList) && diskList.length > 0) {
        syncLocalAnnoncesToSupabase(client, diskList).catch(() => {});
        return res.json({
          success: true,
          source: "local_json",
          data: diskList,
          count: diskList.length,
        });
      }

      return res.json({
        success: true,
        source: "empty",
        data: [],
        count: 0,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur récupération annonces" });
    }
  });

  // POST /api/annonces
  app.post("/api/annonces", async (req, res) => {
    try {
      const {
        id_annonce: incomingId,
        titre,
        contenu,
        type_annonce = "TEXTE",
        priorite = "NORMALE",
        statut = "PUBLIEE",
        cible_type = "TOUS",
        cible_valeur = null,
        date_publication = new Date().toISOString(),
        date_expiration = null,
        created_by = 1,
        author_name = "Super Admin",
        author_role = "ADMIN",
        fichiers = [],
        target_user_ids = [],
      } = req.body;

      if (!titre || typeof titre !== "string" || !titre.trim()) {
        return res.status(400).json({ success: false, error: "Le titre de l'annonce est obligatoire." });
      }

      // Use provided UUID or generate new valid UUID
      const crypto = await import("crypto");
      const id_annonce = (incomingId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(incomingId))
        ? incomingId
        : crypto.randomUUID();
      const now = new Date().toISOString();

      // Formulate fichiers records & save base64 to disk
      const formattedFichiers = (Array.isArray(fichiers) ? fichiers : []).map((f: any) => {
        const id_fichier = (f.id_fichier && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(f.id_fichier))
          ? f.id_fichier
          : crypto.randomUUID();
        const nom_fichier = f.nom_fichier || "document";
        const fileUrl = `/api/annonces/files/${id_fichier}`;

        if (f.data_url && typeof f.data_url === "string") {
          saveUploadedFileDisk(id_fichier, nom_fichier, f.data_url);
        }

        return {
          id_fichier,
          id_annonce,
          nom_fichier,
          chemin_storage: fileUrl,
          type_mime: f.type_mime || "application/octet-stream",
          taille_octets: Number(f.taille_octets) || 0,
          uploaded_at: f.uploaded_at || now,
          data_url: f.data_url || f.url || null,
          url: f.data_url || f.url || fileUrl,
        };
      });

      // Formulate destinataires records
      const defaultUserIds = [1, 2, 3, 4];
      let userIdsToTarget: any[] = [];

      if (cible_type === "INDIVIDUELS" && Array.isArray(target_user_ids) && target_user_ids.length > 0) {
        userIdsToTarget = target_user_ids;
      } else {
        userIdsToTarget = defaultUserIds;
      }

      // Add creator user as read by default
      const formattedDestinataires = userIdsToTarget.map((uid) => {
        const isAuthor = String(uid) === String(created_by);
        return {
          id_annonce,
          id_user: !isNaN(Number(uid)) ? Number(uid) : 1,
          date_envoi: now,
          date_lecture: isAuthor ? now : null,
          statut_lecture: isAuthor ? "LU" : "NON_LU",
        };
      });

      const newAnnonce = {
        id_annonce,
        id: id_annonce,
        titre: titre.trim().substring(0, 200),
        contenu: contenu || "",
        type_annonce,
        priorite,
        statut,
        cible_type,
        cible_valeur,
        date_publication: statut === "PUBLIEE" ? date_publication : null,
        date_expiration,
        created_by: !isNaN(Number(created_by)) ? Number(created_by) : 1,
        created_at: now,
        updated_at: now,
        author_name,
        author_role,
        fichiers: formattedFichiers,
        destinataires: formattedDestinataires,
      };

      // 1. Save to local data/annonces.json
      const currentList = loadStoredAnnonces();
      const existingIdx = currentList.findIndex((a) => a.id_annonce === id_annonce);
      let updatedList: any[];
      if (existingIdx >= 0) {
        currentList[existingIdx] = newAnnonce;
        updatedList = currentList;
      } else {
        updatedList = [newAnnonce, ...currentList];
      }
      saveStoredAnnonces(updatedList);

      // 2. Persist directly to Supabase database tables
      try {
        const client = getSupabaseClient();
        const parsedCreatedBy =
          created_by !== undefined && created_by !== null && !isNaN(Number(created_by))
            ? Number(created_by)
            : 1;

        await client.from("annonces").upsert({
          id_annonce,
          titre: newAnnonce.titre,
          contenu: newAnnonce.contenu,
          type_annonce: newAnnonce.type_annonce,
          priorite: newAnnonce.priorite,
          statut: newAnnonce.statut,
          cible_type: newAnnonce.cible_type,
          cible_valeur: newAnnonce.cible_valeur,
          date_publication: newAnnonce.date_publication,
          date_expiration: newAnnonce.date_expiration,
          created_by: parsedCreatedBy,
          author_name: newAnnonce.author_name,
          author_role: newAnnonce.author_role,
          created_at: now,
          updated_at: now,
        });

        if (formattedFichiers.length > 0) {
          await client.from("annonce_fichiers").upsert(
            formattedFichiers.map((f: any) => ({
              id_fichier: f.id_fichier,
              id_annonce,
              nom_fichier: f.nom_fichier,
              chemin_storage: f.chemin_storage,
              type_mime: f.type_mime,
              taille_octets: f.taille_octets,
              data_url: f.data_url || null,
              uploaded_at: f.uploaded_at,
            }))
          );
        }

        if (formattedDestinataires.length > 0) {
          await client.from("annonce_destinataires").upsert(
            formattedDestinataires.map((d: any) => ({
              id_annonce,
              id_user: !isNaN(Number(d.id_user)) ? Number(d.id_user) : 1,
              date_envoi: d.date_envoi,
              date_lecture: d.date_lecture,
              statut_lecture: d.statut_lecture,
            })),
            { onConflict: "id_annonce,id_user" }
          );
        }
      } catch (sbErr) {
        console.warn("[ANNONCES] Note insertion Supabase:", sbErr);
      }

      return res.status(201).json({
        success: true,
        message: "Annonce créée avec succès.",
        data: newAnnonce,
      });
    } catch (err: any) {
      console.error("[ANNONCES] Erreur création:", err);
      return res.status(500).json({ success: false, error: err?.message || "Erreur création annonce" });
    }
  });

  // PUT /api/annonces/:id
  app.put("/api/annonces/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const now = new Date().toISOString();

      const currentList = loadStoredAnnonces();
      const index = currentList.findIndex((a) => a.id_annonce === id || a.id === id);

      if (index === -1) {
        return res.status(404).json({ success: false, error: "Annonce introuvable." });
      }

      const crypto = await import("crypto");
      let formattedFichiers = currentList[index].fichiers || [];
      if (Array.isArray(updates.fichiers)) {
        formattedFichiers = updates.fichiers.map((f: any) => {
          const id_fichier = (f.id_fichier && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(f.id_fichier))
            ? f.id_fichier
            : crypto.randomUUID();
          const nom_fichier = f.nom_fichier || "document";
          const fileUrl = `/api/annonces/files/${id_fichier}`;

          if (f.data_url && typeof f.data_url === "string") {
            saveUploadedFileDisk(id_fichier, nom_fichier, f.data_url);
          }

          return {
            id_fichier,
            id_annonce: id,
            nom_fichier,
            chemin_storage: fileUrl,
            type_mime: f.type_mime || "application/octet-stream",
            taille_octets: Number(f.taille_octets) || 0,
            uploaded_at: f.uploaded_at || now,
            data_url: f.data_url || f.url || null,
            url: f.data_url || f.url || fileUrl,
          };
        });
      }

      const updated = {
        ...currentList[index],
        ...updates,
        fichiers: formattedFichiers,
        updated_at: now,
      };

      currentList[index] = updated;
      saveStoredAnnonces(currentList);

      // Async update in Supabase database
      try {
        const client = getSupabaseClient();
        await client.from("annonces").update({
          titre: updated.titre,
          contenu: updated.contenu,
          type_annonce: updated.type_annonce,
          priorite: updated.priorite,
          statut: updated.statut,
          cible_type: updated.cible_type,
          cible_valeur: updated.cible_valeur,
          date_publication: updated.date_publication,
          date_expiration: updated.date_expiration,
          updated_at: now,
        }).eq("id_annonce", id);

        if (Array.isArray(updates.fichiers)) {
          await client.from("annonce_fichiers").delete().eq("id_annonce", id);
          if (formattedFichiers.length > 0) {
            await client.from("annonce_fichiers").insert(
              formattedFichiers.map((f: any) => ({
                id_fichier: f.id_fichier,
                id_annonce: id,
                nom_fichier: f.nom_fichier,
                chemin_storage: f.chemin_storage,
                type_mime: f.type_mime,
                taille_octets: f.taille_octets,
                data_url: f.data_url || null,
                uploaded_at: f.uploaded_at,
              }))
            );
          }
        }
      } catch (e) {
        console.warn("[ANNONCES] Supabase update note:", e);
      }

      return res.json({ success: true, message: "Annonce mise à jour.", data: updated });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur mise à jour" });
    }
  });

  // DELETE /api/annonces/:id
  app.delete("/api/annonces/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const currentList = loadStoredAnnonces();
      const filtered = currentList.filter((a) => a.id_annonce !== id && a.id !== id);
      saveStoredAnnonces(filtered);

      try {
        const client = getSupabaseClient();
        await client.from("annonce_destinataires").delete().eq("id_annonce", id);
        await client.from("annonce_fichiers").delete().eq("id_annonce", id);
        await client.from("annonces").delete().eq("id_annonce", id);
      } catch (e) {}

      return res.json({ success: true, message: "Annonce supprimée avec succès." });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur suppression" });
    }
  });

  // POST /api/annonces/clear-all - Supprimer toutes les annonces
  app.post("/api/annonces/clear-all", async (req, res) => {
    try {
      saveStoredAnnonces([]);
      try {
        const client = getSupabaseClient();
        await client.from("annonce_destinataires").delete().neq("id", 0);
        await client.from("annonce_fichiers").delete().neq("id_fichier", "00000000-0000-0000-0000-000000000000");
        await client.from("annonces").delete().neq("id_annonce", "00000000-0000-0000-0000-000000000000");
      } catch (e) {}
      return res.json({ success: true, message: "Toutes les annonces ont été effacées de la base de données." });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur effacement global" });
    }
  });

  // POST /api/annonces/:id/read - Mark as read by user
  app.post("/api/annonces/:id/read", async (req, res) => {
    try {
      const { id } = req.params;
      const { id_user = 1 } = req.body;
      const now = new Date().toISOString();
      const targetUserId = !isNaN(Number(id_user)) ? Number(id_user) : 1;

      const currentList = loadStoredAnnonces();
      const annonce = currentList.find((a) => a.id_annonce === id || a.id === id);

      if (annonce) {
        if (!annonce.destinataires) annonce.destinataires = [];
        const dest = annonce.destinataires.find((d: any) => String(d.id_user) === String(targetUserId));

        if (dest) {
          dest.statut_lecture = "LU";
          dest.date_lecture = now;
        } else {
          annonce.destinataires.push({
            id_annonce: id,
            id_user: targetUserId,
            date_envoi: annonce.date_publication || now,
            date_lecture: now,
            statut_lecture: "LU",
          });
        }
        saveStoredAnnonces(currentList);
      }

      // Update Supabase
      try {
        const client = getSupabaseClient();
        await client.from("annonce_destinataires").upsert({
          id_annonce: id,
          id_user: targetUserId,
          date_lecture: now,
          statut_lecture: "LU",
        }, { onConflict: "id_annonce,id_user" });
      } catch (e) {
        console.warn("[ANNONCES] Note mark read Supabase:", e);
      }

      return res.json({
        success: true,
        message: "Lecture confirmée avec succès.",
        date_lecture: now,
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur enregistrement lecture" });
    }
  });

  // ----------------------------------------------------
  // Ensure unmatched API routes return clean JSON (never HTML index.html)
  // ----------------------------------------------------
  app.all("/api/*", (req, res) => {
    return res.status(404).json({
      success: false,
      error: `Point d'accès API introuvable : ${req.method} ${req.path}`,
    });
  });

  // ----------------------------------------------------
  // Vite middleware for development / static serving for production
  // ----------------------------------------------------
  const isProduction =
    process.env.NODE_ENV === "production" ||
    (typeof __filename !== "undefined" && __filename.includes("server.cjs"));

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = fs.existsSync(path.join(process.cwd(), "dist", "index.html"))
      ? path.join(process.cwd(), "dist")
      : (typeof __dirname !== "undefined" && fs.existsSync(path.join(__dirname, "index.html")))
      ? __dirname
      : path.join(process.cwd(), "dist");

    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Synchronize active SMTP credentials from Supabase database on server startup
  syncSmtpSettingsFromDatabase()
    .then((s) => {
      console.log(`[SMTP] Démarrage serveur: SMTP actif pour ${s.user} avec mot de passe base de données (${s.pass ? 'Configuré' : 'Non configuré'}).`);
    })
    .catch((e) => console.warn("[SMTP] Note démarrage DB sync:", e));

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[FATAL] Échec du démarrage du serveur Express/Vite:", err);
  process.exit(1);
});
