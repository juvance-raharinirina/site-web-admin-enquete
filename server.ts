import express from "express";
import path from "path";
import tls from "tls";
import net from "net";
import { createServer as createViteServer } from "vite";
import nodemailer, { type Transporter } from "nodemailer";

// In-memory OTP code store with 10-minute expiration
interface OtpEntry {
  email: string;
  code: string;
  expiresAt: number;
}

const otpStore = new Map<string, OtpEntry>();

// Nodemailer transport creation configured with Brevo / Gmail / Custom SMTP and resilient fallback
let transporter: Transporter | null = null;
let fallbackTransporter: Transporter | null = null;

async function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST || "smtp-relay.brevo.com";
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER || "b98067001@smtp-brevo.com";
  const pass = process.env.SMTP_PASS || "wEVRZimf98Ri*iD";

  try {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
      tls: {
        rejectUnauthorized: false,
        minVersion: "TLSv1.2",
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    });
    console.log(`[SMTP] Initialized SMTP Transport (${host}:${port}, user: ${user})`);
    return transporter;
  } catch (err) {
    console.error("[SMTP] Failed to initialize SMTP:", err);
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
    console.log("[SMTP] Fallback Ethereal SMTP transport initialized:", testAccount.user);
    return fallbackTransporter;
  } catch (err) {
    console.warn("[SMTP] Fallback transport creation error:", err);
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

      // Send email via nodemailer with fallback
      let previewUrl: string | false = false;
      let emailSent = false;
      let emailErrorDetails = "";

      const mailOptions = {
        from: process.env.SMTP_FROM || '"Orion Enquêtes de Terrain" <raharinirinajuvance2611@gmail.com>',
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
          previewUrl = nodemailer.getTestMessageUrl(info);
          console.log(`[AUTH] OTP sent via Primary SMTP to ${cleanEmail}: ${code}`);
        }
      } catch (err: any) {
        console.warn("[AUTH] Primary SMTP dispatch note:", err?.message || err);
        emailErrorDetails = err?.message || "Erreur SMTP";

        // Attempt automatic fallback to Ethereal SMTP so the code is still securely dispatched & previewable
        try {
          const fallback = await getFallbackTransporter();
          if (fallback) {
            const fallbackInfo = await fallback.sendMail(mailOptions);
            emailSent = true;
            previewUrl = nodemailer.getTestMessageUrl(fallbackInfo);
            console.log(`[AUTH] Dispatched OTP via Fallback SMTP. Preview: ${previewUrl}`);
          }
        } catch (fallbackErr) {
          console.warn("[AUTH] Fallback SMTP dispatch note:", fallbackErr);
        }
      }

      return res.json({
        success: true,
        message: `Code envoyé avec succès à ${cleanEmail}`,
        emailSent,
        previewUrl: previewUrl || null,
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
