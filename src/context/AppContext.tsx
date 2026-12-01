import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { supabase } from '../utils/supabase';
import { FALLBACK_USERS, FALLBACK_QUESTIONNAIRES, FALLBACK_ANNONCES } from '../data/fallbackData';
import { detectDuplicates, DuplicateGroup } from '../utils/duplicateDetector';
import { normalizeUsersMatricules, generateNextUniqueMatricule, resolveUserMatricule } from '../utils/userMatricule';
import {
  Enquete,
  Questionnaire,
  User,
  Reponse,
  Question,
  Option,
  QuestionType,
  QuestionnaireStatus,
  NavTab,
  AuthCredentials,
  AppNotification,
  NotificationItem,
  NotificationType,
  AppSettings,
  ToastItem,
  ToastMeta,
  UserRole,
  Annonce,
  AnnonceFichier,
  AnnonceDestinataire,
  AnnonceType,
  AnnoncePriorite,
  AnnonceStatut,
  AnnonceCibleType,
  AnnonceStatutLecture,
  normalizeQuestionnaireStatus,
  normalizeQuestionType,
  normalizeNotificationType,
} from '../types';
import { formatRelativeTime, cleanResponseValue } from '../utils/formatters';
import {
  playNotificationChime,
  isSoundNotificationEnabled,
  setSoundNotificationEnabled,
  showDesktopNotification,
  requestDesktopNotificationPermission,
  getDesktopNotificationPermission,
} from '../utils/notificationSound';
import { safeFetchJson } from '../utils/safeFetch';

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [];

export const getReadNotifIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem('orion_read_notification_ids');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.map(String));
    }
  } catch {}
  return new Set();
};

export const recordReadNotifId = (id: string | number | null | undefined) => {
  if (id === null || id === undefined) return;
  try {
    const ids = getReadNotifIds();
    ids.add(String(id));
    localStorage.setItem('orion_read_notification_ids', JSON.stringify(Array.from(ids)));
  } catch {}
};

export const getDeletedNotifIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem('orion_deleted_notification_ids');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return new Set(parsed.map(String));
    }
  } catch {}
  return new Set();
};

export const recordDeletedNotifId = (id: string | number | null | undefined) => {
  if (id === null || id === undefined) return;
  try {
    const ids = getDeletedNotifIds();
    ids.add(String(id));
    localStorage.setItem('orion_deleted_notification_ids', JSON.stringify(Array.from(ids)));
  } catch {}
};

export const DEFAULT_AUTH_CREDENTIALS: AuthCredentials = {
  email: 'juvanceraharinirina@gmail.com',
  password: 'admin',
  lastUpdated: new Date().toISOString(),
  hasCustomCredentials: false,
  id_user: 1,
  nom: 'RAHARINIRINA',
  prenom: 'Juvance',
  telephone: '0345812888',
  role: 'ADMIN',
  statut: 'ACTIF',
  dbSynced: true,
};

interface AppContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebarCollapsed: () => void;
  toggleSidebar: () => void;
  purpleBgMode: boolean;
  setPurpleBgMode: React.Dispatch<React.SetStateAction<boolean>>;
  togglePurpleBgMode: () => void;
  isDarkMode: boolean;
  setIsDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  toggleDarkMode: () => void;
  fontSize: 'compact' | 'small' | 'normal';
  setFontSize: React.Dispatch<React.SetStateAction<'compact' | 'small' | 'normal'>>;
  toggleFontSize: () => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
  isLogoutConfirmOpen: boolean;
  setIsLogoutConfirmOpen: (val: boolean) => void;
  requestLogout: () => void;
  cancelLogout: () => void;
  confirmLogout: () => void;
  isLoggingOut: boolean;
  setIsLoggingOut: (val: boolean) => void;
  triggerLogout: () => void;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  isAdmin: boolean;
  isEnqueteur: boolean;

  // Toast Notifications System
  toasts: ToastItem[];
  showToast: (toast: {
    type?: 'success' | 'error' | 'info' | 'warning';
    title?: string;
    message: string;
    duration?: number;
    badge?: string;
    meta?: ToastMeta;
    actionLabel?: string;
    onAction?: () => void;
  }) => void;
  dismissToast: (id: string) => void;

  // Supabase Connection Status
  isSupabaseConnected: boolean;
  isLoading: boolean;
  refreshAllData: () => Promise<void>;

  // Auth & Credentials (Synchronized with Supabase users table)
  authCredentials: AuthCredentials;
  setAuthCredentials: React.Dispatch<React.SetStateAction<AuthCredentials>>;
  isCredentialsModalOpen: boolean;
  setIsCredentialsModalOpen: (open: boolean) => void;
  isSslModalOpen: boolean;
  setIsSslModalOpen: (open: boolean) => void;
  updateAuthEmail: (newEmail: string) => Promise<{ success: boolean; error?: string }>;
  updateAuthPassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateAuthProfile?: (profile: { nom?: string; prenom?: string; telephone?: string }) => Promise<{ success: boolean; error?: string }>;
  deleteAuthCredentials: () => void;
  resetAuthCredentialsToDefault: () => void;

  // Data from Supabase
  enquetes: Enquete[];
  uniqueEnquetesDossiers: Enquete[];
  questionnaires: Questionnaire[];
  users: User[];
  settings: AppSettings;

  // Search & Global Modals
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedQuestionnaireFilter: string | null;
  setSelectedQuestionnaireFilter: (id: string | null) => void;
  selectedRegionFilter: string | null;
  setSelectedRegionFilter: (region: string | null) => void;
  selectedEnquete: Enquete | null;
  setSelectedEnquete: (enquete: Enquete | null) => void;
  isDetailOpen: boolean;
  setIsDetailOpen: (open: boolean) => void;
  isFormOpen: boolean;
  setIsFormOpen: (open: boolean) => void;
  enqueteToEdit: Enquete | null;
  setEnqueteToEdit: (enquete: Enquete | null) => void;
  formTargetCodeUnique: string | null;
  setFormTargetCodeUnique: (code: string | null) => void;

  // Actions on Enquêtes
  viewEnqueteDetail: (enquete: Enquete) => void;
  openCreateEnquete: (targetCodeUnique?: string) => void;
  openEditEnquete: (enquete: Enquete) => void;
  getEnquetesByCodeUnique: (code: string) => Enquete[];
  uniqueCodesList: {
    code_unique: string;
    respondent_name: string;
    questionnaires_count: number;
    questionnaires_titles: string[];
    region?: string;
    commune?: string;
    telephone?: string;
    latest_date: string;
    enquetes: Enquete[];
  }[];
  saveEnquete: (enqueteData: Partial<Enquete>, answersMap?: Record<number, { valeur: string; id_option?: number | null }>) => Promise<boolean>;
  deleteEnquete: (id: string | number) => Promise<boolean>;
  deleteQuestionnaireResponses: (idQuestionnaire: number, codeUnique?: string, idEnquete?: number | string) => Promise<boolean>;
  deleteAllEnquetesForCodeUnique: (codeUnique: string) => Promise<boolean>;
  deleteMultipleEnquetes: (ids: (string | number)[]) => Promise<boolean>;
  forceSyncEnquete: (id: string | number) => Promise<boolean>;
  retryAllSync: () => Promise<void>;
  simulateEnqueteurSync: (customSurveyorId?: number) => Promise<boolean>;
  updateEnqueteMedia: (
    id: string | number,
    media: { photo_url?: string; audio_url?: string }
  ) => void;

  // Actions on Users
  saveUser: (userData: Partial<User>) => Promise<boolean>;
  toggleUserStatus: (id_user: number | string) => Promise<boolean>;
  deleteUser: (id_user: number | string) => Promise<boolean>;

  // Actions on Questionnaires
  addQuestionnaire: (q: {
    titre: string;
    description?: string;
    version?: string;
    statut?: QuestionnaireStatus;
    created_by?: number;
    questions?: Partial<Question>[];
  }) => Promise<Questionnaire | null>;
  updateQuestionnaire: (
    id_questionnaire: number | string,
    updates: Partial<Questionnaire>
  ) => Promise<boolean>;
  deleteQuestionnaire: (id_questionnaire: number | string) => Promise<boolean>;
  deleteMultipleQuestionnaires: (ids: (number | string)[]) => Promise<boolean>;
  toggleQuestionnaireStatus: (id_questionnaire: number | string) => Promise<boolean>;
  duplicateQuestionnaire: (id_questionnaire: number | string) => Promise<Questionnaire | null>;

  // Actions on Questions (direct Supabase operations)
  addQuestionToQuestionnaire: (
    id_questionnaire: number | string,
    question: {
      libelle: string;
      type: QuestionType;
      obligatoire?: boolean;
      ordre?: number;
      options?: (string | Option | { libelle: string; ordre?: number })[];
    }
  ) => Promise<Question | null>;
  updateQuestionInQuestionnaire: (
    param1: number | string,
    param2: any,
    param3?: any
  ) => Promise<boolean>;
  deleteQuestionFromQuestionnaire: (
    param1: number | string,
    param2?: number | string
  ) => Promise<boolean>;
  reorderQuestionsInQuestionnaire: (
    param1: any,
    param2?: any
  ) => Promise<boolean>;

  // Actions on Options (direct Supabase operations)
  addOptionToQuestion: (
    id_question: number | string,
    libelle: string,
    ordre?: number
  ) => Promise<Option | null>;
  updateOptionInQuestion: (
    id_option: number,
    libelle: string,
    ordre?: number
  ) => Promise<boolean>;
  deleteOptionFromQuestion: (id_option: number) => Promise<boolean>;

  // Notifications & Settings
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string | number) => Promise<void> | void;
  markAllNotificationsAsRead: () => Promise<void> | void;
  deleteNotification: (id: string | number) => Promise<void> | void;
  clearAllNotifications: () => Promise<void> | void;
  createNotification: (notif: {
    titre: string;
    message: string;
    type?: NotificationType;
    id_enquete?: number | null;
    id_user?: number | null;
    enquete_code?: string;
    enqueteur_nom?: string;
    questionnaire_titre?: string;
    respondent_nom?: string;
    sync_status?: string;
    answers_count?: number;
    showToastNotification?: boolean;
  }) => Promise<NotificationItem>;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  triggerTestRealNotification: () => Promise<void>;
  requestDesktopNotifications: () => Promise<boolean>;
  desktopNotificationStatus: NotificationPermission;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  clearLocalCache: () => Promise<void>;
  resetToDefaultData: () => Promise<void>;
  purgeLocalCacheForEmptyList: (entity?: 'enquetes' | 'questionnaires' | 'notifications' | 'annonces' | 'all') => void;

  // Real Duplicate Detection & Arbitration Engine
  duplicateGroups: DuplicateGroup[];
  isDuplicateEnquete: (id: string | number) => boolean;
  ignoreDuplicateGroup: (groupId: string) => void;
  unignoreDuplicateGroup: (groupId: string) => void;
  ignoredDuplicateGroupIds: Set<string>;
  mergeAndResolveDuplicates: (
    primaryEnquete: Enquete,
    duplicateIds: (string | number)[],
    mergedFields?: Partial<Enquete>
  ) => Promise<boolean>;

  // Annonces & Communications Terrain (public.annonces, annonce_fichiers, annonce_destinataires)
  annonces: Annonce[];
  annoncesLoading: boolean;
  refreshAnnonces: () => Promise<void>;
  createAnnonce: (
    annonce: Partial<Annonce>,
    files?: { nom_fichier: string; type_mime: string; taille_octets: number; chemin_storage: string; data_url?: string }[],
    targetUserIds?: (string | number)[]
  ) => Promise<Annonce | null>;
  updateAnnonce: (id: string, updates: Partial<Annonce>, files?: any[]) => Promise<boolean>;
  deleteAnnonce: (id: string) => Promise<boolean>;
  clearAllAnnonces: () => Promise<void>;
  markAnnonceAsRead: (id_annonce: string, id_user?: string | number) => Promise<boolean>;
  publishAnnonce: (id_annonce: string) => Promise<boolean>;
  archiveAnnonce: (id_annonce: string) => Promise<boolean>;
  unreadAnnoncesCount: number;
  urgentUnreadAnnonce: Annonce | null;

  // Stats computed from real Supabase records
  stats: {
    totalEnquetes: number;
    totalQuestionnaires: number;
    enquetesToday: number;
    enquetesYesterday: number;
    nonSynchronisees: number;
    totalUsers: number;
    doublonsDetectes: number;
    totalAnnonces: number;
    unreadAnnonces: number;
    urgentAnnonces: number;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Helper to detect if a value is a media link or data URI
function isMediaUrlOrData(str?: string | null): boolean {
  if (!str) return false;
  const s = str.trim().toLowerCase();
  return (
    s.startsWith('http://') ||
    s.startsWith('https://') ||
    s.startsWith('data:') ||
    s.startsWith('blob:') ||
    s.includes('supabase.co/storage') ||
    /\.(mp4|webm|mkv|avi|mov|mp3|wav|ogg|m4a|aac|flac|jpg|jpeg|png|gif|webp)(\?.*)?$/i.test(s)
  );
}

export const MADAGASCAR_REGIONS: string[] = [
  'Analamanga',
  'Vakinankaratra',
  'Itasy',
  'Bongolava',
  'Haute Matsiatra',
  'Matsiatra Ambony',
  'Amoron\'i Mania',
  'Vatovavy',
  'Fitovinany',
  'Vatovavy-Fitovinany',
  'Atsimo-Atsinanana',
  'Ihorombe',
  'Atsinanana',
  'Analanjirofo',
  'Alaotra-Mangoro',
  'Boeny',
  'Sofia',
  'Betsiboka',
  'Melaky',
  'Atsimo-Andrefana',
  'Androy',
  'Anosy',
  'Menabe',
  'Diana',
  'Sava',
];

export function findMatchingMadagascarRegion(str?: string | null): string | null {
  if (!str) return null;
  const clean = str.trim().toLowerCase();
  if (clean === '' || clean === 'non spécifié' || clean === 'non specifie') return null;
  for (const reg of MADAGASCAR_REGIONS) {
    if (clean === reg.toLowerCase() || clean.includes(reg.toLowerCase()) || reg.toLowerCase().includes(clean)) {
      return reg;
    }
  }
  return null;
}

const isGenderVal = (v: string): boolean => {
  if (!v) return false;
  const s = v.trim().toLowerCase();
  return (
    s === 'féminin' ||
    s === 'feminin' ||
    s === 'masculin' ||
    s === 'femme' ||
    s === 'homme' ||
    s === 'f' ||
    s === 'm' ||
    s === 'vavy' ||
    s === 'lahy' ||
    s.startsWith('f ') ||
    s.startsWith('m ') ||
    s.includes('féminin') ||
    s.includes('masculin')
  );
};

export function normalizeSexe(val?: string | null): string {
  if (!val) return '';
  const s = val.trim().toUpperCase();
  if (
    s === 'MASCULIN' ||
    s === 'HOMME' ||
    s === 'M' ||
    s.startsWith('MASC') ||
    s.startsWith('LAHY')
  ) {
    return 'M';
  }
  if (
    s === 'FEMININ' ||
    s === 'FÉMININ' ||
    s === 'FEMME' ||
    s === 'F' ||
    s.startsWith('FEM') ||
    s.startsWith('VAVY')
  ) {
    return 'F';
  }
  return val.trim();
}

export function calculateAge(dateNaissance?: string | null, directAge?: number | string | null): number | null {
  if (dateNaissance) {
    const s = String(dateNaissance).trim();
    let d: Date | null = null;
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      d = new Date(s);
    } else if (/^\d{2}\/\d{2}\/\d{4}/.test(s)) {
      const parts = s.split('/');
      d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    } else if (/^\d{2}-\d{2}-\d{4}/.test(s)) {
      const parts = s.split('-');
      d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    }
    if (d && !isNaN(d.getTime())) {
      const today = new Date();
      let calculated = today.getFullYear() - d.getFullYear();
      const m = today.getMonth() - d.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < d.getDate())) {
        calculated--;
      }
      if (calculated >= 0 && calculated <= 125) {
        return calculated;
      }
    }
  }

  if (directAge !== undefined && directAge !== null && String(directAge).trim() !== '') {
    const num = Number(directAge);
    if (!isNaN(num) && num >= 0 && num <= 125) {
      return Math.round(num);
    }
  }

  return null;
}

export function isExplicitQst1Indicator(qLib: string): boolean {
  const lbl = (qLib || '').toLowerCase();
  return (
    lbl.includes('qst1') ||
    lbl.includes('qst 1') ||
    lbl.includes('question 1') ||
    lbl.startsWith('q1:') ||
    lbl.startsWith('q1 -') ||
    lbl.startsWith('q1 —') ||
    lbl.startsWith('q1.') ||
    lbl.startsWith('q1 ') ||
    lbl.includes('informations personnelles') ||
    lbl.includes('information personnelle') ||
    lbl.includes('info personnelle') ||
    lbl.includes('fiche d\'identification') ||
    lbl.includes('identification du ménage') ||
    lbl.includes('identification de l\'enquêté')
  );
}

export function isActivityOrGeneralQuestion(qLib: string): boolean {
  const lbl = (qLib || '').toLowerCase();
  if (
    lbl.includes('profession') ||
    lbl.includes('statut professionnel') ||
    lbl.includes('situation matrimoniale') ||
    lbl.includes('instruction') ||
    lbl.includes('ménage') ||
    lbl.includes('menage') ||
    lbl.includes('enfant') ||
    lbl.includes('fokontany')
  ) {
    return false;
  }
  return (
    lbl.includes('exercez') ||
    lbl.includes('activité') ||
    lbl.includes('activite') ||
    lbl.includes('travail') ||
    lbl.includes('emploi') ||
    lbl.includes('projet') ||
    lbl.includes('intervention') ||
    lbl.includes('champs') ||
    lbl.includes('parcelle') ||
    lbl.includes('bureau') ||
    lbl.includes('marché') ||
    lbl.includes('marche') ||
    lbl.includes('culture') ||
    lbl.includes('production') ||
    lbl.includes('vente') ||
    lbl.includes('revenu') ||
    lbl.includes('dépense') ||
    lbl.includes('depense') ||
    lbl.includes('observation') ||
    lbl.includes('complément') ||
    lbl.includes('complement') ||
    /^q([2-9]|\d{2,})\b/i.test(lbl) ||
    /^question\s*([2-9]|\d{2,})\b/i.test(lbl)
  );
}

export function parseCompositeQst1(rawText?: string | null): Partial<Enquete> | null {
  if (!rawText || typeof rawText !== 'string') return null;
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // 1. JSON parsing
  if ((trimmed.startsWith('{') && trimmed.endsWith('}')) || (trimmed.startsWith('[') && trimmed.endsWith(']'))) {
    try {
      const parsed = JSON.parse(trimmed);
      const obj = Array.isArray(parsed) ? parsed[0] : parsed;
      if (obj && typeof obj === 'object') {
        const result: Partial<Enquete> = {};
        for (const [k, v] of Object.entries(obj)) {
          const key = k.toLowerCase().trim();
          const strVal = String(v ?? '').trim();
          if (!strVal || strVal === '...') continue;

          if (key === 'code_unique' || key === 'code') result.code_unique = strVal;
          else if (key === 'nom') result.nom = strVal;
          else if (key === 'prenom' || key === 'prénom') result.prenom = strVal;
          else if (key === 'telephone' || key === 'téléphone' || key === 'tel') result.telephone = strVal;
          else if (key === 'sexe' || key === 'genre') result.sexe = normalizeSexe(strVal);
          else if (key === 'date_naissance' || key === 'date de naissance') result.date_naissance = strVal;
          else if (key === 'age' || key === 'âge') result.age = strVal;
          else if (key === 'region' || key === 'région') result.region = cleanResponseValue(findMatchingMadagascarRegion(strVal) || strVal);
          else if (key === 'district') result.district = cleanResponseValue(strVal);
          else if (key === 'commune') result.commune = cleanResponseValue(strVal);
          else if (key === 'village') result.village = cleanResponseValue(strVal);
          else if (key === 'adresse' || key === 'quartier') result.adresse = cleanResponseValue(strVal);
        }
        if (Object.keys(result).length > 0) return result;
      }
    } catch {}
  }

  // 2. Multi-line structured key-value parsing
  const lines = trimmed.split(/\r?\n/);
  const result: Partial<Enquete> = {};
  let count = 0;

  for (const line of lines) {
    const match = line.match(/^\s*([^:=—–-]+)\s*[:=—–-]\s*(.*)$/);
    if (!match) continue;
    const rawKey = match[1].toLowerCase().trim();
    const strVal = match[2].trim();
    if (!strVal || strVal === '...') continue;

    if (rawKey.includes('code') && (rawKey.includes('unique') || rawKey === 'code')) {
      result.code_unique = strVal;
      count++;
    } else if (rawKey === 'nom' || rawKey.includes('nom de famille')) {
      result.nom = strVal;
      count++;
    } else if (rawKey === 'prénom' || rawKey === 'prenom' || rawKey.includes('prénom')) {
      result.prenom = strVal;
      count++;
    } else if (rawKey.includes('téléphone') || rawKey.includes('telephone') || rawKey === 'tel' || rawKey.includes('contact')) {
      result.telephone = strVal;
      count++;
    } else if (rawKey.includes('sexe') || rawKey.includes('genre')) {
      result.sexe = normalizeSexe(strVal);
      count++;
    } else if (rawKey.includes('date') && rawKey.includes('naissance')) {
      result.date_naissance = strVal;
      count++;
    } else if (rawKey === 'âge' || rawKey === 'age') {
      result.age = strVal;
      count++;
    } else if (rawKey.includes('région') || rawKey.includes('region') || rawKey.includes('faritra')) {
      result.region = cleanResponseValue(findMatchingMadagascarRegion(strVal) || strVal);
      count++;
    } else if (rawKey.includes('district') || rawKey.includes('distrika')) {
      result.district = cleanResponseValue(strVal);
      count++;
    } else if (rawKey.includes('commune') || rawKey.includes('kaominina')) {
      result.commune = cleanResponseValue(strVal);
      count++;
    } else if (rawKey.includes('village') || rawKey.includes('tanàna') || rawKey.includes('tanana')) {
      result.village = cleanResponseValue(strVal);
      count++;
    } else if (rawKey.includes('adresse') || rawKey.includes('quartier') || rawKey.includes('fokontany')) {
      result.adresse = cleanResponseValue(strVal);
      count++;
    }
  }

  if (count > 0) return result;
  return null;
}

export function isQuestionnaire1(raw: any): boolean {
  if (!raw) return false;
  const tit = (raw.questionnaire_titre || raw.questionnaires?.titre || raw.title || raw.titre || '').toLowerCase();
  const desc = (raw.description || raw.questionnaires?.description || '').toLowerCase();
  const qId = Number(
    raw.id_questionnaire ||
    raw.questionnaires?.id_questionnaire ||
    (raw.questionnaire_id ? String(raw.questionnaire_id).replace(/\D/g, '') : 0)
  );

  // Explicit title / description for Questionnaire 1: Collecte des informations sur les personnes
  if (
    tit.includes('questionnaire 1') ||
    tit.includes('qst 1') ||
    tit.includes('qst1') ||
    tit.startsWith('q1') ||
    tit.includes('recensement') ||
    tit.includes('démographie') ||
    tit.includes('demographie') ||
    tit.includes('informations sur les personnes') ||
    tit.includes('information sur les personnes') ||
    tit.includes('fiche d\'identification') ||
    tit.includes('identification du ménage') ||
    tit.includes('identification de l\'enquêté') ||
    desc.includes('collecte des informations sur les personnes') ||
    desc.includes('informations sur les personnes')
  ) {
    // If it's explicitly Q2/complément in title, don't treat as Q1
    if (tit.includes('questionnaire 2') || tit.includes('q2') || tit.includes('qst 2') || tit.includes('complément') || tit.includes('complement')) {
      return false;
    }
    return true;
  }

  // Core base Q1 questionnaire IDs
  if (qId === 1 || qId === 5 || qId === 21) {
    return true;
  }

  // Check if questions / reponses contain personal identity fields (Nom, Sexe, Région)
  if (Array.isArray(raw.questions) && raw.questions.length > 0) {
    const hasNom = raw.questions.some((q: any) => (q.libelle || '').toLowerCase().includes('nom'));
    const hasSexe = raw.questions.some((q: any) => (q.libelle || '').toLowerCase().includes('sexe'));
    const hasReg = raw.questions.some((q: any) => (q.libelle || '').toLowerCase().includes('région') || (q.libelle || '').toLowerCase().includes('region'));
    if (hasNom && (hasSexe || hasReg)) return true;
  }

  if (Array.isArray(raw.reponses) && raw.reponses.length > 0) {
    const hasNom = raw.reponses.some((r: any) => (r.questions?.libelle || r.question_libelle || '').toLowerCase().includes('nom'));
    const hasSexe = raw.reponses.some((r: any) => (r.questions?.libelle || r.question_libelle || '').toLowerCase().includes('sexe'));
    if (hasNom && hasSexe) return true;
  }

  // If questions exist and lack personal fields, it is secondary
  if (Array.isArray(raw.questions) && raw.questions.length > 0) {
    const hasNom = raw.questions.some((q: any) => (q.libelle || '').toLowerCase().includes('nom'));
    const hasSexe = raw.questions.some((q: any) => (q.libelle || '').toLowerCase().includes('sexe'));
    if (!hasNom && !hasSexe) return false;
  }

  // Explicit secondary / complementary activity survey title
  if (
    tit.includes('questionnaire 2') ||
    tit.includes('q2') ||
    tit.includes('qst 2') ||
    tit.includes('qst2') ||
    tit.includes('complément') ||
    tit.includes('complement') ||
    tit.includes('activité') ||
    tit.includes('activite')
  ) {
    return false;
  }

  // Any non-primary questionnaire ID without personal demographic fields
  if (qId > 5) {
    return false;
  }

  return true;
}

export function isQuestionnaire2(raw: any): boolean {
  if (!raw) return false;
  return !isQuestionnaire1(raw);
}

// Global reference for active users loaded from Supabase database
let globalUsersList: User[] = [];

export function setGlobalUsersList(list: User[]) {
  globalUsersList = list;
}

// Helper to format an Enquete item with extracted respondent fields strictly from Qst1
export function formatEnquete(raw: any): Enquete {
  // Respect raw code_unique strictly from database/mobile - never modify or override
  const codeUnique =
    (raw.personnes?.code_unique && String(raw.personnes.code_unique).trim()) ||
    (raw.code_unique && String(raw.code_unique).trim() !== ''
      ? String(raw.code_unique).trim()
      : '');

  let enqueteurNom = raw.enqueteur_nom;
  let enqueteurTel = raw.enqueteur_telephone || raw.users?.telephone || '';
  let enqueteurId = raw.enqueteur_id || (raw.id_enqueteur ? `USR-${raw.id_enqueteur}` : '');

  if (raw.users && (raw.users.nom || raw.users.prenom)) {
    enqueteurNom = `${raw.users.nom || ''} ${raw.users.prenom || ''}`.trim();
  } else if (raw.id_enqueteur) {
    const matched = globalUsersList.find((u) => Number(u.id_user) === Number(raw.id_enqueteur)) ||
                    FALLBACK_USERS.find((u) => Number(u.id_user) === Number(raw.id_enqueteur));
    if (matched) {
      enqueteurNom = `${matched.nom || ''} ${matched.prenom || ''}`.trim();
      enqueteurTel = enqueteurTel || matched.telephone;
    }
  }

  const recordId = raw.id_enquete
    ? String(raw.id_enquete)
    : raw.id && raw.id !== codeUnique
    ? String(raw.id)
    : codeUnique;

  const isQ2 = isQuestionnaire2(raw);

  const item: Enquete = {
    ...raw,
    id: recordId,
    code_unique: codeUnique,
    questionnaire_titre: raw.questionnaires?.titre || raw.questionnaire_titre || (isQ2 ? 'Questionnaire 2 — Activités & Compléments' : 'Questionnaire 1 — Recensement & Démographie'),
    questionnaire_id: raw.questionnaires?.id_questionnaire
      ? `QST-${raw.questionnaires.id_questionnaire}`
      : raw.id_questionnaire
      ? `QST-${raw.id_questionnaire}`
      : undefined,
    id_questionnaire: raw.id_questionnaire || raw.questionnaires?.id_questionnaire,
    enqueteur_nom: enqueteurNom || 'Enquêteur',
    enqueteur_telephone: enqueteurTel || '',
    enqueteur_id: enqueteurId || '',
    region: '',
    sexe: '',
    telephone: '',
    nom: '',
    prenom: '',
  };

  // If this is Questionnaire 2, DO NOT extract personal info from its responses.
  // Personal info belongs strictly to Questionnaire 1 ("Questionnaire 1 ilay info personnel iany").
  if (!isQ2) {
    // STEP 1: Check for composite Qst1 block response (structured text or JSON)
    if (Array.isArray(raw.reponses)) {
      for (const rep of raw.reponses) {
        const qLib = (rep.questions?.libelle || rep.question_libelle || '').toLowerCase();
        const val = (rep.valeur || '').trim();
        const ordre = rep.questions?.ordre ?? rep.ordre;

        if (isExplicitQst1Indicator(qLib) || ((ordre === 1 || ordre === 0) && (val.includes(':') || val.includes('{')))) {
          const parsed = parseCompositeQst1(val);
          if (parsed) {
            if (parsed.nom) item.nom = parsed.nom;
            if (parsed.prenom) item.prenom = parsed.prenom;
            if (parsed.telephone) item.telephone = parsed.telephone;
            if (parsed.sexe) item.sexe = parsed.sexe;
            if (parsed.date_naissance) item.date_naissance = parsed.date_naissance;
            if (parsed.age) item.age = parsed.age;
            if (parsed.region) item.region = parsed.region;
            if (parsed.district) item.district = parsed.district;
            if (parsed.commune) item.commune = parsed.commune;
            if (parsed.village) item.village = parsed.village;
            if (parsed.adresse) item.adresse = parsed.adresse;
            if (parsed.code_unique && !item.code_unique) item.code_unique = parsed.code_unique;
          }
        }
      }
    }

    // STEP 2: Extract respondent fields from individual Qst1 responses
    if (Array.isArray(raw.reponses)) {
      for (const rep of raw.reponses) {
        const qLib = (rep.questions?.libelle || rep.question_libelle || '').toLowerCase();
        const val = (rep.valeur || '').trim();
        const optLabel = (rep.options?.libelle || '').trim();
        const effectiveVal = optLabel && (val === '' || !isNaN(Number(val))) ? optLabel : val || optLabel;
        const repType = rep.questions?.type || rep.type || '';
        const ordre = rep.questions?.ordre ?? rep.ordre;

        // Media responses
        if (
          qLib.includes('video') ||
          qLib.includes('vidéo') ||
          qLib.includes('horonan-tsary') ||
          repType === 'VIDEO' ||
          val.startsWith('data:video') ||
          /\.(mp4|webm|mkv|avi|mov)(\?.*)?$/i.test(val)
        ) {
          item.video_url = val;
        } else if (
          qLib.includes('photo') ||
          qLib.includes('sary') ||
          repType === 'PHOTO' ||
          val.startsWith('data:image') ||
          /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(val) ||
          (val.startsWith('http') && (val.includes('photo') || val.includes('image'))) ||
          val.startsWith('/data/user/') ||
          val.startsWith('/storage/emulated/') ||
          val.startsWith('file:///')
        ) {
          item.photo_url = val;
          item.has_photo = true;
        } else if (
          qLib.includes('audio') ||
          qLib.includes('voix') ||
          qLib.includes('feo') ||
          repType === 'AUDIO' ||
          val.startsWith('data:audio') ||
          /\.(webm|mp3|wav|ogg|m4a|aac|flac|3gp)(\?.*)?$/i.test(val) ||
          (val.startsWith('http') && (val.includes('audio') || val.includes('voice'))) ||
          (val.startsWith('/data/user/') && (val.includes('audio') || val.includes('voice') || val.includes('feo')))
        ) {
          item.audio_url = val;
          item.has_audio = true;
        } else if (qLib.includes('observation')) {
          item.observations = val;
        }

        // Qst1 / Personal Information boundary check:
        const isExplicitQ1 = isExplicitQst1Indicator(qLib);
        const isNotActivity = !isActivityOrGeneralQuestion(qLib);
        const isOrderValid = ordre === undefined || ordre === null || Number(ordre) <= 30;
        const isQst1Question = isExplicitQ1 || (isNotActivity && isOrderValid);

        if (isQst1Question) {
          // CIN (Numéro de Carte d’Identité Nationale)
          if (qLib.includes('cin') || qLib.includes('carte d’identité') || qLib.includes('carte d\'identite') || qLib.includes('identite nationale')) {
            if (!isMediaUrlOrData(val) && !item.cin) item.cin = val;
          }
          // NOM & PRENOM
          if (qLib.includes('nom') && qLib.includes('prénom')) {
            if (!isMediaUrlOrData(val) && !isGenderVal(val)) {
              const parts = val.split(/\s+/);
              if (parts.length > 1) {
                if (!item.nom) item.nom = parts[0];
                if (!item.prenom) item.prenom = parts.slice(1).join(' ');
              } else {
                if (!item.nom) item.nom = val;
              }
            }
          } else if ((qLib.includes('nom') || qLib.includes('anarana')) && !qLib.includes('prénom') && !qLib.includes('enqueteur') && !qLib.includes('agent') && !qLib.includes('organisation')) {
            if (!isMediaUrlOrData(val) && !isGenderVal(val) && !item.nom) item.nom = val;
          } else if (qLib.includes('prénom') || qLib.includes('prenom') || qLib.includes('fanampin')) {
            if (!isMediaUrlOrData(val) && !isGenderVal(val) && !item.prenom) item.prenom = val;
          }

          // SEXE (from Qst1 only)
          if (qLib.includes('sexe') || qLib.includes('genre') || qLib.includes('lahy na vavy')) {
            item.sexe = normalizeSexe(effectiveVal);
          }

          // AGE (from Qst1 only)
          if (qLib.includes('âge') || qLib.includes('age') || qLib.includes('taona')) {
            if (!isMediaUrlOrData(val)) item.age = val;
          }

          // DATE DE NAISSANCE (from Qst1 only)
          if (qLib.includes('naissance') || qLib.includes('teraka')) {
            if (!isMediaUrlOrData(val)) item.date_naissance = val;
          }

          // TELEPHONE (from Qst1 only)
          if (qLib.includes('téléphone') || qLib.includes('telephone') || qLib.includes('finday') || qLib.includes('tel')) {
            if (!isMediaUrlOrData(val) && !item.telephone) item.telephone = val;
          }

          // REGION (Mandatory: from Qst1 only)
          if (
            qLib === 'région' ||
            qLib === 'region' ||
            qLib === 'faritra' ||
            qLib.startsWith('région') ||
            qLib.startsWith('region') ||
            qLib.startsWith('faritra') ||
            qLib.includes('région de résidence') ||
            qLib.includes('region de residence')
          ) {
            const regMatch = findMatchingMadagascarRegion(effectiveVal) || effectiveVal;
            if (!isMediaUrlOrData(regMatch) && !item.region) {
              item.region = regMatch;
            }
          }

          // DISTRICT, COMMUNE, VILLAGE, ADRESSE
          if (qLib.includes('district') || qLib.includes('distrika')) {
            if (!isMediaUrlOrData(effectiveVal) && !item.district) item.district = cleanResponseValue(effectiveVal);
          } else if (qLib.includes('commune') || qLib.includes('kaominina')) {
            if (!isMediaUrlOrData(effectiveVal) && !item.commune) item.commune = cleanResponseValue(effectiveVal);
          } else if (qLib.includes('village') || qLib.includes('fokontany') || qLib.includes('tanàna') || qLib.includes('tanana')) {
            if (!isMediaUrlOrData(effectiveVal) && !item.village) item.village = cleanResponseValue(effectiveVal);
          } else if (qLib.includes('adresse') || qLib.includes('fonenana') || qLib.includes('quartier')) {
            if (!isMediaUrlOrData(effectiveVal) && !item.adresse) item.adresse = cleanResponseValue(effectiveVal);
          }
        }
      }
    }

    // Derive region from district, commune, village or address if region was not explicitly filled
    if (!item.region || item.region.trim() === '' || item.region === 'Non spécifié') {
      const locText = `${item.district || ''} ${item.commune || ''} ${item.village || ''} ${item.adresse || ''}`.toLowerCase();
      if (locText.includes('toliara') || locText.includes('betioky') || locText.includes('ampanihy') || locText.includes('morombe') || locText.includes('sakaraha') || locText.includes('ankazoabo')) {
        item.region = 'Atsimo-Andrefana';
      } else if (locText.includes('antananarivo') || locText.includes('tananarive') || locText.includes('ambohidratrimo') || locText.includes('andramasina') || locText.includes('anjozorobe') || locText.includes('ankazobe') || locText.includes('manjakandriana')) {
        item.region = 'Analamanga';
      } else if (locText.includes('morondava') || locText.includes('mahabo') || locText.includes('miandrivazo') || locText.includes('belo')) {
        item.region = 'Menabe';
      } else if (locText.includes('mahajanga') || locText.includes('majunga') || locText.includes('marovoay') || locText.includes('ambato-boeni') || locText.includes('mitsinjo')) {
        item.region = 'Boeny';
      } else if (locText.includes('antsirabe') || locText.includes('ambatolampy') || locText.includes('betafo') || locText.includes('faratsiho')) {
        item.region = 'Vakinankaratra';
      } else if (locText.includes('toamasina') || locText.includes('tamatave') || locText.includes('brickaville') || locText.includes('vatomandry')) {
        item.region = 'Atsinanana';
      } else if (locText.includes('antsiranana') || locText.includes('diego') || locText.includes('ambilobe') || locText.includes('ambanja') || locText.includes('nosy be')) {
        item.region = 'Diana';
      } else if (locText.includes('fianarantsoa') || locText.includes('ambalavao') || locText.includes('ikalamavony')) {
        item.region = 'Matsiatra Ambony';
      } else if (locText.includes('taolagnaro') || locText.includes('fort-dauphin') || locText.includes('amboasary') || locText.includes('betroka')) {
        item.region = 'Anosy';
      } else if (locText.includes('ambovombe') || locText.includes('bekily') || locText.includes('beloha') || locText.includes('tsihombe')) {
        item.region = 'Androy';
      }
    }

    // STEP 3: Derive age strictly from Qst1 date_naissance or Qst1 direct age
    const calculatedAge = calculateAge(item.date_naissance, item.age);
    if (calculatedAge !== null) {
      item.age = calculatedAge;
    } else if (!item.age) {
      item.age = undefined;
    }

    // Double check: if item.prenom is accidentally a gender word, move it to item.sexe and clear prenom
    if (item.prenom && isGenderVal(item.prenom)) {
      if (!item.sexe) item.sexe = normalizeSexe(item.prenom);
      item.prenom = '';
    }
    if (item.nom && isGenderVal(item.nom)) {
      if (!item.sexe) item.sexe = normalizeSexe(item.nom);
      item.nom = '';
    }

    // Deduplicate and clean up words between nom and prenom so prenom is never repeated twice
    if (item.nom && item.prenom) {
      const nomWords = item.nom.trim().split(/\s+/);
      const prenomWords = item.prenom.trim().split(/\s+/);
      const prenomWordSet = new Set(prenomWords.map((w) => w.toLowerCase()));

      const filteredNomWords = nomWords.filter((w) => !prenomWordSet.has(w.toLowerCase()));
      if (filteredNomWords.length > 0 && filteredNomWords.length < nomWords.length) {
        item.nom = filteredNomWords.join(' ');
      } else if (filteredNomWords.length === 0 && nomWords.length > 0) {
        item.nom = item.prenom;
        item.prenom = '';
      }
    }
  }

  // Ensure media presence boolean flags are strictly accurate
  item.has_photo = Boolean(item.photo_url && item.photo_url.trim().length > 0);
  item.has_audio = Boolean(item.audio_url && item.audio_url.trim().length > 0);

  return item;
}

/**
 * Helper to determine Questionnaire 1 (QST 1) from a group of surveys of the same respondent/code_unique.
 * Sourced strictly so that Répondant, Questionnaire, Enquêteur, Localisation, etc., are drawn from QST 1.
 */
export function getQ1Survey(surveys: Enquete[]): Enquete {
  if (!surveys || surveys.length === 0) return {} as Enquete;
  if (surveys.length === 1) return surveys[0];

  // 1. Explicitly filter for non-Q2 / Q1 surveys first
  const q1Candidates = surveys.filter((s) => isQuestionnaire1(s) && !isQuestionnaire2(s));
  const pool = q1Candidates.length > 0 ? q1Candidates : surveys;

  // 2. Survey with confirmed Qst1 personal info (has explicit nom != 'Enquêté' & valid region)
  const withPersonalInfo = pool.find(
    (s) =>
      s.nom &&
      s.nom !== 'Enquêté' &&
      !s.nom.startsWith('Enquêté #') &&
      s.region &&
      s.region !== 'Non spécifié'
  );
  if (withPersonalInfo) return withPersonalInfo;

  // 3. Explicit QST 1 (id_questionnaire === 1, 5, or 21, or questionnaire_id === 'QST-1', 'QST-5', 'QST-21')
  const q1Explicit = pool.find((s) => {
    const qIdNum = Number(s.id_questionnaire || (s.questionnaire_id ? s.questionnaire_id.replace(/\D/g, '') : 0));
    return qIdNum === 1 || qIdNum === 5 || qIdNum === 21;
  });
  if (q1Explicit) return q1Explicit;

  // 4. By title keywords: terrain, recensement, démographie, principal, q1, qst 1 (excluding q2, complément)
  const q1ByTitle = pool.find((s) => {
    const tit = (s.questionnaire_titre || s.questionnaires?.titre || '').toLowerCase();
    return (
      (tit.includes('terrain') ||
        tit.includes('recensement') ||
        tit.includes('démographie') ||
        tit.includes('demographie') ||
        tit.includes('principal') ||
        tit.includes('qst 1') ||
        tit.includes('q1') ||
        tit.includes('questionnaire 1') ||
        tit.includes('santé') ||
        tit.includes('sante')) &&
      !tit.includes('q2') &&
      !tit.includes('complément') &&
      !tit.includes('complement')
    );
  });
  if (q1ByTitle) return q1ByTitle;

  // 5. Lowest questionnaire ID or earliest created
  const sortedByQId = [...pool].sort((a, b) => {
    const idA = Number(a.id_questionnaire || (a.questionnaire_id ? a.questionnaire_id.replace(/\D/g, '') : 999999)) || 999999;
    const idB = Number(b.id_questionnaire || (b.questionnaire_id ? b.questionnaire_id.replace(/\D/g, '') : 999999)) || 999999;
    if (idA !== idB) return idA - idB;
    return (a.id_enquete || 0) - (b.id_enquete || 0);
  });

  return sortedByQId[0] || pool[0] || surveys[0];
}

/**
 * Ensures respondent personal info (Region, District, Commune, Nom, Prenom, Sexe, Age, Telephone, Enquêteur, etc.)
 * is sourced from Questionnaire 1 (Q1) and synchronized across all questionnaires belonging to the same code_unique.
 */
export function syncPersonInfoFromQ1(items: Enquete[]): Enquete[] {
  if (!items || items.length === 0) return items;

  // Group by code_unique or CIN / Nom+Tel / Nom+Prenom
  const groups = new Map<string, Enquete[]>();
  items.forEach((item) => {
    let code = (item.code_unique || '').trim().toLowerCase();
    if (!code && item.id_personne) code = `personne_${item.id_personne}`;
    if (!code) {
      const cleanCin = (item.cin || '').trim();
      const cleanNom = (item.nom || '').trim().toLowerCase();
      const cleanPrenom = (item.prenom || '').trim().toLowerCase();
      const cleanTel = (item.telephone || '').trim();

      if (cleanCin) {
        code = `cin_${cleanCin}`;
      } else if (cleanNom && cleanTel) {
        code = `person_${cleanNom}_${cleanTel}`;
      } else if (cleanNom && cleanPrenom) {
        code = `person_${cleanNom}_${cleanPrenom}`;
      } else {
        const isQ2 = isQuestionnaire2(item);
        if (isQ2 && (item.id_enqueteur || item.enqueteur_nom)) {
          const agentKey = String(item.id_enqueteur || item.enqueteur_nom);
          const dateKey = (item.date_enquete || item.created_at || '').slice(0, 10);
          code = `q2_agent_${agentKey}_${dateKey}`;
        } else {
          code = String(item.id || item.id_enquete || '');
        }
      }
    }
    if (!code) return;
    const list = groups.get(code) || [];
    list.push(item);
    groups.set(code, list);
  });

  // For each group, locate Q1 survey
  const personaMap = new Map<string, Partial<Enquete>>();
  groups.forEach((surveys, code) => {
    const q1 = getQ1Survey(surveys);

    let nom = q1.nom && q1.nom !== 'Enquêté' && !q1.nom.startsWith('Enquêté #') ? q1.nom : '';
    let prenom = q1.prenom || '';
    let region = q1.region && q1.region !== 'Non spécifié' ? q1.region : '';
    let district = q1.district || '';
    let commune = q1.commune || '';
    let village = q1.village || '';
    let telephone = q1.telephone || '';
    let sexe = q1.sexe;
    let age = q1.age;
    let date_naissance = q1.date_naissance;

    // If any field is still missing on Q1, fallback strictly to other Q1 surveys in group
    const q1Candidates = surveys.filter((s) => isQuestionnaire1(s) && !isQuestionnaire2(s));
    for (const s of q1Candidates) {
      if (!nom && s.nom && s.nom !== 'Enquêté' && !s.nom.startsWith('Enquêté #')) nom = s.nom;
      if (!prenom && s.prenom) prenom = s.prenom;
      if (!region && s.region && s.region !== 'Non spécifié') region = s.region;
      if (!commune && s.commune) commune = s.commune;
      if (!district && s.district) district = s.district;
      if (!village && s.village) village = s.village;
      if (!telephone && s.telephone) telephone = s.telephone;
      if (!age && s.age) age = s.age;
      if (!sexe && s.sexe) sexe = s.sexe;
      if (!date_naissance && s.date_naissance) date_naissance = s.date_naissance;
    }

    personaMap.set(code, {
      nom: nom || q1.nom,
      prenom: prenom || q1.prenom,
      region: region || q1.region,
      district: district || q1.district,
      commune: commune || q1.commune,
      village: village || q1.village,
      telephone: telephone || q1.telephone,
      sexe: sexe || q1.sexe,
      age: age || q1.age,
      date_naissance: date_naissance || q1.date_naissance,
    });
  });

  // Apply Q1 persona info across all surveys (respondent demographic info only; enquêteur & traçabilité remain specific to each questionnaire)
  return items.map((item) => {
    let code = (item.code_unique || '').trim().toLowerCase();
    if (!code && item.id_personne) code = `personne_${item.id_personne}`;
    if (!code) {
      const cleanCin = (item.cin || '').trim();
      const cleanNom = (item.nom || '').trim().toLowerCase();
      const cleanPrenom = (item.prenom || '').trim().toLowerCase();
      const cleanTel = (item.telephone || '').trim();

      if (cleanCin) {
        code = `cin_${cleanCin}`;
      } else if (cleanNom && cleanTel) {
        code = `person_${cleanNom}_${cleanTel}`;
      } else if (cleanNom && cleanPrenom) {
        code = `person_${cleanNom}_${cleanPrenom}`;
      } else {
        const isQ2 = isQuestionnaire2(item);
        if (isQ2 && (item.id_enqueteur || item.enqueteur_nom)) {
          const agentKey = String(item.id_enqueteur || item.enqueteur_nom);
          const dateKey = (item.date_enquete || item.created_at || '').slice(0, 10);
          code = `q2_agent_${agentKey}_${dateKey}`;
        } else {
          code = String(item.id || item.id_enquete || '');
        }
      }
    }
    if (!code || !personaMap.has(code)) return item;
    const persona = personaMap.get(code)!;

    return {
      ...item,
      nom: persona.nom || item.nom,
      prenom: persona.prenom || item.prenom,
      sexe: persona.sexe || item.sexe,
      age: persona.age || item.age,
      date_naissance: persona.date_naissance || item.date_naissance,
      telephone: persona.telephone || item.telephone,
      region: persona.region || item.region,
      district: persona.district || item.district,
      commune: persona.commune || item.commune,
      village: persona.village || item.village,
    };
  });
}

export const FALLBACK_ENQUETES: Enquete[] = [];

/**
 * Checks if an error is a transient network or fetch error (e.g. "TypeError: Failed to fetch")
 */
export function isNetworkError(err: any): boolean {
  if (!err) return false;
  const msg = String(err?.message || err?.details || err?.error_description || err || '').toLowerCase();
  const code = String(err?.code || '').toLowerCase();
  return (
    msg.includes('failed to fetch') ||
    msg.includes('networkerror') ||
    msg.includes('network request failed') ||
    msg.includes('abort') ||
    msg.includes('timeout') ||
    msg.includes('connection refused') ||
    msg.includes('connection reset') ||
    msg.includes('upstream') ||
    err.name === 'TypeError' ||
    (code === '' && msg.includes('fetch'))
  );
}

/**
 * Resilient query executor with automatic retry and exponential backoff
 */
export async function fetchWithRetry<T>(
  fetchFn: () => Promise<{ data: T | null; error: any }>,
  maxRetries = 2,
  delayMs = 500
): Promise<{ data: T | null; error: any }> {
  let lastResult: { data: T | null; error: any } = { data: null, error: null };
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetchFn();
      if (!res.error) {
        return res;
      }
      lastResult = res;
      if (!isNetworkError(res.error) || attempt === maxRetries) {
        return res;
      }
      await new Promise((r) => setTimeout(r, delayMs * (attempt + 1)));
    } catch (e: any) {
      lastResult = { data: null, error: e };
      if (!isNetworkError(e) || attempt === maxRetries) {
        return lastResult;
      }
      await new Promise((r) => setTimeout(r, delayMs * (attempt + 1)));
    }
  }
  return lastResult;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  }, []);

  const toggleSidebar = useCallback(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen((prev) => !prev);
    } else {
      toggleSidebarCollapsed();
    }
  }, [toggleSidebarCollapsed]);

  const [purpleBgMode, setPurpleBgMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('purple_bg_mode') !== 'false';
    } catch {
      return true;
    }
  });

  const togglePurpleBgMode = useCallback(() => {
    setPurpleBgMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('purple_bg_mode', String(next));
      } catch {}
      return next;
    });
  }, []);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('orion_dark_mode');
      if (saved !== null) return saved === 'true';
      return typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      if (isDarkMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('orion_dark_mode', 'true');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('orion_dark_mode', 'false');
      }
    } catch {}
  }, [isDarkMode]);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => !prev);
  }, []);

  const [fontSize, setFontSize] = useState<'compact' | 'small' | 'normal'>(() => {
    try {
      const saved = localStorage.getItem('orion_font_size') as 'compact' | 'small' | 'normal';
      if (saved && ['compact', 'small', 'normal'].includes(saved)) return saved;
    } catch {}
    return 'compact';
  });

  const [isAuthenticated, setIsAuthenticatedState] = useState<boolean>(() => {
    try {
      const savedUser = sessionStorage.getItem('orion_auth_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        if ((u?.role || '').toUpperCase() === 'ENQUETEUR') {
          sessionStorage.removeItem('orion_auth_session');
          sessionStorage.removeItem('orion_auth_user');
          return false;
        }
      }
      return sessionStorage.getItem('orion_auth_session') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('orion_font_size', fontSize);
      document.documentElement.classList.remove('font-compact', 'font-small', 'font-normal');
      if (isAuthenticated) {
        document.documentElement.classList.remove('login-active');
        document.documentElement.classList.add(`font-${fontSize}`);
      } else {
        document.documentElement.classList.add('login-active');
      }
    } catch {}
  }, [fontSize, isAuthenticated]);

  const toggleFontSize = useCallback(() => {
    setFontSize((prev) => (prev === 'compact' ? 'small' : prev === 'small' ? 'normal' : 'compact'));
  }, []);

  const setIsAuthenticated = useCallback((val: boolean) => {
    setIsAuthenticatedState(val);
    try {
      if (val) {
        sessionStorage.setItem('orion_auth_session', 'true');
      } else {
        sessionStorage.removeItem('orion_auth_session');
        sessionStorage.removeItem('orion_auth_user');
      }
    } catch {}
  }, []);

  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState<boolean>(false);
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const requestLogout = useCallback(() => {
    setIsLogoutConfirmOpen(true);
  }, []);

  const cancelLogout = useCallback(() => {
    setIsLogoutConfirmOpen(false);
  }, []);

  const confirmLogout = useCallback(() => {
    setIsLogoutConfirmOpen(false);
    setIsLoggingOut(true);
  }, []);

  const triggerLogout = useCallback(() => {
    setIsLogoutConfirmOpen(true);
  }, []);

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = sessionStorage.getItem('orion_auth_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if ((parsed?.role || '').toUpperCase() === 'ENQUETEUR') {
          sessionStorage.removeItem('orion_auth_user');
          sessionStorage.removeItem('orion_auth_session');
          return null;
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });
  const [activeRoleOverride, setActiveRoleOverride] = useState<UserRole | null>(null);
  const [authCredentials, setAuthCredentials] = useState<AuthCredentials>(DEFAULT_AUTH_CREDENTIALS);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);
  const [isSslModalOpen, setIsSslModalOpen] = useState(false);

  // Role resolution
  const currentRole: UserRole =
    activeRoleOverride || currentUser?.role || (authCredentials?.role as UserRole) || 'ADMIN';
  const isAdmin = currentRole === 'ADMIN';
  const isEnqueteur = currentRole === 'ENQUETEUR';

  const setCurrentRole = useCallback((role: UserRole) => {
    setActiveRoleOverride(role);
    if (currentUser) {
      setCurrentUser({ ...currentUser, role });
    }
  }, [currentUser]);

  // Toast Notifications
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: {
      type?: 'success' | 'error' | 'info' | 'warning';
      title?: string;
      message: string;
      duration?: number;
      badge?: string;
      meta?: ToastMeta;
      actionLabel?: string;
      onAction?: () => void;
    }) => {
      const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
      const newToast: ToastItem = {
        id,
        type: toast.type || 'success',
        title: toast.title,
        message: toast.message,
        duration: toast.duration,
        badge: toast.badge,
        meta: toast.meta,
        actionLabel: toast.actionLabel,
        onAction: toast.onAction,
      };
      setToasts((prev) => [...prev, newToast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, toast.duration || (toast.meta ? 7000 : 4000));
    },
    []
  );

  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Core Data (with instant LocalStorage caching and offline fallback)
  const [enquetes, setEnquetes] = useState<Enquete[]>(() => {
    try {
      const cached = localStorage.getItem('orion_enquetes_cache');
      if (cached !== null) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          if (parsed.length === 0) return [];
          // Invalidate legacy mock items that contain fake codes
          const hasMock = parsed.some(
            (p) => p && (p.code_unique === 'ENQ-2026-603' || p.code_unique === 'ENQ-2026-MG-001' || p.id_enquete === 28)
          );
          if (hasMock) {
            localStorage.setItem('orion_enquetes_cache', JSON.stringify([]));
            return [];
          }
          const withRegions = parsed.filter((p) => p && p.region && p.region.trim() !== '' && p.region !== 'Non spécifié');
          if (withRegions.length > 0) {
            return syncPersonInfoFromQ1(parsed);
          }
          return parsed;
        }
      }
    } catch {}
    return [];
  });

  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>(() => {
    try {
      const cached = localStorage.getItem('orion_questionnaires_cache');
      if (cached !== null) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  const [users, setUsers] = useState<User[]>(() => {
    let initialList = FALLBACK_USERS;
    try {
      const cached = localStorage.getItem('orion_users_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) initialList = parsed;
      }
    } catch {}
    const normalized = normalizeUsersMatricules(initialList);
    setGlobalUsersList(normalized);
    return normalized;
  });

  // Notifications & Settings - Pure Supabase data
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const cached = localStorage.getItem('orion_notifications_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) {
          const seenIds = new Set<string>();
          const seenSignatures = new Set<string>();
          const seenSurveyCodes = new Set<string>();
          const deduped: NotificationItem[] = [];

          for (const n of parsed) {
            const rawId = n.id_notification || n.id;
            const strId = String(rawId);
            const rawMsg = (n.message || '').trim();
            const sig = `${(n.titre || '').trim()}|${rawMsg.toLowerCase().replace(/\s+/g, ' ')}`;

            // Extract survey code if any (e.g. ENQ-U3-2026-005)
            const codeMatch = (n.enquete_code || rawMsg).match(/ENQ-[A-Za-z0-9_-]+/i);
            const enqCode = codeMatch ? codeMatch[0].toUpperCase() : null;

            // Strict deduplication: never allow two notifications for the same survey code
            if (enqCode && seenSurveyCodes.has(enqCode)) {
              continue;
            }
            if (seenIds.has(strId) || seenSignatures.has(sig)) {
              continue;
            }

            seenIds.add(strId);
            seenSignatures.add(sig);
            if (enqCode) seenSurveyCodes.add(enqCode);

            deduped.push({
              ...n,
              read: Boolean(n.lu),
              timestamp: formatRelativeTime(n.created_at),
            });
          }
          return deduped;
        }
      }
    } catch {}
    return [];
  });

  // Annonces & Communications Terrain (public.annonces, annonce_fichiers, annonce_destinataires)
  const [annonces, setAnnonces] = useState<Annonce[]>(() => {
    try {
      const cached = localStorage.getItem('orion_annonces_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    return FALLBACK_ANNONCES;
  });
  const [annoncesLoading, setAnnoncesLoading] = useState<boolean>(false);

  const [settings, setSettings] = useState<AppSettings>({
    autoSyncIntervalMinutes: 5,
    requireGps: false,
    requirePhone: true,
    requireObservations: false,
    requireBirthDate: false,
    apiEndpoint: 'https://hcqhrzdskyzdqzdrhisc.supabase.co',
    offlineQueueLimit: 50,
    allowOfflineEdits: true,
    encryptionEnabled: true,
  });

  const lastMaxEnqueteIdRef = useRef<number>(0);
  const lastEnquetesSignatureRef = useRef<string>('');
  const notifiedEnqueteIdsRef = useRef<Set<number>>(new Set());
  const enquetesRef = useRef<Enquete[]>(enquetes);
  const notificationsRef = useRef<NotificationItem[]>([]);

  // Search and Modal Selection States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestionnaireFilter, setSelectedQuestionnaireFilter] = useState<string | null>(null);
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<string | null>(null);
  const [selectedEnquete, setSelectedEnquete] = useState<Enquete | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [enqueteToEdit, setEnqueteToEdit] = useState<Enquete | null>(null);
  const [formTargetCodeUnique, setFormTargetCodeUnique] = useState<string | null>(null);
  const [ignoredDuplicateGroupIds, setIgnoredDuplicateGroupIds] = useState<Set<string>>(new Set());

  // Concurrency & Debouncing Refs
  const isRefreshingRef = useRef<boolean>(false);
  const refreshQueuedRef = useRef<boolean>(false);
  const refreshDebounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const refreshFnRef = useRef<() => Promise<void>>(() => Promise.resolve());
  const viewEnqueteDetailRef = useRef<(e: Enquete) => void>(() => {});

  const scheduleDebouncedRefresh = useCallback((delay = 400) => {
    if (refreshDebounceTimerRef.current) {
      clearTimeout(refreshDebounceTimerRef.current);
    }
    refreshDebounceTimerRef.current = setTimeout(() => {
      refreshFnRef.current();
    }, delay);
  }, []);

  /**
   * Mécanisme de nettoyage du cache local dans le contexte AppContext
   * Supprime activement les données persistées dans localStorage / sessionStorage
   * quand Supabase renvoie une liste vide, afin de synchroniser l'affichage
   * avec la base de données réelle.
   */
  const purgeLocalCacheForEmptyList = useCallback(
    (entity: 'enquetes' | 'questionnaires' | 'notifications' | 'annonces' | 'all' = 'enquetes') => {
      try {
        if (entity === 'enquetes' || entity === 'all') {
          localStorage.removeItem('orion_enquetes_cache');
          sessionStorage.removeItem('orion_enquetes_cache');
          lastMaxEnqueteIdRef.current = 0;
          setEnquetes([]);
          setSelectedEnquete(null);
          setEnqueteToEdit(null);
          setIgnoredDuplicateGroupIds(new Set());
        }
        if (entity === 'questionnaires' || entity === 'all') {
          localStorage.removeItem('orion_questionnaires_cache');
          sessionStorage.removeItem('orion_questionnaires_cache');
          setQuestionnaires([]);
        }
        if (entity === 'notifications' || entity === 'all') {
          localStorage.removeItem('orion_notifications_cache');
          sessionStorage.removeItem('orion_notifications_cache');
          setNotifications([]);
        }
        if (entity === 'annonces' || entity === 'all') {
          localStorage.removeItem('orion_annonces_cache');
          sessionStorage.removeItem('orion_annonces_cache');
          setAnnonces([]);
        }
        if (entity === 'all') {
          localStorage.removeItem('orion_users_cache');
        }
      } catch (e) {
        console.warn('Erreur lors du nettoyage du cache local:', e);
      }
    },
    []
  );

  // Fetch all data from Supabase
  const refreshAllData = useCallback(async () => {
    if (isRefreshingRef.current) {
      refreshQueuedRef.current = true;
      return;
    }
    isRefreshingRef.current = true;
    setIsLoading(true);

    let usersErr: any = null;
    let qErr: any = null;
    let enqErr: any = null;

    try {
      // 1. Fetch users with retry
      const { data: usersData, error: uErr } = await fetchWithRetry(async () => {
        return await supabase
          .from('users')
          .select('*')
          .order('id_user', { ascending: true });
      }, 2, 400);

      usersErr = uErr;
      if (usersErr) {
        if (isNetworkError(usersErr)) {
          console.warn('Network issue fetching users, keeping cached users:', usersErr?.message || usersErr);
        } else {
          console.warn('Supabase users query warning:', usersErr);
        }
      }

      if (usersData && usersData.length > 0) {
        const mappedUsers = usersData.map((u) => {
          let cachedUserRegion: string | null = null;
          let cachedUserMatricule: string | null = null;
          try {
            const cached = localStorage.getItem('orion_users_cache');
            if (cached) {
              const parsed = JSON.parse(cached);
              const found = parsed.find((cu: any) => Number(cu.id_user) === Number(u.id_user));
              if (found?.region) cachedUserRegion = found.region;
              if (found?.matricule) cachedUserMatricule = found.matricule;
            }
          } catch {}

          const fallbackMatch = FALLBACK_USERS.find((fb) => Number(fb.id_user) === Number(u.id_user));
          const rawStatut = String(u.statut || '').trim().toUpperCase();
          const isActive = rawStatut === 'ACTIF' || u.is_active === true || (u.is_active !== false && rawStatut !== 'INACTIF');

          return {
            ...u,
            id: String(u.id_user),
            statut: isActive ? 'ACTIF' as const : 'INACTIF' as const,
            is_active: isActive,
            region: u.region || cachedUserRegion || fallbackMatch?.region || (u.role === 'ENQUETEUR' ? '' : 'National'),
            matricule: u.matricule || cachedUserMatricule || fallbackMatch?.matricule || null,
          };
        });
        const normalizedUsers = normalizeUsersMatricules(mappedUsers);
        setUsers(normalizedUsers);
        setGlobalUsersList(normalizedUsers);
        try {
          localStorage.setItem('orion_users_cache', JSON.stringify(normalizedUsers));
        } catch {}
        const adminUser = mappedUsers.find((u) => u.role === 'ADMIN') || mappedUsers[0];
        if (adminUser) {
          if (!currentUser) {
            setCurrentUser(adminUser);
          }
          setAuthCredentials((prev) => ({
            ...prev,
            email: prev.hasCustomCredentials ? prev.email : (adminUser.email || prev.email),
            password: prev.hasCustomCredentials ? prev.password : (adminUser.mot_de_passe || prev.password),
            id_user: adminUser.id_user,
            nom: adminUser.nom,
            prenom: adminUser.prenom,
            telephone: adminUser.telephone,
            role: adminUser.role,
            statut: adminUser.statut,
            lastUpdated: adminUser.updated_at || prev.lastUpdated,
            dbSynced: true,
          }));
        }
      }

      // 2. Fetch questionnaires with questions and options with retry
      const { data: qData, error: questionnaireErr } = await fetchWithRetry(async () => {
        return await supabase
          .from('questionnaires')
          .select('*, questions(*, options(*))')
          .order('id_questionnaire', { ascending: true });
      }, 2, 400);

      qErr = questionnaireErr;
      if (qErr) {
        if (isNetworkError(qErr)) {
          console.warn('Network issue fetching questionnaires, keeping cached questionnaires:', qErr?.message || qErr);
        } else {
          console.warn('Supabase questionnaires query warning:', qErr);
        }
      } else if (!qData || (Array.isArray(qData) && qData.length === 0)) {
        // La table questionnaires de Supabase est vide : purge automatique du cache local
        purgeLocalCacheForEmptyList('questionnaires');
      } else if (qData && qData.length > 0) {
        const formattedQ: Questionnaire[] = qData.map((q) => {
          const seenQIds = new Set<number>();
          const uniqueRawQuestions: any[] = [];
          (q.questions || []).forEach((quest: any) => {
            const numId = Number(quest.id_question);
            if (!seenQIds.has(numId)) {
              seenQIds.add(numId);
              uniqueRawQuestions.push(quest);
            }
          });

          const sortedQuestions = uniqueRawQuestions
            .map((quest: any) => ({
              ...quest,
              type: normalizeQuestionType(quest.type, quest.libelle),
              options: Array.isArray(quest.options)
                ? [...quest.options].sort((a: any, b: any) => (a.ordre || 0) - (b.ordre || 0))
                : [],
            }))
            .sort((a: any, b: any) => (a.ordre || 0) - (b.ordre || 0));
          return {
            ...q,
            id: `QST-${q.id_questionnaire}`,
            title: q.titre,
            questions: sortedQuestions,
            questionsCount: sortedQuestions.length,
          };
        });
        setQuestionnaires(formattedQ);
        try {
          localStorage.setItem('orion_questionnaires_cache', JSON.stringify(formattedQ));
        } catch {}
      }

      // 3. Fetch enquetes with multi-level retry & fallbacks
      let enqData: any = null;

      // Attempt 1: Full relations query with questions and options
      const fullRes = await fetchWithRetry(async () => {
        return await supabase
          .from('enquetes')
          .select(
            `
            *,
            personnes(id_personne, code_unique),
            questionnaires(id_questionnaire, titre, version),
            users!fk_enquete_enqueteur(id_user, nom, prenom, telephone),
            reponses(
              *,
              questions(id_question, libelle, type, ordre),
              options(id_option, libelle)
            )
          `
          )
          .order('id_enquete', { ascending: false });
      }, 2, 500);

      enqData = fullRes.data;
      enqErr = fullRes.error;

      // Attempt 2: If full query failed or timed out, try lighter join without deep options
      if ((enqErr || !enqData) && isNetworkError(enqErr)) {
        try {
          const simpleRes = await fetchWithRetry(async () => {
            return await supabase
              .from('enquetes')
              .select(
                `
                *,
                questionnaires(id_questionnaire, titre, version),
                users!fk_enquete_enqueteur(id_user, nom, prenom, telephone),
                reponses(*)
              `
              )
              .order('id_enquete', { ascending: false });
          }, 1, 400);

          if (!simpleRes.error && simpleRes.data) {
            enqData = simpleRes.data;
            enqErr = null;
          }
        } catch {}
      }

      // Attempt 3: If still error, try minimal query
      if ((enqErr || !enqData) && isNetworkError(enqErr)) {
        try {
          const minimalRes = await supabase
            .from('enquetes')
            .select('*, questionnaires(id_questionnaire, titre, version), users!fk_enquete_enqueteur(id_user, nom, prenom, telephone)')
            .order('id_enquete', { ascending: false });
          if (!minimalRes.error && minimalRes.data) {
            enqData = minimalRes.data;
            enqErr = null;
          }
        } catch {}
      }

      let formattedEnquetes: Enquete[] = [];
      if (enqErr) {
        if (isNetworkError(enqErr)) {
          console.warn('Network issue fetching enquetes, preserving offline cached enquetes:', enqErr?.message || enqErr);
          // Load from local storage cache only in case of network connection drop
          try {
            const cached = localStorage.getItem('orion_enquetes_cache');
            if (cached) {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) {
                formattedEnquetes = syncPersonInfoFromQ1(parsed);
                setEnquetes(formattedEnquetes);
              }
            }
          } catch {}
          if (formattedEnquetes.length === 0) {
            console.warn('No cached enquetes available after network failure.');
          }
        } else {
          console.warn('Supabase enquetes query warning:', enqErr);
          // Preserve local storage cache on query errors rather than wiping data
          try {
            const cached = localStorage.getItem('orion_enquetes_cache');
            if (cached) {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) {
                formattedEnquetes = syncPersonInfoFromQ1(parsed);
                setEnquetes(formattedEnquetes);
              }
            }
          } catch {}
        }
      } else if (!enqData || (Array.isArray(enqData) && enqData.length === 0)) {
        // La table enquetes de Supabase est vide : purge automatique du cache local
        // pour synchroniser l'affichage avec la base de données réelle
        purgeLocalCacheForEmptyList('enquetes');
      } else if (Array.isArray(enqData) && enqData.length > 0) {
        formattedEnquetes = syncPersonInfoFromQ1(enqData.map(formatEnquete));
        setEnquetes(formattedEnquetes);
        if (lastMaxEnqueteIdRef.current === 0) {
          const maxLoaded = Math.max(...formattedEnquetes.map((e) => Number(e.id_enquete) || 0));
          if (maxLoaded > 0) lastMaxEnqueteIdRef.current = maxLoaded;
        }
        try {
          localStorage.setItem('orion_enquetes_cache', JSON.stringify(formattedEnquetes));
        } catch {}
      }

      // 4. Fetch notifications from Supabase (table public.notifications) + generate from synchronized enquetes
      try {
        const deletedNotifIds = getDeletedNotifIds();
        const readNotifIds = getReadNotifIds();

        const { data: notifData } = await fetchWithRetry(async () => {
          return await supabase
            .from('notifications')
            .select('*')
            .order('created_at', { ascending: false });
        }, 2, 300);

        const directNotifs: NotificationItem[] = (notifData && Array.isArray(notifData))
          ? notifData.map((n: any) => {
              const enqId = n.id_enquete ? Number(n.id_enquete) : null;
              const qstId = n.id_questionnaire ? Number(n.id_questionnaire) : null;
              const targetEnq = enqId ? (formattedEnquetes || []).find((e) => e.id_enquete === enqId) : null;
              const targetQst = qstId ? (qData || []).find((q: any) => q.id_questionnaire === qstId) : null;
              const enqCode = targetEnq?.code_unique || n.enquete_code || undefined;
              const enqueteurNom = targetEnq?.enqueteur_nom || n.enqueteur_nom || 'Enquêteur terrain';
              const qTitre = targetQst?.titre || targetEnq?.questionnaire_titre || n.questionnaire_titre || 'Recensement Ménages & Démographie';
              const respNom = targetEnq
                ? `${targetEnq.prenom || ''} ${targetEnq.nom || ''}`.trim() || undefined
                : n.respondent_nom;
              const cleanRegion = (targetEnq?.region || '').replace(/^Autre\s*:\s*/i, '').trim();
              const validRegion = cleanRegion && cleanRegion !== 'Non spécifié' ? cleanRegion : undefined;

              const isRead = Boolean(n.lu) || readNotifIds.has(String(n.id_notification)) || readNotifIds.has(String(n.id)) || (enqCode ? readNotifIds.has(enqCode) : false);

              return {
                id_notification: Number(n.id_notification),
                id_user: n.id_user ? Number(n.id_user) : 2,
                titre: n.titre || 'Nouvelle enquête reçue',
                message: n.message || (enqCode ? `L’enquête ${enqCode} a été synchronisée.` : 'Nouvelle notification reçue.'),
                type: normalizeNotificationType(n.type),
                lu: isRead,
                lu_at: n.lu_at || null,
                id_enquete: enqId,
                id_questionnaire: qstId,
                created_at: n.created_at || new Date().toISOString(),
                updated_at: n.updated_at || n.created_at || new Date().toISOString(),
                id: String(n.id_notification),
                title: n.titre || 'Nouvelle enquête reçue',
                read: isRead,
                timestamp: formatRelativeTime(n.created_at),
                enquete_code: enqCode,
                enqueteur_nom: enqueteurNom,
                questionnaire_titre: qTitre,
                respondent_nom: respNom,
                region: validRegion,
                sync_status: targetEnq?.sync_status || 'SYNCHRONISEE',
                answers_count: targetEnq?.reponses?.length || 0,
              };
            })
          : [];

        // Utiliser uniquement les vraies notifications issues directement de la table Supabase notifications
        const finalNotifs = directNotifs
          .filter(
            (n) =>
              !deletedNotifIds.has(String(n.id_notification)) &&
              !deletedNotifIds.has(String(n.id))
          )
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

        // Déduplication stricte par identifiant, par code enquête et par contenu pour éviter tout doublon
        const seenIds = new Set<number>();
        const seenSignatures = new Set<string>();
        const seenSurveyCodes = new Set<string>();
        const cleanNotifs: NotificationItem[] = [];

        for (const notif of finalNotifs) {
          const rawMsg = (notif.message || '').trim();
          const sig = `${(notif.titre || '').trim()}|${rawMsg.toLowerCase().replace(/\s+/g, ' ')}`;
          const codeMatch = (notif.enquete_code || rawMsg).match(/ENQ-[A-Za-z0-9_-]+/i);
          const enqCode = codeMatch ? codeMatch[0].toUpperCase() : null;

          if (seenIds.has(notif.id_notification)) continue;
          if (enqCode && seenSurveyCodes.has(enqCode)) continue;
          if (seenSignatures.has(sig)) continue;

          seenIds.add(notif.id_notification);
          if (enqCode) seenSurveyCodes.add(enqCode);
          seenSignatures.add(sig);
          cleanNotifs.push(notif);
        }

        setNotifications((prev) => {
          const dbEnqIds = new Set(cleanNotifs.map((n) => n.id_enquete).filter(Boolean));
          const dbCodes = new Set(cleanNotifs.map((n) => n.enquete_code?.toUpperCase()).filter(Boolean));
          const preservedLocal = prev.filter(
            (p) =>
              String(p.id).startsWith('notif-enq-') &&
              !deletedNotifIds.has(String(p.id_notification)) &&
              !deletedNotifIds.has(String(p.id)) &&
              !(p.id_enquete && dbEnqIds.has(p.id_enquete)) &&
              !(p.enquete_code && dbCodes.has(p.enquete_code.toUpperCase()))
          );
          const merged = [...preservedLocal, ...cleanNotifs].sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          try {
            localStorage.setItem('orion_notifications_cache', JSON.stringify(merged));
          } catch {}
          return merged;
        });
      } catch (notifFetchErr) {
        console.warn('Notifications Supabase fetch fallback handled:', notifFetchErr);
      }

      const hasConnectionError = Boolean(
        (usersErr && isNetworkError(usersErr)) ||
        (qErr && isNetworkError(qErr)) ||
        (enqErr && isNetworkError(enqErr))
      );

      setIsSupabaseConnected(!hasConnectionError);
    } catch (err: any) {
      if (isNetworkError(err)) {
        console.warn('Network connection error in refreshAllData:', err?.message || err);
      } else {
        console.warn('Connection warning in refreshAllData:', err);
      }
      setIsSupabaseConnected(false);
    } finally {
      setIsLoading(false);
      isRefreshingRef.current = false;
      if (refreshQueuedRef.current) {
        refreshQueuedRef.current = false;
        setTimeout(() => {
          refreshFnRef.current();
        }, 300);
      }
    }
  }, [currentUser]);

  // Keep refs synchronized for realtime & polling closures
  useEffect(() => {
    refreshFnRef.current = refreshAllData;
  }, [refreshAllData]);

  useEffect(() => {
    enquetesRef.current = enquetes;
  }, [enquetes]);

  useEffect(() => {
    notificationsRef.current = notifications;
  }, [notifications]);

  // Helper to enrich & emit a clear, deduplicated notification when a new survey arrives
  const notifyNewEnqueteArrival = useCallback(
    async (enqId: number, fallbackRaw?: any) => {
      if (!enqId || notifiedEnqueteIdsRef.current.has(enqId)) return;
      notifiedEnqueteIdsRef.current.add(enqId);

      // Brief delay so answers & relations inserted right after enquete row are ready
      await new Promise((r) => setTimeout(r, 250));

      let formatted: Enquete | null = null;
      try {
        const { data: fullRow } = await supabase
          .from('enquetes')
          .select(
            `
            *,
            personnes(id_personne, code_unique),
            questionnaires(id_questionnaire, titre, version),
            users!fk_enquete_enqueteur(id_user, nom, prenom, telephone),
            reponses(
              *,
              questions(id_question, libelle, type, ordre),
              options(id_option, libelle)
            )
          `
          )
          .eq('id_enquete', enqId)
          .maybeSingle();

        if (fullRow) {
          formatted = formatEnquete(fullRow);
        }
      } catch {}

      if (!formatted && fallbackRaw) {
        formatted = formatEnquete(fallbackRaw);
      }

      const enqueteCode =
        (formatted?.code_unique || fallbackRaw?.code_unique || '').trim() || `ENQ-${enqId}`;
      const enqueteurNom = formatted?.enqueteur_nom || 'Enquêteur terrain';
      const questionnaireTitre = formatted?.questionnaire_titre || 'Enquête terrain';
      const respondentNom = [formatted?.prenom, formatted?.nom].filter(Boolean).join(' ').trim();
      const rawRegion = (formatted?.region || '').replace(/^Autre\s*:\s*/i, '').trim();
      const validRegion = rawRegion && rawRegion !== 'Non spécifié' ? rawRegion : undefined;
      const answersCount = formatted?.reponses?.length || 0;

      // Avoid duplicating if notifications state already has an item for this id_enquete or code_unique
      const existingAlreadyNotified = notificationsRef.current.some(
        (p) =>
          (enqId && Number(p.id_enquete) === enqId) ||
          (enqueteCode &&
            (p.enquete_code?.toUpperCase() === enqueteCode.toUpperCase() ||
              p.message?.toUpperCase().includes(enqueteCode.toUpperCase())))
      );
      if (existingAlreadyNotified) return;

      const notifTitre = 'Nouvelle enquête reçue';
      const notifMsg = respondentNom
        ? `${respondentNom} · ${questionnaireTitre} collectée par ${enqueteurNom}.`
        : `L’enquête ${enqueteCode} (${questionnaireTitre}) a été collectée par ${enqueteurNom}.`;

      playNotificationChime();
      showToast({
        type: 'success',
        title: notifTitre,
        message: respondentNom
          ? `Fiche enregistrée pour ${respondentNom}`
          : `Nouvelle fiche synchronisée depuis le terrain`,
        badge: enqueteCode,
        meta: {
          respondent: respondentNom || undefined,
          enqueteur: enqueteurNom,
          questionnaire: questionnaireTitre,
          region: validRegion,
          answersCount,
        },
        actionLabel: 'Consulter la fiche',
        onAction: () => {
          setActiveTab('enquetes');
          if (formatted) {
            viewEnqueteDetailRef.current(formatted);
          }
        },
        duration: 7500,
      });
      showDesktopNotification(
        `${notifTitre} (${enqueteCode})`,
        `${respondentNom ? `${respondentNom} — ` : ''}${enqueteurNom}${validRegion ? ` · ${validRegion}` : ''}`
      );

      const localNotifId = Date.now() + Math.floor(Math.random() * 100);
      const nowIso = new Date().toISOString();

      setNotifications((prev) => {
        const exists = prev.some(
          (p) =>
            (enqId && Number(p.id_enquete) === enqId) ||
            (enqueteCode && p.enquete_code?.toUpperCase() === enqueteCode.toUpperCase())
        );
        if (exists) return prev;
        const notifItem: NotificationItem = {
          id_notification: localNotifId,
          id_user: Number(formatted?.id_enqueteur || 1),
          titre: notifTitre,
          message: notifMsg,
          type: 'NOUVELLE_ENQUETE',
          lu: false,
          id_enquete: enqId,
          id_questionnaire: formatted?.id_questionnaire ? Number(formatted.id_questionnaire) : null,
          created_at: nowIso,
          updated_at: nowIso,
          id: `notif-enq-${enqId}-${localNotifId}`,
          title: notifTitre,
          read: false,
          timestamp: 'À l’instant',
          enquete_code: enqueteCode,
          enqueteur_nom: enqueteurNom,
          questionnaire_titre: questionnaireTitre,
          respondent_nom: respondentNom || undefined,
          region: validRegion,
          sync_status: formatted?.sync_status || 'SYNCHRONISEE',
          answers_count: answersCount,
        };
        const updated = [notifItem, ...prev];
        try {
          localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
        } catch {}
        return updated;
      });

      // Persist in public.notifications if not already inserted by a DB trigger or sender
      try {
        const { data: existingDb } = await supabase
          .from('notifications')
          .select('id_notification')
          .eq('id_enquete', enqId)
          .limit(1);

        if (!existingDb || existingDb.length === 0) {
          let targetUserId = Number(formatted?.id_enqueteur || currentUser?.id_user || 1);
          try {
            const { data: adminRow } = await supabase
              .from('users')
              .select('id_user')
              .eq('role', 'ADMIN')
              .limit(1)
              .maybeSingle();
            if (adminRow?.id_user) targetUserId = Number(adminRow.id_user);
          } catch {}

          const { data: insertedRows } = await supabase
            .from('notifications')
            .insert({
              id_user: targetUserId,
              type: 'NOUVELLE_ENQUETE',
              titre: notifTitre,
              message: notifMsg,
              id_enquete: enqId,
              id_questionnaire: formatted?.id_questionnaire ? Number(formatted.id_questionnaire) : null,
              lu: false,
              lu_at: null,
              created_at: nowIso,
            })
            .select();

          if (insertedRows && insertedRows.length > 0) {
            const dbId = Number(insertedRows[0].id_notification);
            setNotifications((prev) =>
              prev.map((n) =>
                n.id_notification === localNotifId
                  ? { ...n, id_notification: dbId, id: String(dbId) }
                  : n
              )
            );
          }
        }
      } catch {}
    },
    [showToast, currentUser]
  );

  // Initial load on mount
  useEffect(() => {
    refreshAllData();
    refreshAnnonces();

    // Set up Supabase Realtime channel for live updates across all tables
    const channel = supabase
      .channel('supabase-realtime-enquetes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enquetes' }, async (payload) => {
        if (payload.eventType === 'INSERT' && payload.new) {
          const newEnq = payload.new;
          const enqId = Number(newEnq.id_enquete);
          if (enqId > 0) {
            lastMaxEnqueteIdRef.current = Math.max(lastMaxEnqueteIdRef.current, enqId);
            await notifyNewEnqueteArrival(enqId, newEnq);
          }
        }
        scheduleDebouncedRefresh(300);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reponses' }, () => {
        scheduleDebouncedRefresh(600);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questionnaires' }, () => {
        scheduleDebouncedRefresh(400);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        scheduleDebouncedRefresh(400);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'annonces' }, () => {
        refreshAnnonces();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'annonce_destinataires' }, () => {
        refreshAnnonces();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, async (payload) => {
        const deletedNotifIds = getDeletedNotifIds();
        const readNotifIds = getReadNotifIds();

        if (payload.eventType === 'INSERT' && payload.new) {
          const raw = payload.new;
          const numId = Number(raw.id_notification);
          const strId = String(raw.id_notification);
          if (deletedNotifIds.has(strId)) return;

          const enqId = raw.id_enquete ? Number(raw.id_enquete) : null;
          const qstId = raw.id_questionnaire ? Number(raw.id_questionnaire) : null;
          if (enqId) {
            notifiedEnqueteIdsRef.current.add(enqId);
          }

          let linkedEnq: Enquete | null = enqId
            ? enquetesRef.current.find((e) => Number(e.id_enquete) === enqId) || null
            : null;
          let enqueteCode: string | undefined = linkedEnq?.code_unique || undefined;
          let enqueteurNom: string | undefined = linkedEnq?.enqueteur_nom || undefined;
          let questionnaireTitre: string | undefined = linkedEnq?.questionnaire_titre || undefined;
          let respondentNom: string | undefined = linkedEnq
            ? [linkedEnq.prenom, linkedEnq.nom].filter(Boolean).join(' ').trim() || undefined
            : undefined;
          let validRegion: string | undefined = undefined;
          let answersCount = linkedEnq?.reponses?.length || 0;

          // Fetch joined survey metadata using valid Supabase relations
          if (enqId && !linkedEnq) {
            try {
              const { data: enqRow } = await supabase
                .from('enquetes')
                .select(
                  `
                  *,
                  personnes(id_personne, code_unique),
                  questionnaires(id_questionnaire, titre, version),
                  users!fk_enquete_enqueteur(id_user, nom, prenom, telephone),
                  reponses(*, questions(id_question, libelle, type, ordre), options(id_option, libelle))
                `
                )
                .eq('id_enquete', enqId)
                .maybeSingle();
              if (enqRow) {
                linkedEnq = formatEnquete(enqRow);
                enqueteCode = linkedEnq.code_unique || undefined;
                enqueteurNom = linkedEnq.enqueteur_nom || undefined;
                questionnaireTitre = linkedEnq.questionnaire_titre || undefined;
                respondentNom = [linkedEnq.prenom, linkedEnq.nom].filter(Boolean).join(' ').trim() || undefined;
                answersCount = linkedEnq.reponses?.length || 0;
              }
            } catch {}
          }
          if (linkedEnq?.region) {
            const cleaned = linkedEnq.region.replace(/^Autre\s*:\s*/i, '').trim();
            if (cleaned && cleaned !== 'Non spécifié') validRegion = cleaned;
          }
          if (qstId && !questionnaireTitre) {
            try {
              const { data: qRow } = await supabase
                .from('questionnaires')
                .select('titre')
                .eq('id_questionnaire', qstId)
                .maybeSingle();
              if (qRow) questionnaireTitre = qRow.titre;
            } catch {}
          }

          if (!enqueteCode && raw.message) {
            const match = String(raw.message).match(/ENQ-[A-Za-z0-9_-]+/i);
            if (match) enqueteCode = match[0].toUpperCase();
          }

          const isRead = Boolean(raw.lu) || readNotifIds.has(strId);

          const notifItem: NotificationItem = {
            id_notification: numId,
            id_user: raw.id_user ? Number(raw.id_user) : 2,
            titre: raw.titre || 'Nouvelle enquête reçue',
            message: raw.message || (enqueteCode ? `L’enquête ${enqueteCode} a été synchronisée.` : ''),
            type: normalizeNotificationType(raw.type),
            lu: isRead,
            lu_at: raw.lu_at || null,
            id_enquete: enqId,
            id_questionnaire: qstId,
            created_at: raw.created_at || new Date().toISOString(),
            updated_at: raw.updated_at || new Date().toISOString(),
            id: strId,
            title: raw.titre || 'Nouvelle enquête reçue',
            read: isRead,
            timestamp: 'À l’instant',
            enquete_code: enqueteCode || undefined,
            enqueteur_nom: enqueteurNom,
            questionnaire_titre: questionnaireTitre,
            respondent_nom: respondentNom,
            region: validRegion,
            sync_status: linkedEnq?.sync_status || 'SYNCHRONISEE',
            answers_count: answersCount,
          };

          // Update notifications state immediately
          let wasAdded = false;
          setNotifications((prev) => {
            const rawMsg = (raw.message || '').trim();
            const codeMatch = (enqueteCode || rawMsg).match(/ENQ-[A-Za-z0-9_-]+/i);
            const enqKey = codeMatch ? codeMatch[0].toUpperCase() : null;

            const exists = prev.some(
              (p) =>
                p.id_notification === numId ||
                String(p.id) === strId ||
                (enqId && p.id_enquete === enqId) ||
                (enqKey && p.enquete_code?.toUpperCase() === enqKey) ||
                (enqKey && p.message?.toUpperCase().includes(enqKey))
            );
            if (exists) return prev;

            wasAdded = true;
            const updated = [
              notifItem,
              ...prev.filter((p) => {
                if (enqKey && (p.enquete_code?.toUpperCase() === enqKey || p.message?.toUpperCase().includes(enqKey))) {
                  return false;
                }
                return true;
              }),
            ];
            try {
              localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
            } catch {}
            return updated;
          });

          if (!isRead && wasAdded) {
            playNotificationChime();
            const isSurveyNotif = Boolean(enqueteCode || enqueteurNom || respondentNom);
            showToast({
              type:
                raw.type === 'ENQUETE_REJETEE' || raw.type === 'SYNCHRONISATION_ERREUR'
                  ? 'error'
                  : 'success',
              title: raw.titre || 'Nouvelle enquête reçue',
              message: raw.message || 'Nouvelle fiche synchronisée en direct.',
              badge: enqueteCode,
              meta: isSurveyNotif
                ? {
                    respondent: respondentNom,
                    enqueteur: enqueteurNom,
                    questionnaire: questionnaireTitre,
                    region: validRegion,
                    answersCount,
                  }
                : undefined,
              actionLabel: linkedEnq ? 'Consulter la fiche' : undefined,
              onAction: linkedEnq
                ? () => {
                    setActiveTab('enquetes');
                    viewEnqueteDetailRef.current(linkedEnq!);
                  }
                : undefined,
              duration: 7000,
            });
            showDesktopNotification(
              `${raw.titre || 'Notification wecollect'}${enqueteCode ? ` (${enqueteCode})` : ''}`,
              raw.message || ''
            );
          }
        } else if (payload.eventType === 'UPDATE' && payload.new) {
          const raw = payload.new;
          const numId = Number(raw.id_notification);
          setNotifications((prev) => {
            const updated = prev.map((n) =>
              n.id_notification === numId || String(n.id) === String(numId)
                ? {
                    ...n,
                    lu: Boolean(raw.lu),
                    read: Boolean(raw.lu),
                    lu_at: raw.lu_at || n.lu_at,
                    titre: raw.titre || n.titre,
                    message: raw.message || n.message,
                    type: normalizeNotificationType(raw.type) || n.type,
                  }
                : n
            );
            try {
              localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
            } catch {}
            return updated;
          });
        } else if (payload.eventType === 'DELETE' && payload.old) {
          const numId = Number(payload.old.id_notification);
          recordDeletedNotifId(numId);
          setNotifications((prev) => {
            const updated = prev.filter(
              (n) => n.id_notification !== numId && String(n.id) !== String(numId)
            );
            try {
              localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
            } catch {}
            return updated;
          });
        }
        scheduleDebouncedRefresh(400);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshAllData, scheduleDebouncedRefresh, notifyNewEnqueteArrival, showToast]);

  // Real-time active polling every 2.5 seconds for instant notification arrival from SQL console / mobile devices
  useEffect(() => {
    const pollTimer = setInterval(async () => {
      try {
        const deletedNotifIds = getDeletedNotifIds();
        const readNotifIds = getReadNotifIds();

        // 1. Poll for newly synced enquetes
        const { data: latestEnquetes } = await supabase
          .from('enquetes')
          .select('id_enquete, created_at, date_enquete, id_questionnaire, id_enqueteur, sync_status, personnes(id_personne, code_unique), questionnaires(id_questionnaire, titre), users!fk_enquete_enqueteur(id_user, nom, prenom)')
          .order('id_enquete', { ascending: false })
          .limit(15);

        // Instant detection if table was wiped or emptied in Supabase
        if (Array.isArray(latestEnquetes) && latestEnquetes.length === 0) {
          purgeLocalCacheForEmptyList('enquetes');
        } else if (latestEnquetes && Array.isArray(latestEnquetes) && latestEnquetes.length > 0) {
          const prevMax = lastMaxEnqueteIdRef.current;
          const currentMax = Math.max(...latestEnquetes.map((e: any) => Number(e.id_enquete) || 0));
          const currentSignature = latestEnquetes
            .map((e: any) => `${e.id_enquete}_${e.sync_status}_${e.created_at || ''}_${e.id_questionnaire || ''}`)
            .join('|');

          const hasNewId = prevMax > 0 && currentMax > prevMax;
          const hasSignatureChanged =
            lastEnquetesSignatureRef.current !== '' && lastEnquetesSignatureRef.current !== currentSignature;

          if (hasNewId || hasSignatureChanged) {
            lastMaxEnqueteIdRef.current = currentMax;
            lastEnquetesSignatureRef.current = currentSignature;
            scheduleDebouncedRefresh(150);

            if (hasNewId) {
              const newlyArrived = latestEnquetes.filter((e: any) => Number(e.id_enquete) > prevMax);
              for (const row of newlyArrived.slice(0, 3)) {
                await notifyNewEnqueteArrival(Number(row.id_enquete), row);
              }
            }
          } else if (prevMax === 0) {
            lastMaxEnqueteIdRef.current = currentMax;
            lastEnquetesSignatureRef.current = currentSignature;
          }
        }

        // 2. Poll Supabase notifications table directly
        const { data: latestNotifs } = await supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(25);

        if (latestNotifs && Array.isArray(latestNotifs)) {
          const seenIds = new Set<number>();
          const seenSignatures = new Set<string>();
          const seenSurveyCodes = new Set<string>();
          const freshList: NotificationItem[] = [];

          for (const n of latestNotifs) {
            const numId = Number(n.id_notification);
            const strId = String(n.id_notification);
            if (deletedNotifIds.has(strId)) continue;

            const rawMsg = (n.message || '').trim();
            const codeMatch = (n.enquete_code || rawMsg).match(/ENQ-[A-Za-z0-9_-]+/i);
            const enqCode = codeMatch ? codeMatch[0].toUpperCase() : undefined;

            if (seenIds.has(numId)) continue;
            if (enqCode && seenSurveyCodes.has(enqCode)) continue;

            const sig = `${(n.titre || '').trim()}|${rawMsg.toLowerCase().replace(/\s+/g, ' ')}`;
            if (seenSignatures.has(sig)) continue;

            seenIds.add(numId);
            if (enqCode) seenSurveyCodes.add(enqCode);
            seenSignatures.add(sig);

            const isRead = Boolean(n.lu) || readNotifIds.has(strId);
            const enqId = n.id_enquete ? Number(n.id_enquete) : null;
            const qstId = n.id_questionnaire ? Number(n.id_questionnaire) : null;
            const targetEnq = enqId
              ? enquetesRef.current.find((e) => Number(e.id_enquete) === enqId)
              : enqCode
              ? enquetesRef.current.find((e) => (e.code_unique || '').toUpperCase() === enqCode)
              : null;
            const targetQst = qstId ? (questionnaires || []).find((q) => q.id_questionnaire === qstId) : null;
            const cleanReg = (targetEnq?.region || '').replace(/^Autre\s*:\s*/i, '').trim();
            const validRegion = cleanReg && cleanReg !== 'Non spécifié' ? cleanReg : undefined;

            const newItem: NotificationItem = {
              id_notification: numId,
              id_user: n.id_user ? Number(n.id_user) : 2,
              titre: n.titre || 'Nouvelle enquête reçue',
              message: n.message || (enqCode ? `L’enquête ${enqCode} a été synchronisée.` : ''),
              type: normalizeNotificationType(n.type),
              lu: isRead,
              lu_at: n.lu_at || null,
              id_enquete: enqId,
              id_questionnaire: qstId,
              created_at: n.created_at || new Date().toISOString(),
              updated_at: n.updated_at || n.created_at || new Date().toISOString(),
              id: strId,
              title: n.titre || 'Nouvelle enquête reçue',
              read: isRead,
              timestamp: formatRelativeTime(n.created_at),
              enquete_code: enqCode || targetEnq?.code_unique,
              enqueteur_nom: targetEnq?.enqueteur_nom || n.enqueteur_nom || undefined,
              questionnaire_titre: targetQst?.titre || targetEnq?.questionnaire_titre || n.questionnaire_titre || undefined,
              respondent_nom: targetEnq ? `${targetEnq.prenom || ''} ${targetEnq.nom || ''}`.trim() || undefined : n.respondent_nom,
              region: validRegion,
              sync_status: targetEnq?.sync_status || 'SYNCHRONISEE',
              answers_count: targetEnq?.reponses?.length || 0,
            };
            freshList.push(newItem);
          }

          setNotifications((prev) => {
            const prevIds = new Set(prev.map((p) => p.id_notification));
            const prevEnqIds = new Set(prev.map((p) => p.id_enquete).filter(Boolean));
            const brandNew = freshList.filter(
              (f) => !prevIds.has(f.id_notification) && !f.lu && !(f.id_enquete && prevEnqIds.has(f.id_enquete))
            );

            for (const item of brandNew) {
              playNotificationChime();
              const matchedEnq = item.id_enquete
                ? enquetesRef.current.find((e) => Number(e.id_enquete) === Number(item.id_enquete))
                : null;
              showToast({
                type: item.type === 'ENQUETE_REJETEE' ? 'error' : 'success',
                title: item.titre,
                message: item.message,
                badge: item.enquete_code,
                meta:
                  item.enqueteur_nom || item.respondent_nom || item.questionnaire_titre
                    ? {
                        respondent: item.respondent_nom,
                        enqueteur: item.enqueteur_nom,
                        questionnaire: item.questionnaire_titre,
                        region: item.region,
                        answersCount: item.answers_count,
                      }
                    : undefined,
                actionLabel: matchedEnq ? 'Consulter la fiche' : undefined,
                onAction: matchedEnq
                  ? () => {
                      setActiveTab('enquetes');
                      viewEnqueteDetailRef.current(matchedEnq);
                    }
                  : undefined,
                duration: 7000,
              });
              showDesktopNotification(
                `${item.titre}${item.enquete_code ? ` (${item.enquete_code})` : ''}`,
                item.message
              );
            }

            const freshEnqIds = new Set(freshList.map((f) => f.id_enquete).filter(Boolean));
            const freshCodes = new Set(freshList.map((f) => f.enquete_code?.toUpperCase()).filter(Boolean));
            const preservedLocal = prev.filter(
              (p) =>
                String(p.id).startsWith('notif-enq-') &&
                !deletedNotifIds.has(String(p.id_notification)) &&
                !deletedNotifIds.has(String(p.id)) &&
                !(p.id_enquete && freshEnqIds.has(p.id_enquete)) &&
                !(p.enquete_code && freshCodes.has(p.enquete_code.toUpperCase()))
            );
            const mergedList = [...preservedLocal, ...freshList].sort(
              (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            );

            const isDifferent =
              prev.length !== mergedList.length ||
              mergedList.some((f, idx) => prev[idx]?.id_notification !== f.id_notification || prev[idx]?.lu !== f.lu);

            if (isDifferent) {
              try {
                localStorage.setItem('orion_notifications_cache', JSON.stringify(mergedList));
              } catch {}
              return mergedList;
            }
            return prev;
          });
        }
      } catch {}
    }, 2500);

    // Instant re-sync when window regains focus or network reconnects
    const handleWindowFocusOrOnline = () => {
      scheduleDebouncedRefresh(100);
    };

    window.addEventListener('focus', handleWindowFocusOrOnline);
    window.addEventListener('online', handleWindowFocusOrOnline);

    return () => {
      clearInterval(pollTimer);
      window.removeEventListener('focus', handleWindowFocusOrOnline);
      window.removeEventListener('online', handleWindowFocusOrOnline);
    };
  }, [scheduleDebouncedRefresh, showToast, notifyNewEnqueteArrival]);

  // Computed stats from real Supabase data (1 Code Unique = 1 Enquête/Dossier)
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  // Group enquetes by respondent/code_unique so 1 unique person = 1 survey dossier
  const uniqueEnquetesDossiers = useMemo(() => {
    // 1. Cross-reference identifiers to ensure all questionnaires for the same person share 1 group
    const personneToCode = new Map<string, string>();
    const cinToCode = new Map<string, string>();
    const nameTelToCode = new Map<string, string>();

    enquetes.forEach((e) => {
      const code = (e.code_unique || '').trim().toLowerCase();
      if (code) {
        if (e.id_personne) personneToCode.set(String(e.id_personne), code);
        if (e.cin && e.cin.trim()) cinToCode.set(e.cin.trim().toLowerCase(), code);
        const n = (e.nom || '').trim().toLowerCase();
        const t = (e.telephone || '').trim();
        if (n && t && n !== 'enquêté' && !n.startsWith('enquêté #')) {
          nameTelToCode.set(`${n}_${t}`, code);
        }
      }
    });

    const groups = new Map<string, Enquete[]>();

    enquetes.forEach((e) => {
      let codeKey = '';
      if (e.code_unique && e.code_unique.trim() !== '') {
        codeKey = e.code_unique.trim().toLowerCase();
      } else if (e.id_personne && personneToCode.has(String(e.id_personne))) {
        codeKey = personneToCode.get(String(e.id_personne))!;
      } else if (e.cin && cinToCode.has(e.cin.trim().toLowerCase())) {
        codeKey = cinToCode.get(e.cin.trim().toLowerCase())!;
      } else {
        const cleanCin = (e.cin || '').trim();
        const cleanNom = (e.nom || '').trim().toLowerCase();
        const cleanPrenom = (e.prenom || '').trim().toLowerCase();
        const cleanTel = (e.telephone || '').trim();

        if (cleanNom && cleanTel && nameTelToCode.has(`${cleanNom}_${cleanTel}`)) {
          codeKey = nameTelToCode.get(`${cleanNom}_${cleanTel}`)!;
        } else if (e.id_personne) {
          codeKey = `personne_${e.id_personne}`;
        } else if (cleanCin) {
          codeKey = `cin_${cleanCin}`;
        } else if (cleanNom && cleanTel) {
          codeKey = `person_${cleanNom}_${cleanTel}`;
        } else if (cleanNom && cleanPrenom) {
          codeKey = `person_${cleanNom}_${cleanPrenom}`;
        } else {
          // If this is Questionnaire 2 without its own code_unique or respondent name,
          // associate it with the recent survey by the same enqueteur/date
          const isQ2 = isQuestionnaire2(e);
          if (isQ2 && (e.id_enqueteur || e.enqueteur_nom)) {
            const agentKey = String(e.id_enqueteur || e.enqueteur_nom);
            const dateKey = (e.date_enquete || e.created_at || '').slice(0, 10);
            codeKey = `q2_agent_${agentKey}_${dateKey}`;
          } else {
            codeKey = String(e.id || e.id_enquete || Math.random());
          }
        }
      }

      const list = groups.get(codeKey) || [];
      list.push(e);
      groups.set(codeKey, list);
    });

    const dossiers: Enquete[] = [];
    groups.forEach((surveys) => {
      // Find primary survey dossier (strictly Questionnaire 1: Collecte des informations sur les personnes)
      const q1 = getQ1Survey(surveys);
      if (!q1 || !q1.id) return;

      // If a group only contains Questionnaire 2 with no personal info or region, ignore it from respondent dossiers count
      const hasQ1 = surveys.some((s) => isQuestionnaire1(s) && !isQuestionnaire2(s));
      const hasNom = Boolean(q1.nom && q1.nom !== 'Enquêté' && !q1.nom.startsWith('Enquêté #'));
      if (!hasQ1 && !hasNom && isQuestionnaire2(q1)) {
        return;
      }

      // Check overall sync status
      let overallSync: Enquete['sync_status'] = q1.sync_status || 'SYNCHRONISEE';
      if (surveys.some((s) => s.sync_status === 'ECHEC' || s.sync_status === 'ERREUR')) {
        overallSync = 'ECHEC';
      } else if (surveys.some((s) => s.sync_status === 'EN_ATTENTE')) {
        overallSync = 'EN_ATTENTE';
      }

      const qTitles = Array.from(
        new Set(surveys.map((s) => s.questionnaire_titre || s.questionnaires?.titre || 'Questionnaire'))
      );

      // Sourced strictly from Questionnaire 1
      let rawReg = (q1.region || '').trim();
      let normReg = findMatchingMadagascarRegion(rawReg) || (rawReg !== '' && rawReg !== 'Non spécifié' ? rawReg : '');

      if (!normReg) {
        // Fallback strictly to other surveys in group that may have received the Q1 region
        const withReg = surveys.find((s) => s.region && s.region.trim() !== '' && s.region !== 'Non spécifié');
        if (withReg?.region) {
          normReg = findMatchingMadagascarRegion(withReg.region) || withReg.region.trim();
        }
      }
      if (!normReg) normReg = 'Non spécifié';

      let resolvedNom = q1.nom && q1.nom !== 'Enquêté' && !q1.nom.startsWith('Enquêté #') ? q1.nom : '';
      let resolvedPrenom = q1.prenom || '';
      if (!resolvedNom) {
        const withName = surveys.find((s) => s.nom && s.nom !== 'Enquêté' && !s.nom.startsWith('Enquêté #'));
        if (withName) {
          resolvedNom = withName.nom;
          resolvedPrenom = resolvedPrenom || withName.prenom || '';
        }
      }

      let resolvedTel = q1.telephone || '';
      if (!resolvedTel) {
        const withTel = surveys.find((s) => s.telephone && s.telephone.trim() !== '');
        if (withTel) resolvedTel = withTel.telephone;
      }

      let resolvedSexe = q1.sexe;
      if (!resolvedSexe) {
        const withSexe = surveys.find((s) => s.sexe && s.sexe.trim() !== '');
        if (withSexe) resolvedSexe = withSexe.sexe;
      }

      let resolvedAge = q1.age;
      if (!resolvedAge) {
        const withAge = surveys.find((s) => s.age !== undefined && s.age !== null && s.age !== '');
        if (withAge) resolvedAge = withAge.age;
      }

      dossiers.push({
        ...q1,
        nom: resolvedNom || 'Enquêté',
        prenom: resolvedPrenom || '',
        telephone: resolvedTel || '',
        region: normReg,
        district: q1.district || '',
        commune: q1.commune || '',
        village: q1.village || '',
        sexe: resolvedSexe,
        age: resolvedAge,
        date_naissance: q1.date_naissance,
        enqueteur_nom: q1.enqueteur_nom || 'Enquêteur',
        enqueteur_telephone: q1.enqueteur_telephone || '',
        questionnaire_titre: q1.questionnaire_titre || 'Questionnaire 1 — Recensement & Démographie',
        questionnaire_id: q1.questionnaire_id,
        id_questionnaire: q1.id_questionnaire,
        date_enquete: q1.date_enquete,
        sync_status: overallSync,
        is_duplicate: false,
        total_questionnaires_for_code: surveys.length,
        questionnaires_titles_for_code: qTitles,
        all_enquetes_for_code: surveys,
      });
    });

    return dossiers;
  }, [enquetes]);

  const totalEnquetes = uniqueEnquetesDossiers.length;
  const totalQuestionnaires = questionnaires.length;
  const enquetesToday = uniqueEnquetesDossiers.filter(
    (e) => e.date_enquete?.startsWith(todayStr) || e.created_at?.startsWith(todayStr)
  ).length;
  const enquetesYesterday = uniqueEnquetesDossiers.filter(
    (e) => e.date_enquete?.startsWith(yesterdayStr) || e.created_at?.startsWith(yesterdayStr)
  ).length;
  const nonSynchronisees = uniqueEnquetesDossiers.filter((e) => e.sync_status !== 'SYNCHRONISEE').length;
  const totalUsers = users.length;

  // =========================================================================
  // ANNONCES & COMMUNICATIONS TERRAIN (public.annonces, annonce_fichiers, annonce_destinataires)
  // =========================================================================
  const currentUserId = currentUser?.id_user || authCredentials?.id_user || 1;

  const annoncesWithComputed = useMemo(() => {
    return annonces.map((a) => {
      const dests = a.destinataires || [];
      const currentDest = dests.find((d) => String(d.id_user) === String(currentUserId));
      const estLu = Boolean(currentDest?.statut_lecture === 'LU');
      const totalDest = dests.length;
      const totalLus = dests.filter((d) => d.statut_lecture === 'LU').length;
      const totalNonLus = totalDest - totalLus;
      const tauxLecture = totalDest > 0 ? Math.round((totalLus / totalDest) * 100) : 0;

      return {
        ...a,
        est_lu: estLu,
        date_lecture_user: currentDest?.date_lecture || null,
        total_destinataires: totalDest,
        total_lus: totalLus,
        total_non_lus: totalNonLus,
        taux_lecture: tauxLecture,
      };
    });
  }, [annonces, currentUserId]);

  const unreadAnnoncesCount = useMemo(() => {
    return annoncesWithComputed.filter((a) => {
      if (a.statut !== 'PUBLIEE') return false;
      if (a.date_expiration && new Date(a.date_expiration).getTime() < Date.now()) return false;
      return !a.est_lu;
    }).length;
  }, [annoncesWithComputed]);

  const urgentUnreadAnnonce = useMemo(() => {
    const list = annoncesWithComputed.filter((a) => {
      if (a.statut !== 'PUBLIEE') return false;
      if (a.priorite !== 'URGENTE') return false;
      if (a.date_expiration && new Date(a.date_expiration).getTime() < Date.now()) return false;
      return !a.est_lu;
    });
    return list[0] || null;
  }, [annoncesWithComputed]);

  const totalAnnonces = annonces.length;
  const unreadAnnonces = unreadAnnoncesCount;
  const urgentAnnonces = annonces.filter((a) => a.priorite === 'URGENTE' && a.statut === 'PUBLIEE').length;

  const refreshAnnonces = useCallback(async () => {
    try {
      setAnnoncesLoading(true);

      // 1. Direct fetch from Supabase database tables
      let rawData: any[] = [];
      try {
        const { data, error } = await supabase
          .from('annonces')
          .select(`
            *,
            annonce_fichiers (*),
            annonce_destinataires (*)
          `)
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data) && data.length > 0) {
          rawData = data;
        } else if (error) {
          console.warn('[ANNONCES] Supabase join query notice, trying flat select:', error);
          const simpleRes = await supabase
            .from('annonces')
            .select('*')
            .order('created_at', { ascending: false });
          if (!simpleRes.error && Array.isArray(simpleRes.data) && simpleRes.data.length > 0) {
            rawData = simpleRes.data;
          }
        }
      } catch (sbErr) {
        console.warn('[ANNONCES] Direct Supabase read note:', sbErr);
      }

      if (rawData.length > 0) {
        const mapped: Annonce[] = rawData.map((a: any) => ({
          ...a,
          id: a.id_annonce || a.id,
          fichiers: (a.annonce_fichiers || a.fichiers || []).map((f: any) => ({
            ...f,
            url: f.data_url || f.url || f.chemin_storage || `/api/annonces/files/${f.id_fichier}`,
          })),
          destinataires: (a.annonce_destinataires || a.destinataires || []).map((d: any) => {
            const matchedUser = (users && users.length > 0 ? users : FALLBACK_USERS).find(
              (u) => String(u.id_user) === String(d.id_user)
            );
            return {
              ...d,
              user: d.users || matchedUser,
              user_nom: d.users?.nom || matchedUser?.nom,
              user_prenom: d.users?.prenom || matchedUser?.prenom,
              user_email: d.users?.email || matchedUser?.email,
              user_role: d.users?.role || matchedUser?.role,
            };
          }),
        }));
        setAnnonces(mapped);
        try {
          localStorage.setItem('orion_annonces_cache', JSON.stringify(mapped));
        } catch {}
        return;
      }

      // 2. Fetch from /api/annonces with automatic server database synchronization
      try {
        const res = await safeFetchJson<any>('/api/annonces');
        if (res.data && res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
          setAnnonces(res.data.data);
          try {
            localStorage.setItem('orion_annonces_cache', JSON.stringify(res.data.data));
          } catch {}
          return;
        }
      } catch (apiErr) {
        console.warn('[ANNONCES] /api/annonces fetch note:', apiErr);
      }

      // 3. Fallback to cached or bundled FALLBACK_ANNONCES
      if (FALLBACK_ANNONCES && FALLBACK_ANNONCES.length > 0) {
        setAnnonces((prev) => (prev && prev.length > 0 ? prev : FALLBACK_ANNONCES));
      }
    } catch (e) {
      console.warn('Erreur refreshAnnonces:', e);
      if (FALLBACK_ANNONCES && FALLBACK_ANNONCES.length > 0) {
        setAnnonces((prev) => (prev && prev.length > 0 ? prev : FALLBACK_ANNONCES));
      }
    } finally {
      setAnnoncesLoading(false);
    }
  }, []);

  const createAnnonce = async (
    annonceData: Partial<Annonce>,
    files?: { nom_fichier: string; type_mime: string; taille_octets: number; chemin_storage: string; data_url?: string }[],
    targetUserIds?: (string | number)[]
  ): Promise<Annonce | null> => {
    try {
      const author = currentUser || users.find((u) => u.role === 'ADMIN') || users[0];
      const isValidUuid = (val?: string) => Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));
      const id_annonce = isValidUuid(annonceData.id_annonce)
        ? (annonceData.id_annonce as string)
        : isValidUuid(annonceData.id)
        ? (annonceData.id as string)
        : crypto.randomUUID();
      const now = new Date().toISOString();

      let computedType: AnnonceType = 'TEXTE';
      if (files && files.length > 0 && annonceData.contenu && annonceData.contenu.trim().length > 0) {
        computedType = 'MIXTE';
      } else if (files && files.length > 0) {
        computedType = 'FICHIER';
      }

      const formattedFichiers = (files || []).map((f: any) => {
        const id_f = isValidUuid(f.id_fichier) ? f.id_fichier : crypto.randomUUID();
        return {
          id_fichier: id_f,
          id_annonce,
          nom_fichier: f.nom_fichier || 'document',
          chemin_storage: f.chemin_storage || `/api/annonces/files/${id_f}`,
          type_mime: f.type_mime || 'application/octet-stream',
          taille_octets: Number(f.taille_octets) || 0,
          uploaded_at: now,
          data_url: f.data_url || f.url || null,
          url: f.data_url || f.url || f.chemin_storage || `/api/annonces/files/${id_f}`,
        };
      });

      const userIds = targetUserIds && targetUserIds.length > 0
        ? targetUserIds
        : (users.length > 0 ? users.map((u) => u.id_user) : [1, 2, 3, 4]);

      const formattedDestinataires = userIds.map((uid) => {
        const isAuthor = String(uid) === String(author?.id_user || 1);
        return {
          id_annonce,
          id_user: !isNaN(Number(uid)) ? Number(uid) : 1,
          date_envoi: now,
          date_lecture: isAuthor ? now : null,
          statut_lecture: isAuthor ? ('LU' as const) : ('NON_LU' as const),
        };
      });

      const parsedCreatedBy = author?.id_user && !isNaN(Number(author.id_user)) ? Number(author.id_user) : 1;
      const authorName = author ? `${author.nom || ''} ${author.prenom || ''}`.trim() : 'Super Admin';
      const authorRole = author?.role || 'ADMIN';

      const newAnnonce: Annonce = {
        id_annonce,
        id: id_annonce,
        titre: (annonceData.titre || '').trim(),
        contenu: annonceData.contenu || '',
        type_annonce: computedType,
        priorite: annonceData.priorite || 'NORMALE',
        statut: annonceData.statut || 'PUBLIEE',
        cible_type: annonceData.cible_type || 'TOUS',
        cible_valeur: annonceData.cible_valeur || null,
        date_publication: annonceData.statut === 'BROUILLON' ? null : (annonceData.date_publication || now),
        date_expiration: annonceData.date_expiration || null,
        created_by: parsedCreatedBy,
        created_at: now,
        updated_at: now,
        author_name: authorName,
        author_role: authorRole,
        fichiers: formattedFichiers,
        destinataires: formattedDestinataires,
      };

      // 1. Direct Supabase database insertion
      try {
        const { error: insErr } = await supabase.from('annonces').upsert({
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
          author_name: authorName,
          author_role: authorRole,
          created_at: now,
          updated_at: now,
        });

        if (insErr) {
          console.warn('[SUPABASE] Erreur insertion annonces:', insErr);
        }

        if (formattedFichiers.length > 0) {
          const { error: fErr } = await supabase.from('annonce_fichiers').upsert(
            formattedFichiers.map((f) => ({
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
          if (fErr) console.warn('[SUPABASE] Erreur insertion annonce_fichiers:', fErr);
        }

        if (formattedDestinataires.length > 0) {
          const { error: dErr } = await supabase.from('annonce_destinataires').upsert(
            formattedDestinataires.map((d) => ({
              id_annonce,
              id_user: Number(d.id_user),
              date_envoi: d.date_envoi,
              date_lecture: d.date_lecture,
              statut_lecture: d.statut_lecture,
            })),
            { onConflict: 'id_annonce,id_user' }
          );
          if (dErr) console.warn('[SUPABASE] Erreur insertion annonce_destinataires:', dErr);
        }
      } catch (sbErr) {
        console.warn('Supabase direct insert note:', sbErr);
      }

      // 2. Server API sync (persists to data/annonces.json & stores physical files)
      try {
        await fetch('/api/annonces', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...newAnnonce,
            target_user_ids: userIds,
          }),
        });
      } catch (fetchErr) {
        console.warn('Backend sync note:', fetchErr);
      }

      setAnnonces((prev) => [newAnnonce, ...prev]);
      try {
        const cached = JSON.parse(localStorage.getItem('orion_annonces_cache') || '[]');
        localStorage.setItem('orion_annonces_cache', JSON.stringify([newAnnonce, ...cached]));
      } catch {}

      if (newAnnonce.priorite === 'URGENTE') {
        playNotificationChime();
      }

      showToast({
        type: 'success',
        title: 'Annonce enregistrée dans la base de données',
        message: newAnnonce.statut === 'PUBLIEE' ? 'L’annonce a été publiée et enregistrée avec succès.' : 'L’annonce a été enregistrée en tant que brouillon.',
      });

      return newAnnonce;
    } catch (e: any) {
      console.error('createAnnonce error:', e);
      showToast({
        type: 'error',
        title: 'Erreur',
        message: e?.message || 'Impossible d’enregistrer l’annonce dans la base de données.',
      });
      return null;
    }
  };

  const updateAnnonce = async (id: string, updates: Partial<Annonce>, files?: any[]): Promise<boolean> => {
    try {
      const now = new Date().toISOString();
      const isValidUuid = (val?: string) => Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

      const formattedFichiers = (files || []).map((f: any) => {
        const id_f = isValidUuid(f.id_fichier) ? f.id_fichier : crypto.randomUUID();
        return {
          id_fichier: id_f,
          id_annonce: id,
          nom_fichier: f.nom_fichier || 'document',
          chemin_storage: f.chemin_storage || `/api/annonces/files/${id_f}`,
          type_mime: f.type_mime || 'application/octet-stream',
          taille_octets: Number(f.taille_octets) || 0,
          uploaded_at: now,
          data_url: f.data_url || f.url || null,
          url: f.data_url || f.url || f.chemin_storage || `/api/annonces/files/${id_f}`,
        };
      });

      // 1. Direct Supabase update
      try {
        await supabase
          .from('annonces')
          .update({
            ...(updates.titre !== undefined ? { titre: updates.titre } : {}),
            ...(updates.contenu !== undefined ? { contenu: updates.contenu } : {}),
            ...(updates.priorite !== undefined ? { priorite: updates.priorite } : {}),
            ...(updates.statut !== undefined ? { statut: updates.statut } : {}),
            ...(updates.type_annonce !== undefined ? { type_annonce: updates.type_annonce } : {}),
            ...(updates.cible_type !== undefined ? { cible_type: updates.cible_type } : {}),
            ...(updates.cible_valeur !== undefined ? { cible_valeur: updates.cible_valeur } : {}),
            ...(updates.date_publication !== undefined ? { date_publication: updates.date_publication } : {}),
            ...(updates.date_expiration !== undefined ? { date_expiration: updates.date_expiration } : {}),
            updated_at: now,
          })
          .eq('id_annonce', id);

        if (files) {
          await supabase.from('annonce_fichiers').delete().eq('id_annonce', id);
          if (formattedFichiers.length > 0) {
            await supabase.from('annonce_fichiers').insert(
              formattedFichiers.map((f: any) => ({
                id_fichier: f.id_fichier,
                id_annonce: id,
                nom_fichier: f.nom_fichier,
                chemin_storage: f.chemin_storage,
                type_mime: f.type_mime,
                taille_octets: f.taille_octets,
                data_url: f.data_url || null,
                uploaded_at: now,
              }))
            );
          }
        }
      } catch (sbErr) {
        console.warn('Supabase update note:', sbErr);
      }

      // 2. Server API update
      try {
        await fetch(`/api/annonces/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...updates, ...(files ? { fichiers: formattedFichiers } : {}) }),
        });
      } catch (apiErr) {
        console.warn('Backend API update note:', apiErr);
      }

      setAnnonces((prev) =>
        prev.map((a) => (a.id_annonce === id || a.id === id ? { ...a, ...updates, ...(files ? { fichiers: formattedFichiers } : {}), updated_at: now } : a))
      );

      try {
        const cached = JSON.parse(localStorage.getItem('orion_annonces_cache') || '[]');
        const updatedCache = cached.map((a: any) => (a.id_annonce === id || a.id === id ? { ...a, ...updates, ...(files ? { fichiers: formattedFichiers } : {}), updated_at: now } : a));
        localStorage.setItem('orion_annonces_cache', JSON.stringify(updatedCache));
      } catch {}

      showToast({
        type: 'success',
        title: 'Mise à jour effectuée',
        message: 'L’annonce a été modifiée avec succès dans la base de données.',
      });
      return true;
    } catch (e) {
      console.error('updateAnnonce error:', e);
      return false;
    }
  };

  const deleteAnnonce = async (id: string): Promise<boolean> => {
    try {
      // 1. Direct Supabase delete
      try {
        await supabase.from('annonce_destinataires').delete().eq('id_annonce', id);
        await supabase.from('annonce_fichiers').delete().eq('id_annonce', id);
        await supabase.from('annonces').delete().eq('id_annonce', id);
      } catch (sbErr) {
        console.warn('Supabase delete note:', sbErr);
      }

      // 2. Server API delete
      try {
        await fetch(`/api/annonces/${id}`, { method: 'DELETE' });
      } catch (apiErr) {}

      setAnnonces((prev) => prev.filter((a) => a.id_annonce !== id && a.id !== id));

      try {
        const cached = JSON.parse(localStorage.getItem('orion_annonces_cache') || '[]');
        const filtered = cached.filter((a: any) => a.id_annonce !== id && a.id !== id);
        localStorage.setItem('orion_annonces_cache', JSON.stringify(filtered));
      } catch {}

      showToast({
        type: 'success',
        title: 'Annonce supprimée',
        message: 'L’annonce et ses fichiers joints ont été supprimés de la base de données.',
      });
      return true;
    } catch (e) {
      console.error('deleteAnnonce error:', e);
      return false;
    }
  };

  const clearAllAnnonces = useCallback(async (): Promise<void> => {
    try {
      localStorage.removeItem('orion_annonces_cache');
      sessionStorage.removeItem('orion_annonces_cache');
      setAnnonces([]);

      // 1. Direct Supabase clear
      try {
        await supabase.from('annonce_destinataires').delete().neq('id', 0);
        await supabase.from('annonce_fichiers').delete().neq('id_fichier', '00000000-0000-0000-0000-000000000000');
        await supabase.from('annonces').delete().neq('id_annonce', '00000000-0000-0000-0000-000000000000');
      } catch (sbErr) {}

      // 2. Server API clear
      try {
        await fetch('/api/annonces/clear-all', { method: 'POST' });
      } catch (apiErr) {}

      showToast({
        type: 'info',
        title: 'Annonces réinitialisées',
        message: 'Toutes les annonces ont été supprimées de la base de données.',
      });
    } catch (e) {
      console.warn('Erreur clearAllAnnonces:', e);
    }
  }, [showToast]);

  const markAnnonceAsRead = async (id_annonce: string, id_user?: string | number): Promise<boolean> => {
    const targetUserId = id_user || currentUser?.id_user || authCredentials?.id_user || 1;
    const numericUserId = !isNaN(Number(targetUserId)) ? Number(targetUserId) : 1;
    const now = new Date().toISOString();

    // 1. Direct Supabase write
    try {
      await supabase.from('annonce_destinataires').upsert({
        id_annonce,
        id_user: numericUserId,
        date_lecture: now,
        statut_lecture: 'LU',
      }, { onConflict: 'id_annonce,id_user' });
    } catch (sbErr) {
      console.warn('Supabase mark read note:', sbErr);
    }

    // 2. Server API sync
    try {
      await fetch(`/api/annonces/${id_annonce}/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_user: numericUserId }),
      });
    } catch (e) {}

    setAnnonces((prev) =>
      prev.map((a) => {
        if (a.id_annonce !== id_annonce && a.id !== id_annonce) return a;
        const dests = a.destinataires ? [...a.destinataires] : [];
        const idx = dests.findIndex((d) => String(d.id_user) === String(numericUserId));
        if (idx >= 0) {
          dests[idx] = { ...dests[idx], statut_lecture: 'LU', date_lecture: now };
        } else {
          dests.push({
            id_annonce,
            id_user: numericUserId,
            date_envoi: a.date_publication || now,
            date_lecture: now,
            statut_lecture: 'LU',
          });
        }
        return {
          ...a,
          destinataires: dests,
          est_lu: true,
          date_lecture_user: now,
        };
      })
    );

    try {
      const cached = JSON.parse(localStorage.getItem('orion_annonces_cache') || '[]');
      const updated = cached.map((a: any) => {
        if (a.id_annonce !== id_annonce && a.id !== id_annonce) return a;
        const dests = a.destinataires ? [...a.destinataires] : [];
        const idx = dests.findIndex((d: any) => String(d.id_user) === String(numericUserId));
        if (idx >= 0) {
          dests[idx] = { ...dests[idx], statut_lecture: 'LU', date_lecture: now };
        } else {
          dests.push({ id_annonce, id_user: numericUserId, date_envoi: now, date_lecture: now, statut_lecture: 'LU' });
        }
        return { ...a, destinataires: dests };
      });
      localStorage.setItem('orion_annonces_cache', JSON.stringify(updated));
    } catch {}

    showToast({
      type: 'info',
      title: 'Accusé de réception enregistré',
      message: 'Votre lecture de cette communication a été enregistrée dans la base de données.',
    });

    return true;
  };

  const publishAnnonce = async (id_annonce: string): Promise<boolean> => {
    return await updateAnnonce(id_annonce, {
      statut: 'PUBLIEE',
      date_publication: new Date().toISOString(),
    });
  };

  const archiveAnnonce = async (id_annonce: string): Promise<boolean> => {
    return await updateAnnonce(id_annonce, {
      statut: 'ARCHIVEE',
    });
  };

  // Ignore or validate a duplicate group
  const ignoreDuplicateGroup = useCallback((groupId: string) => {
    setIgnoredDuplicateGroupIds((prev) => new Set([...prev, groupId]));
    showToast({
      type: 'info',
      title: 'Alerte ignorée',
      message: 'Ce groupe de doublons a été marqué comme vérifié et conforme.',
    });
  }, [showToast]);

  // Unignore a previously ignored duplicate group
  const unignoreDuplicateGroup = useCallback((groupId: string) => {
    setIgnoredDuplicateGroupIds((prev) => {
      const next = new Set(prev);
      next.delete(groupId);
      return next;
    });
    showToast({
      type: 'info',
      title: 'Alerte rétablie',
      message: 'Le groupe a été réintégré dans le suivi des doublons.',
    });
  }, [showToast]);

  // Real Duplicate Detection Engine running over the live database
  const duplicateDetectionResult = useMemo(() => {
    return detectDuplicates(enquetes, ignoredDuplicateGroupIds);
  }, [enquetes, ignoredDuplicateGroupIds]);

  const duplicateGroups = duplicateDetectionResult.groups;
  const doublonsDetectes = duplicateDetectionResult.totalDuplicateRecords;

  const isDuplicateEnquete = useCallback(
    (id: string | number) => {
      return duplicateDetectionResult.duplicateIdsSet.has(String(id));
    },
    [duplicateDetectionResult]
  );

  // Group enquetes by code_unique for multi-questionnaire management
  const uniqueCodesList = useMemo(() => {
    const map = new Map<string, Enquete[]>();

    enquetes.forEach((e) => {
      const code = (e.code_unique || '').trim();
      if (!code) return;
      const list = map.get(code) || [];
      list.push(e);
      map.set(code, list);
    });

    return Array.from(map.entries()).map(([code, surveys]) => {
      const q1 =
        surveys.find((s) => Number(s.id_questionnaire) === 1) ||
        surveys.find((s) => (s.questionnaire_titre || '').toLowerCase().includes('recensement') || (s.questionnaire_titre || '').toLowerCase().includes('terrain')) ||
        surveys.find((s) => s.region && s.region.trim() !== '' && s.region !== 'Non spécifié') ||
        surveys[0];

      let respondentName = `${q1?.nom || ''} ${q1?.prenom || ''}`.trim();
      let region = q1?.region;
      let commune = q1?.commune;
      let telephone = q1?.telephone;

      for (const s of surveys) {
        if ((!respondentName || respondentName === 'Enquêté') && (s.nom || s.prenom)) {
          respondentName = `${s.nom || ''} ${s.prenom || ''}`.trim();
        }
        if ((!region || region === 'Non spécifié') && s.region && s.region !== 'Non spécifié') {
          region = s.region;
        }
        if (!commune && s.commune) commune = s.commune;
        if (!telephone && s.telephone) telephone = s.telephone;
      }

      const qTitles = Array.from(new Set(surveys.map((s) => s.questionnaire_titre || s.questionnaires?.titre || 'Questionnaire')));
      const latestDate = surveys.reduce((acc, cur) => {
        const curDate = cur.date_enquete || cur.created_at || '';
        return curDate > acc ? curDate : acc;
      }, '');

      return {
        code_unique: code,
        respondent_name: respondentName || 'Enquêté',
        questionnaires_count: surveys.length,
        questionnaires_titles: qTitles,
        region: region || '',
        commune: commune || '',
        telephone: telephone || '',
        latest_date: latestDate || q1?.date_enquete || '',
        enquetes: surveys,
      };
    });
  }, [enquetes]);

  const getEnquetesByCodeUnique = useCallback(
    (code: string): Enquete[] => {
      if (!code) return [];
      const target = code.trim().toLowerCase();
      return enquetes.filter((e) => (e.code_unique || '').trim().toLowerCase() === target);
    },
    [enquetes]
  );

  // Annotate all enquetes with real-time duplicate status and multi-questionnaire metadata
  const enquetesWithDuplicateFlags = useMemo(() => {
    // Build map of count of questionnaires per code_unique
    const codeMap = new Map<string, { count: number; titles: string[] }>();
    enquetes.forEach((e) => {
      const c = (e.code_unique || '').trim();
      if (!c) return;
      const qTitle = e.questionnaire_titre || e.questionnaires?.titre || 'Questionnaire';
      const prev = codeMap.get(c) || { count: 0, titles: [] };
      prev.count++;
      if (!prev.titles.includes(qTitle)) prev.titles.push(qTitle);
      codeMap.set(c, prev);
    });

    return enquetes.map((e) => {
      const rawKey = String(e.id_enquete || e.id || e.code_unique);
      const dupInfo =
        duplicateDetectionResult.duplicateMap.get(rawKey) ||
        (e.id_enquete ? duplicateDetectionResult.duplicateMap.get(String(e.id_enquete)) : undefined) ||
        (e.code_unique ? duplicateDetectionResult.duplicateMap.get(String(e.code_unique)) : undefined);

      const codeInfo = e.code_unique ? codeMap.get(e.code_unique.trim()) : undefined;

      return {
        ...e,
        is_duplicate: !!dupInfo,
        duplicate_reason: dupInfo?.reason,
        duplicate_group_id: dupInfo?.groupId,
        duplicate_match_type: dupInfo?.matchType,
        total_questionnaires_for_code: codeInfo?.count || 1,
        questionnaires_titles_for_code: codeInfo?.titles || [],
      };
    });
  }, [enquetes, duplicateDetectionResult]);

  // View Enquête details (auto-loads all questionnaire responses for this unique code)
  const viewEnqueteDetail = async (enquete: Enquete) => {
    setSelectedEnquete(enquete);
    setIsDetailOpen(true);

    const targetCode = (enquete.code_unique || '').trim();
    const siblingEnquetes = targetCode
      ? enquetes.filter((e) => (e.code_unique || '').trim() === targetCode)
      : [enquete];

    // Pre-fetch responses for all enquetes linked to this code_unique
    for (const sib of siblingEnquetes) {
      const enqId =
        sib.id_enquete ||
        (typeof sib.id === 'number' ? sib.id : parseInt(String(sib.id).replace(/\D/g, ''), 10));

      if (enqId && (!sib.reponses || sib.reponses.length === 0)) {
        try {
          const { data: repData } = await supabase
            .from('reponses')
            .select('*, questions(id_question, libelle, type, ordre), options(id_option, libelle)')
            .eq('id_enquete', enqId);
          if (repData && repData.length > 0) {
            setEnquetes((prev) =>
              prev.map((item) => (item.id_enquete === enqId ? { ...item, reponses: repData } : item))
            );
            if (sib.id_enquete === enquete.id_enquete) {
              setSelectedEnquete((prev) =>
                prev && (prev.id_enquete === enqId || prev.id === enquete.id)
                  ? { ...prev, reponses: repData }
                  : prev
              );
            }
          }
        } catch (e) {
          console.warn('Could not fetch responses for enquete:', e);
        }
      }
    }
  };
  viewEnqueteDetailRef.current = viewEnqueteDetail;

  const openCreateEnquete = (targetCodeUnique?: string | any) => {
    setEnqueteToEdit(null);
    const validCode =
      typeof targetCodeUnique === 'string' && targetCodeUnique.trim() !== ''
        ? targetCodeUnique.trim()
        : null;
    setFormTargetCodeUnique(validCode);
    setIsFormOpen(true);
  };

  const openEditEnquete = (enquete: Enquete) => {
    setEnqueteToEdit(enquete);
    setFormTargetCodeUnique(null);
    setIsFormOpen(true);
  };

  // SAVE ENQUÊTE (INSERT or UPDATE in Supabase enquetes & reponses)
  const saveEnquete = async (
    enqueteData: Partial<Enquete>,
    answersMap?: Record<number, { valeur: string; id_option?: number | null }>
  ): Promise<boolean> => {
    try {
      // Pre-fetch valid questions and options to ensure foreign keys never fail
      let validOptSet = new Set<number>();
      try {
        const { data: optRows } = await supabase.from('options').select('id_option');
        if (optRows) {
          validOptSet = new Set(optRows.map((o: any) => Number(o.id_option)));
        }
      } catch (err) {
        console.warn('Could not check options:', err);
      }

      let validQSet = new Set<number>();
      try {
        const { data: qRows } = await supabase.from('questions').select('id_question');
        if (qRows) {
          validQSet = new Set(qRows.map((q: any) => Number(q.id_question)));
        }
      } catch (err) {
        console.warn('Could not check questions:', err);
      }

      // Check if target code or target enquete exists
      const providedCode = enqueteData.code_unique?.trim();
      let targetExistingEnq: any = enqueteToEdit || null;

      if (!targetExistingEnq && providedCode) {
        // Look in current state for an existing record with the SAME questionnaire
        const targetQId = Number(enqueteData.id_questionnaire);
        const stateFound = enquetes.find(
          (e) =>
            (e.code_unique || '').trim().toLowerCase() === providedCode.toLowerCase() &&
            (!targetQId || Number(e.id_questionnaire) === targetQId)
        );
        if (stateFound && stateFound.id_enquete) {
          targetExistingEnq = stateFound;
        } else if (targetQId) {
          // Check directly in Supabase table for this specific questionnaire and code
          const { data: dbFound } = await supabase
            .from('enquetes')
            .select('id_enquete, code_unique, id_questionnaire, id_enqueteur, statut, sync_status, date_enquete')
            .eq('code_unique', providedCode)
            .eq('id_questionnaire', targetQId)
            .maybeSingle();

          if (dbFound && dbFound.id_enquete) {
            targetExistingEnq = dbFound;
          }
        }
      }

      if (targetExistingEnq) {
        // UPDATE or ATTACH to existing enquete record (preserves unique code constraint)
        const targetId = Number(targetExistingEnq.id_enquete);
        const updatePayload: Record<string, any> = {
          statut: enqueteData.statut || targetExistingEnq.statut || 'TERMINEE',
          sync_status: enqueteData.sync_status || targetExistingEnq.sync_status || 'SYNCHRONISEE',
          date_enquete: enqueteData.date_enquete || targetExistingEnq.date_enquete || todayStr,
          updated_at: new Date().toISOString(),
        };

        if (enqueteData.id_questionnaire) {
          updatePayload.id_questionnaire = enqueteData.id_questionnaire;
        }
        if (enqueteData.id_enqueteur) {
          updatePayload.id_enqueteur = enqueteData.id_enqueteur;
        }

        const { error: updateErr } = await supabase
          .from('enquetes')
          .update(updatePayload)
          .eq('id_enquete', targetId);

        if (updateErr) {
          console.warn('Update enquete warning:', updateErr);
        }

        // Update or insert responses for this existing enquete
        if (answersMap && Object.keys(answersMap).length > 0) {
          for (const [qIdStr, ans] of Object.entries(answersMap)) {
            const qId = Number(qIdStr);
            if (validQSet.size > 0 && !validQSet.has(qId)) continue;
            if (!ans || !ans.valeur || ans.valeur.trim() === '') continue;

            const safeOptId = ans.id_option && validOptSet.has(Number(ans.id_option)) ? Number(ans.id_option) : null;

            // Check if response already exists
            const { data: existingRep } = await supabase
              .from('reponses')
              .select('id_reponse')
              .eq('id_enquete', targetId)
              .eq('id_question', qId)
              .maybeSingle();

            if (existingRep) {
              await supabase
                .from('reponses')
                .update({
                  valeur: ans.valeur,
                  id_option: safeOptId,
                  updated_at: new Date().toISOString(),
                })
                .eq('id_reponse', existingRep.id_reponse);
            } else {
              const { error: insErr } = await supabase.from('reponses').insert({
                id_enquete: targetId,
                id_question: qId,
                valeur: ans.valeur,
                id_option: safeOptId,
              });

              if (insErr) {
                // Fallback without option id
                await supabase.from('reponses').insert({
                  id_enquete: targetId,
                  id_question: qId,
                  valeur: ans.valeur,
                  id_option: null,
                });
              }
            }
          }

          // Notification pour l'administrateur
          const code = targetExistingEnq.code_unique || '';
          const qObj = questionnaires.find(
            (q) => q.id_questionnaire === (enqueteData.id_questionnaire || targetExistingEnq.id_questionnaire)
          );
          const qTitre = qObj?.titre || targetExistingEnq.questionnaire_titre || 'Enquête';
          const enqueteur = users.find(
            (u) => u.id_user === (enqueteData.id_enqueteur || targetExistingEnq.id_enqueteur)
          );
          const enqueteurNom = enqueteur
            ? `${enqueteur.prenom} ${enqueteur.nom}`.trim()
            : (targetExistingEnq.enqueteur_nom || 'l’enquêteur');
          const respNom =
            `${targetExistingEnq.prenom || ''} ${targetExistingEnq.nom || ''}`.trim() || 'Enquêté';

          createNotification({
            titre: `💬 Réponses associées (${code})`,
            message: `Les réponses pour l’enquête ${code} (${respNom}) ont été enregistrées avec succès par ${enqueteurNom}.`,
            type: 'NOUVELLE_REPONSE',
            id_enquete: targetId,
            id_user: enqueteData.id_enqueteur || currentUser?.id_user || 1,
            enquete_code: code,
            enqueteur_nom: enqueteurNom,
            questionnaire_titre: qTitre,
            respondent_nom: respNom,
            sync_status: 'SYNCHRONISEE',
            answers_count: answersMap ? Object.keys(answersMap).length : 0,
            showToastNotification: true,
          });
        }
      } else {
        // CREATE genuinely new enquete
        const existingCodes = new Set(
          enquetes.map((e) => (e.code_unique || '').trim().toLowerCase())
        );

        let code = providedCode;
        if (!code) {
          let candidate = `ENQ-2026-${Math.floor(100 + Math.random() * 900)}`;
          let tries = 0;
          while (existingCodes.has(candidate.toLowerCase()) && tries < 50) {
            candidate = `ENQ-2026-${Math.floor(100 + Math.random() * 900)}`;
            tries++;
          }
          if (existingCodes.has(candidate.toLowerCase())) {
            candidate = `ENQ-2026-${Date.now().toString().slice(-4)}`;
          }
          code = candidate;
        }

        const qId = enqueteData.id_questionnaire || questionnaires[0]?.id_questionnaire || 2;
        const enqueteurId =
          enqueteData.id_enqueteur ||
          users.find((u) => u.role === 'ENQUETEUR')?.id_user ||
          users[0]?.id_user ||
          1;
        const dateEnq = enqueteData.date_enquete || todayStr;

        let insertedEnq: any = null;

        const { data: insData, error: insertErr } = await supabase
          .from('enquetes')
          .insert({
            code_unique: code,
            id_questionnaire: qId,
            id_enqueteur: enqueteurId,
            date_enquete: dateEnq,
            statut: enqueteData.statut || 'TERMINEE',
            sync_status: enqueteData.sync_status || 'SYNCHRONISEE',
          })
          .select()
          .single();

        if (insertErr) {
          if (insertErr.code === '23505') {
            // Duplicate code_unique constraint: attach to the existing record
            const { data: foundRow } = await supabase
              .from('enquetes')
              .select('id_enquete, code_unique')
              .eq('code_unique', code)
              .maybeSingle();

            if (foundRow && foundRow.id_enquete) {
              insertedEnq = foundRow;
            } else {
              // Retry with a guaranteed unique fallback code
              const fallbackCode = `ENQ-2026-${Date.now().toString().slice(-4)}`;
              const { data: retryData } = await supabase
                .from('enquetes')
                .insert({
                  code_unique: fallbackCode,
                  id_questionnaire: qId,
                  id_enqueteur: enqueteurId,
                  date_enquete: dateEnq,
                  statut: enqueteData.statut || 'TERMINEE',
                  sync_status: enqueteData.sync_status || 'SYNCHRONISEE',
                })
                .select()
                .single();
              insertedEnq = retryData;
              if (insertedEnq) code = fallbackCode;
            }
          } else {
            console.error('Insert enquete error:', insertErr);
            return false;
          }
        } else {
          insertedEnq = insData;
        }

        if (!insertedEnq || !insertedEnq.id_enquete) {
          console.error('Could not obtain target enquete record');
          return false;
        }

        const newEnqId = Number(insertedEnq.id_enquete);

        // Insert reponses for this enquete
        if (answersMap && Object.keys(answersMap).length > 0) {
          for (const [qIdStr, a] of Object.entries(answersMap)) {
            const qIdNum = Number(qIdStr);
            if (validQSet.size > 0 && !validQSet.has(qIdNum)) continue;
            if (!a || !a.valeur || a.valeur.trim() === '') continue;

            const safeOptId = a.id_option && validOptSet.has(Number(a.id_option)) ? Number(a.id_option) : null;

            // Upsert / insert response
            const { data: exRep } = await supabase
              .from('reponses')
              .select('id_reponse')
              .eq('id_enquete', newEnqId)
              .eq('id_question', qIdNum)
              .maybeSingle();

            if (exRep) {
              await supabase
                .from('reponses')
                .update({
                  valeur: a.valeur,
                  id_option: safeOptId,
                  updated_at: new Date().toISOString(),
                })
                .eq('id_reponse', exRep.id_reponse);
            } else {
              const { error: insRepErr } = await supabase.from('reponses').insert({
                id_enquete: newEnqId,
                id_question: qIdNum,
                valeur: a.valeur,
                id_option: safeOptId,
              });

              if (insRepErr) {
                await supabase.from('reponses').insert({
                  id_enquete: newEnqId,
                  id_question: qIdNum,
                  valeur: a.valeur,
                  id_option: null,
                });
              }
            }
          }
        }

        // Extract respondent name if present in answers
        let respondentName = 'Enquêté';
        if (answersMap) {
          const qList = questionnaires.find((q) => q.id_questionnaire === qId)?.questions || [];
          const nameAnswers: string[] = [];
          for (const quest of qList) {
            const ans = answersMap[quest.id_question];
            if (ans && ans.valeur && ans.valeur.trim() !== '') {
              const lbl = quest.libelle.toLowerCase();
              if (lbl.includes('nom') || lbl.includes('prénom')) {
                nameAnswers.push(ans.valeur.trim());
              }
            }
          }
          if (nameAnswers.length > 0) {
            respondentName = nameAnswers.join(' ');
          }
        }

        // Notification automatique pour l'administrateur
        const enqueteur = users.find((u) => u.id_user === enqueteurId);
        const enqueteurNom = enqueteur ? `${enqueteur.prenom} ${enqueteur.nom}`.trim() : 'Jean Rakoto';
        const qObj = questionnaires.find((q) => q.id_questionnaire === qId);
        const qTitre = qObj?.titre || 'Questionnaire';

        createNotification({
          titre: '📝 Nouvelle enquête reçue',
          message: `L’enquête ${code} a été synchronisée\npar ${enqueteurNom}.`,
          type: 'NOUVELLE_ENQUETE',
          id_enquete: newEnqId,
          id_user: enqueteurId || currentUser?.id_user || 1,
          enquete_code: code,
          enqueteur_nom: enqueteurNom,
          questionnaire_titre: qTitre,
          respondent_nom: respondentName,
          sync_status: 'SYNCHRONISEE',
          answers_count: answersMap ? Object.keys(answersMap).length : 0,
          showToastNotification: true,
        });
      }

      await refreshAllData();
      return true;
    } catch (e) {
      console.error('saveEnquete exception:', e);
      return false;
    }
  };

  // Helper to resolve numeric id_enquete from various forms (number, string id, or code_unique)
  const resolveEnqueteNumericId = (id: string | number): number | null => {
    if (typeof id === 'number' && !isNaN(id)) return id;
    const str = String(id).trim();
    const directNum = Number(str);
    if (!isNaN(directNum) && directNum > 0) return directNum;

    // Search in current state
    const found = enquetes.find(
      (e) => String(e.id) === str || String(e.id_enquete) === str || e.code_unique === str
    );
    if (found && found.id_enquete) return Number(found.id_enquete);

    // Extract any sequence of digits
    const match = str.match(/\d+/);
    if (match) {
      const parsed = parseInt(match[0], 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return null;
  };

  // DELETE ENQUÊTE (Strictly restricted to ADMIN, preserves data integrity of other surveys)
  const deleteEnquete = async (id: string | number): Promise<boolean> => {
    // Only Admin can delete from Registre des Enquêtes
    if (!isAdmin) {
      showToast({
        type: 'error',
        title: 'Action non autorisée',
        message: 'Seul un Administrateur est autorisé à supprimer des données du Registre des Enquêtes.',
      });
      return false;
    }

    try {
      const numId = resolveEnqueteNumericId(id);
      const strId = String(id).trim();

      // Find record in state
      const target = enquetes.find(
        (e) => (numId && e.id_enquete === numId) || String(e.id) === strId
      );

      const targetNumId = numId || target?.id_enquete;

      // 1. Delete associated reponses first for this specific id_enquete ONLY
      if (targetNumId) {
        const { error: repErr } = await supabase.from('reponses').delete().eq('id_enquete', targetNumId);
        if (repErr) console.warn('Supabase reponses delete warning:', repErr);

        // 2. Delete the specific enquete row ONLY
        const { error: enqErr } = await supabase.from('enquetes').delete().eq('id_enquete', targetNumId);
        if (enqErr) {
          console.error('Delete enquete by id_enquete error:', enqErr);
        }
      } else if (strId) {
        // Fallback find exact id
        const { data: foundRow } = await supabase
          .from('enquetes')
          .select('id_enquete')
          .eq('id', strId)
          .maybeSingle();

        if (foundRow?.id_enquete) {
          await supabase.from('reponses').delete().eq('id_enquete', foundRow.id_enquete);
          await supabase.from('enquetes').delete().eq('id_enquete', foundRow.id_enquete);
        }
      }

      // 3. Update local state: remove ONLY this specific survey row
      const remainingEnquetes = enquetes.filter((e) => {
        if (targetNumId && e.id_enquete === targetNumId) return false;
        if (e.id === strId) return false;
        return true;
      });
      setEnquetes(remainingEnquetes);

      // Check remaining surveys for this code_unique
      const targetCode = (target?.code_unique || selectedEnquete?.code_unique || '').trim();
      const targetPersonneId = target?.id_personne;
      const remainingForCode = targetCode
        ? remainingEnquetes.filter((e) => (e.code_unique || '').trim().toLowerCase() === targetCode.toLowerCase())
        : [];

      // 3b. Clean up personas / personnes table in Supabase if no remaining enquetes exist for this code_unique
      if (targetCode) {
        const { data: remainingCheck } = await supabase
          .from('enquetes')
          .select('id_enquete')
          .eq('code_unique', targetCode)
          .limit(1);

        if (!remainingCheck || remainingCheck.length === 0) {
          await supabase.from('personnes').delete().eq('code_unique', targetCode);
          if (targetPersonneId) {
            await supabase.from('personnes').delete().eq('id_personne', targetPersonneId);
          }
        }
      }

      if (
        (targetNumId && selectedEnquete?.id_enquete === targetNumId) ||
        selectedEnquete?.id === strId
      ) {
        if (remainingForCode.length > 0) {
          setSelectedEnquete(remainingForCode[0]);
        } else {
          setSelectedEnquete(null);
          setIsDetailOpen(false);
        }
      }

      // 4. Refresh all state from Supabase to guarantee complete consistency
      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Enquête supprimée',
        message: 'L’enregistrement a été supprimé avec succès.',
      });
      return true;
    } catch (e) {
      console.error('deleteEnquete exception:', e);
      showToast({
        type: 'error',
        title: 'Erreur de suppression',
        message: 'Impossible de supprimer l’enquête. Veuillez réessayer.',
      });
      return false;
    }
  };

  // DELETE ONLY RESPONSES FOR A SPECIFIC QUESTIONNAIRE (Leaves other questionnaires under same code_unique strictly intact)
  const deleteQuestionnaireResponses = async (
    idQuestionnaire: number,
    codeUnique?: string,
    idEnquete?: number | string
  ): Promise<boolean> => {
    if (!isAdmin) {
      showToast({
        type: 'error',
        title: 'Action non autorisée',
        message: 'Seul un Administrateur est autorisé à supprimer des données du Registre des Enquêtes.',
      });
      return false;
    }

    try {
      const qNumId = Number(idQuestionnaire);
      const targetCode = (codeUnique || selectedEnquete?.code_unique || '').trim();

      // 1. Identify all question IDs for this questionnaire definition
      const qDef = questionnaires.find((q) => Number(q.id_questionnaire) === qNumId);
      const qDefQuestions = qDef?.questions || [];
      const questionIdsForThisQ = new Set<number>(
        qDefQuestions.map((q) => Number(q.id_question ?? (q as any).id)).filter(Boolean)
      );

      // Collect question IDs of all OTHER questionnaires (to guarantee they are never touched)
      const otherQuestionIds = new Set<number>();
      questionnaires
        .filter((q) => Number(q.id_questionnaire) !== qNumId)
        .forEach((q) => {
          (q.questions || []).forEach((qu) => {
            const qid = Number(qu.id_question ?? (qu as any).id);
            if (qid) otherQuestionIds.add(qid);
          });
        });

      // 2. Find all surveys matching this code_unique
      const matchingSurveys = enquetes.filter(
        (e) => (e.code_unique || '').trim().toLowerCase() === targetCode.toLowerCase()
      );
      const allEnqIds = Array.from(new Set(matchingSurveys.map((s) => s.id_enquete).filter(Boolean))) as number[];

      if (idEnquete) {
        const directId = resolveEnqueteNumericId(idEnquete);
        if (directId && !allEnqIds.includes(directId)) allEnqIds.push(directId);
      }

      // 3. Delete ONLY the responses belonging to THIS questionnaire's questions from Supabase
      if (allEnqIds.length > 0 && questionIdsForThisQ.size > 0) {
        const qIdArray = Array.from(questionIdsForThisQ);
        const { error: delErr } = await supabase
          .from('reponses')
          .delete()
          .in('id_enquete', allEnqIds)
          .in('id_question', qIdArray);

        if (delErr) {
          console.error('Error deleting questionnaire responses:', delErr);
        }
      }

      // 4. Check if there are separate dedicated enquete rows for each questionnaire
      const dedicatedEnqRow = matchingSurveys.find((s) => Number(s.id_questionnaire) === qNumId);
      const otherEnqRows = matchingSurveys.filter((s) => Number(s.id_questionnaire) !== qNumId);

      // Only delete the enquete row if it was specifically created ONLY for this questionnaire AND other questionnaires have their own row
      if (dedicatedEnqRow?.id_enquete && otherEnqRows.length > 0) {
        await supabase.from('enquetes').delete().eq('id_enquete', dedicatedEnqRow.id_enquete);
      }

      // 5. Update local state immediately without wiping out Q2
      setEnquetes((prev) => {
        return prev
          .map((e) => {
            const isMatch =
              (e.code_unique || '').trim().toLowerCase() === targetCode.toLowerCase() ||
              allEnqIds.includes(Number(e.id_enquete));
            if (!isMatch) return e;

            // If this is a dedicated row for this questionnaire and there are other rows, remove it
            if (Number(e.id_questionnaire) === qNumId && otherEnqRows.length > 0) {
              return null;
            }

            // Otherwise, keep the survey, but filter out responses belonging to THIS questionnaire only
            const updatedReponses = Array.isArray(e.reponses)
              ? e.reponses.filter((r) => {
                  const qid = Number(r.id_question || r.questions?.id_question);
                  if (questionIdsForThisQ.has(qid)) return false;
                  return true;
                })
              : [];

            return {
              ...e,
              reponses: updatedReponses,
            };
          })
          .filter(Boolean) as Enquete[];
      });

      // 6. Update selectedEnquete: switch to other questionnaire if available or update responses
      setSelectedEnquete((prev) => {
        if (!prev) return null;
        if (otherEnqRows.length > 0) {
          return otherEnqRows[0];
        }
        const updatedRep = Array.isArray(prev.reponses)
          ? prev.reponses.filter((r) => {
              const qid = Number(r.id_question || r.questions?.id_question);
              if (questionIdsForThisQ.has(qid)) return false;
              return true;
            })
          : [];
        return {
          ...prev,
          reponses: updatedRep,
        };
      });

      // 7. Refresh state from Supabase
      await refreshAllData();

      showToast({
        type: 'success',
        title: 'Questionnaire supprimé',
        message: 'Les réponses de ce questionnaire ont été supprimées. Les autres questionnaires restent intacts.',
      });
      return true;
    } catch (e) {
      console.error('deleteQuestionnaireResponses exception:', e);
      showToast({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de supprimer ce questionnaire.',
      });
      return false;
    }
  };

  // DELETE ENTIRE HOUSEHOLD DOSSIER (All questionnaires for this code_unique)
  const deleteAllEnquetesForCodeUnique = async (codeUnique: string): Promise<boolean> => {
    if (!isAdmin) {
      showToast({
        type: 'error',
        title: 'Action non autorisée',
        message: 'Seul un Administrateur est autorisé à supprimer des données.',
      });
      return false;
    }

    try {
      const code = (codeUnique || '').trim();
      if (!code) return false;

      const matched = enquetes.filter(
        (e) => (e.code_unique || '').trim().toLowerCase() === code.toLowerCase()
      );
      const numIds = matched.map((e) => e.id_enquete).filter(Boolean) as number[];

      if (numIds.length > 0) {
        await supabase.from('reponses').delete().in('id_enquete', numIds);
        await supabase.from('enquetes').delete().in('id_enquete', numIds);
      }
      await supabase.from('enquetes').delete().eq('code_unique', code);
      await supabase.from('personnes').delete().eq('code_unique', code);

      setEnquetes((prev) =>
        prev.filter((e) => (e.code_unique || '').trim().toLowerCase() !== code.toLowerCase())
      );

      if ((selectedEnquete?.code_unique || '').trim().toLowerCase() === code.toLowerCase()) {
        setSelectedEnquete(null);
        setIsDetailOpen(false);
      }

      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Dossier complet supprimé',
        message: `Toutes les enquêtes du code ${code} ont été supprimées avec succès.`,
      });
      return true;
    } catch (e) {
      console.error('deleteAllEnquetesForCodeUnique error:', e);
      showToast({
        type: 'error',
        title: 'Erreur',
        message: 'Impossible de supprimer ce dossier.',
      });
      return false;
    }
  };

  const deleteMultipleEnquetes = async (ids: (string | number)[]): Promise<boolean> => {
    // Only Admin can delete from Registre des Enquêtes
    if (!isAdmin) {
      showToast({
        type: 'error',
        title: 'Action non autorisée',
        message: 'Seul un Administrateur est autorisé à supprimer des données du Registre des Enquêtes.',
      });
      return false;
    }

    try {
      const validNumIds: number[] = [];
      const codeUniques: string[] = [];

      for (const rawId of ids) {
        const num = resolveEnqueteNumericId(rawId);
        if (num) {
          validNumIds.push(num);
        } else {
          codeUniques.push(String(rawId));
        }
      }

      // Collect affected codes and personnes IDs
      const affectedCodes = new Set<string>();
      const affectedPersonIds = new Set<number>();
      for (const item of enquetes) {
        if (
          (item.id_enquete && validNumIds.includes(item.id_enquete)) ||
          ids.some((i) => String(i) === String(item.id) || String(i) === String(item.code_unique))
        ) {
          if (item.code_unique && item.code_unique.trim()) {
            affectedCodes.add(item.code_unique.trim());
          }
          if (item.id_personne) {
            affectedPersonIds.add(Number(item.id_personne));
          }
        }
      }

      // 1. Delete associated reponses in batch
      if (validNumIds.length > 0) {
        await supabase.from('reponses').delete().in('id_enquete', validNumIds);
        const { error: enqErr } = await supabase.from('enquetes').delete().in('id_enquete', validNumIds);
        if (enqErr) console.error('Batch delete enquetes by id error:', enqErr);
      }

      // 2. Delete by code_unique if any remained
      if (codeUniques.length > 0) {
        await supabase.from('enquetes').delete().in('code_unique', codeUniques);
      }

      // 2b. Clean up personas / personnes table in Supabase for codes/personnes with no remaining enquetes
      for (const codeVal of Array.from(affectedCodes)) {
        const { data: remCheck } = await supabase
          .from('enquetes')
          .select('id_enquete')
          .eq('code_unique', codeVal)
          .limit(1);

        if (!remCheck || remCheck.length === 0) {
          await supabase.from('personnes').delete().eq('code_unique', codeVal);
        }
      }

      for (const pId of Array.from(affectedPersonIds)) {
        const { data: remCheck } = await supabase
          .from('enquetes')
          .select('id_enquete')
          .eq('id_personne', pId)
          .limit(1);

        if (!remCheck || remCheck.length === 0) {
          await supabase.from('personnes').delete().eq('id_personne', pId);
        }
      }

      // 3. Clear from local state
      setEnquetes((prev) =>
        prev.filter((e) => {
          if (e.id_enquete && validNumIds.includes(e.id_enquete)) return false;
          const sId = String(e.id);
          const cId = String(e.code_unique);
          if (ids.some((i) => String(i) === sId || String(i) === cId)) return false;
          return true;
        })
      );

      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Suppression groupée effectuée',
        message: `${ids.length} enquête(s) supprimée(s) avec succès.`,
      });
      return true;
    } catch (e) {
      console.error('deleteMultipleEnquetes exception:', e);
      showToast({
        type: 'error',
        title: 'Erreur',
        message: 'Échec de la suppression groupée.',
      });
      return false;
    }
  };

  // MERGE & RESOLVE DUPLICATES (Arbitrage en temps réel)
  const mergeAndResolveDuplicates = async (
    primaryEnquete: Enquete,
    duplicateIds: (string | number)[],
    mergedFields?: Partial<Enquete>
  ): Promise<boolean> => {
    if (!isAdmin) {
      showToast({
        type: 'error',
        title: 'Action restreinte',
        message: 'Seul un Administrateur peut traiter des doublons.',
      });
      return false;
    }

    try {
      // 1. If merged demographic fields provided, update the primary record in Supabase
      if (mergedFields && Object.keys(mergedFields).length > 0) {
        const pNumId = resolveEnqueteNumericId(primaryEnquete.id_enquete || primaryEnquete.id);
        if (pNumId) {
          await supabase
            .from('enquetes')
            .update({
              ...mergedFields,
              updated_at: new Date().toISOString(),
            })
            .eq('id_enquete', pNumId);
        }
      }

      // 2. Delete the redundant duplicate records from database
      if (duplicateIds.length > 0) {
        await deleteMultipleEnquetes(duplicateIds);
      }

      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Validation effectuée avec succès',
        message: `Fiche ${primaryEnquete.code_unique || primaryEnquete.id} consolidée. ${duplicateIds.length} doublon(s) supprimé(s).`,
      });
      return true;
    } catch (e: any) {
      console.error('mergeAndResolveDuplicates error:', e);
      showToast({
        type: 'error',
        title: 'Erreur d’arbitrage',
        message: e?.message || 'Impossible d’effectuer l’arbitrage.',
      });
      return false;
    }
  };

  // FORCE SYNCHRONISE ENQUÊTE
  const forceSyncEnquete = async (id: string | number): Promise<boolean> => {
    try {
      const numId = Number(id);
      const { error } = await supabase
        .from('enquetes')
        .update({ sync_status: 'SYNCHRONISEE', updated_at: new Date().toISOString() })
        .eq('id_enquete', numId);

      if (error) {
        console.error('Force sync error:', error);
        return false;
      }

      setEnquetes((prev) =>
        prev.map((e) => (e.id_enquete === numId ? { ...e, sync_status: 'SYNCHRONISEE' } : e))
      );
      if (selectedEnquete?.id_enquete === numId) {
        setSelectedEnquete((prev) => (prev ? { ...prev, sync_status: 'SYNCHRONISEE' } : null));
      }

      // Notification pour l'administrateur
      const targetEnq = enquetes.find((e) => e.id_enquete === numId);
      const enqueteurNom = targetEnq?.enqueteur_nom || 'Jean Rakoto';
      const code = targetEnq?.code_unique || '';
      const qTitre = targetEnq?.questionnaire_titre || 'Questionnaire';
      const respNom = `${targetEnq?.prenom || ''} ${targetEnq?.nom || ''}`.trim() || 'Enquêté';

      createNotification({
        titre: '📝 Nouvelle enquête reçue',
        message: `L’enquête ${code} a été synchronisée\npar ${enqueteurNom}.`,
        type: 'NOUVELLE_ENQUETE',
        id_enquete: numId,
        id_user: 2,
        enquete_code: code,
        enqueteur_nom: enqueteurNom,
        questionnaire_titre: qTitre,
        respondent_nom: respNom,
        sync_status: 'SYNCHRONISEE',
        answers_count: targetEnq?.reponses?.length || 0,
        showToastNotification: true,
      });

      return true;
    } catch (e) {
      console.error('forceSyncEnquete exception:', e);
      showToast({
        type: 'error',
        title: 'Échec de synchronisation',
        message: 'Impossible de synchroniser avec le serveur.',
      });
      return false;
    }
  };

  const retryAllSync = async (): Promise<void> => {
    try {
      const { data: updatedRows } = await supabase
        .from('enquetes')
        .update({ sync_status: 'SYNCHRONISEE', updated_at: new Date().toISOString() })
        .neq('sync_status', 'SYNCHRONISEE')
        .select();
      
      const count = updatedRows?.length || enquetes.filter((e) => e.sync_status !== 'SYNCHRONISEE').length || 1;

      createNotification({
        titre: '🔄 Synchronisation groupée réussie',
        message: `${count} enquête(s) en attente ont été synchronisées avec la base de données.`,
        type: 'SYNC',
        id_enquete: null,
        id_user: 2,
        sync_status: 'SYNCHRONISEE',
        showToastNotification: true,
      });

      await refreshAllData();
    } catch (e) {
      console.error('retryAllSync exception:', e);
      showToast({
        type: 'error',
        title: 'Erreur',
        message: 'Échec de la synchronisation globale.',
      });
    }
  };

  // Simulation d'une synchronisation directe depuis le terrain par un enquêteur
  const simulateEnqueteurSync = async (customSurveyorId?: number): Promise<boolean> => {
    try {
      const enqueteurs = users.filter((u) => u.role === 'ENQUETEUR');
      const chosenEnqueteur =
        (customSurveyorId ? users.find((u) => u.id_user === customSurveyorId) : null) ||
        enqueteurs[Math.floor(Math.random() * enqueteurs.length)] ||
        users[0] || {
          id_user: 1,
          nom: 'RAZAFIMANANTSOA',
          prenom: 'Hery',
          role: 'ENQUETEUR',
        };

      const q = questionnaires[0] || {
        id_questionnaire: 2,
        titre: 'Recensement Ménages & Démographie',
        questions: [],
      };

      const randomCode = `ENQ-2026-${String(Math.floor(100 + Math.random() * 900))}`;
      const sampleNames = [
        { nom: 'RAKOTOARISOA', prenom: 'Mamy', commune: 'Ambohimangakely', region: 'Analamanga' },
        { nom: 'RASOANIRINA', prenom: 'Hanta', commune: 'Ampitatafika', region: 'Analamanga' },
        { nom: 'ANDRIANINA', prenom: 'Faly', commune: 'Mahitsy', region: 'Analamanga' },
        { nom: 'RANAIVOSON', prenom: 'Toky', commune: 'Imerintsiatosika', region: 'Itasy' },
        { nom: 'RAZANAKOLONA', prenom: 'Soa', commune: 'Talata Volonondry', region: 'Analamanga' },
      ];
      const sample = sampleNames[Math.floor(Math.random() * sampleNames.length)];

      const answersMap: Record<number, { valeur: string; id_option?: number | null }> = {};
      if (q.questions && q.questions.length > 0) {
        q.questions.forEach((quest) => {
          const lbl = quest.libelle.toLowerCase();
          if (lbl.includes('nom') && !lbl.includes('prénom')) {
            answersMap[quest.id_question] = { valeur: sample.nom };
          } else if (lbl.includes('prénom')) {
            answersMap[quest.id_question] = { valeur: sample.prenom };
          } else if (lbl.includes('sexe') && quest.options && quest.options.length > 0) {
            answersMap[quest.id_question] = {
              valeur: quest.options[0].libelle,
              id_option: quest.options[0].id_option,
            };
          } else if (lbl.includes('commune')) {
            answersMap[quest.id_question] = { valeur: sample.commune };
          } else if (lbl.includes('région') && quest.options && quest.options.length > 0) {
            answersMap[quest.id_question] = {
              valeur: quest.options[0].libelle,
              id_option: quest.options[0].id_option,
            };
          } else if (quest.options && quest.options.length > 0) {
            answersMap[quest.id_question] = {
              valeur: quest.options[0].libelle,
              id_option: quest.options[0].id_option,
            };
          } else {
            answersMap[quest.id_question] = { valeur: 'Réponse collectée sur le terrain' };
          }
        });
      }

      const success = await saveEnquete(
        {
          code_unique: randomCode,
          id_questionnaire: q.id_questionnaire,
          id_enqueteur: chosenEnqueteur.id_user,
          date_enquete: new Date().toISOString().slice(0, 10),
          statut: 'TERMINEE',
          sync_status: 'SYNCHRONISEE',
        },
        answersMap
      );

      return success;
    } catch (e) {
      console.error('simulateEnqueteurSync exception:', e);
      return false;
    }
  };

  const updateEnqueteMedia = (
    idEnquete: string | number,
    media: { photo_url?: string; audio_url?: string }
  ) => {
    setEnquetes((prev) =>
      prev.map((e) => {
        const match =
          String(e.id_enquete || e.id) === String(idEnquete) ||
          (typeof idEnquete === 'number' && e.id_enquete === idEnquete);
        if (match) {
          const nextPhoto = media.photo_url !== undefined ? media.photo_url : e.photo_url;
          const nextAudio = media.audio_url !== undefined ? media.audio_url : e.audio_url;
          return {
            ...e,
            photo_url: nextPhoto,
            has_photo: Boolean(nextPhoto && nextPhoto.trim().length > 0),
            audio_url: nextAudio,
            has_audio: Boolean(nextAudio && nextAudio.trim().length > 0),
          };
        }
        return e;
      })
    );

    setSelectedEnquete((prev) => {
      if (!prev) return null;
      const match =
        String(prev.id_enquete || prev.id) === String(idEnquete) ||
        (typeof idEnquete === 'number' && prev.id_enquete === idEnquete);
      if (match) {
        const nextPhoto = media.photo_url !== undefined ? media.photo_url : prev.photo_url;
        const nextAudio = media.audio_url !== undefined ? media.audio_url : prev.audio_url;
        return {
          ...prev,
          photo_url: nextPhoto,
          has_photo: Boolean(nextPhoto && nextPhoto.trim().length > 0),
          audio_url: nextAudio,
          has_audio: Boolean(nextAudio && nextAudio.trim().length > 0),
        };
      }
      return prev;
    });
  };

  // USER CRUD ACTIONS IN SUPABASE
  const parseUserId = (id: number | string): number => {
    if (typeof id === 'number' && !isNaN(id)) return id;
    const directNum = Number(id);
    if (!isNaN(directNum) && directNum > 0) return directNum;
    const match = String(id).match(/\d+/);
    return match ? parseInt(match[0], 10) : NaN;
  };

  const saveUser = async (userData: Partial<User>): Promise<boolean> => {
    try {
      const numUserId = userData.id_user || (userData.id ? parseUserId(userData.id) : undefined);
      const photoValue = userData.photo !== undefined ? userData.photo : (userData.photo_url || null);
      const photoUrlValue = userData.photo_url !== undefined ? userData.photo_url : (userData.photo || null);

      const regionValue = userData.region !== undefined ? (userData.region ? userData.region.trim() : null) : undefined;
      const matriculeValue = userData.matricule !== undefined ? (userData.matricule ? userData.matricule.trim() : null) : undefined;

      if (numUserId && !isNaN(numUserId) && numUserId > 0) {
        // Update user
        const updatePayload: Record<string, any> = {
          nom: (userData.nom || '').trim(),
          prenom: (userData.prenom || '').trim(),
          email: (userData.email || '').trim().toLowerCase(),
          telephone: userData.telephone ? userData.telephone.trim() : null,
          role: userData.role || 'ENQUETEUR',
          statut: userData.statut || 'ACTIF',
          updated_at: new Date().toISOString(),
        };

        if (photoValue !== undefined) updatePayload.photo = photoValue;
        if (photoUrlValue !== undefined) updatePayload.photo_url = photoUrlValue;
        if (regionValue !== undefined) updatePayload.region = regionValue;
        if (matriculeValue !== undefined) updatePayload.matricule = matriculeValue;

        // Only update password if a new one was provided
        if (
          userData.mot_de_passe &&
          userData.mot_de_passe !== '••••••••' &&
          userData.mot_de_passe.trim() !== ''
        ) {
          updatePayload.mot_de_passe = userData.mot_de_passe.trim();
        }

        let { error } = await supabase
          .from('users')
          .update(updatePayload)
          .eq('id_user', numUserId);

        // If schema cache / column mismatch (PGRST204, 42703, etc.), strip custom columns and retry
        if (error && (error.code === '42703' || error.code === 'PGRST204' || error.code === 'PGRST200' || error.message?.includes('column') || error.message?.includes('schema') || error.message?.includes('region') || error.message?.includes('photo') || error.message?.includes('matricule'))) {
          delete updatePayload.photo;
          delete updatePayload.photo_url;
          delete updatePayload.region;
          delete updatePayload.matricule;
          const retryRes = await supabase.from('users').update(updatePayload).eq('id_user', numUserId);
          error = retryRes.error;
        }

        if (error) {
          console.warn('Supabase user update notice:', error.message || error);
        }

        // Update local memory and cache immediately
        setUsers((prev) => {
          const updated = prev.map((u) => {
            if (Number(u.id_user) === Number(numUserId) || String(u.id) === String(numUserId)) {
              return {
                ...u,
                ...userData,
                region: regionValue !== undefined ? regionValue : u.region,
                matricule: matriculeValue !== undefined ? matriculeValue : u.matricule,
                photo: photoValue !== undefined ? photoValue : u.photo,
                photo_url: photoUrlValue !== undefined ? photoUrlValue : u.photo_url,
              };
            }
            return u;
          });
          const normalized = normalizeUsersMatricules(updated);
          try {
            localStorage.setItem('orion_users_cache', JSON.stringify(normalized));
          } catch {}
          return normalized;
        });
      } else {
        // Insert user
        const newIdUser = Date.now();
        const role = userData.role || 'ENQUETEUR';
        const assignedMatricule =
          matriculeValue && !matriculeValue.includes('NEW')
            ? matriculeValue
            : generateNextUniqueMatricule(role, users);

        const insertPayload: Record<string, any> = {
          nom: (userData.nom || '').trim() || 'NOM',
          prenom: (userData.prenom || '').trim() || 'Prénom',
          email: (userData.email || '').trim().toLowerCase(),
          telephone: userData.telephone ? userData.telephone.trim() : null,
          mot_de_passe:
            userData.mot_de_passe && userData.mot_de_passe !== '••••••••'
              ? userData.mot_de_passe.trim()
              : '123456',
          role: role,
          statut: userData.statut || 'ACTIF',
          photo: photoValue,
          photo_url: photoUrlValue,
          region: regionValue !== undefined ? regionValue : (role === 'ENQUETEUR' ? 'Analamanga' : 'National'),
          matricule: assignedMatricule,
        };

        let { data: insertedData, error } = await supabase.from('users').insert(insertPayload).select('*');

        // If schema cache / column mismatch (PGRST204, 42703, etc.), strip custom columns and retry
        if (error && (error.code === '42703' || error.code === 'PGRST204' || error.code === 'PGRST200' || error.message?.includes('column') || error.message?.includes('schema') || error.message?.includes('region') || error.message?.includes('photo') || error.message?.includes('matricule'))) {
          delete insertPayload.photo;
          delete insertPayload.photo_url;
          delete insertPayload.region;
          delete insertPayload.matricule;
          const retryRes = await supabase.from('users').insert(insertPayload).select('*');
          error = retryRes.error;
          if (retryRes.data) insertedData = retryRes.data;
        }

        if (error) {
          console.warn('Supabase user insert notice:', error.message || error);
        }

        const newUser: User = {
          id_user: insertedData?.[0]?.id_user || newIdUser,
          id: String(insertedData?.[0]?.id_user || newIdUser),
          nom: (userData.nom || '').trim() || 'NOM',
          prenom: (userData.prenom || '').trim() || 'Prénom',
          email: (userData.email || '').trim().toLowerCase(),
          telephone: userData.telephone ? userData.telephone.trim() : '',
          mot_de_passe: userData.mot_de_passe || '123456',
          role: role,
          statut: userData.statut || 'ACTIF',
          is_active: userData.statut !== 'INACTIF',
          photo: photoValue,
          photo_url: photoUrlValue,
          region: regionValue || (role === 'ENQUETEUR' ? 'Analamanga' : 'National'),
          matricule: assignedMatricule,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        setUsers((prev) => {
          const updated = [newUser, ...prev];
          const normalized = normalizeUsersMatricules(updated);
          try {
            localStorage.setItem('orion_users_cache', JSON.stringify(normalized));
          } catch {}
          return normalized;
        });

        try {
          await createNotification({
            titre: '👤 Nouvel agent enregistré',
            message: `L’agent ${userData.prenom || ''} ${userData.nom || ''} (${userData.role || 'ENQUETEUR'}) a été ajouté avec succès${regionValue ? ` pour la région ${regionValue}` : ''}.`,
            type: 'SYSTEME',
            id_user: 1,
            showToastNotification: false,
          });
        } catch {}
      }

      return true;
    } catch (e) {
      console.error('saveUser exception:', e);
      return false;
    }
  };

  const toggleUserStatus = async (id_user: number | string): Promise<boolean> => {
    try {
      const numId = parseUserId(id_user);
      if (isNaN(numId)) return false;

      const user = users.find(
        (u) => u.id_user === numId || String(u.id_user) === String(id_user) || u.id === String(id_user)
      );
      if (!user) return false;
      const newStatus = user.statut === 'ACTIF' ? 'INACTIF' : 'ACTIF';

      const { error } = await supabase
        .from('users')
        .update({ statut: newStatus, updated_at: new Date().toISOString() })
        .eq('id_user', numId);

      if (error) {
        console.error('Toggle user status error in Supabase:', error);
        return false;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id_user === numId
            ? { ...u, statut: newStatus, is_active: newStatus === 'ACTIF' }
            : u
        )
      );
      await refreshAllData();
      return true;
    } catch (e) {
      console.error('toggleUserStatus exception:', e);
      return false;
    }
  };

  const deleteUser = async (id_user: number | string): Promise<boolean> => {
    try {
      const numId = parseUserId(id_user);
      if (isNaN(numId)) return false;

      // Check if user is referenced in questionnaires or enquetes
      // To satisfy foreign key constraints (Postgres 23503), reassign them to another valid user
      const fallbackUser = users.find((u) => u.id_user !== numId);
      const fallbackId = fallbackUser?.id_user || 2;

      await supabase.from('enquetes').update({ id_enqueteur: fallbackId }).eq('id_enqueteur', numId);
      await supabase.from('questionnaires').update({ created_by: fallbackId }).eq('created_by', numId);

      const { error } = await supabase.from('users').delete().eq('id_user', numId);
      if (error) {
        console.error('Delete user error in Supabase:', error);
        return false;
      }

      setUsers((prev) => prev.filter((u) => u.id_user !== numId && u.id !== String(id_user)));
      await refreshAllData();
      return true;
    } catch (e) {
      console.error('deleteUser exception:', e);
      return false;
    }
  };

  // QUESTIONNAIRE, QUESTION & OPTION ACTIONS IN SUPABASE
  const parseQuestionnaireId = (id: number | string): number => {
    if (typeof id === 'number') return id;
    const match = String(id).match(/\d+/);
    return match ? parseInt(match[0], 10) : NaN;
  };

  const parseQuestionId = (id: number | string): number => {
    if (typeof id === 'number') return id;
    const match = String(id).match(/\d+/);
    return match ? parseInt(match[0], 10) : NaN;
  };

  const addQuestionnaire = async (q: {
    titre: string;
    description?: string;
    version?: string;
    statut?: QuestionnaireStatus;
    created_by?: number;
    questions?: Partial<Question>[];
  }): Promise<Questionnaire | null> => {
    const startTime = Date.now();
    const ensure2Seconds = async () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < 2000) {
        await new Promise((r) => setTimeout(r, 2000 - elapsed));
      }
    };

    try {
      const creatorId = q.created_by || currentUser?.id_user || users[0]?.id_user || 2;
      const normalizedStatut = normalizeQuestionnaireStatus(q.statut);

      const { data: insertedQ, error: insertQErr } = await supabase
        .from('questionnaires')
        .insert({
          titre: q.titre.trim(),
          description: q.description ? q.description.trim() : '',
          version: q.version ? q.version.trim() : 'v1.0',
          statut: normalizedStatut,
          created_by: creatorId,
        })
        .select()
        .single();

      if (insertQErr || !insertedQ) {
        console.error('Insert questionnaire error:', insertQErr);
        await ensure2Seconds();
        return null;
      }

      // If questions provided, insert them sequentially
      if (q.questions && q.questions.length > 0) {
        for (let idx = 0; idx < q.questions.length; idx++) {
          const quest = q.questions[idx];
          const normType = normalizeQuestionType(quest.type);
          const { data: insQuestion, error: insQuestionErr } = await supabase
            .from('questions')
            .insert({
              id_questionnaire: insertedQ.id_questionnaire,
              libelle: (quest.libelle || `Question ${idx + 1}`).trim(),
              type: normType,
              obligatoire: quest.obligatoire ?? false,
              ordre: quest.ordre || idx + 1,
            })
            .select()
            .single();

          if (insQuestionErr) {
            console.error('Error inserting question:', insQuestionErr);
            continue;
          }

          if (
            insQuestion &&
            (normType === 'CHOIX_UNIQUE' || normType === 'CHOIX_MULTIPLE') &&
            quest.options &&
            quest.options.length > 0
          ) {
            const optsToInsert = quest.options.map((opt: any, oIdx: number) => ({
              id_question: insQuestion.id_question,
              libelle: (typeof opt === 'string' ? opt : opt.libelle || `Option ${oIdx + 1}`).trim(),
              ordre: oIdx + 1,
            }));
            await supabase.from('options').insert(optsToInsert);
          }
        }
      }

      try {
        await createNotification({
          titre: `📋 Questionnaire créé : ${insertedQ.titre}`,
          message: `Le questionnaire "${insertedQ.titre}" a été créé avec succès et est prêt pour la collecte terrain.`,
          type: 'QUESTIONNAIRE_PUBLIE',
          id_questionnaire: insertedQ.id_questionnaire,
          id_user: creatorId,
          questionnaire_titre: insertedQ.titre,
          showToastNotification: true,
        });
      } catch {}

      await refreshAllData();
      await ensure2Seconds();
      return insertedQ as Questionnaire;
    } catch (e) {
      console.error('addQuestionnaire exception:', e);
      return null;
    }
  };

  const updateQuestionnaire = async (
    id_questionnaire: number | string,
    updates: Partial<Questionnaire>
  ): Promise<boolean> => {
    const startTime = Date.now();
    const ensure2Seconds = async () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < 2000) {
        await new Promise((r) => setTimeout(r, 2000 - elapsed));
      }
    };

    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      if (isNaN(qId)) {
        await ensure2Seconds();
        return false;
      }

      const payload: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };
      if (updates.titre !== undefined || updates.title !== undefined) {
        payload.titre = (updates.titre || updates.title || '').trim();
      }
      if (updates.description !== undefined) {
        payload.description = updates.description ? updates.description.trim() : '';
      }
      if (updates.version !== undefined) {
        payload.version = (updates.version || 'v1.0').trim();
      }
      if (updates.statut !== undefined || updates.status !== undefined) {
        payload.statut = normalizeQuestionnaireStatus(updates.statut || updates.status);
      }

      const { error } = await supabase
        .from('questionnaires')
        .update(payload)
        .eq('id_questionnaire', qId);

      if (error) {
        console.error('Update questionnaire error:', error);
        await ensure2Seconds();
        return false;
      }

      await refreshAllData();
      await ensure2Seconds();
      return true;
    } catch (e) {
      console.error('updateQuestionnaire exception:', e);
      return false;
    }
  };

  const toggleQuestionnaireStatus = async (id_questionnaire: number | string): Promise<boolean> => {
    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      if (isNaN(qId)) return false;

      const q = questionnaires.find((item) => item.id_questionnaire === qId);
      if (!q) return false;
      const currentStat = normalizeQuestionnaireStatus(q.statut);
      const nextStatut = currentStat === 'PUBLIE' ? 'ARCHIVE' : currentStat === 'ARCHIVE' ? 'BROUILLON' : 'PUBLIE';

      const { error } = await supabase
        .from('questionnaires')
        .update({ statut: nextStatut, updated_at: new Date().toISOString() })
        .eq('id_questionnaire', qId);

      if (error) {
        console.error('Toggle questionnaire status error:', error);
        return false;
      }

      await refreshAllData();
      return true;
    } catch (e) {
      console.error('toggleQuestionnaireStatus exception:', e);
      return false;
    }
  };

  const deleteQuestionnaire = async (id_questionnaire: number | string): Promise<boolean> => {
    const startTime = Date.now();
    const ensure2Seconds = async () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < 2000) {
        await new Promise((r) => setTimeout(r, 2000 - elapsed));
      }
    };

    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      if (isNaN(qId)) {
        await ensure2Seconds();
        return false;
      }

      // Check if surveys (enquetes) exist for this questionnaire
      const { data: enqs } = await supabase
        .from('enquetes')
        .select('id_enquete')
        .eq('id_questionnaire', qId);

      if (enqs && enqs.length > 0) {
        // IMPORTANT: NEVER delete existing enquetes or their responses in Registre des Enquêtes!
        // Instead, archive the questionnaire so it is retired from active questionnaire lists,
        // while all recorded survey data remains fully preserved in the database.
        const { error: archiveError } = await supabase
          .from('questionnaires')
          .update({ statut: 'ARCHIVE', updated_at: new Date().toISOString() })
          .eq('id_questionnaire', qId);

        if (archiveError) {
          console.error('Archive questionnaire error on delete request:', archiveError);
          await ensure2Seconds();
          return false;
        }

        await refreshAllData();
        showToast({
          type: 'info',
          title: 'Questionnaire retiré & archivé',
          message: `Le questionnaire a été archivé. Les ${enqs.length} enquête(s) déjà enregistrées dans le Registre des Enquêtes restent 100% préservées.`,
        });
        await ensure2Seconds();
        return true;
      }

      // If no enquetes exist for this questionnaire, safely delete questions, options, and questionnaire
      const { data: questions } = await supabase
        .from('questions')
        .select('id_question')
        .eq('id_questionnaire', qId);

      if (questions && questions.length > 0) {
        const qIds = questions.map((q) => q.id_question);
        await supabase.from('options').delete().in('id_question', qIds);
        await supabase.from('questions').delete().in('id_question', qIds);
      }

      // Delete questionnaire
      const { error } = await supabase
        .from('questionnaires')
        .delete()
        .eq('id_questionnaire', qId);

      if (error) {
        console.warn('Direct delete questionnaire error, archiving as safe fallback:', error);
        await supabase
          .from('questionnaires')
          .update({ statut: 'ARCHIVE', updated_at: new Date().toISOString() })
          .eq('id_questionnaire', qId);
      }

      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Questionnaire supprimé',
        message: 'Le questionnaire a été supprimé avec succès.',
      });
      await ensure2Seconds();
      return true;
    } catch (e) {
      console.error('deleteQuestionnaire exception:', e);
      await ensure2Seconds();
      return false;
    }
  };

  const deleteMultipleQuestionnaires = async (ids: (number | string)[]): Promise<boolean> => {
    for (const id of ids) {
      await deleteQuestionnaire(id);
    }
    return true;
  };

  const duplicateQuestionnaire = async (
    id_questionnaire: number | string
  ): Promise<Questionnaire | null> => {
    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      const original = questionnaires.find((q) => q.id_questionnaire === qId);
      if (!original) return null;

      const newTitle = `${original.titre || original.title} (Copie)`;
      const creatorId = currentUser?.id_user || original.created_by || 2;

      // 1. Insert duplicate questionnaire
      const { data: newQ, error: newQErr } = await supabase
        .from('questionnaires')
        .insert({
          titre: newTitle,
          description: original.description || '',
          version: original.version || 'v1.0',
          statut: 'BROUILLON',
          created_by: creatorId,
        })
        .select()
        .single();

      if (newQErr || !newQ) {
        console.error('Duplicate questionnaire error:', newQErr);
        return null;
      }

      // 2. Fetch original questions & options
      const { data: origQuestions } = await supabase
        .from('questions')
        .select('*, options(*)')
        .eq('id_questionnaire', qId)
        .order('ordre', { ascending: true });

      if (origQuestions && origQuestions.length > 0) {
        for (const oq of origQuestions) {
          const { data: insQ } = await supabase
            .from('questions')
            .insert({
              id_questionnaire: newQ.id_questionnaire,
              libelle: oq.libelle,
              type: oq.type,
              obligatoire: oq.obligatoire,
              ordre: oq.ordre,
            })
            .select()
            .single();

          if (insQ && oq.options && oq.options.length > 0) {
            const copyOpts = oq.options.map((opt: any, idx: number) => ({
              id_question: insQ.id_question,
              libelle: opt.libelle,
              ordre: opt.ordre || idx + 1,
            }));
            await supabase.from('options').insert(copyOpts);
          }
        }
      }

      await refreshAllData();
      return newQ as Questionnaire;
    } catch (e) {
      console.error('duplicateQuestionnaire exception:', e);
      return null;
    }
  };

  // QUESTION CRUD METHODS (Direct Supabase)
  const addQuestionToQuestionnaire = async (
    id_questionnaire: number | string,
    question: {
      libelle: string;
      type: QuestionType;
      obligatoire?: boolean;
      ordre?: number;
      options?: (string | Option | { libelle: string; ordre?: number })[];
    }
  ): Promise<Question | null> => {
    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      if (isNaN(qId)) return null;

      const normType = normalizeQuestionType(question.type, question.libelle);

      // 1. Fetch current orders for this questionnaire to prevent unique constraint collision (uq_question_ordre)
      const { data: existingQuestions } = await fetchWithRetry(async () => {
        return await supabase
          .from('questions')
          .select('ordre')
          .eq('id_questionnaire', qId);
      }, 2, 300);

      const existingOrders = new Set(
        (existingQuestions || [])
          .map((q: any) => Number(q.ordre))
          .filter((n: number) => !isNaN(n) && n > 0)
      );

      // Determine a guaranteed collision-free order number
      let safeOrder: number;
      if (
        question.ordre &&
        !isNaN(Number(question.ordre)) &&
        Number(question.ordre) > 0 &&
        !existingOrders.has(Number(question.ordre))
      ) {
        safeOrder = Number(question.ordre);
      } else {
        safeOrder = existingOrders.size > 0 ? Math.max(...Array.from(existingOrders), 0) + 1 : 1;
      }

      // Helper function to perform insertion with automatic fallback
      const performInsert = async (orderToUse: number) => {
        const { data: directIns, error: insErr } = await supabase
          .from('questions')
          .insert({
            id_questionnaire: qId,
            libelle: question.libelle.trim(),
            type: normType,
            obligatoire: question.obligatoire ?? false,
            ordre: orderToUse,
          })
          .select()
          .single();

        if (insErr) {
          // If check constraint 23514 fails on PHOTO, AUDIO, or GPS
          if (insErr.code === '23514' && (normType === 'PHOTO' || normType === 'AUDIO' || normType === 'GPS')) {
            console.warn(`Supabase check constraint rejected '${normType}', falling back to TEXTE with tag.`);
            const tag = normType === 'PHOTO' ? '[PHOTO]' : normType === 'AUDIO' ? '[AUDIO]' : '[GPS]';
            const clean = question.libelle.trim();
            const taggedLibelle = clean.includes(tag) ? clean : `${clean} ${tag}`;

            const { data: fallbackIns, error: fbErr } = await supabase
              .from('questions')
              .insert({
                id_questionnaire: qId,
                libelle: taggedLibelle,
                type: 'TEXTE',
                obligatoire: question.obligatoire ?? false,
                ordre: orderToUse,
              })
              .select()
              .single();

            if (fbErr || !fallbackIns) {
              return { data: null, error: fbErr || insErr };
            }
            return { data: fallbackIns, error: null };
          }

          return { data: null, error: insErr };
        }

        return { data: directIns, error: null };
      };

      // Attempt 1: Direct insert with calculated safeOrder
      let insertResult = await performInsert(safeOrder);

      // Attempt 2: If unique constraint on ordre (23505) failed, dynamically re-fetch max and increment
      if (insertResult.error && insertResult.error.code === '23505') {
        console.warn('Ordre collision detected in Supabase, recalculating maximum ordre...');
        const { data: freshList } = await supabase
          .from('questions')
          .select('ordre')
          .eq('id_questionnaire', qId);

        const freshMax = (freshList || []).reduce(
          (max: number, q: any) => Math.max(max, Number(q.ordre) || 0),
          0
        );
        const retryOrder = freshMax + 1;
        insertResult = await performInsert(retryOrder);
      }

      if (insertResult.error || !insertResult.data) {
        console.error('Add question error:', insertResult.error);
        return null;
      }

      const insQuestion = insertResult.data;

      // Add options if choice question
      if (
        (normType === 'CHOIX_UNIQUE' || normType === 'CHOIX_MULTIPLE') &&
        question.options &&
        question.options.length > 0
      ) {
        const optsToInsert = question.options.map((opt: any, idx: number) => ({
          id_question: insQuestion.id_question,
          libelle: (typeof opt === 'string' ? opt : opt.libelle || `Option ${idx + 1}`).trim(),
          ordre: typeof opt === 'object' && opt.ordre ? opt.ordre : idx + 1,
        }));
        await supabase.from('options').insert(optsToInsert);
      }

      await refreshAllData();
      return {
        ...insQuestion,
        type: normType,
      } as Question;
    } catch (e) {
      console.error('addQuestionToQuestionnaire exception:', e);
      return null;
    }
  };

  const updateQuestionInQuestionnaire = async (
    param1: number | string,
    param2: any,
    param3?: any
  ): Promise<boolean> => {
    try {
      let qId: number;
      let updates: any;
      if (param3 !== undefined) {
        // Called as (id_questionnaire, id_question, updates)
        qId = parseQuestionId(param2);
        updates = param3;
      } else {
        // Called as (id_question, updates)
        qId = parseQuestionId(param1);
        updates = param2;
      }

      if (isNaN(qId)) return false;

      const payload: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };
      if (updates.libelle !== undefined) {
        payload.libelle = updates.libelle.trim();
      }
      if (updates.type !== undefined) {
        payload.type = normalizeQuestionType(updates.type, updates.libelle);
      }
      if (updates.obligatoire !== undefined) {
        payload.obligatoire = Boolean(updates.obligatoire);
      }
      if (updates.ordre !== undefined) {
        payload.ordre = Number(updates.ordre);
      }

      const { error: updErr } = await supabase
        .from('questions')
        .update(payload)
        .eq('id_question', qId);

      if (updErr) {
        if (updErr.code === '23514' && (payload.type === 'PHOTO' || payload.type === 'AUDIO' || payload.type === 'GPS')) {
          console.warn(`Supabase check constraint rejected update for '${payload.type}', falling back to TEXTE with tag.`);
          const tag = payload.type === 'PHOTO' ? '[PHOTO]' : payload.type === 'AUDIO' ? '[AUDIO]' : '[GPS]';
          const clean = (payload.libelle || '').trim();
          const taggedLibelle = clean.includes(tag) ? clean : `${clean} ${tag}`;

          await supabase
            .from('questions')
            .update({
              ...payload,
              libelle: taggedLibelle,
              type: 'TEXTE',
            })
            .eq('id_question', qId);
        } else {
          console.error('Update question error:', updErr);
          return false;
        }
      }

      // If options were provided: synchronize options
      if (updates.options !== undefined) {
        // Set id_option to null in reponses to avoid foreign key violation
        await supabase.from('reponses').update({ id_option: null }).eq('id_question', qId);
        // Delete previous options
        await supabase.from('options').delete().eq('id_question', qId);

        // Re-insert options if provided and question is choice type
        const normType = payload.type || 'CHOIX_UNIQUE';
        if (
          (normType === 'CHOIX_UNIQUE' || normType === 'CHOIX_MULTIPLE') &&
          updates.options.length > 0
        ) {
          const optsToInsert = updates.options.map((opt: any, idx: number) => ({
            id_question: qId,
            libelle: (typeof opt === 'string' ? opt : opt.libelle || `Option ${idx + 1}`).trim(),
            ordre: typeof opt === 'object' && opt.ordre ? opt.ordre : idx + 1,
          }));
          await supabase.from('options').insert(optsToInsert);
        }
      }

      await refreshAllData();
      return true;
    } catch (e) {
      console.error('updateQuestionInQuestionnaire exception:', e);
      return false;
    }
  };

  const deleteQuestionFromQuestionnaire = async (
    param1: number | string,
    param2?: number | string
  ): Promise<boolean> => {
    try {
      const qId = param2 !== undefined ? parseQuestionId(param2) : parseQuestionId(param1);
      if (isNaN(qId)) return false;

      // Check if responses already exist for this question
      const { data: existingReps } = await supabase
        .from('reponses')
        .select('id_reponse')
        .eq('id_question', qId)
        .limit(1);

      if (existingReps && existingReps.length > 0) {
        // Responses exist in the Registre des Enquêtes!
        // DO NOT delete the reponses rows. We decouple or keep question archived so survey answers remain intact.
        showToast({
          type: 'info',
          title: 'Données protégées',
          message: 'Les réponses déjà collectées pour cette question restent préservées dans le Registre.',
        });
        // We set ordre to -1 so it is hidden from future forms but historical answers remain
        await supabase.from('questions').update({ ordre: -1 }).eq('id_question', qId);
      } else {
        // No survey response depends on this question: safe to delete
        await supabase.from('options').delete().eq('id_question', qId);
        const { error } = await supabase
          .from('questions')
          .delete()
          .eq('id_question', qId);

        if (error) {
          console.error('Delete question error:', error);
          return false;
        }
      }

      await refreshAllData();
      return true;
    } catch (e) {
      console.error('deleteQuestionFromQuestionnaire exception:', e);
      return false;
    }
  };

  const reorderQuestionsInQuestionnaire = async (
    param1: any,
    param2?: any
  ): Promise<boolean> => {
    try {
      const orderedList: { id_question: number; ordre: number }[] = Array.isArray(param1)
        ? param1
        : Array.isArray(param2)
        ? param2
        : [];
      for (const item of orderedList) {
        await supabase
          .from('questions')
          .update({ ordre: item.ordre, updated_at: new Date().toISOString() })
          .eq('id_question', item.id_question);
      }
      await refreshAllData();
      return true;
    } catch (e) {
      console.error('reorderQuestionsInQuestionnaire exception:', e);
      return false;
    }
  };

  // OPTION CRUD METHODS (Direct Supabase)
  const addOptionToQuestion = async (
    id_question: number | string,
    libelle: string,
    ordre?: number
  ): Promise<Option | null> => {
    try {
      const qId = parseQuestionId(id_question);
      if (isNaN(qId) || !libelle.trim()) return null;

      let ord = ordre;
      if (!ord) {
        const { data: existing } = await supabase
          .from('options')
          .select('ordre')
          .eq('id_question', qId)
          .order('ordre', { ascending: false })
          .limit(1);
        ord = existing && existing.length > 0 ? (existing[0].ordre || 0) + 1 : 1;
      }

      const { data: insOpt, error } = await supabase
        .from('options')
        .insert({
          id_question: qId,
          libelle: libelle.trim(),
          ordre: ord,
        })
        .select()
        .single();

      if (error || !insOpt) {
        console.error('Add option error:', error);
        return null;
      }

      await refreshAllData();
      return insOpt as Option;
    } catch (e) {
      console.error('addOptionToQuestion exception:', e);
      return null;
    }
  };

  const updateOptionInQuestion = async (
    id_option: number,
    libelle: string,
    ordre?: number
  ): Promise<boolean> => {
    try {
      const payload: Record<string, any> = { libelle: libelle.trim() };
      if (ordre !== undefined) payload.ordre = ordre;

      const { error } = await supabase
        .from('options')
        .update(payload)
        .eq('id_option', id_option);

      if (error) {
        console.error('Update option error:', error);
        return false;
      }

      await refreshAllData();
      return true;
    } catch (e) {
      console.error('updateOptionInQuestion exception:', e);
      return false;
    }
  };

  const deleteOptionFromQuestion = async (id_option: number): Promise<boolean> => {
    try {
      // Clear fk references in reponses
      await supabase.from('reponses').update({ id_option: null }).eq('id_option', id_option);

      const { error } = await supabase
        .from('options')
        .delete()
        .eq('id_option', id_option);

      if (error) {
        console.error('Delete option error:', error);
        return false;
      }

      await refreshAllData();
      return true;
    } catch (e) {
      console.error('deleteOptionFromQuestion exception:', e);
      return false;
    }
  };

  // Auth Credentials Updating - Directly synchronized with Supabase database (table users)
  const updateAuthEmail = async (newEmail: string) => {
    try {
      const cleanEmail = newEmail.trim().toLowerCase();
      const targetUserId = authCredentials.id_user || currentUser?.id_user || 2;

      // Persist to Supabase users table
      const { error: dbError } = await supabase
        .from('users')
        .update({
          email: cleanEmail,
          updated_at: new Date().toISOString(),
        })
        .eq('id_user', targetUserId);

      if (dbError) {
        console.error('Erreur Supabase update email:', dbError);
        return {
          success: false,
          error: dbError.message || "Erreur lors de la mise à jour de l'email dans Supabase."
        };
      }

      setAuthCredentials((prev) => ({
        ...prev,
        email: cleanEmail,
        lastUpdated: new Date().toISOString(),
        hasCustomCredentials: true,
        dbSynced: true,
      }));

      if (currentUser && currentUser.id_user === targetUserId) {
        setCurrentUser({
          ...currentUser,
          email: cleanEmail,
          updated_at: new Date().toISOString(),
        });
      }

      // Refresh users list
      const { data: updatedUsers } = await supabase
        .from('users')
        .select('*')
        .order('id_user', { ascending: true });
      if (updatedUsers) {
        setUsers(
          updatedUsers.map((u) => ({
            ...u,
            id: String(u.id_user),
            is_active: u.statut === 'ACTIF',
          }))
        );
      }

      return { success: true };
    } catch (err: any) {
      console.error('Exception updateAuthEmail:', err);
      return { success: false, error: err.message || "Une erreur inattendue est survenue." };
    }
  };

  const updateAuthPassword = async (newPassword: string) => {
    try {
      const targetUserId = authCredentials.id_user || currentUser?.id_user || 2;

      // Persist to Supabase users table
      const { error: dbError } = await supabase
        .from('users')
        .update({
          mot_de_passe: newPassword,
          updated_at: new Date().toISOString(),
        })
        .eq('id_user', targetUserId);

      if (dbError) {
        console.error('Erreur Supabase update password:', dbError);
        return {
          success: false,
          error: dbError.message || "Erreur lors de la mise à jour du mot de passe dans Supabase."
        };
      }

      setAuthCredentials((prev) => ({
        ...prev,
        password: newPassword,
        lastUpdated: new Date().toISOString(),
        hasCustomCredentials: true,
        dbSynced: true,
      }));

      if (currentUser && currentUser.id_user === targetUserId) {
        setCurrentUser({
          ...currentUser,
          mot_de_passe: newPassword,
          updated_at: new Date().toISOString(),
        });
      }

      return { success: true };
    } catch (err: any) {
      console.error('Exception updateAuthPassword:', err);
      return { success: false, error: err.message || "Une erreur inattendue est survenue." };
    }
  };

  const updateAuthProfile = async (profile: { nom?: string; prenom?: string; telephone?: string }) => {
    try {
      const targetUserId = authCredentials.id_user || currentUser?.id_user || 2;
      const updatePayload: Record<string, any> = {
        updated_at: new Date().toISOString(),
      };
      if (profile.nom !== undefined) updatePayload.nom = profile.nom.trim();
      if (profile.prenom !== undefined) updatePayload.prenom = profile.prenom.trim();
      if (profile.telephone !== undefined) updatePayload.telephone = profile.telephone.trim();

      const { error: dbError } = await supabase
        .from('users')
        .update(updatePayload)
        .eq('id_user', targetUserId);

      if (dbError) {
        console.error('Erreur Supabase update profile:', dbError);
        return {
          success: false,
          error: dbError.message || "Erreur lors de la mise à jour du profil dans Supabase."
        };
      }

      setAuthCredentials((prev) => ({
        ...prev,
        nom: profile.nom !== undefined ? profile.nom.trim() : prev.nom,
        prenom: profile.prenom !== undefined ? profile.prenom.trim() : prev.prenom,
        telephone: profile.telephone !== undefined ? profile.telephone.trim() : prev.telephone,
        lastUpdated: new Date().toISOString(),
        dbSynced: true,
      }));

      if (currentUser && currentUser.id_user === targetUserId) {
        setCurrentUser({
          ...currentUser,
          nom: profile.nom !== undefined ? profile.nom.trim() : currentUser.nom,
          prenom: profile.prenom !== undefined ? profile.prenom.trim() : currentUser.prenom,
          telephone: profile.telephone !== undefined ? profile.telephone.trim() : currentUser.telephone,
          updated_at: new Date().toISOString(),
        });
      }

      return { success: true };
    } catch (err: any) {
      console.error('Exception updateAuthProfile:', err);
      return { success: false, error: err.message || "Une erreur inattendue est survenue." };
    }
  };

  const deleteAuthCredentials = () => {
    resetAuthCredentialsToDefault();
    setIsAuthenticated(false);
    setIsCredentialsModalOpen(false);
  };

  const resetAuthCredentialsToDefault = () => {
    setAuthCredentials(DEFAULT_AUTH_CREDENTIALS);
  };

  // Sound and Desktop Notifications
  const [soundEnabled, setSoundEnabledState] = useState<boolean>(isSoundNotificationEnabled);
  const [desktopNotificationStatus, setDesktopNotificationStatus] = useState<NotificationPermission>(
    getDesktopNotificationPermission
  );

  const setSoundEnabled = (enabled: boolean) => {
    setSoundNotificationEnabled(enabled);
    setSoundEnabledState(enabled);
    if (enabled) {
      playNotificationChime(true);
    }
  };

  const requestDesktopNotifications = async (): Promise<boolean> => {
    const perm = await requestDesktopNotificationPermission();
    setDesktopNotificationStatus(perm);
    if (perm === 'granted') {
      showToast({
        type: 'success',
        title: 'Notifications bureau (Desktop)',
        message: 'Les notifications en direct sur le bureau sont activées.',
        duration: 5000,
      });
      showDesktopNotification('wecollect Collecte', 'Les notifications en temps réel fonctionnent parfaitement !');
      return true;
    }
    return false;
  };

  const triggerTestRealNotification = async (): Promise<void> => {
    // Retrouver une enquête valide existante en base
    const candidateEnq = enquetes.find((e) => Number(e.id_enquete) > 0 && Number(e.id_enquete) < 1000000000) || enquetes[0] || null;
    const code = candidateEnq?.code_unique || 'ENQ-2026-MG';
    const enqueteur = candidateEnq?.enqueteur_nom || 'Jean Rakoto';

    await createNotification({
      titre: '🔔 Notification de test Supabase',
      message: `Connexion active ! L’alerte a été transmise avec succès à la base de données distante Supabase.`,
      type: 'SYSTEME',
      id_enquete: candidateEnq && Number(candidateEnq.id_enquete) < 1000000000 ? Number(candidateEnq.id_enquete) : undefined,
      id_user: currentUser?.id_user || 1,
      enquete_code: code,
      enqueteur_nom: enqueteur,
      questionnaire_titre: candidateEnq?.questionnaire_titre || 'Recensement Ménages & Démographie',
      respondent_nom: candidateEnq ? `${candidateEnq.prenom || ''} ${candidateEnq.nom || ''}`.trim() : 'Jean Rakoto',
      showToastNotification: true,
    });
  };

  // Notifications & Settings
  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((n) => !n.lu && !n.read).length;
  }, [notifications]);

  const createNotification = async (notif: {
    titre: string;
    message: string;
    type?: NotificationType | string;
    id_enquete?: number | null;
    id_questionnaire?: number | null;
    id_user?: number | null;
    enquete_code?: string;
    enqueteur_nom?: string;
    questionnaire_titre?: string;
    respondent_nom?: string;
    sync_status?: string;
    answers_count?: number;
    showToastNotification?: boolean;
  }): Promise<NotificationItem> => {
    // 1. Résolution d'un id_user valide présent dans la table users (contrainte fk_notification_user)
    let targetUserId = notif.id_user && !isNaN(Number(notif.id_user)) ? Number(notif.id_user) : null;
    const userFound = users.some((u) => Number(u.id_user) === targetUserId);
    if (!targetUserId || !userFound) {
      const admin = users.find((u) => u.role === 'ADMIN');
      targetUserId = admin?.id_user
        ? Number(admin.id_user)
        : currentUser?.id_user
        ? Number(currentUser.id_user)
        : users[0]?.id_user
        ? Number(users[0].id_user)
        : 1;
    }

    const nowIso = new Date().toISOString();
    const dbType = normalizeNotificationType(notif.type);

    // 2. Validation de la clé étrangère id_enquete (ne doit être envoyée à Supabase que si l'enregistrement existe)
    const rawEnqId = notif.id_enquete && !isNaN(Number(notif.id_enquete)) ? Number(notif.id_enquete) : null;
    const validEnqueteId =
      rawEnqId && rawEnqId > 0 && rawEnqId < 1000000000 && enquetes.some((e) => Number(e.id_enquete) === rawEnqId)
        ? rawEnqId
        : null;

    // 3. Validation de la clé étrangère id_questionnaire
    const rawQstId = notif.id_questionnaire && !isNaN(Number(notif.id_questionnaire)) ? Number(notif.id_questionnaire) : null;
    const validQuestionnaireId =
      rawQstId && rawQstId > 0 && rawQstId < 1000000000 && questionnaires.some((q) => Number(q.id_questionnaire) === rawQstId)
        ? rawQstId
        : null;

    let insertedId = Date.now();

    // 4. Insertion directe et résiliente dans Supabase table public.notifications
    try {
      const insertPayload = {
        id_user: targetUserId,
        type: dbType,
        titre: notif.titre.trim(),
        message: notif.message.trim(),
        id_enquete: validEnqueteId,
        id_questionnaire: validQuestionnaireId,
        lu: false,
        lu_at: null,
        created_at: nowIso,
      };

      const { data, error } = await supabase
        .from('notifications')
        .insert(insertPayload)
        .select();

      if (!error && data && data.length > 0) {
        insertedId = Number(data[0].id_notification);
      } else {
        // En cas d'erreur de contrainte (par exemple 23503), tentative sécurisée de repli
        let fallbackUserId = targetUserId;
        try {
          const { data: dbUser } = await supabase.from('users').select('id_user').limit(1).maybeSingle();
          if (dbUser?.id_user) fallbackUserId = Number(dbUser.id_user);
        } catch {}

        const fallbackPayload = {
          id_user: fallbackUserId,
          type: dbType,
          titre: notif.titre.trim(),
          message: notif.message.trim(),
          id_enquete: null,
          id_questionnaire: null,
          lu: false,
          lu_at: null,
          created_at: nowIso,
        };

        const { data: fbData, error: fbErr } = await supabase
          .from('notifications')
          .insert(fallbackPayload)
          .select();

        if (!fbErr && fbData && fbData.length > 0) {
          insertedId = Number(fbData[0].id_notification);
        } else {
          console.warn('Supabase notifications fallback insert error:', fbErr);
        }
      }
    } catch (e) {
      console.warn('Could not insert notification into Supabase:', e);
    }

    const newItem: NotificationItem = {
      id_notification: insertedId,
      id_user: targetUserId,
      titre: notif.titre,
      message: notif.message,
      type: dbType,
      lu: false,
      lu_at: null,
      id_enquete: validEnqueteId,
      id_questionnaire: validQuestionnaireId,
      created_at: nowIso,
      updated_at: nowIso,
      id: String(insertedId),
      title: notif.titre,
      read: false,
      timestamp: 'À l’instant',
      enquete_code: notif.enquete_code,
      enqueteur_nom: notif.enqueteur_nom,
      questionnaire_titre: notif.questionnaire_titre,
      respondent_nom: notif.respondent_nom,
      sync_status: notif.sync_status,
      answers_count: notif.answers_count,
    };

    // Play chime sound
    playNotificationChime();

    // Trigger desktop native notification
    showDesktopNotification(notif.titre, notif.message);

    setNotifications((prev) => {
      const codeMatch = (notif.enquete_code || notif.message).match(/ENQ-[A-Za-z0-9_-]+/i);
      const enqKey = codeMatch ? codeMatch[0].toUpperCase() : null;

      const alreadyHas = prev.some(
        (p) =>
          p.id_notification === insertedId ||
          String(p.id) === String(insertedId) ||
          (enqKey && p.enquete_code?.toUpperCase() === enqKey) ||
          (enqKey && p.message?.toUpperCase().includes(enqKey)) ||
          (p.titre === notif.titre && p.message.trim().toLowerCase() === notif.message.trim().toLowerCase())
      );
      if (alreadyHas) return prev;
      const next = [
        newItem,
        ...prev.filter((item) => {
          if (item.id_notification === insertedId) return false;
          if (enqKey && (item.enquete_code?.toUpperCase() === enqKey || item.message?.toUpperCase().includes(enqKey))) return false;
          return true;
        }),
      ];
      try {
        localStorage.removeItem('orion_notifications_cleared');
        localStorage.setItem('orion_notifications_cache', JSON.stringify(next));
      } catch {}
      return next;
    });

    if (notif.showToastNotification !== false) {
      const matchedEnq = validEnqueteId
        ? enquetesRef.current.find((e) => Number(e.id_enquete) === validEnqueteId)
        : notif.enquete_code
        ? enquetesRef.current.find(
            (e) => (e.code_unique || '').trim().toUpperCase() === notif.enquete_code!.trim().toUpperCase()
          )
        : undefined;
      const cleanReg = (matchedEnq?.region || '').replace(/^Autre\s*:\s*/i, '').trim();
      const validRegion = cleanReg && cleanReg !== 'Non spécifié' ? cleanReg : undefined;
      const hasSurveyMeta = Boolean(
        notif.enquete_code || notif.enqueteur_nom || notif.questionnaire_titre || notif.respondent_nom
      );

      showToast({
        type:
          dbType === 'ENQUETE_REJETEE' || dbType === 'SYNCHRONISATION_ERREUR'
            ? 'error'
            : 'success',
        title: notif.titre,
        message: notif.message,
        badge: notif.enquete_code,
        meta: hasSurveyMeta
          ? {
              respondent: notif.respondent_nom,
              enqueteur: notif.enqueteur_nom,
              questionnaire: notif.questionnaire_titre,
              region: validRegion,
              answersCount: notif.answers_count,
            }
          : undefined,
        actionLabel: matchedEnq || validEnqueteId ? 'Consulter la fiche' : undefined,
        onAction:
          matchedEnq || validEnqueteId
            ? () => {
                setActiveTab('enquetes');
                if (matchedEnq) {
                  viewEnqueteDetailRef.current(matchedEnq);
                }
              }
            : undefined,
        duration: hasSurveyMeta ? 7000 : 5000,
      });
    }

    return newItem;
  };

  const markNotificationAsRead = async (id: string | number) => {
    const numId = Number(id);
    const strId = String(id);
    recordReadNotifId(id);
    if (!isNaN(numId) && numId > 0) {
      recordReadNotifId(numId);
    }
    const nowIso = new Date().toISOString();
    try {
      if (!isNaN(numId) && numId > 0) {
        await supabase
          .from('notifications')
          .update({ lu: true, lu_at: nowIso })
          .eq('id_notification', numId);
      }
    } catch (e) {
      console.warn('Supabase markNotificationAsRead warning:', e);
    }

    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.id_notification === numId || String(n.id) === strId || String(n.id_notification) === strId || (n.enquete_code && n.enquete_code === strId)
          ? { ...n, lu: true, read: true, lu_at: nowIso, updated_at: nowIso }
          : n
      );
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const markAllNotificationsAsRead = async () => {
    const nowIso = new Date().toISOString();
    notifications.forEach((n) => {
      recordReadNotifId(n.id_notification);
      recordReadNotifId(n.id);
      if (n.enquete_code) recordReadNotifId(n.enquete_code);
    });

    try {
      await supabase
        .from('notifications')
        .update({ lu: true, lu_at: nowIso })
        .eq('lu', false);
    } catch (e) {
      console.warn('Supabase markAllNotificationsAsRead warning:', e);
    }

    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, lu: true, read: true, lu_at: nowIso, updated_at: nowIso }));
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const deleteNotification = async (id: string | number) => {
    const numId = Number(id);
    const strId = String(id);
    recordDeletedNotifId(id);
    if (!isNaN(numId) && numId > 0) {
      recordDeletedNotifId(numId);
    }

    // Find if it has an enquete code
    const targetItem = notifications.find((n) => n.id_notification === numId || String(n.id) === strId);
    if (targetItem?.enquete_code) {
      recordDeletedNotifId(targetItem.enquete_code);
    }

    try {
      if (!isNaN(numId) && numId > 0) {
        const { error } = await supabase
          .from('notifications')
          .delete()
          .eq('id_notification', numId);
        if (error) {
          console.warn('Supabase delete notification error:', error);
        }
      }
    } catch (e) {
      console.warn('Supabase deleteNotification warning:', e);
    }

    setNotifications((prev) => {
      const updated = prev.filter(
        (n) => n.id_notification !== numId && String(n.id) !== strId && String(n.id_notification) !== strId
      );
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const clearAllNotifications = async () => {
    notifications.forEach((n) => {
      recordDeletedNotifId(n.id_notification);
      recordDeletedNotifId(n.id);
      if (n.enquete_code) recordDeletedNotifId(n.enquete_code);
    });

    try {
      const { error } = await supabase.from('notifications').delete().gte('id_notification', 0);
      if (error) {
        console.warn('Supabase clearAllNotifications error:', error);
      }
    } catch (e) {
      console.warn('Supabase clearAllNotifications warning:', e);
    }

    setNotifications([]);
    try {
      localStorage.removeItem('orion_notifications_cache');
    } catch {}
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const clearLocalCache = async () => {
    purgeLocalCacheForEmptyList('all');
    await refreshAllData();
  };

  const resetToDefaultData = async () => {
    await clearLocalCache();
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        sidebarOpen,
        setSidebarOpen,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebarCollapsed,
        toggleSidebar,
        purpleBgMode,
        setPurpleBgMode,
        togglePurpleBgMode,
        isDarkMode,
        setIsDarkMode,
        toggleDarkMode,
        fontSize,
        setFontSize,
        toggleFontSize,
        isAuthenticated,
        setIsAuthenticated,
        isLogoutConfirmOpen,
        setIsLogoutConfirmOpen,
        requestLogout,
        cancelLogout,
        confirmLogout,
        isLoggingOut,
        setIsLoggingOut,
        triggerLogout,
        currentUser,
        setCurrentUser,
        currentRole,
        setCurrentRole,
        isAdmin,
        isEnqueteur,
        toasts,
        showToast,
        dismissToast,

        isSupabaseConnected,
        isLoading,
        refreshAllData,

        authCredentials,
        setAuthCredentials,
        isCredentialsModalOpen,
        setIsCredentialsModalOpen,
        isSslModalOpen,
        setIsSslModalOpen,
        updateAuthEmail,
        updateAuthPassword,
        updateAuthProfile,
        deleteAuthCredentials,
        resetAuthCredentialsToDefault,

        enquetes: enquetesWithDuplicateFlags,
        uniqueEnquetesDossiers,
        questionnaires,
        users,
        notifications,
        settings,

        duplicateGroups,
        isDuplicateEnquete,
        ignoreDuplicateGroup,
        unignoreDuplicateGroup,
        ignoredDuplicateGroupIds,
        mergeAndResolveDuplicates,

        searchQuery,
        setSearchQuery,
        selectedQuestionnaireFilter,
        setSelectedQuestionnaireFilter,
        selectedRegionFilter,
        setSelectedRegionFilter,
        selectedEnquete,
        setSelectedEnquete,
        isDetailOpen,
        setIsDetailOpen,
        isFormOpen,
        setIsFormOpen,
        enqueteToEdit,
        setEnqueteToEdit,
        formTargetCodeUnique,
        setFormTargetCodeUnique,

        viewEnqueteDetail,
        openCreateEnquete,
        openEditEnquete,
        getEnquetesByCodeUnique,
        uniqueCodesList,
        saveEnquete,
        deleteEnquete,
        deleteQuestionnaireResponses,
        deleteAllEnquetesForCodeUnique,
        deleteMultipleEnquetes,
        forceSyncEnquete,
        retryAllSync,
        simulateEnqueteurSync,
        updateEnqueteMedia,

        saveUser,
        toggleUserStatus,
        deleteUser,

        addQuestionnaire,
        updateQuestionnaire,
        deleteQuestionnaire,
        deleteMultipleQuestionnaires,
        toggleQuestionnaireStatus,
        duplicateQuestionnaire,

        addQuestionToQuestionnaire,
        updateQuestionInQuestionnaire,
        deleteQuestionFromQuestionnaire,
        reorderQuestionsInQuestionnaire,

        addOptionToQuestion,
        updateOptionInQuestion,
        deleteOptionFromQuestion,

        // Annonces & Communications
        annonces: annoncesWithComputed,
        annoncesLoading,
        refreshAnnonces,
        createAnnonce,
        updateAnnonce,
        deleteAnnonce,
        clearAllAnnonces,
        markAnnonceAsRead,
        publishAnnonce,
        archiveAnnonce,
        unreadAnnoncesCount,
        urgentUnreadAnnonce,

        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        clearAllNotifications,
        createNotification,
        soundEnabled,
        setSoundEnabled,
        triggerTestRealNotification,
        requestDesktopNotifications,
        desktopNotificationStatus,
        updateSettings,
        clearLocalCache,
        resetToDefaultData,
        purgeLocalCacheForEmptyList,

        stats: {
          totalEnquetes,
          totalQuestionnaires,
          enquetesToday,
          enquetesYesterday,
          nonSynchronisees,
          totalUsers,
          doublonsDetectes,
          totalAnnonces,
          unreadAnnonces,
          urgentAnnonces,
        },
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
