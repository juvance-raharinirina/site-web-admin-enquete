-- ==============================================================================
-- Schema SQL : Serveur d'Envoi d'E-mails Gmail (SMTP) & Codes OTP de Vérification
-- Tables pour la persistance complète des paramètres SMTP et des codes de sécurité
-- ==============================================================================

-- 1. Table pour la configuration persistante du Serveur SMTP Gmail
CREATE TABLE IF NOT EXISTS public.smtp_settings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  preset VARCHAR(50) NOT NULL DEFAULT 'gmail',
  host VARCHAR(255) NOT NULL DEFAULT 'smtp.gmail.com',
  port INTEGER NOT NULL DEFAULT 465,
  secure BOOLEAN NOT NULL DEFAULT true,
  user_email VARCHAR(255) NOT NULL,
  app_password VARCHAR(255) NOT NULL,
  from_name VARCHAR(255) DEFAULT 'Orion SARL',
  from_email VARCHAR(255),
  is_active BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour recherche rapide
CREATE INDEX IF NOT EXISTS idx_smtp_settings_user ON public.smtp_settings(user_email);

-- 2. Table pour l'historique et la vérification des codes OTP envoyés par Gmail SMTP
CREATE TABLE IF NOT EXISTS public.otp_verification_codes (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  code_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_verified BOOLEAN DEFAULT false,
  verified_at TIMESTAMP WITH TIME ZONE,
  delivery_status VARCHAR(50) DEFAULT 'SENT', -- 'SENT', 'FAILED', 'PENDING'
  ip_address VARCHAR(100),
  attempts INTEGER DEFAULT 0
);

-- Index pour la vérification rapide par email et statut
CREATE INDEX IF NOT EXISTS idx_otp_email_verified ON public.otp_verification_codes(email, is_verified);

-- 3. Table des journaux d'envoi d'e-mails (SMTP Email Dispatch Logs)
CREATE TABLE IF NOT EXISTS public.smtp_email_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  to_email VARCHAR(255) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  status VARCHAR(50) NOT NULL, -- 'SUCCESS', 'FAILED', 'SIMULATED'
  message_id VARCHAR(255),
  error_details TEXT
);

CREATE INDEX IF NOT EXISTS idx_smtp_logs_to ON public.smtp_email_logs(to_email);

-- 4. Table pour la persistance permanente des paramètres de connexion Supabase (Domaine & Clé API)
CREATE TABLE IF NOT EXISTS public.supabase_settings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  project_url VARCHAR(500) NOT NULL,
  api_key TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
