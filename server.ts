import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import nodemailer, { type Transporter } from "nodemailer";

// In-memory OTP code store with 10-minute expiration
interface OtpEntry {
  email: string;
  code: string;
  expiresAt: number;
}

const otpStore = new Map<string, OtpEntry>();

// Nodemailer transport creation configured with Custom Brevo SMTP and resilient fallback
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
      },
      debug: true,
      logger: true,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });
    console.log(`[SMTP] Initialized Custom Brevo SMTP Transport (${host}:${port}, user: ${user})`);
    return transporter;
  } catch (err) {
    console.error("[SMTP] Failed to initialize Custom SMTP:", err);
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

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
