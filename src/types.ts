export type UserRole = 'ADMIN' | 'ENQUETEUR';

export interface AuthCredentials {
  email: string;
  password: string;
  lastUpdated: string;
  hasCustomCredentials?: boolean;
}

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  role: UserRole;
  is_active: boolean;
  last_login: string;
  created_at: string;
  updated_at: string;
  enquetes_count?: number;
  avatar_color?: string;
}

export type Sexe = 'M' | 'F';
export type SyncStatus = 'SYNCHRONISEE' | 'EN_ATTENTE' | 'ECHEC';

export interface Enquete {
  id: string; // e.g. ENQ-2458
  enqueteur_id: string;
  enqueteur_nom: string;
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
  date_enquete: string;
  observations: string;
  sync_status: SyncStatus;
  created_at: string;
  updated_at: string;
  gps_coordinates?: {
    lat: number;
    lng: number;
  };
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

export type NavTab = 
  | 'dashboard'
  | 'enquetes'
  | 'synchronisation'
  | 'doublons'
  | 'utilisateurs'
  | 'devices'
  | 'rapports'
  | 'parametres';
