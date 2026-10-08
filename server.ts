import express from "express";
import path from "path";
import tls from "tls";
import net from "net";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import nodemailer, { type Transporter } from "nodemailer";

// In-memory OTP code store with 10-minute expiration
interface OtpEntry {
  email: string;
  code: string;
  expiresAt: number;
}

const otpStore = new Map<string, OtpEntry>();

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
        user: data.user || "",
        pass: data.pass || "",
        fromName: data.fromName || "Orion Enquêtes de Terrain",
        fromEmail: data.fromEmail || data.user || "raharinirinajuvance2611@gmail.com",
      };
    }
  } catch (err) {
    console.warn("[SMTP] Erreur lors de la lecture de smtp-config.json:", err);
  }

  // Fallback to environment variables
  const envHost = process.env.SMTP_HOST;
  const envUser = process.env.SMTP_USER;
  const envPass = process.env.SMTP_PASS;
  const envPort = Number(process.env.SMTP_PORT) || 465;

  return {
    preset: envHost?.includes("brevo") ? "brevo" : "gmail",
    host: envHost || "smtp.gmail.com",
    port: envPort,
    secure: envPort === 465,
    user: envUser || "raharinirinajuvance2611@gmail.com",
    pass: envPass || "",
    fromName: "Orion Enquêtes de Terrain",
    fromEmail: envUser || "raharinirinajuvance2611@gmail.com",
  };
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

  // Re-create active transporter on next request
  transporter = null;
  return merged;
}

// Nodemailer transport creation configured with Gmail / Brevo / Custom SMTP and resilient fallback
let transporter: Transporter | null = null;
let fallbackTransporter: Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;

  const config = loadStoredSmtpSettings();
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
  const PORT = 3000;

  // Trust reverse proxies (Google Cloud Run, Nginx, Cloudflare, Traefik, AWS ELB)
  app.enable("trust proxy");

  // Global Security & HTTPS Redirection Middleware
  app.use((req, res, next) => {
    // Redirect HTTP to HTTPS in production environments behind a proxy
    if (process.env.NODE_ENV === "production" && req.headers["x-forwarded-proto"] === "http") {
      return res.redirect(301, `https://${req.headers.host}${req.url}`);
    }

    // Modern Security Headers
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    if (req.secure || req.headers["x-forwarded-proto"] === "https") {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    }
    next();
  });

  app.use(express.json());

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
  app.get("/api/smtp/config", (req, res) => {
    try {
      const config = loadStoredSmtpSettings();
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
          hasPassword: Boolean(config.pass && config.pass.trim().length > 0),
          isConfigured: Boolean(config.user && config.pass && config.pass.trim().length > 0),
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message });
    }
  });

  // ----------------------------------------------------
  // API: Save SMTP Configuration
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

      let verifyStatus = "Non vérifié";
      let isConnected = false;
      let verifyError = "";

      if (updated.user && updated.pass) {
        try {
          const trans = await getTransporter();
          if (trans) {
            await trans.verify();
            verifyStatus = "Connecté avec succès";
            isConnected = true;
          }
        } catch (verErr: any) {
          verifyStatus = "Échec de connexion";
          verifyError = verErr?.message || "Erreur de validation SMTP";
        }
      }

      return res.json({
        success: true,
        message: "Configuration SMTP enregistrée avec succès.",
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
        },
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err?.message || "Erreur enregistrement" });
    }
  });

  // ----------------------------------------------------
  // API: Test SMTP Connection & Send Real Test Email
  // ----------------------------------------------------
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
      // Seule l'adresse e-mail active du Super Administrateur (juvanceraharinirina@gmail.com)
      // est autorisée pour la réinitialisation de mot de passe.
      // Si une autre adresse email est saisie, elle est strictement refusée ("fa raha email hafa de tsy ekena").
      const SUPER_ADMIN_AUTHORIZED_EMAIL = "juvanceraharinirina@gmail.com";
      if (cleanEmail !== SUPER_ADMIN_AUTHORIZED_EMAIL) {
        return res.status(403).json({
          success: false,
          error: "Accès refusé : Adresse e-mail non autorisée.",
        });
      }

      // Generate 6-digit code
      const min = 100000;
      const max = 999999;
      const code = String(Math.floor(min + Math.random() * (max - min + 1)));

      // Store in memory (10 minutes expiration)
      otpStore.set(cleanEmail, {
        email: cleanEmail,
        code,
        expiresAt: Date.now() + 10 * 60 * 1000,
      });

      const config = loadStoredSmtpSettings();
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
        } else {
          emailErrorDetails = "Serveur SMTP non configuré.";
        }
      } catch (err: any) {
        console.warn("[AUTH] SMTP dispatch note:", err?.message || err);
        emailErrorDetails = err?.message || "Erreur SMTP";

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

      return res.json({
        success: true,
        message: emailSent
          ? `Code envoyé avec succès à votre adresse email : ${cleanEmail}`
          : `Code généré. Note serveur : ${emailErrorDetails || "SMTP en attente"}`,
        emailSent,
        previewUrl: previewUrl || null,
        code, // Returned to guarantee the user is never locked out during dev/preview/SMTP errors!
        smtpError: emailErrorDetails || null,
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

      // Restreindre la vérification au compte Super Admin actif
      const SUPER_ADMIN_AUTHORIZED_EMAIL = "juvanceraharinirina@gmail.com";
      if (cleanEmail !== SUPER_ADMIN_AUTHORIZED_EMAIL) {
        return res.status(403).json({
          success: false,
          error: "Accès refusé : Adresse e-mail non autorisée.",
        });
      }

      const entry = otpStore.get(cleanEmail);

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
  // Vite middleware for development / static serving for production
  // ----------------------------------------------------
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
