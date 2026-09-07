export type UserRole = 'ADMIN' | 'ENQUETEUR' | 'Admin' | 'Enquêteur';
export type UserStatus = 'Actif' | 'Inactif';

export interface AuthCredentials {
  email: string;
  password: string;
  lastUpdated: string;
  hasCustomCredentials?: boolean;
}

// Table 1: UTILISATEUR
export interface User {
  id: string; // e.g. 'usr-001'
  id_utilisateur?: number; // int as per spec
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  mot_de_passe?: string;
  role: UserRole; // 'Admin' | 'Enquêteur' | 'ADMIN' | 'ENQUETEUR'
  statut?: UserStatus; // 'Actif' | 'Inactif'
  is_active: boolean;
  last_login: string;
  created_at: string;
  updated_at: string;
  enquetes_count?: number;
  avatar_color?: string;
}

export type Sexe = 'M' | 'F';
export type SyncStatus = 'SYNCHRONISEE' | 'EN_ATTENTE' | 'ECHEC' | 'Synchronisée' | 'En attente' | 'Erreur';

// Table 4: OPTION
export interface Option {
  id_option: number;
  id_question: number;
  libelle: string;
  ordre: number;
}

// Table 3: QUESTION
export type QuestionType =
  | 'Texte'
  | 'Texte long'
  | 'Nombre'
  | 'Date'
  | 'Choix unique'
  | 'Choix multiple'
  | 'Photo'
  | 'Audio';

export interface Question {
  id_question: number;
  id_questionnaire: number;
  libelle: string;
  type: QuestionType;
  obligatoire: boolean;
  ordre: number;
  options?: Option[];
  placeholder?: string;
  mediaConfig?: {
    maxDurationSeconds?: number; // e.g. 60 or 120s
    allowGallery?: boolean;
    highResolution?: boolean;
    compressionQuality?: string;
  };
}

// Table 6: REPONSE
export interface Reponse {
  id_reponse: number;
  id_enquete: number | string;
  id_question: number | string;
  question_libelle?: string;
  valeur: string;
  type?: QuestionType | string;
  media_url?: string;
  created_at: string;
}

// Table 5: ENQUETE
export interface Enquete {
  id: string; // e.g. ENQ-2458
  id_enquete?: number; // int as per spec
  code_unique?: string; // string as per spec
  id_questionnaire?: number; // int as per spec
  questionnaire_id?: string; // e.g. 'QST-2026-01'
  questionnaire_titre?: string; // e.g. 'Enquête Terrain 2026'
  id_enqueteur?: number; // int as per spec
  enqueteur_id: string;
  enqueteur_nom: string;
  enqueteur_telephone?: string;
  nom: string;
  prenom: string;
  sexe: Sexe;
  date_naissance: string;
  age: number;
  telephone: string;
  adresse: string;
  region: string;
  district: string;
  commune: string;
  village: string;
  date_enquete: string; // date
  observations: string;
  statut?: string; // string as per spec
  sync_status: SyncStatus; // 'En attente' | 'Synchronisée' | 'Erreur'
  created_at: string; // datetime
  updated_at: string;
  gps_coordinates?: {
    lat: number;
    lng: number;
  };
  reponses?: Reponse[]; // related Table REPONSE
  photo_url?: string;
  audio_url?: string;
  audio_duration?: number;
  device_name?: string;
}

export type SyncAction = 'INSERT' | 'UPDATE' | 'DELETE';
export type SyncLogStatus = 'SUCCESS' | 'FAILED' | 'PENDING';

export interface SyncLog {
  id: string;
  enquete_id: string;
  enquete_nom: string;
  enqueteur_id: string;
  enqueteur_nom: string;
  device_id: string;
  device_name: string;
  action: SyncAction;
  status: SyncLogStatus;
  message: string;
  retry_count: number;
  synced_at: string;
}

export type DevicePlatform = 'Android' | 'iOS';
export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'SYNCING';

export interface Device {
  id: string;
  user_id: string;
  user_nom: string;
  device_id: string; // IMEI or UUID
  device_name: string;
  platform: DevicePlatform;
  app_version: string;
  battery_level: number;
  status: DeviceStatus;
  last_sync: string;
  created_at: string;
}

export type DuplicateStatus = 'PENDING' | 'RESOLVED' | 'VALID';

export interface DuplicateReport {
  id: string;
  enquete_id_1: string;
  enquete_id_2: string;
  reason: string;
  status: DuplicateStatus;
  confidence_score: number; // e.g. 95%
  resolved_by?: string;
  detected_at: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  type: 'sync' | 'duplicate' | 'user' | 'system';
  read: boolean;
  linkTab?: string;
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

export interface QuestionnaireQuestion {
  id: string;
  id_question?: number;
  type: 'text' | 'number' | 'select' | 'radio' | 'checkbox' | 'date' | 'gps' | 'photo' | 'textarea' | QuestionType;
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  optionsList?: Option[];
  hint?: string;
  defaultValue?: string | number;
  ordre?: number;
}

export interface QuestionnaireSection {
  id: string;
  title: string;
  description?: string;
  questions: QuestionnaireQuestion[];
}

// Table 2: QUESTIONNAIRE
export type QuestionnaireStatus = 'Brouillon' | 'Publié' | 'Archivé' | 'ACTIF' | 'BROUILLON' | 'ARCHIVE';

export interface Questionnaire {
  id: string; // e.g. QST-2025-01
  id_questionnaire?: number; // int as per spec
  titre?: string; // string as per spec
  title?: string; // alias
  description: string;
  version: string;
  statut?: QuestionnaireStatus; // 'Brouillon' | 'Publié' | 'Archivé'
  status?: 'ACTIF' | 'BROUILLON' | 'ARCHIVE'; // alias
  created_by?: number; // int as per spec
  code: string;
  category: string;
  targetRegions: string[];
  sectionsCount: number;
  questionsCount: number;
  reponsesCount: number;
  offlineEnabled: boolean;
  author: string;
  createdAt: string;
  updatedAt: string;
  sections?: QuestionnaireSection[];
  questions?: Question[];
}

// =========================================================================
// TYPES STRICTS ISSUS DIRECTEMENT DU CAHIER DES CHARGES DU PROJET
// =========================================================================

export interface UTILISATEUR {
  id_utilisateur: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  mot_de_passe: string;
  role: 'Admin' | 'Enquêteur';
  statut: 'Actif' | 'Inactif';
}

export interface QUESTIONNAIRE {
  id_questionnaire: number;
  titre: string;
  description: string;
  version: string;
  statut: 'Brouillon' | 'Publié' | 'Archivé';
  created_by: number;
}

export interface QUESTION {
  id_question: number;
  id_questionnaire: number;
  libelle: string;
  type: 'Texte' | 'Texte long' | 'Nombre' | 'Date' | 'Choix unique' | 'Choix multiple';
  obligatoire: boolean;
  ordre: number;
}

export interface OPTION {
  id_option: number;
  id_question: number;
  libelle: string;
  ordre: number;
}

export interface ENQUETE {
  id_enquete: number;
  code_unique: string;
  id_questionnaire: number;
  id_enqueteur: number;
  date_enquete: string;
  statut: string;
  sync_status: 'En attente' | 'Synchronisée' | 'Erreur';
  created_at: string;
}

export interface REPONSE {
  id_reponse: number;
  id_enquete: number;
  id_question: number;
  valeur: string;
  created_at: string;
}

export type NavTab = 
  | 'dashboard'
  | 'enquetes'
  | 'questionnaires'
  | 'synchronisation'
  | 'doublons'
  | 'utilisateurs'
  | 'devices'
  | 'rapports'
  | 'schema'
  | 'parametres';
