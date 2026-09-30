// =========================================================================
// SCHEMA DEFINITION STRICTLY MATCHING SUPABASE SQL DATABASE
// =========================================================================

export type UserRole = 'ADMIN' | 'ENQUETEUR';
export type UserStatut = 'ACTIF' | 'INACTIF';

// Table public.users
export interface User {
  id_user: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string | null;
  mot_de_passe?: string | null;
  role: UserRole;
  statut: UserStatut;
  photo?: string | null;
  photo_url?: string | null;
  created_at: string;
  updated_at: string;
  // Aliases / helpers
  id?: string | number;
  is_active?: boolean;
  last_login?: string;
}

// Table public.questionnaires
export type QuestionnaireStatus =
  | 'BROUILLON'
  | 'PUBLIE'
  | 'ARCHIVE'
  | 'Brouillon'
  | 'Publié'
  | 'Archivé'
  | 'ACTIF';

export function normalizeQuestionnaireStatus(
  status?: string | null
): 'BROUILLON' | 'PUBLIE' | 'ARCHIVE' {
  if (!status) return 'BROUILLON';
  const s = status.toUpperCase().trim();
  if (s === 'PUBLIE' || s === 'PUBLIÉ' || s === 'ACTIF') return 'PUBLIE';
  if (s === 'ARCHIVE' || s === 'ARCHIVÉ') return 'ARCHIVE';
  return 'BROUILLON';
}

export function getQuestionnaireStatusDisplay(
  status?: string | null
): 'Publié' | 'Brouillon' | 'Archivé' {
  const norm = normalizeQuestionnaireStatus(status);
  if (norm === 'PUBLIE') return 'Publié';
  if (norm === 'ARCHIVE') return 'Archivé';
  return 'Brouillon';
}

export function cleanQuestionLibelle(libelle?: string | null): string {
  if (!libelle) return '';
  return libelle
    .replace(/\s*\[PHOTO\]/gi, '')
    .replace(/\s*\[AUDIO\]/gi, '')
    .replace(/\s*\[VIDEO\]/gi, '')
    .replace(/\s*\[VIDÉO\]/gi, '')
    .trim();
}

export function normalizeQuestionType(
  t?: string | null,
  libelle?: string | null
): 'TEXTE' | 'NOMBRE' | 'DATE' | 'CHOIX_UNIQUE' | 'CHOIX_MULTIPLE' | 'PHOTO' | 'AUDIO' | 'VIDEO' {
  if (libelle) {
    const lbl = libelle.toLowerCase();
    if (lbl.includes('[photo]') || lbl.includes('📸') || lbl.includes('(photo)') || lbl.includes('maka sary')) return 'PHOTO';
    if (lbl.includes('[audio]') || lbl.includes('🎙️') || lbl.includes('(audio)') || lbl.includes('(voix)') || lbl.includes('maka feo')) return 'AUDIO';
    if (lbl.includes('[video]') || lbl.includes('🎥') || lbl.includes('(video)') || lbl.includes('horonan-tsary')) return 'VIDEO';
  }
  if (!t) return 'TEXTE';
  const upper = t.toUpperCase().trim();
  if (upper === 'CHOIX_UNIQUE' || upper === 'CHOIX UNIQUE' || upper.includes('UNIQUE')) return 'CHOIX_UNIQUE';
  if (upper === 'CHOIX_MULTIPLE' || upper === 'CHOIX MULTIPLE' || upper.includes('MULTIPLE')) return 'CHOIX_MULTIPLE';
  if (upper === 'NOMBRE' || upper === 'NUMBER' || upper === 'CHIFFRE') return 'NOMBRE';
  if (upper === 'DATE') return 'DATE';
  if (upper === 'PHOTO' || upper.includes('SARY') || upper.includes('PHOTO') || upper.includes('IMAGE')) return 'PHOTO';
  if (upper === 'AUDIO' || upper.includes('FEO') || upper.includes('VOIX') || upper.includes('AUDIO') || upper.includes('VOICE')) return 'AUDIO';
  if (upper === 'VIDEO' || upper.includes('VIDEO') || upper.includes('VIDÉO')) return 'VIDEO';
  if (libelle) {
    const lbl = libelle.toLowerCase();
    if (lbl.includes('photo') || lbl.includes('sary')) return 'PHOTO';
    if (lbl.includes('audio') || lbl.includes('voix') || lbl.includes('feo')) return 'AUDIO';
    if (lbl.includes('video') || lbl.includes('vidéo')) return 'VIDEO';
  }
  return 'TEXTE';
}

export interface Questionnaire {
  id_questionnaire: number;
  titre: string;
  description: string | null;
  version: string;
  statut: QuestionnaireStatus;
  created_by: number;
  created_at?: string;
  updated_at?: string;
  // Computed & Relations
  id?: string;
  title?: string;
  status?: string;
  author?: User | null | string;
  author_name?: string;
  questions?: Question[];
  questionsCount?: number;
  enquetesCount?: number;
  code?: string;
  category?: string;
  targetRegions?: string[];
  sectionsCount?: number;
  reponsesCount?: number;
  offlineEnabled?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Table public.questions
export type QuestionType =
  | 'TEXTE'
  | 'NOMBRE'
  | 'DATE'
  | 'CHOIX_UNIQUE'
  | 'CHOIX_MULTIPLE'
  | 'PHOTO'
  | 'AUDIO'
  | 'VIDEO'
  | 'Texte'
  | 'Nombre'
  | 'Date'
  | 'Choix unique'
  | 'Choix multiple'
  | 'Texte long'
  | 'Photo'
  | 'Audio'
  | 'Vidéo'
  | 'Video';

// Table public.personnes
export interface Personne {
  id_personne: number;
  code_unique: string;
  created_at?: string;
  updated_at?: string;
}

export interface Question {
  id_question: number;
  id_questionnaire: number;
  libelle: string;
  type: QuestionType;
  obligatoire: boolean;
  ordre: number;
  est_code_unique?: boolean; // Indique si cette question correspond au code unique de la personne
  created_at?: string;
  updated_at?: string;
  options?: Option[];
  // Helpers
  id?: number | string;
  texte?: string;
  mediaConfig?: any;
}

// Table public.options
export interface Option {
  id_option: number;
  id_question: number;
  libelle: string;
  ordre: number;
  created_at?: string;
}

// Table public.enquetes
export type EnqueteStatut = 'EN_COURS' | 'TERMINEE' | 'VALIDEE' | 'REJETE';
export type EnqueteSyncStatus = 'EN_ATTENTE' | 'SYNCHRONISEE' | 'ERREUR' | 'ECHEC';

export interface Enquete {
  id_enquete: number;
  code_unique: string;
  id_personne?: number | string;
  id_questionnaire: number;
  id_enqueteur: number;
  date_enquete: string; // YYYY-MM-DD
  statut: EnqueteStatut;
  sync_status: EnqueteSyncStatus;
  created_at: string;
  updated_at: string;

  // Joined / computed data
  id?: string; // alias id_enquete
  questionnaires?: {
    id_questionnaire: number;
    titre: string;
    version: string;
  };
  users?: {
    id_user: number;
    nom: string;
    prenom: string;
    telephone?: string | null;
  };
  reponses?: Reponse[];

  // Formatted display helpers
  questionnaire_titre?: string;
  questionnaire_id?: string;
  enqueteur_nom?: string;
  enqueteur_telephone?: string;
  enqueteur_id?: string;
  device_name?: string;

  // Extracted respondent details for table display (derived from reponses)
  nom?: string;
  prenom?: string;
  cin?: string;
  sexe?: string;
  age?: number | string;
  date_naissance?: string;
  telephone?: string;
  adresse?: string;
  region?: string;
  district?: string;
  commune?: string;
  village?: string;
  latitude?: number | string;
  longitude?: number | string;
  observations?: string;
  photo_url?: string;
  has_photo?: boolean;
  audio_url?: string;
  has_audio?: boolean;
  audio_duration?: number;
  video_url?: string;

  // Real-time Duplicate detection metadata
  is_duplicate?: boolean;
  duplicate_reason?: string;
  duplicate_group_id?: string;
  duplicate_match_type?: string;

  // Multi-questionnaire metadata for same code_unique
  total_questionnaires_for_code?: number;
  questionnaires_titles_for_code?: string[];
  all_enquetes_for_code?: Enquete[];
}

export interface CodeUniqueGroup {
  code_unique: string;
  respondent_nom: string;
  respondent_prenom?: string;
  respondent_telephone?: string;
  respondent_region?: string;
  respondent_commune?: string;
  enquetes: Enquete[];
  questionnaires_count: number;
  total_answers_count: number;
  latest_date: string;
  sync_status: EnqueteSyncStatus;
}

// Table public.reponses
export interface Reponse {
  id_reponse: number;
  id_enquete: number | string;
  id_question: number;
  id_option?: number | null;
  valeur: string;
  created_at: string;

  // Joined question and option metadata
  questions?: {
    id_question: number;
    libelle: string;
    type: QuestionType;
    ordre: number;
  };
  options?: {
    id_option: number;
    libelle: string;
  } | null;

  question_libelle?: string;
  question_type?: QuestionType;
  type?: string;
  media_url?: string;
}

// Navigation Tabs matching the SQL database system and reference image tabs
export type NavTab =
  | 'dashboard'
  | 'enquetes'
  | 'questionnaires'
  | 'synchronisation'
  | 'utilisateurs'
  | 'rapports'
  | 'parametres'
  | 'doublons'
  | 'devices'
  | 'schema'
  | 'microsoft'
  | 'calls'
  | 'messages'
  | 'mails'
  | 'documents'
  | 'help';

export interface AuthCredentials {
  email: string;
  password: string;
  lastUpdated: string;
  hasCustomCredentials?: boolean;
  id_user?: number;
  nom?: string;
  prenom?: string;
  telephone?: string | null;
  role?: string;
  statut?: string;
  dbSynced?: boolean;
}

// Table public.notifications strictly matching the database schema and CHECK constraint
export type NotificationType =
  | 'NOUVELLE_ENQUETE'
  | 'QUESTIONNAIRE_PUBLIE'
  | 'SYNCHRONISATION'
  | 'SYNCHRONISATION_ERREUR'
  | 'DOUBLON_DETECTE'
  | 'ENQUETE_VALIDEE'
  | 'ENQUETE_REJETEE'
  | 'SYSTEME';

export function normalizeNotificationType(type?: string | null): NotificationType {
  if (!type) return 'NOUVELLE_ENQUETE';
  const t = type.toUpperCase().trim();
  if (
    t === 'NOUVELLE_ENQUETE' ||
    t === 'NOUVELLE_REPONSE' ||
    t === 'ENQUETE' ||
    t === 'ENQUETE_SYNCHRONISEE' ||
    t === 'ENQUETE_CREEE' ||
    t === 'NOUVELLE_COLLECTE'
  ) {
    return 'NOUVELLE_ENQUETE';
  }
  if (t === 'QUESTIONNAIRE_PUBLIE' || t === 'QUESTIONNAIRE') return 'QUESTIONNAIRE_PUBLIE';
  if (t === 'SYNCHRONISATION' || t === 'SYNC') return 'SYNCHRONISATION';
  if (t === 'SYNCHRONISATION_ERREUR' || t === 'SYNC_ERROR' || t === 'ERREUR') return 'SYNCHRONISATION_ERREUR';
  if (t === 'DOUBLON_DETECTE' || t === 'DOUBLON') return 'DOUBLON_DETECTE';
  if (t === 'ENQUETE_VALIDEE' || t === 'VALIDEE') return 'ENQUETE_VALIDEE';
  if (t === 'ENQUETE_REJETEE' || t === 'REJETEE') return 'ENQUETE_REJETEE';
  if (t === 'SYSTEME') return 'SYSTEME';
  return 'NOUVELLE_ENQUETE';
}

export interface NotificationItem {
  id_notification: number;
  id_user: number;
  titre: string;
  message: string;
  type: NotificationType;
  lu: boolean;
  lu_at?: string | null;
  id_enquete?: number | null;
  id_questionnaire?: number | null;
  created_at: string;
  updated_at?: string;

  // UI helpers & joined survey metadata
  id?: string | number;
  title?: string;
  read?: boolean;
  timestamp?: string;
  linkTab?: NavTab;
  enquete_code?: string;
  enqueteur_nom?: string;
  questionnaire_titre?: string;
  respondent_nom?: string;
  sync_status?: string;
  answers_count?: number;
}

export type AppNotification = NotificationItem;

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title?: string;
  message: string;
  duration?: number;
}

export interface AppSettings {
  autoSyncIntervalMinutes: number;
  requireGps: boolean;
  requirePhone: boolean;
  requireObservations: boolean;
  requireBirthDate: boolean;
  apiEndpoint: string;
  offlineQueueLimit: number;
  allowOfflineEdits: boolean;
  encryptionEnabled: boolean;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  enquete_id: string;
  respondent_name: string;
  enqueteur_name: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  details: string;
  retryCount: number;
}
