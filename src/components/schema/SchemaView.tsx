import React, { useState } from 'react';
import {
  Database,
  Copy,
  Check,
  Download,
  Key,
  ShieldCheck,
  Table as TableIcon,
  Search,
  Code2,
  FileText,
  RefreshCw,
  ExternalLink,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OFFICIAL_SQL_SCHEMA = `-- ============================================================
-- ORION ENQUÊTES DE TERRAIN
-- SCHÉMA COMPLET SUPABASE / POSTGRESQL
-- ============================================================


-- ============================================================
-- 1. USERS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.users (
  id_user bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  nom character varying NOT NULL,
  prenom character varying NOT NULL,

  email character varying NOT NULL UNIQUE,

  telephone character varying,

  mot_de_passe character varying,

  role character varying NOT NULL DEFAULT 'ENQUETEUR'
    CHECK (
      role IN ('ADMIN', 'ENQUETEUR')
    ),

  statut character varying NOT NULL DEFAULT 'ACTIF'
    CHECK (
      statut IN ('ACTIF', 'INACTIF')
    ),

  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT users_pkey
    PRIMARY KEY (id_user)
);


-- ============================================================
-- 2. PERSONNES
--
-- IMPORTANT :
-- Cette table ne contient PAS :
-- nom, prenom, sexe, date_naissance, telephone, region, etc.
-- Ces informations sont définies par le questionnaire
-- et stockées dans REPONSES.
-- PERSONNES contient seulement l'identité stable.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.personnes (
  id_personne bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  code_unique character varying NOT NULL UNIQUE,

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  updated_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT personnes_pkey
    PRIMARY KEY (id_personne)
);


-- ============================================================
-- 3. QUESTIONNAIRES
-- Créés et gérés par l'ADMIN
-- ============================================================

CREATE TABLE IF NOT EXISTS public.questionnaires (
  id_questionnaire bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  titre character varying NOT NULL,

  description text,

  version character varying NOT NULL DEFAULT 'v1.0',

  statut character varying NOT NULL DEFAULT 'BROUILLON'
    CHECK (
      statut IN (
        'BROUILLON',
        'PUBLIE',
        'ARCHIVE'
      )
    ),

  created_by bigint NOT NULL,

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  updated_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT questionnaires_pkey
    PRIMARY KEY (id_questionnaire),

  CONSTRAINT fk_questionnaire_admin
    FOREIGN KEY (created_by)
    REFERENCES public.users(id_user)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
);


-- ============================================================
-- 4. QUESTIONS
-- Les questions sont créées par l'ADMIN
-- ============================================================

CREATE TABLE IF NOT EXISTS public.questions (
  id_question bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  id_questionnaire bigint NOT NULL,

  libelle character varying NOT NULL,

  type character varying NOT NULL
    CHECK (
      type IN (
        'TEXTE',
        'NOMBRE',
        'DATE',
        'CHOIX_UNIQUE',
        'CHOIX_MULTIPLE'
      )
    ),

  obligatoire boolean NOT NULL DEFAULT false,

  ordre integer NOT NULL DEFAULT 1
    CHECK (ordre > 0),

  -- Indique si cette question correspond au code unique
  -- de la personne.
  est_code_unique boolean NOT NULL DEFAULT false,

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  updated_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT questions_pkey
    PRIMARY KEY (id_question),

  CONSTRAINT fk_question_questionnaire
    FOREIGN KEY (id_questionnaire)
    REFERENCES public.questionnaires(id_questionnaire)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT uq_question_ordre
    UNIQUE (id_questionnaire, ordre)
);


-- ============================================================
-- 5. OPTIONS
-- Utilisées pour CHOIX_UNIQUE / CHOIX_MULTIPLE
-- ============================================================

CREATE TABLE IF NOT EXISTS public.options (
  id_option bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  id_question bigint NOT NULL,

  libelle character varying NOT NULL,

  ordre integer NOT NULL DEFAULT 1
    CHECK (ordre > 0),

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT options_pkey
    PRIMARY KEY (id_option),

  CONSTRAINT fk_option_question
    FOREIGN KEY (id_question)
    REFERENCES public.questions(id_question)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT uq_option_ordre
    UNIQUE (id_question, ordre)
);


-- ============================================================
-- 6. ENQUETES
--
-- Une enquête représente la participation d'une personne
-- à un questionnaire précis.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.enquetes (
  id_enquete bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  id_personne bigint NOT NULL,

  id_questionnaire bigint NOT NULL,

  id_enqueteur bigint NOT NULL,

  date_enquete date NOT NULL DEFAULT CURRENT_DATE,

  statut character varying NOT NULL DEFAULT 'EN_COURS'
    CHECK (
      statut IN (
        'EN_COURS',
        'TERMINEE',
        'VALIDEE',
        'REJETE'
      )
    ),

  sync_status character varying NOT NULL DEFAULT 'EN_ATTENTE'
    CHECK (
      sync_status IN (
        'EN_ATTENTE',
        'SYNCHRONISEE',
        'ERREUR'
      )
    ),

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  updated_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT enquetes_pkey
    PRIMARY KEY (id_enquete),

  CONSTRAINT fk_enquete_personne
    FOREIGN KEY (id_personne)
    REFERENCES public.personnes(id_personne)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  CONSTRAINT fk_enquete_questionnaire
    FOREIGN KEY (id_questionnaire)
    REFERENCES public.questionnaires(id_questionnaire)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  CONSTRAINT fk_enquete_enqueteur
    FOREIGN KEY (id_enqueteur)
    REFERENCES public.users(id_user)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  -- Une personne ne peut répondre qu'une fois
  -- au même questionnaire.
  CONSTRAINT uq_personne_questionnaire
    UNIQUE (id_personne, id_questionnaire)
);


-- ============================================================
-- 7. REPONSES
--
-- Les informations comme :
-- Nom, Prénom, Sexe, Date de naissance, Téléphone, Région, etc.
-- sont enregistrées ici.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.reponses (
  id_reponse bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  id_enquete bigint NOT NULL,

  id_question bigint NOT NULL,

  id_option bigint,

  valeur text,

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT reponses_pkey
    PRIMARY KEY (id_reponse),

  CONSTRAINT fk_reponse_enquete
    FOREIGN KEY (id_enquete)
    REFERENCES public.enquetes(id_enquete)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT fk_reponse_question
    FOREIGN KEY (id_question)
    REFERENCES public.questions(id_question)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  CONSTRAINT fk_reponse_option
    FOREIGN KEY (id_option)
    REFERENCES public.options(id_option)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,

  -- Une question = une réponse dans une enquête.
  CONSTRAINT uq_reponse_enquete_question
    UNIQUE (id_enquete, id_question)
);


-- ============================================================
-- 8. NOTIFICATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.notifications (
  id_notification bigint GENERATED ALWAYS AS IDENTITY NOT NULL,

  id_user bigint NOT NULL,

  type character varying NOT NULL
    CHECK (
      type IN (
        'NOUVELLE_ENQUETE',
        'QUESTIONNAIRE_PUBLIE',
        'SYNCHRONISATION',
        'SYNCHRONISATION_ERREUR',
        'DOUBLON_DETECTE',
        'ENQUETE_VALIDEE',
        'ENQUETE_REJETEE',
        'SYSTEME'
      )
    ),

  titre character varying NOT NULL,

  message text NOT NULL,

  id_enquete bigint,

  id_questionnaire bigint,

  lu boolean NOT NULL DEFAULT false,

  lu_at timestamp with time zone,

  created_at timestamp with time zone NOT NULL DEFAULT now(),

  CONSTRAINT notifications_pkey
    PRIMARY KEY (id_notification),

  CONSTRAINT fk_notification_user
    FOREIGN KEY (id_user)
    REFERENCES public.users(id_user)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT fk_notification_enquete
    FOREIGN KEY (id_enquete)
    REFERENCES public.enquetes(id_enquete)
    ON UPDATE CASCADE
    ON DELETE CASCADE,

  CONSTRAINT fk_notification_questionnaire
    FOREIGN KEY (id_questionnaire)
    REFERENCES public.questionnaires(id_questionnaire)
    ON UPDATE CASCADE
    ON DELETE CASCADE
);


-- ============================================================
-- 9. SMTP_SETTINGS (Serveur d'Envoi d'E-mails Gmail)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.smtp_settings (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  preset character varying NOT NULL DEFAULT 'gmail',
  host character varying NOT NULL DEFAULT 'smtp.gmail.com',
  port integer NOT NULL DEFAULT 465,
  secure boolean NOT NULL DEFAULT true,
  user_email character varying NOT NULL,
  app_password character varying NOT NULL,
  from_name character varying DEFAULT 'Orion SARL',
  from_email character varying DEFAULT 'raharinirinajuvance2611@gmail.com',
  is_active boolean DEFAULT true,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT smtp_settings_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_smtp_settings_user ON public.smtp_settings(user_email);


-- ============================================================
-- 10. OTP_VERIFICATION_CODES (Codes de Sécurité OTP)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.otp_verification_codes (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  email character varying NOT NULL,
  code_hash character varying NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone NOT NULL,
  is_verified boolean DEFAULT false,
  verified_at timestamp with time zone,
  delivery_status character varying DEFAULT 'SENT',
  ip_address character varying,
  attempts integer DEFAULT 0,
  CONSTRAINT otp_codes_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_otp_email_verified ON public.otp_verification_codes(email, is_verified);


-- ============================================================
-- 11. SMTP_EMAIL_LOGS (Historique d'Envoi des E-mails)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.smtp_email_logs (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  to_email character varying NOT NULL,
  subject character varying NOT NULL,
  sent_at timestamp with time zone DEFAULT now(),
  status character varying NOT NULL,
  message_id character varying,
  error_details text,
  CONSTRAINT smtp_logs_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_smtp_logs_to ON public.smtp_email_logs(to_email);


-- ============================================================
-- 12. SUPABASE_SETTINGS (Connexion Base de Données Supabase)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.supabase_settings (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  project_url character varying(500) NOT NULL,
  api_key text NOT NULL,
  is_active boolean DEFAULT true,
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT supabase_settings_pkey PRIMARY KEY (id)
);
`;

interface TableDef {
  name: string;
  description: string;
  columns: {
    name: string;
    type: string;
    nullable: boolean;
    defaultVal?: string;
    keyType?: 'PK' | 'FK' | 'UQ';
    check?: string;
  }[];
  constraints: string[];
}

const TABLE_DEFINITIONS: TableDef[] = [
  {
    name: 'users',
    description: 'Utilisateurs de la plateforme (Administrateurs & Enquêteurs terrain)',
    columns: [
      { name: 'id_user', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'nom', type: 'varchar', nullable: false },
      { name: 'prenom', type: 'varchar', nullable: false },
      { name: 'email', type: 'varchar', nullable: false, keyType: 'UQ' },
      { name: 'telephone', type: 'varchar', nullable: true },
      { name: 'mot_de_passe', type: 'varchar', nullable: true },
      { name: 'role', type: 'varchar', nullable: false, defaultVal: "'ENQUETEUR'", check: "role IN ('ADMIN', 'ENQUETEUR')" },
      { name: 'statut', type: 'varchar', nullable: false, defaultVal: "'ACTIF'", check: "statut IN ('ACTIF', 'INACTIF')" },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'updated_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: ['PRIMARY KEY (id_user)', 'UNIQUE (email)', 'CHECK role IN (ADMIN, ENQUETEUR)', 'CHECK statut IN (ACTIF, INACTIF)'],
  },
  {
    name: 'personnes',
    description: 'Identités stables uniques. Ne contient que l’identifiant pérenne code_unique',
    columns: [
      { name: 'id_personne', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'code_unique', type: 'varchar', nullable: false, keyType: 'UQ' },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'updated_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: ['PRIMARY KEY (id_personne)', 'UNIQUE (code_unique)'],
  },
  {
    name: 'questionnaires',
    description: 'Formulaires d’enquêtes créés et gérés par les Administrateurs',
    columns: [
      { name: 'id_questionnaire', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'titre', type: 'varchar', nullable: false },
      { name: 'description', type: 'text', nullable: true },
      { name: 'version', type: 'varchar', nullable: false, defaultVal: "'v1.0'" },
      { name: 'statut', type: 'varchar', nullable: false, defaultVal: "'BROUILLON'", check: "statut IN ('BROUILLON', 'PUBLIE', 'ARCHIVE')" },
      { name: 'created_by', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'updated_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id_questionnaire)',
      'FOREIGN KEY (created_by) REFERENCES users(id_user) ON DELETE RESTRICT',
      'CHECK statut IN (BROUILLON, PUBLIE, ARCHIVE)',
    ],
  },
  {
    name: 'questions',
    description: 'Questions composant les questionnaires terrain',
    columns: [
      { name: 'id_question', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'id_questionnaire', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'libelle', type: 'varchar', nullable: false },
      { name: 'type', type: 'varchar', nullable: false, check: "type IN ('TEXTE', 'NOMBRE', 'DATE', 'CHOIX_UNIQUE', 'CHOIX_MULTIPLE')" },
      { name: 'obligatoire', type: 'boolean', nullable: false, defaultVal: 'false' },
      { name: 'ordre', type: 'integer', nullable: false, defaultVal: '1', check: 'ordre > 0' },
      { name: 'est_code_unique', type: 'boolean', nullable: false, defaultVal: 'false' },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'updated_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id_question)',
      'FOREIGN KEY (id_questionnaire) REFERENCES questionnaires(id_questionnaire) ON DELETE CASCADE',
      'UNIQUE (id_questionnaire, ordre)',
    ],
  },
  {
    name: 'options',
    description: 'Modalités de réponse pour les questions à choix unique / multiple',
    columns: [
      { name: 'id_option', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'id_question', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'libelle', type: 'varchar', nullable: false },
      { name: 'ordre', type: 'integer', nullable: false, defaultVal: '1', check: 'ordre > 0' },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id_option)',
      'FOREIGN KEY (id_question) REFERENCES questions(id_question) ON DELETE CASCADE',
      'UNIQUE (id_question, ordre)',
    ],
  },
  {
    name: 'enquetes',
    description: 'Passages d’enquêtes terrain liant une personne, un questionnaire et un enquêteur',
    columns: [
      { name: 'id_enquete', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'id_personne', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'id_questionnaire', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'id_enqueteur', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'date_enquete', type: 'date', nullable: false, defaultVal: 'CURRENT_DATE' },
      { name: 'statut', type: 'varchar', nullable: false, defaultVal: "'EN_COURS'", check: "statut IN ('EN_COURS', 'TERMINEE', 'VALIDEE', 'REJETE')" },
      { name: 'sync_status', type: 'varchar', nullable: false, defaultVal: "'EN_ATTENTE'", check: "sync_status IN ('EN_ATTENTE', 'SYNCHRONISEE', 'ERREUR')" },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'updated_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id_enquete)',
      'FOREIGN KEY (id_personne) REFERENCES personnes(id_personne) ON DELETE RESTRICT',
      'FOREIGN KEY (id_questionnaire) REFERENCES questionnaires(id_questionnaire) ON DELETE RESTRICT',
      'FOREIGN KEY (id_enqueteur) REFERENCES users(id_user) ON DELETE RESTRICT',
      'UNIQUE (id_personne, id_questionnaire) -- 1 réponse max par questionnaire',
    ],
  },
  {
    name: 'reponses',
    description: 'Données individuelles saisies (Nom, Prénom, Sexe, Date de naissance, Région, etc.)',
    columns: [
      { name: 'id_reponse', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'id_enquete', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'id_question', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'id_option', type: 'bigint', nullable: true, keyType: 'FK' },
      { name: 'valeur', type: 'text', nullable: true },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id_reponse)',
      'FOREIGN KEY (id_enquete) REFERENCES enquetes(id_enquete) ON DELETE CASCADE',
      'FOREIGN KEY (id_question) REFERENCES questions(id_question) ON DELETE RESTRICT',
      'FOREIGN KEY (id_option) REFERENCES options(id_option) ON DELETE RESTRICT',
      'UNIQUE (id_enquete, id_question)',
    ],
  },
  {
    name: 'notifications',
    description: 'Alertes et notifications système envoyées aux utilisateurs',
    columns: [
      { name: 'id_notification', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'id_user', type: 'bigint', nullable: false, keyType: 'FK' },
      { name: 'type', type: 'varchar', nullable: false, check: "type IN ('NOUVELLE_ENQUETE', 'QUESTIONNAIRE_PUBLIE', 'SYNCHRONISATION', 'SYNCHRONISATION_ERREUR', 'DOUBLON_DETECTE', 'ENQUETE_VALIDEE', 'ENQUETE_REJETEE', 'SYSTEME')" },
      { name: 'titre', type: 'varchar', nullable: false },
      { name: 'message', type: 'text', nullable: false },
      { name: 'id_enquete', type: 'bigint', nullable: true, keyType: 'FK' },
      { name: 'id_questionnaire', type: 'bigint', nullable: true, keyType: 'FK' },
      { name: 'lu', type: 'boolean', nullable: false, defaultVal: 'false' },
      { name: 'lu_at', type: 'timestamptz', nullable: true },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id_notification)',
      'FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE',
      'FOREIGN KEY (id_enquete) REFERENCES enquetes(id_enquete) ON DELETE CASCADE',
      'FOREIGN KEY (id_questionnaire) REFERENCES questionnaires(id_questionnaire) ON DELETE CASCADE',
    ],
  },
  {
    name: 'smtp_settings',
    description: 'Configuration persistante du serveur SMTP Gmail et adresses d\'expédition',
    columns: [
      { name: 'id', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'preset', type: 'varchar', nullable: false, defaultVal: "'gmail'" },
      { name: 'host', type: 'varchar', nullable: false, defaultVal: "'smtp.gmail.com'" },
      { name: 'port', type: 'int', nullable: false, defaultVal: '465' },
      { name: 'secure', type: 'boolean', nullable: false, defaultVal: 'true' },
      { name: 'user_email', type: 'varchar', nullable: false },
      { name: 'app_password', type: 'varchar', nullable: false },
      { name: 'from_name', type: 'varchar', nullable: true, defaultVal: "'Orion SARL'" },
      { name: 'from_email', type: 'varchar', nullable: true, defaultVal: "'raharinirinajuvance2611@gmail.com'" },
      { name: 'is_active', type: 'boolean', nullable: true, defaultVal: 'true' },
      { name: 'updated_at', type: 'timestamptz', nullable: true, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id)',
      'INDEX idx_smtp_settings_user (user_email)',
    ],
  },
  {
    name: 'otp_verification_codes',
    description: 'Historique des codes de vérification OTP envoyés par Gmail SMTP',
    columns: [
      { name: 'id', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'email', type: 'varchar', nullable: false },
      { name: 'code_hash', type: 'varchar', nullable: false },
      { name: 'created_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'expires_at', type: 'timestamptz', nullable: false },
      { name: 'is_verified', type: 'boolean', nullable: false, defaultVal: 'false' },
      { name: 'delivery_status', type: 'varchar', nullable: true, defaultVal: "'SENT'" },
    ],
    constraints: [
      'PRIMARY KEY (id)',
      'INDEX idx_otp_email_verified (email, is_verified)',
    ],
  },
  {
    name: 'smtp_email_logs',
    description: 'Journaux et historique d\'expédition des e-mails en temps réel',
    columns: [
      { name: 'id', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'to_email', type: 'varchar', nullable: false },
      { name: 'subject', type: 'varchar', nullable: false },
      { name: 'sent_at', type: 'timestamptz', nullable: false, defaultVal: 'now()' },
      { name: 'status', type: 'varchar', nullable: false },
      { name: 'message_id', type: 'varchar', nullable: true },
      { name: 'error_details', type: 'text', nullable: true },
    ],
    constraints: [
      'PRIMARY KEY (id)',
      'INDEX idx_smtp_logs_to (to_email)',
    ],
  },
  {
    name: 'supabase_settings',
    description: 'Configuration persistante de la connexion Supabase (Domaine et Clé API)',
    columns: [
      { name: 'id', type: 'bigint', nullable: false, defaultVal: 'IDENTITY', keyType: 'PK' },
      { name: 'project_url', type: 'varchar(500)', nullable: false },
      { name: 'api_key', type: 'text', nullable: false },
      { name: 'is_active', type: 'boolean', nullable: true, defaultVal: 'true' },
      { name: 'updated_at', type: 'timestamptz', nullable: true, defaultVal: 'now()' },
    ],
    constraints: [
      'PRIMARY KEY (id)',
    ],
  },
];

export const SchemaView: React.FC = () => {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeViewTab, setActiveViewTab] = useState<'tables' | 'sql'>('tables');
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  const handleCopy = () => {
    navigator.clipboard.writeText(OFFICIAL_SQL_SCHEMA);
    setCopied(true);
    showToast({
      type: 'success',
      title: 'Script SQL copié !',
      message: 'Le schéma Supabase complet a été copié dans votre presse-papier.',
    });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([OFFICIAL_SQL_SCHEMA], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'orion_schema_complete.sql');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast({
      type: 'info',
      title: 'Téléchargement démarré',
      message: 'Fichier orion_schema_complete.sql prêt pour exécution.',
    });
  };

  const filteredTables = TABLE_DEFINITIONS.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.columns.some((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div id="schema-view-root" className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* HEADER SECTION */}
      <div className="bg-white dark:bg-[#242526] rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] p-6 shadow-[0_1px_2px_rgba(0,0,0,0.06)] relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-blue-50/30 rounded-full blur-2xl pointer-events-none opacity-60" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-[#1877F2]/10 text-[#1877F2] rounded-xl shrink-0 mt-1">
              <Database className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-[#050505] dark:text-[#E4E6EB] tracking-tight">
                  Schéma Supabase / PostgreSQL
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  Version Officielle
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-3xl">
                Structure complète de la base de données relationnelle ORION Enquêtes de Terrain.
                Conforme avec clés primaires, clés étrangères, contraintes d’unicité et vérifications d’intégrité.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="copy-sql-btn"
              type="button"
              onClick={handleCopy}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all shadow-xs cursor-pointer ${
                copied
                  ? 'bg-emerald-600 text-white shadow-emerald-200'
                  : 'bg-[#1877F2] hover:bg-[#166FE5] text-white shadow-blue-200'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copié !' : 'Copier le script SQL'}</span>
            </button>

            <button
              id="download-sql-btn"
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm bg-[#E4E6EB] hover:bg-[#D8DADF] dark:bg-[#3A3B3C] dark:hover:bg-[#4E4F50] text-[#050505] dark:text-[#E4E6EB] border border-[#CED0D4]/70 dark:border-[#393A3B] transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600 dark:text-slate-300" />
              <span>Télécharger .sql</span>
            </button>
          </div>
        </div>

        {/* STATS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-[#CED0D4]/60 dark:border-[#393A3B]">
          <div className="bg-[#E4E6EB]/50 dark:bg-[#3A3B3C] p-3.5 rounded-xl border border-[#CED0D4]/60 dark:border-[#393A3B]">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tables Métier</span>
            <div className="text-xl font-bold text-[#050505] dark:text-[#E4E6EB] mt-0.5">8 Tables</div>
          </div>
          <div className="bg-[#E4E6EB]/50 dark:bg-[#3A3B3C] p-3.5 rounded-xl border border-[#CED0D4]/60 dark:border-[#393A3B]">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Moteur SQL</span>
            <div className="text-xl font-bold text-[#050505] dark:text-[#E4E6EB] mt-0.5">PostgreSQL 15+</div>
          </div>
          <div className="bg-[#E4E6EB]/50 dark:bg-[#3A3B3C] p-3.5 rounded-xl border border-[#CED0D4]/60 dark:border-[#393A3B]">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Clés Étrangères</span>
            <div className="text-xl font-bold text-[#1877F2] dark:text-sky-400 mt-0.5">12 Relations</div>
          </div>
          <div className="bg-[#E4E6EB]/50 dark:bg-[#3A3B3C] p-3.5 rounded-xl border border-[#CED0D4]/60 dark:border-[#393A3B]">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Intégrité Referentielle</span>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">CASCADE & RESTRICT</div>
          </div>
        </div>
      </div>

      {/* VIEW TABS & SEARCH */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveViewTab('tables')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all flex-1 sm:flex-initial cursor-pointer ${
              activeViewTab === 'tables'
                ? 'bg-white text-[#1F4E79] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <TableIcon className="w-4 h-4" />
            <span>Vue Dictionnaire de Tables</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveViewTab('sql')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all flex-1 sm:flex-initial cursor-pointer ${
              activeViewTab === 'sql'
                ? 'bg-white text-[#1F4E79] shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Code2 className="w-4 h-4" />
            <span>Code SQL Complet</span>
          </button>
        </div>

        {activeViewTab === 'tables' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Rechercher une table ou colonne..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79] focus:border-transparent transition-all"
            />
          </div>
        )}
      </div>

      {/* MAIN TAB CONTENT */}
      {activeViewTab === 'tables' ? (
        <div className="space-y-6">
          {filteredTables.map((table) => (
            <div
              key={table.name}
              id={`schema-table-${table.name}`}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden transition-all hover:border-slate-300"
            >
              {/* Table Header */}
              <div className="bg-slate-50/80 px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white rounded-lg border border-slate-200 text-[#1F4E79] font-mono font-bold text-sm">
                    public.{table.name}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <span>{table.name.toUpperCase()}</span>
                      <span className="text-xs font-mono font-normal text-slate-500">
                        ({table.columns.length} colonnes)
                      </span>
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">{table.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-[11px] font-mono px-2.5 py-1 bg-blue-50 text-[#1F4E79] rounded-md border border-blue-100 font-semibold">
                    BIGINT IDENTITY
                  </span>
                </div>
              </div>

              {/* Table Column Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/60 border-b border-slate-200 text-slate-600 uppercase text-[10px] tracking-wider font-semibold">
                      <th className="py-2.5 px-4">Colonne</th>
                      <th className="py-2.5 px-4">Type PostgreSQL</th>
                      <th className="py-2.5 px-4">Rôle / Clé</th>
                      <th className="py-2.5 px-4">Nullabilité</th>
                      <th className="py-2.5 px-4">Valeur par défaut</th>
                      <th className="py-2.5 px-4">Contrainte / Check</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[12px]">
                    {table.columns.map((col) => (
                      <tr key={col.name} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-2.5 px-4 font-bold text-slate-900 flex items-center gap-1.5">
                          {col.keyType === 'PK' && <Key className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                          {col.keyType === 'FK' && <Layers className="w-3.5 h-3.5 text-blue-500 shrink-0" />}
                          {col.keyType === 'UQ' && <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />}
                          <span>{col.name}</span>
                        </td>
                        <td className="py-2.5 px-4 text-blue-700 font-medium">{col.type}</td>
                        <td className="py-2.5 px-4">
                          {col.keyType === 'PK' && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                              PRIMARY KEY
                            </span>
                          )}
                          {col.keyType === 'FK' && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                              FOREIGN KEY
                            </span>
                          )}
                          {col.keyType === 'UQ' && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                              UNIQUE
                            </span>
                          )}
                          {!col.keyType && <span className="text-slate-400 font-sans text-xs">-</span>}
                        </td>
                        <td className="py-2.5 px-4 font-sans">
                          {col.nullable ? (
                            <span className="text-slate-500">NULL</span>
                          ) : (
                            <span className="font-semibold text-rose-600">NOT NULL</span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600">
                          {col.defaultVal ? <code>{col.defaultVal}</code> : <span className="text-slate-300">-</span>}
                        </td>
                        <td className="py-2.5 px-4 text-slate-500 font-sans text-xs">
                          {col.check ? (
                            <span className="px-1.5 py-0.5 bg-purple-50 text-purple-700 rounded border border-purple-100 font-mono text-[10px]">
                              {col.check}
                            </span>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Constraints Footer */}
              <div className="bg-slate-50/50 px-6 py-3 border-t border-slate-100 text-xs text-slate-600 flex flex-wrap gap-2 items-center">
                <span className="font-bold text-slate-700 font-sans">Contraintes d’intégrité :</span>
                {table.constraints.map((c, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-white rounded border border-slate-200 font-mono text-[11px] text-slate-700"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* RAW SQL CODE VIEW */
        <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="bg-slate-950 px-6 py-3.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-xs font-mono text-slate-400 ml-2">orion_schema_complete.sql</span>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié !' : 'Copier tout'}</span>
            </button>
          </div>

          <pre className="p-6 text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed max-h-[700px]">
            <code>{OFFICIAL_SQL_SCHEMA}</code>
          </pre>
        </div>
      )}
    </div>
  );
};
