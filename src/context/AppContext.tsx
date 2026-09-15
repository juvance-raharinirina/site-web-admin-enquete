import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '../utils/supabase';
import { detectDuplicates, DuplicateGroup } from '../utils/duplicateDetector';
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
  UserRole,
  normalizeQuestionnaireStatus,
  normalizeQuestionType,
} from '../types';
import { formatRelativeTime } from '../utils/formatters';

export const DEFAULT_NOTIFICATIONS: NotificationItem[] = [];

export const DEFAULT_AUTH_CREDENTIALS: AuthCredentials = {
  email: 'admin@example.com',
  password: 'admin',
  lastUpdated: new Date().toISOString(),
  hasCustomCredentials: false,
  id_user: 2,
  nom: 'RAHARINIRINA',
  prenom: 'Tahintsoa Juvance',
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
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;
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
  updateAuthEmail: (newEmail: string) => Promise<{ success: boolean; error?: string }>;
  updateAuthPassword: (newPassword: string) => Promise<{ success: boolean; error?: string }>;
  updateAuthProfile?: (profile: { nom?: string; prenom?: string; telephone?: string }) => Promise<{ success: boolean; error?: string }>;
  deleteAuthCredentials: () => void;
  resetAuthCredentialsToDefault: () => void;

  // Data from Supabase
  enquetes: Enquete[];
  questionnaires: Questionnaire[];
  users: User[];
  settings: AppSettings;

  // Search & Global Modals
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  selectedQuestionnaireFilter: string | null;
  setSelectedQuestionnaireFilter: (id: string | null) => void;
  selectedEnquete: Enquete | null;
  setSelectedEnquete: (enquete: Enquete | null) => void;
  isDetailOpen: boolean;
  setIsDetailOpen: (open: boolean) => void;
  isFormOpen: boolean;
  setIsFormOpen: (open: boolean) => void;
  enqueteToEdit: Enquete | null;
  setEnqueteToEdit: (enquete: Enquete | null) => void;

  // Actions on Enquêtes
  viewEnqueteDetail: (enquete: Enquete) => void;
  openCreateEnquete: () => void;
  openEditEnquete: (enquete: Enquete) => void;
  saveEnquete: (enqueteData: Partial<Enquete>, answersMap?: Record<number, { valeur: string; id_option?: number | null }>) => Promise<boolean>;
  deleteEnquete: (id: string | number) => Promise<boolean>;
  deleteMultipleEnquetes: (ids: (string | number)[]) => Promise<boolean>;
  forceSyncEnquete: (id: string | number) => Promise<boolean>;
  retryAllSync: () => Promise<void>;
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
  }) => Promise<NotificationItem>;
  updateSettings: (newSettings: Partial<AppSettings>) => void;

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

  // Stats computed from real Supabase records
  stats: {
    totalEnquetes: number;
    totalQuestionnaires: number;
    enquetesToday: number;
    enquetesYesterday: number;
    nonSynchronisees: number;
    totalUsers: number;
    doublonsDetectes: number;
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
    s.startsWith('f ') ||
    s.startsWith('m ') ||
    s.includes('féminin') ||
    s.includes('masculin')
  );
};

// Helper to format an Enquete item with extracted respondent fields
function formatEnquete(raw: any): Enquete {
  const codeUnique =
    raw.code_unique && String(raw.code_unique).trim() !== ''
      ? String(raw.code_unique).trim()
      : raw.id_enquete
      ? `ENQ-2026-${String(raw.id_enquete).padStart(3, '0')}`
      : 'ENQ-2026-001';

  const item: Enquete = {
    ...raw,
    id: codeUnique,
    code_unique: codeUnique,
    questionnaire_titre: raw.questionnaires?.titre || raw.questionnaire_titre || 'Enquête Terrain',
    questionnaire_id: raw.questionnaires?.id_questionnaire
      ? `QST-${raw.questionnaires.id_questionnaire}`
      : raw.id_questionnaire
      ? `QST-${raw.id_questionnaire}`
      : undefined,
    id_questionnaire: raw.id_questionnaire || raw.questionnaires?.id_questionnaire,
    enqueteur_nom: raw.users ? `${raw.users.nom} ${raw.users.prenom}`.trim() : 'Enquêteur',
    enqueteur_telephone: raw.users?.telephone || '',
    enqueteur_id: raw.id_enqueteur ? `USR-${raw.id_enqueteur}` : '',
  };

  // Extract respondent fields from the associated reponses
  if (Array.isArray(raw.reponses)) {
    for (const rep of raw.reponses) {
      const qLib = (rep.questions?.libelle || rep.question_libelle || '').toLowerCase();
      const val = (rep.valeur || '').trim();
      const repType = rep.questions?.type || rep.type || '';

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
      } else if (qLib.includes('nom') && qLib.includes('prénom')) {
        if (!isMediaUrlOrData(val) && !isGenderVal(val)) {
          const parts = val.split(/\s+/);
          if (parts.length > 1) {
            item.nom = parts[0];
            item.prenom = parts.slice(1).join(' ');
          } else {
            item.nom = val;
          }
        }
      } else if (qLib.includes('nom') && !qLib.includes('prénom')) {
        if (!isMediaUrlOrData(val) && !isGenderVal(val)) item.nom = val;
      } else if (qLib.includes('prénom')) {
        if (!isMediaUrlOrData(val) && !isGenderVal(val)) item.prenom = val;
      } else if (qLib.includes('sexe') || qLib.includes('genre')) {
        const sLower = val.toLowerCase();
        item.sexe = sLower.includes('m') && !sLower.includes('f') ? 'M' : sLower.includes('f') ? 'F' : val;
      } else if (qLib.includes('âge') || qLib.includes('age')) {
        if (!isMediaUrlOrData(val)) item.age = val;
      } else if (qLib.includes('naissance')) {
        if (!isMediaUrlOrData(val)) item.date_naissance = val;
      } else if (qLib.includes('téléphone') || qLib.includes('telephone')) {
        if (!isMediaUrlOrData(val)) item.telephone = val;
      } else if (qLib.includes('région') || qLib.includes('region')) {
        if (!isMediaUrlOrData(val)) item.region = val;
      } else if (qLib.includes('district')) {
        if (!isMediaUrlOrData(val)) item.district = val;
      } else if (qLib.includes('commune')) {
        if (!isMediaUrlOrData(val)) item.commune = val;
      } else if (qLib.includes('village') || qLib.includes('fokontany')) {
        if (!isMediaUrlOrData(val)) item.village = val;
      } else if (qLib.includes('observation')) {
        item.observations = val;
      }
    }
  }

  // If sexe was not captured from questions, check if any response has gender value
  if (!item.sexe && Array.isArray(raw.reponses)) {
    for (const rep of raw.reponses) {
      const v = (rep.valeur || '').trim();
      if (isGenderVal(v)) {
        item.sexe = v.toLowerCase().includes('f') ? 'F' : 'M';
        break;
      }
    }
  }

  // Sensible fallbacks if reponse question names differ: only pick genuine text values (never audio/video/media URLs or gender words)
  const textAnswers = (raw.reponses || [])
    .filter((r: any) => r.valeur && !isMediaUrlOrData(r.valeur) && !isGenderVal(r.valeur))
    .map((r: any) => r.valeur.trim());

  if (!item.nom && textAnswers.length > 0) {
    item.nom = textAnswers[0];
  }
  if (!item.prenom && textAnswers.length > 1) {
    item.prenom = textAnswers[1];
  }
  if (!item.nom) {
    item.nom = raw.code_unique || `Enquêté #${raw.id_enquete || item.id}`;
  }

  // Double check: if item.prenom is accidentally a gender word, move it to item.sexe and clear prenom
  if (item.prenom && isGenderVal(item.prenom)) {
    if (!item.sexe) item.sexe = item.prenom.toLowerCase().includes('f') ? 'F' : 'M';
    item.prenom = '';
  }
  if (item.nom && isGenderVal(item.nom)) {
    if (!item.sexe) item.sexe = item.nom.toLowerCase().includes('f') ? 'F' : 'M';
    item.nom = raw.code_unique || `Enquêté #${raw.id_enquete || item.id}`;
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

  // Ensure media presence boolean flags are strictly accurate
  item.has_photo = Boolean(item.photo_url && item.photo_url.trim().length > 0);
  item.has_audio = Boolean(item.audio_url && item.audio_url.trim().length > 0);

  return item;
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
  const [isAuthenticated, setIsAuthenticatedState] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('orion_auth_session') === 'true';
    } catch {
      return false;
    }
  });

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

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = sessionStorage.getItem('orion_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [activeRoleOverride, setActiveRoleOverride] = useState<UserRole | null>(null);
  const [authCredentials, setAuthCredentials] = useState<AuthCredentials>(DEFAULT_AUTH_CREDENTIALS);
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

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
    }) => {
      const id = 'toast-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7);
      const newToast: ToastItem = {
        id,
        type: toast.type || 'success',
        title: toast.title,
        message: toast.message,
        duration: toast.duration,
      };
      setToasts((prev) => [...prev, newToast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, toast.duration || 4000);
    },
    []
  );

  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Core Data
  const [enquetes, setEnquetes] = useState<Enquete[]>([]);
  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Notifications & Settings
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const cached = localStorage.getItem('orion_notifications_cache');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter(
            (n: any) =>
              !n.message?.includes('ENQ-2026-025') &&
              !n.message?.includes('ENQ-2026-024') &&
              !n.message?.includes('ENQ-2026-023')
          );
          try {
            localStorage.setItem('orion_notifications_cache', JSON.stringify(cleaned));
          } catch {}
          return cleaned.map((n: any) => ({
            ...n,
            read: Boolean(n.lu),
            timestamp: formatRelativeTime(n.created_at),
          }));
        }
      }
    } catch {}
    return [];
  });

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

  // Search and Modal Selection States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestionnaireFilter, setSelectedQuestionnaireFilter] = useState<string | null>(null);
  const [selectedEnquete, setSelectedEnquete] = useState<Enquete | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [enqueteToEdit, setEnqueteToEdit] = useState<Enquete | null>(null);
  const [ignoredDuplicateGroupIds, setIgnoredDuplicateGroupIds] = useState<Set<string>>(new Set());

  // Fetch all data from Supabase
  const refreshAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch users
      const { data: usersData, error: usersErr } = await supabase
        .from('users')
        .select('*')
        .order('id_user', { ascending: true });

      if (usersErr) {
        console.error('Error fetching users:', usersErr);
      } else if (usersData && usersData.length > 0) {
        setUsers(
          usersData.map((u) => ({
            ...u,
            id: String(u.id_user),
            is_active: u.statut === 'ACTIF',
          }))
        );
        const adminUser = usersData.find((u) => u.role === 'ADMIN') || usersData[0];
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

      // 2. Fetch questionnaires with questions and options
      const { data: qData, error: qErr } = await supabase
        .from('questionnaires')
        .select('*, questions(*, options(*))')
        .order('id_questionnaire', { ascending: true });

      if (qErr) {
        console.error('Error fetching questionnaires:', qErr);
      } else if (qData) {
        const formattedQ: Questionnaire[] = qData.map((q) => {
          const sortedQuestions = (q.questions || [])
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
      }

      // 3. Fetch enquetes with relations
      const { data: enqData, error: enqErr } = await supabase
        .from('enquetes')
        .select(
          `
          *,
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

      if (enqErr) {
        console.error('Error fetching enquetes:', enqErr);
      } else if (enqData) {
        const formattedEnquetes = enqData.map(formatEnquete);
        setEnquetes(formattedEnquetes);
      }

      // 4. Fetch notifications from Supabase (table public.notifications)
      try {
        const { data: notifData, error: notifErr } = await supabase
          .from('notifications')
          .select('*')
          .order('created_at', { ascending: false });

        if (!notifErr && notifData && notifData.length > 0) {
          const formattedNotifs: NotificationItem[] = notifData.map((n: any) => ({
            id_notification: Number(n.id_notification),
            id_user: n.id_user ? Number(n.id_user) : null,
            titre: n.titre || '📝 Nouvelle enquête reçue',
            message: n.message || '',
            type: n.type || 'ENQUETE_SYNCHRONISEE',
            lu: Boolean(n.lu),
            id_enquete: n.id_enquete ? Number(n.id_enquete) : null,
            created_at: n.created_at || new Date().toISOString(),
            id: String(n.id_notification),
            title: n.titre || '📝 Nouvelle enquête reçue',
            read: Boolean(n.lu),
            timestamp: formatRelativeTime(n.created_at),
          }));
          setNotifications(formattedNotifs);
          try {
            localStorage.setItem('orion_notifications_cache', JSON.stringify(formattedNotifs));
          } catch {}
        } else if (!notifErr && notifData && notifData.length === 0) {
          // Table exists but is empty -> check cache (filtered without demo)
          const cached = localStorage.getItem('orion_notifications_cache');
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              if (Array.isArray(parsed) && parsed.length > 0) {
                const cleaned = parsed.filter(
                  (n: any) =>
                    !n.message?.includes('ENQ-2026-025') &&
                    !n.message?.includes('ENQ-2026-024') &&
                    !n.message?.includes('ENQ-2026-023')
                );
                setNotifications(
                  cleaned.map((n: any) => ({
                    ...n,
                    read: Boolean(n.lu),
                    timestamp: formatRelativeTime(n.created_at),
                  }))
                );
                try {
                  localStorage.setItem('orion_notifications_cache', JSON.stringify(cleaned));
                } catch {}
              } else {
                setNotifications([]);
              }
            } catch {
              setNotifications([]);
            }
          } else {
            setNotifications([]);
          }
        }
      } catch (notifFetchErr) {
        console.warn('Notifications Supabase fetch skipped:', notifFetchErr);
      }

      setIsSupabaseConnected(true);
    } catch (err) {
      console.error('Connection error:', err);
      setIsSupabaseConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  // Initial load on mount
  useEffect(() => {
    refreshAllData();

    // Set up Supabase Realtime channel for live updates across all tables
    const channel = supabase
      .channel('supabase-realtime-enquetes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'enquetes' }, () => {
        refreshAllData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reponses' }, () => {
        refreshAllData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'questionnaires' }, () => {
        refreshAllData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        refreshAllData();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => {
        refreshAllData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshAllData]);

  // Computed stats from real Supabase data
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayStr = yesterday.toISOString().slice(0, 10);

  const totalEnquetes = enquetes.length;
  const totalQuestionnaires = questionnaires.length;
  const enquetesToday = enquetes.filter(
    (e) => e.date_enquete?.startsWith(todayStr) || e.created_at?.startsWith(todayStr)
  ).length;
  const enquetesYesterday = enquetes.filter(
    (e) => e.date_enquete?.startsWith(yesterdayStr) || e.created_at?.startsWith(yesterdayStr)
  ).length;
  const nonSynchronisees = enquetes.filter((e) => e.sync_status !== 'SYNCHRONISEE').length;
  const totalUsers = users.length;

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

  // Annotate all enquetes with real-time duplicate status
  const enquetesWithDuplicateFlags = useMemo(() => {
    return enquetes.map((e) => {
      const rawKey = String(e.id_enquete || e.id || e.code_unique);
      const dupInfo =
        duplicateDetectionResult.duplicateMap.get(rawKey) ||
        (e.id_enquete ? duplicateDetectionResult.duplicateMap.get(String(e.id_enquete)) : undefined) ||
        (e.code_unique ? duplicateDetectionResult.duplicateMap.get(String(e.code_unique)) : undefined);

      return {
        ...e,
        is_duplicate: !!dupInfo,
        duplicate_reason: dupInfo?.reason,
        duplicate_group_id: dupInfo?.groupId,
        duplicate_match_type: dupInfo?.matchType,
      };
    });
  }, [enquetes, duplicateDetectionResult]);

  // View Enquête details
  const viewEnqueteDetail = async (enquete: Enquete) => {
    setSelectedEnquete(enquete);
    setIsDetailOpen(true);

    if (!enquete.reponses || enquete.reponses.length === 0) {
      const enqId =
        enquete.id_enquete ||
        (typeof enquete.id === 'number'
          ? enquete.id
          : parseInt(String(enquete.id).replace(/\D/g, ''), 10));

      if (enqId) {
        try {
          const { data: repData } = await supabase
            .from('reponses')
            .select('*, questions(id_question, libelle, type, ordre), options(id_option, libelle)')
            .eq('id_enquete', enqId);
          if (repData && repData.length > 0) {
            setSelectedEnquete((prev) =>
              prev && (prev.id_enquete === enqId || prev.id === enquete.id)
                ? { ...prev, reponses: repData }
                : prev
            );
          }
        } catch (e) {
          console.warn('Could not fetch responses for enquete:', e);
        }
      }
    }
  };

  const openCreateEnquete = () => {
    setEnqueteToEdit(null);
    setIsFormOpen(true);
  };

  const openEditEnquete = (enquete: Enquete) => {
    setEnqueteToEdit(enquete);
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

      if (enqueteToEdit) {
        // UPDATE existing enquete
        const updatePayload: Record<string, any> = {
          statut: enqueteData.statut || enqueteToEdit.statut,
          sync_status: enqueteData.sync_status || enqueteToEdit.sync_status,
          date_enquete: enqueteData.date_enquete || enqueteToEdit.date_enquete,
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
          .eq('id_enquete', enqueteToEdit.id_enquete);

        if (updateErr) {
          console.error('Update enquete error:', updateErr);
          return false;
        }

        // If updated answers supplied, update or upsert reponses
        if (answersMap && Object.keys(answersMap).length > 0) {
          for (const [qIdStr, ans] of Object.entries(answersMap)) {
            const qId = Number(qIdStr);
            if (validQSet.size > 0 && !validQSet.has(qId)) continue;

            const safeOptId = (ans.id_option && validOptSet.has(Number(ans.id_option))) ? Number(ans.id_option) : null;

            // Check if response exists
            const { data: existingRep } = await supabase
              .from('reponses')
              .select('id_reponse')
              .eq('id_enquete', enqueteToEdit.id_enquete)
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
            } else if (ans.valeur && ans.valeur.trim() !== '') {
              await supabase.from('reponses').insert({
                id_enquete: enqueteToEdit.id_enquete,
                id_question: qId,
                valeur: ans.valeur,
                id_option: safeOptId,
              });
            }
          }

          // Notification pour l'administrateur
          const code = enqueteToEdit.code_unique || `ENQ-2026-${String(enqueteToEdit.id_enquete).padStart(3, '0')}`;
          createNotification({
            titre: '💬 Nouvelle réponse enregistrée',
            message: `Les réponses pour l’enquête ${code} ont été synchronisées avec succès.`,
            type: 'NOUVELLE_REPONSE',
            id_enquete: enqueteToEdit.id_enquete,
            id_user: 2,
          });
        }
      } else {
        // CREATE new enquete
        const code =
          enqueteData.code_unique ||
          `ENQ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

        const qId = enqueteData.id_questionnaire || questionnaires[0]?.id_questionnaire || 2;
        const enqueteurId = enqueteData.id_enqueteur || users.find((u) => u.role === 'ENQUETEUR')?.id_user || users[0]?.id_user || 1;
        const dateEnq = enqueteData.date_enquete || todayStr;

        const { data: insertedEnq, error: insertErr } = await supabase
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

        if (insertErr || !insertedEnq) {
          console.error('Insert enquete error:', insertErr);
          return false;
        }

        // Insert reponses for this new enquete
        if (answersMap && Object.keys(answersMap).length > 0) {
          const reponsesToInsert = Object.entries(answersMap)
            .filter(([qIdStr, a]) => {
              const qId = Number(qIdStr);
              const isValidQ = validQSet.size === 0 || validQSet.has(qId);
              return isValidQ && a.valeur && a.valeur.trim() !== '';
            })
            .map(([qIdStr, a]) => {
              const qId = Number(qIdStr);
              const safeOptId = (a.id_option && validOptSet.has(Number(a.id_option))) ? Number(a.id_option) : null;
              return {
                id_enquete: insertedEnq.id_enquete,
                id_question: qId,
                id_option: safeOptId,
                valeur: a.valeur,
              };
            });

          if (reponsesToInsert.length > 0) {
            const { error: repErr } = await supabase.from('reponses').insert(reponsesToInsert);
            if (repErr) {
              console.warn('Batch reponses insert error, falling back to sequential safe insert:', repErr);
              for (const row of reponsesToInsert) {
                const { error: sErr } = await supabase.from('reponses').insert(row);
                if (sErr) {
                  // Fallback without option ID to ensure values (photos, audios, choices) are always preserved
                  await supabase.from('reponses').insert({
                    id_enquete: row.id_enquete,
                    id_question: row.id_question,
                    valeur: row.valeur,
                    id_option: null,
                  });
                }
              }
            }
          }
        }

        // Notification automatique pour l'administrateur
        const enqueteur = users.find((u) => u.id_user === enqueteurId);
        const enqueteurNom = enqueteur ? `${enqueteur.prenom} ${enqueteur.nom}`.trim() : 'l’enquêteur';
        createNotification({
          titre: '📝 Nouvelle enquête reçue',
          message: `L’enquête ${code} a été synchronisée par ${enqueteurNom}.`,
          type: 'ENQUETE_SYNCHRONISEE',
          id_enquete: insertedEnq.id_enquete,
          id_user: 2,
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

  // DELETE ENQUÊTE (Strictly restricted to ADMIN, preserves data integrity)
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

      // Find record in state for fallback code_unique matching
      const target = enquetes.find(
        (e) => (numId && e.id_enquete === numId) || String(e.id) === strId || e.code_unique === strId
      );

      // 1. Delete associated reponses first if we have a numeric ID
      if (numId) {
        const { error: repErr } = await supabase.from('reponses').delete().eq('id_enquete', numId);
        if (repErr) console.warn('Supabase reponses delete warning:', repErr);

        // 2. Delete the enquete row
        const { error: enqErr } = await supabase.from('enquetes').delete().eq('id_enquete', numId);
        if (enqErr) {
          console.error('Delete enquete by id_enquete error:', enqErr);
          // Try deleting by code_unique as secondary fallback
          if (target?.code_unique) {
            await supabase.from('enquetes').delete().eq('code_unique', target.code_unique);
          }
        }
      } else if (target?.code_unique || strId) {
        // Fallback delete by code_unique
        const codeToDelete = target?.code_unique || strId;
        // First find id_enquete from DB if possible
        const { data: foundRow } = await supabase
          .from('enquetes')
          .select('id_enquete')
          .eq('code_unique', codeToDelete)
          .maybeSingle();

        if (foundRow?.id_enquete) {
          await supabase.from('reponses').delete().eq('id_enquete', foundRow.id_enquete);
          await supabase.from('enquetes').delete().eq('id_enquete', foundRow.id_enquete);
        } else {
          await supabase.from('enquetes').delete().eq('code_unique', codeToDelete);
        }
      }

      // 3. Update local state immediately for instant UI feedback
      setEnquetes((prev) =>
        prev.filter((e) => {
          if (numId && e.id_enquete === numId) return false;
          if (e.id === strId || e.code_unique === strId) return false;
          if (target && (e.id_enquete === target.id_enquete || e.code_unique === target.code_unique)) return false;
          return true;
        })
      );

      if (
        (numId && selectedEnquete?.id_enquete === numId) ||
        selectedEnquete?.id === strId ||
        (target && selectedEnquete?.id_enquete === target.id_enquete)
      ) {
        setSelectedEnquete(null);
        setIsDetailOpen(false);
      }

      // 4. Refresh all state from Supabase to guarantee complete consistency
      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Enquête supprimée',
        message: 'L’enquête a été retirée avec succès de la base de données.',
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
        message: 'Seul un Administrateur peut arbitrer des doublons.',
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
        title: 'Arbitrage validé avec succès',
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
      const enqueteurNom = targetEnq?.enqueteur_nom || 'l’enquêteur';
      const code = targetEnq?.code_unique || `ENQ-2026-${String(numId).padStart(3, '0')}`;
      createNotification({
        titre: '📝 Nouvelle enquête reçue',
        message: `L’enquête ${code} a été synchronisée par ${enqueteurNom}.`,
        type: 'ENQUETE_SYNCHRONISEE',
        id_enquete: numId,
        id_user: 2,
      });

      showToast({
        type: 'success',
        title: 'Synchronisation réussie',
        message: 'L’enquête est désormais marquée synchronisée.',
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
      await supabase
        .from('enquetes')
        .update({ sync_status: 'SYNCHRONISEE', updated_at: new Date().toISOString() })
        .neq('sync_status', 'SYNCHRONISEE');
      
      createNotification({
        titre: '🔄 Synchronisation réussie',
        message: 'Toutes les enquêtes en attente ont été synchronisées avec succès.',
        type: 'SYNC',
        id_enquete: null,
        id_user: 2,
      });

      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Synchronisation globale terminée',
        message: 'Toutes les enquêtes en attente ont été synchronisées.',
      });
    } catch (e) {
      console.error('retryAllSync exception:', e);
      showToast({
        type: 'error',
        title: 'Erreur',
        message: 'Échec de la synchronisation globale.',
      });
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

        // Only update password if a new one was provided
        if (
          userData.mot_de_passe &&
          userData.mot_de_passe !== '••••••••' &&
          userData.mot_de_passe.trim() !== ''
        ) {
          updatePayload.mot_de_passe = userData.mot_de_passe.trim();
        }

        const { error } = await supabase
          .from('users')
          .update(updatePayload)
          .eq('id_user', numUserId);

        if (error) {
          console.error('Update user error in Supabase:', error);
          return false;
        }
      } else {
        // Insert user
        const { error } = await supabase.from('users').insert({
          nom: (userData.nom || '').trim() || 'NOM',
          prenom: (userData.prenom || '').trim() || 'Prénom',
          email: (userData.email || '').trim().toLowerCase(),
          telephone: userData.telephone ? userData.telephone.trim() : null,
          mot_de_passe:
            userData.mot_de_passe && userData.mot_de_passe !== '••••••••'
              ? userData.mot_de_passe.trim()
              : '123456',
          role: userData.role || 'ENQUETEUR',
          statut: userData.statut || 'ACTIF',
        });

        if (error) {
          console.error('Insert user error in Supabase:', error);
          return false;
        }
      }

      await refreshAllData();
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

      await refreshAllData();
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
    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      if (isNaN(qId)) return false;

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
        return false;
      }

      await refreshAllData();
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
    try {
      const qId = parseQuestionnaireId(id_questionnaire);
      if (isNaN(qId)) return false;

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
          return false;
        }

        await refreshAllData();
        showToast({
          type: 'info',
          title: 'Questionnaire retiré & archivé',
          message: `Le questionnaire a été archivé. Les ${enqs.length} enquête(s) déjà enregistrées dans le Registre des Enquêtes restent 100% préservées.`,
        });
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
      return true;
    } catch (e) {
      console.error('deleteQuestionnaire exception:', e);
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

      // Determine order
      let order = question.ordre;
      if (!order) {
        const { data: existing } = await supabase
          .from('questions')
          .select('ordre')
          .eq('id_questionnaire', qId)
          .order('ordre', { ascending: false })
          .limit(1);
        order = existing && existing.length > 0 ? (existing[0].ordre || 0) + 1 : 1;
      }

      // Direct insert
      let insQuestion: any = null;
      const { data: directIns, error: insErr } = await supabase
        .from('questions')
        .insert({
          id_questionnaire: qId,
          libelle: question.libelle.trim(),
          type: normType,
          obligatoire: question.obligatoire ?? false,
          ordre: order,
        })
        .select()
        .single();

      if (insErr) {
        // If check constraint 23514 fails on PHOTO or AUDIO
        if (insErr.code === '23514' && (normType === 'PHOTO' || normType === 'AUDIO')) {
          console.warn(`Supabase check constraint rejected '${normType}', falling back to TEXTE with tag.`);
          const tag = normType === 'PHOTO' ? '[PHOTO]' : '[AUDIO]';
          const clean = question.libelle.trim();
          const taggedLibelle = clean.includes(tag) ? clean : `${clean} ${tag}`;

          const { data: fallbackIns, error: fbErr } = await supabase
            .from('questions')
            .insert({
              id_questionnaire: qId,
              libelle: taggedLibelle,
              type: 'TEXTE',
              obligatoire: question.obligatoire ?? false,
              ordre: order,
            })
            .select()
            .single();

          if (fbErr || !fallbackIns) {
            console.error('Fallback question insert error:', fbErr);
            return null;
          }
          insQuestion = fallbackIns;
        } else {
          console.error('Add question error:', insErr);
          return null;
        }
      } else {
        insQuestion = directIns;
      }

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
        if (updErr.code === '23514' && (payload.type === 'PHOTO' || payload.type === 'AUDIO')) {
          console.warn(`Supabase check constraint rejected update for '${payload.type}', falling back to TEXTE with tag.`);
          const tag = payload.type === 'PHOTO' ? '[PHOTO]' : '[AUDIO]';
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

  // Notifications & Settings
  const unreadNotificationsCount = useMemo(() => {
    return notifications.filter((n) => !n.lu && !n.read).length;
  }, [notifications]);

  const createNotification = async (notif: {
    titre: string;
    message: string;
    type?: NotificationType;
    id_enquete?: number | null;
    id_user?: number | null;
  }): Promise<NotificationItem> => {
    const newId = Date.now();
    const targetUserId = notif.id_user || currentUser?.id_user || 2;
    const nowIso = new Date().toISOString();

    const newItem: NotificationItem = {
      id_notification: newId,
      id_user: targetUserId,
      titre: notif.titre,
      message: notif.message,
      type: notif.type || 'ENQUETE_SYNCHRONISEE',
      lu: false,
      id_enquete: notif.id_enquete || null,
      created_at: nowIso,
      id: String(newId),
      title: notif.titre,
      read: false,
      timestamp: 'À l’instant',
    };

    // Try inserting into Supabase
    try {
      const { data, error } = await supabase
        .from('notifications')
        .insert({
          id_user: newItem.id_user,
          titre: newItem.titre,
          message: newItem.message,
          type: newItem.type,
          lu: false,
          id_enquete: newItem.id_enquete,
        })
        .select()
        .single();

      if (data && !error) {
        newItem.id_notification = Number(data.id_notification);
        newItem.id = String(data.id_notification);
        newItem.created_at = data.created_at || nowIso;
      }
    } catch (e) {
      console.warn('Could not insert notification into Supabase:', e);
    }

    setNotifications((prev) => {
      const next = [newItem, ...prev];
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(next));
      } catch {}
      return next;
    });

    return newItem;
  };

  const markNotificationAsRead = async (id: string | number) => {
    const numId = Number(id);
    try {
      if (!isNaN(numId)) {
        await supabase
          .from('notifications')
          .update({ lu: true })
          .eq('id_notification', numId);
      }
    } catch (e) {
      console.warn('Supabase markNotificationAsRead warning:', e);
    }

    setNotifications((prev) => {
      const updated = prev.map((n) =>
        n.id_notification === numId || String(n.id) === String(id) || String(n.id_notification) === String(id)
          ? { ...n, lu: true, read: true }
          : n
      );
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await supabase
        .from('notifications')
        .update({ lu: true })
        .eq('lu', false);
    } catch (e) {
      console.warn('Supabase markAllNotificationsAsRead warning:', e);
    }

    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, lu: true, read: true }));
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const deleteNotification = async (id: string | number) => {
    const numId = Number(id);
    try {
      if (!isNaN(numId)) {
        await supabase
          .from('notifications')
          .delete()
          .eq('id_notification', numId);
      }
    } catch (e) {
      console.warn('Supabase deleteNotification warning:', e);
    }

    setNotifications((prev) => {
      const updated = prev.filter(
        (n) => n.id_notification !== numId && String(n.id) !== String(id) && String(n.id_notification) !== String(id)
      );
      try {
        localStorage.setItem('orion_notifications_cache', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const clearAllNotifications = async () => {
    try {
      await supabase.from('notifications').delete().neq('id_notification', -1);
    } catch (e) {}

    setNotifications([]);
    try {
      localStorage.removeItem('orion_notifications_cache');
    } catch {}
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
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
        isAuthenticated,
        setIsAuthenticated,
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
        updateAuthEmail,
        updateAuthPassword,
        updateAuthProfile,
        deleteAuthCredentials,
        resetAuthCredentialsToDefault,

        enquetes: enquetesWithDuplicateFlags,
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
        selectedEnquete,
        setSelectedEnquete,
        isDetailOpen,
        setIsDetailOpen,
        isFormOpen,
        setIsFormOpen,
        enqueteToEdit,
        setEnqueteToEdit,

        viewEnqueteDetail,
        openCreateEnquete,
        openEditEnquete,
        saveEnquete,
        deleteEnquete,
        deleteMultipleEnquetes,
        forceSyncEnquete,
        retryAllSync,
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

        unreadNotificationsCount,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        clearAllNotifications,
        createNotification,
        updateSettings,

        stats: {
          totalEnquetes,
          totalQuestionnaires,
          enquetesToday,
          enquetesYesterday,
          nonSynchronisees,
          totalUsers,
          doublonsDetectes,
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
