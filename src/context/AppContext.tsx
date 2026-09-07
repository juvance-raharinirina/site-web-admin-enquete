import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Enquete,
  User,
  Device,
  SyncLog,
  DuplicateReport,
  AppNotification,
  AppSettings,
  NavTab,
  AuthCredentials,
  Questionnaire,
} from '../types';
import {
  initialUsers,
  initialEnquetes,
  initialSyncLogs,
  initialDevices,
  initialDuplicates,
  initialNotifications,
  initialSettings,
  initialQuestionnaires,
} from '../data/initialData';

export const DEFAULT_AUTH_CREDENTIALS: AuthCredentials = {
  email: 'admin@enquetes.mg',
  password: 'admin123',
  lastUpdated: '2025-05-13T10:45:00',
  hasCustomCredentials: false,
};

interface AppContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (val: boolean) => void;

  // Auth & Credentials Management
  authCredentials: AuthCredentials;
  isCredentialsModalOpen: boolean;
  setIsCredentialsModalOpen: (open: boolean) => void;
  updateAuthEmail: (newEmail: string, currentPasswordConfirm: string) => { success: boolean; error?: string };
  updateAuthPassword: (newPassword: string, currentPasswordConfirm: string) => { success: boolean; error?: string };
  deleteAuthCredentials: () => void;
  resetAuthCredentialsToDefault: () => void;

  // Data
  enquetes: Enquete[];
  questionnaires: Questionnaire[];
  users: User[];
  devices: Device[];
  syncLogs: SyncLog[];
  duplicates: DuplicateReport[];
  notifications: AppNotification[];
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
  
  // Duplicates modal
  selectedDuplicate: DuplicateReport | null;
  setSelectedDuplicate: (dup: DuplicateReport | null) => void;
  isMergeModalOpen: boolean;
  setIsMergeModalOpen: (open: boolean) => void;

  // Actions
  viewEnqueteDetail: (enquete: Enquete) => void;
  openCreateEnquete: () => void;
  openEditEnquete: (enquete: Enquete) => void;
  saveEnquete: (enquete: Partial<Enquete>) => void;
  deleteEnquete: (id: string) => void;
  
  // Sync Actions
  retrySync: (logId: string) => Promise<void>;
  retryAllSync: () => Promise<void>;
  forceSyncEnquete: (enqueteId: string) => Promise<void>;

  // Duplicate Actions
  markDuplicateValid: (id: string) => void;
  deleteDuplicateReport: (id: string, deleteRecordId?: string) => void;
  mergeDuplicateRecords: (dupId: string, mergedData: Partial<Enquete>, keepId: string, removeId: string) => void;

  // User Actions
  saveUser: (userData: Partial<User>) => void;
  toggleUserStatus: (id: string) => void;
  deleteUser: (id: string) => void;

  // Questionnaire Actions
  addQuestionnaire: (q: Omit<Questionnaire, 'id' | 'createdAt' | 'updatedAt' | 'reponsesCount'>) => void;
  updateQuestionnaire: (id: string, updates: Partial<Questionnaire>) => void;
  deleteQuestionnaire: (id: string) => void;
  deleteMultipleQuestionnaires: (ids: string[]) => void;
  duplicateQuestionnaire: (id: string) => void;
  toggleQuestionnaireStatus: (id: string) => void;

  // Device Actions
  pingDevice: (id: string) => void;
  detachDevice: (id: string) => void;

  // Notifications & Settings
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetToDefaultData: () => void;
  
  // Quick stats computed
  stats: {
    totalEnquetes: number;
    totalQuestionnaires: number;
    enquetesToday: number;
    nonSynchronisees: number;
    doublonsDetectes: number;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage if available, or fall back to defaults
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  const [enquetes, setEnquetes] = useState<Enquete[]>(() => {
    const saved = localStorage.getItem('enquetes_data');
    return saved ? JSON.parse(saved) : initialEnquetes;
  });

  const [questionnaires, setQuestionnaires] = useState<Questionnaire[]>(() => {
    const saved = localStorage.getItem('questionnaires_data_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return initialQuestionnaires;
      }
    }
    return initialQuestionnaires;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('users_data');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [devices, setDevices] = useState<Device[]>(() => {
    const saved = localStorage.getItem('devices_data');
    return saved ? JSON.parse(saved) : initialDevices;
  });

  const [syncLogs, setSyncLogs] = useState<SyncLog[]>(() => {
    const saved = localStorage.getItem('sync_logs_data');
    return saved ? JSON.parse(saved) : initialSyncLogs;
  });

  const [duplicates, setDuplicates] = useState<DuplicateReport[]>(() => {
    const saved = localStorage.getItem('duplicates_data');
    return saved ? JSON.parse(saved) : initialDuplicates;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('notifications_data');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('settings_data');
    return saved ? JSON.parse(saved) : initialSettings;
  });

  const [authCredentials, setAuthCredentials] = useState<AuthCredentials>(() => {
    const saved = localStorage.getItem('auth_credentials');
    return saved ? JSON.parse(saved) : DEFAULT_AUTH_CREDENTIALS;
  });
  const [isCredentialsModalOpen, setIsCredentialsModalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('auth_credentials', JSON.stringify(authCredentials));
  }, [authCredentials]);

  // Modals & Active selections
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestionnaireFilter, setSelectedQuestionnaireFilter] = useState<string | null>(null);
  const [selectedEnquete, setSelectedEnquete] = useState<Enquete | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [enqueteToEdit, setEnqueteToEdit] = useState<Enquete | null>(null);

  const [selectedDuplicate, setSelectedDuplicate] = useState<DuplicateReport | null>(null);
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('enquetes_data', JSON.stringify(enquetes));
  }, [enquetes]);

  useEffect(() => {
    localStorage.setItem('questionnaires_data_v2', JSON.stringify(questionnaires));
  }, [questionnaires]);

  useEffect(() => {
    localStorage.setItem('users_data', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('devices_data', JSON.stringify(devices));
  }, [devices]);

  useEffect(() => {
    localStorage.setItem('sync_logs_data', JSON.stringify(syncLogs));
  }, [syncLogs]);

  useEffect(() => {
    localStorage.setItem('duplicates_data', JSON.stringify(duplicates));
  }, [duplicates]);

  useEffect(() => {
    localStorage.setItem('notifications_data', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('settings_data', JSON.stringify(settings));
  }, [settings]);

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  // Computed stats
  const totalEnquetes = 2458 + (enquetes.length - initialEnquetes.length);
  const totalQuestionnaires = questionnaires.length;
  const enquetesToday = 78 + enquetes.filter(e => e.date_enquete.includes('2025-05-13') || e.created_at.includes('2025-05-13')).length - 3;
  const nonSynchronisees = enquetes.filter(e => e.sync_status === 'EN_ATTENTE' || e.sync_status === 'ECHEC').length + 31;
  const doublonsDetectes = duplicates.filter(d => d.status === 'PENDING').length + 10;

  // Enquête actions
  const viewEnqueteDetail = (enquete: Enquete) => {
    setSelectedEnquete(enquete);
    setIsDetailOpen(true);
  };

  const openCreateEnquete = () => {
    setEnqueteToEdit(null);
    setIsFormOpen(true);
  };

  const openEditEnquete = (enquete: Enquete) => {
    setEnqueteToEdit(enquete);
    setIsFormOpen(true);
  };

  const saveEnquete = (enqueteData: Partial<Enquete>) => {
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    if (enqueteToEdit) {
      // Update existing
      setEnquetes(prev =>
        prev.map(item =>
          item.id === enqueteToEdit.id
            ? {
                ...item,
                ...enqueteData,
                updated_at: now.toISOString(),
              }
            : item
        )
      );
      if (selectedEnquete && selectedEnquete.id === enqueteToEdit.id) {
        setSelectedEnquete(prev => prev ? { ...prev, ...enqueteData, updated_at: now.toISOString() } : null);
      }
      // Also add sync log
      const newLog: SyncLog = {
        id: `log-${Date.now()}`,
        enquete_id: enqueteToEdit.id,
        enquete_nom: `${enqueteData.nom || enqueteToEdit.nom} ${enqueteData.prenom || enqueteToEdit.prenom}`,
        enqueteur_id: enqueteToEdit.enqueteur_id,
        enqueteur_nom: enqueteToEdit.enqueteur_nom,
        device_id: 'dev-001',
        device_name: 'Console Web Admin',
        action: 'UPDATE',
        status: 'SUCCESS',
        message: 'Fiche mise à jour par l’administrateur.',
        retry_count: 0,
        synced_at: formattedDate,
      };
      setSyncLogs(prev => [newLog, ...prev]);
    } else {
      // Create new
      const newId = `ENQ-${Math.floor(2459 + Math.random() * 500)}`;
      const newEnquete: Enquete = {
        id: newId,
        id_questionnaire: enqueteData.id_questionnaire,
        questionnaire_id: enqueteData.questionnaire_id,
        questionnaire_titre: enqueteData.questionnaire_titre,
        enqueteur_id: 'usr-001',
        enqueteur_nom: 'Admin',
        enqueteur_telephone: '034 00 000 00',
        device_name: 'Console Web Admin',
        nom: enqueteData.nom || 'Nouveau',
        prenom: enqueteData.prenom || 'Participant',
        sexe: enqueteData.sexe || 'M',
        date_naissance: enqueteData.date_naissance || '1990-01-01',
        age: enqueteData.age || 35,
        telephone: enqueteData.telephone || '034 00 000 00',
        adresse: enqueteData.adresse || 'Antananarivo',
        region: enqueteData.region || 'Analamanga',
        district: enqueteData.district || 'Antananarivo Renivohitra',
        commune: enqueteData.commune || '1er Arrondissement',
        village: enqueteData.village || 'Centre',
        date_enquete: formattedDate,
        observations: enqueteData.observations || 'Enregistré via interface admin.',
        sync_status: 'SYNCHRONISEE',
        created_at: now.toISOString(),
        updated_at: now.toISOString(),
        gps_coordinates: enqueteData.gps_coordinates || { lat: -18.8792, lng: 47.5079 },
        reponses: enqueteData.reponses || [],
        photo_url: enqueteData.photo_url,
        audio_url: enqueteData.audio_url,
        audio_duration: enqueteData.audio_duration,
      };
      setEnquetes(prev => [newEnquete, ...prev]);

      // Add sync log
      const newLog: SyncLog = {
        id: `log-${Date.now()}`,
        enquete_id: newId,
        enquete_nom: `${newEnquete.nom} ${newEnquete.prenom}`,
        enqueteur_id: 'usr-001',
        enqueteur_nom: 'Admin',
        device_id: 'dev-001',
        device_name: 'Console Web Admin',
        action: 'INSERT',
        status: 'SUCCESS',
        message: 'Nouvelle enquête créée et synchronisée immédiatement.',
        retry_count: 0,
        synced_at: formattedDate,
      };
      setSyncLogs(prev => [newLog, ...prev]);

      // Add notification
      const newNotif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'Nouvelle enquête ajoutée',
        message: `L’enquête ${newId} (${newEnquete.nom} ${newEnquete.prenom}) a été enregistrée.`,
        timestamp: 'À l’instant',
        type: 'sync',
        read: false,
        linkTab: 'enquetes',
      };
      setNotifications(prev => [newNotif, ...prev]);
    }
    setIsFormOpen(false);
    setEnqueteToEdit(null);
  };

  const deleteEnquete = (id: string) => {
    setEnquetes(prev => prev.filter(e => e.id !== id));
    if (selectedEnquete?.id === id) {
      setSelectedEnquete(null);
      setIsDetailOpen(false);
    }
  };

  // Sync actions
  const retrySync = async (logId: string) => {
    // Set to pending first
    setSyncLogs(prev =>
      prev.map(log =>
        log.id === logId ? { ...log, status: 'PENDING', message: 'Tentative de renvoi des données en cours...' } : log
      )
    );

    await new Promise(res => setTimeout(res, 800));

    // Update log to success
    setSyncLogs(prev =>
      prev.map(log => {
        if (log.id === logId) {
          // also update corresponding enquete if exists
          setEnquetes(curr =>
            curr.map(e => (e.id === log.enquete_id ? { ...e, sync_status: 'SYNCHRONISEE' } : e))
          );
          return {
            ...log,
            status: 'SUCCESS',
            retry_count: log.retry_count + 1,
            message: 'Synchronisation réussie après relance manuelle.',
            synced_at: 'À l’instant',
          };
        }
        return log;
      })
    );
  };

  const forceSyncEnquete = async (enqueteId: string) => {
    setEnquetes(prev =>
      prev.map(e => (e.id === enqueteId ? { ...e, sync_status: 'SYNCHRONISEE' } : e))
    );

    const target = enquetes.find(e => e.id === enqueteId);
    if (target) {
      const newLog: SyncLog = {
        id: `log-${Date.now()}`,
        enquete_id: target.id,
        enquete_nom: `${target.nom} ${target.prenom}`,
        enqueteur_id: target.enqueteur_id,
        enqueteur_nom: target.enqueteur_nom,
        device_id: 'dev-001',
        device_name: 'Forçage Serveur',
        action: 'UPDATE',
        status: 'SUCCESS',
        message: 'Synchronisation forcée exécutée avec succès.',
        retry_count: 0,
        synced_at: 'À l’instant',
      };
      setSyncLogs(prev => [newLog, ...prev]);
    }
  };

  const retryAllSync = async () => {
    setSyncLogs(prev =>
      prev.map(log =>
        log.status !== 'SUCCESS'
          ? { ...log, status: 'PENDING', message: 'Synchronisation globale en cours...' }
          : log
      )
    );

    await new Promise(res => setTimeout(res, 1000));

    setSyncLogs(prev =>
      prev.map(log =>
        log.status !== 'SUCCESS'
          ? {
              ...log,
              status: 'SUCCESS',
              retry_count: log.retry_count + 1,
              message: 'Synchronisation globale terminée sans erreur.',
              synced_at: 'À l’instant',
            }
          : log
      )
    );

    // Update all pending/failed enquetes to synchronisee
    setEnquetes(prev =>
      prev.map(e => (e.sync_status !== 'SYNCHRONISEE' ? { ...e, sync_status: 'SYNCHRONISEE' } : e))
    );
  };

  // Duplicate actions
  const markDuplicateValid = (id: string) => {
    setDuplicates(prev =>
      prev.map(dup => (dup.id === id ? { ...dup, status: 'VALID', resolved_by: 'usr-001' } : dup))
    );
  };

  const deleteDuplicateReport = (id: string, deleteRecordId?: string) => {
    setDuplicates(prev => prev.filter(dup => dup.id !== id));
    if (deleteRecordId) {
      setEnquetes(prev => prev.filter(e => e.id !== deleteRecordId));
    }
  };

  const mergeDuplicateRecords = (
    dupId: string,
    mergedData: Partial<Enquete>,
    keepId: string,
    removeId: string
  ) => {
    setEnquetes(prev => {
      const filtered = prev.filter(e => e.id !== removeId);
      return filtered.map(e => (e.id === keepId ? { ...e, ...mergedData, updated_at: new Date().toISOString() } : e));
    });

    setDuplicates(prev =>
      prev.map(d => (d.id === dupId ? { ...d, status: 'RESOLVED', resolved_by: 'usr-001' } : d))
    );

    setIsMergeModalOpen(false);
    setSelectedDuplicate(null);
  };

  // User actions
  const saveUser = (userData: Partial<User>) => {
    if (userData.id) {
      // Edit
      setUsers(prev =>
        prev.map(u =>
          u.id === userData.id
            ? {
                ...u,
                ...userData,
                updated_at: new Date().toISOString(),
              }
            : u
        )
      );
    } else {
      // Add
      const newId = `usr-00${users.length + 1}`;
      const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4'];
      const newUser: User = {
        id: newId,
        nom: userData.nom || '',
        prenom: userData.prenom || '',
        email: userData.email || '',
        telephone: userData.telephone || '',
        role: userData.role || 'ENQUETEUR',
        is_active: true,
        last_login: 'Jamais',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        enquetes_count: 0,
        avatar_color: colors[users.length % colors.length],
      };
      setUsers(prev => [...prev, newUser]);
    }
  };

  const toggleUserStatus = (id: string) => {
    setUsers(prev =>
      prev.map(u => (u.id === id ? { ...u, is_active: !u.is_active, updated_at: new Date().toISOString() } : u))
    );
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  // Device actions
  const pingDevice = (id: string) => {
    setDevices(prev =>
      prev.map(d => (d.id === id ? { ...d, status: 'SYNCING' } : d))
    );
    setTimeout(() => {
      setDevices(prev =>
        prev.map(d =>
          d.id === id
            ? {
                ...d,
                status: 'ONLINE',
                last_sync: 'À l’instant',
              }
            : d
        )
      );
    }, 900);
  };

  const detachDevice = (id: string) => {
    setDevices(prev => prev.filter(d => d.id !== id));
  };

  // Notification actions
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Auth Credentials Actions
  const updateAuthEmail = (newEmail: string, currentPasswordConfirm: string): { success: boolean; error?: string } => {
    if (currentPasswordConfirm !== authCredentials.password) {
      return {
        success: false,
        error: 'Mot de passe actuel incorrect. Veuillez saisir votre mot de passe valide pour confirmer cette modification.',
      };
    }
    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return {
        success: false,
        error: 'Veuillez saisir une adresse e-mail valide.',
      };
    }
    const updated: AuthCredentials = {
      ...authCredentials,
      email: cleanEmail,
      lastUpdated: new Date().toISOString(),
      hasCustomCredentials: true,
    };
    setAuthCredentials(updated);
    setUsers(prev => prev.map(u => (u.id === 'usr-001' ? { ...u, email: cleanEmail } : u)));
    return { success: true };
  };

  const updateAuthPassword = (newPassword: string, currentPasswordConfirm: string): { success: boolean; error?: string } => {
    if (currentPasswordConfirm !== authCredentials.password) {
      return {
        success: false,
        error: 'Mot de passe actuel incorrect. La modification sensible de votre mot de passe exige votre mot de passe actuel.',
      };
    }
    if (!newPassword || newPassword.length < 6) {
      return {
        success: false,
        error: 'Le nouveau mot de passe doit comporter au moins 6 caractères.',
      };
    }
    if (newPassword === authCredentials.password) {
      return {
        success: false,
        error: 'Le nouveau mot de passe doit être différent de votre mot de passe actuel.',
      };
    }
    const updated: AuthCredentials = {
      ...authCredentials,
      password: newPassword,
      lastUpdated: new Date().toISOString(),
      hasCustomCredentials: true,
    };
    setAuthCredentials(updated);
    return { success: true };
  };

  const deleteAuthCredentials = (): void => {
    localStorage.removeItem('auth_credentials');
    setAuthCredentials({
      email: '',
      password: '',
      lastUpdated: new Date().toISOString(),
      hasCustomCredentials: false,
    });
    setIsAuthenticated(false);
    setIsCredentialsModalOpen(false);
  };

  const resetAuthCredentialsToDefault = (): void => {
    setAuthCredentials(DEFAULT_AUTH_CREDENTIALS);
    localStorage.setItem('auth_credentials', JSON.stringify(DEFAULT_AUTH_CREDENTIALS));
  };

  // Settings
  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const resetToDefaultData = () => {
    localStorage.clear();
    setEnquetes(initialEnquetes);
    setUsers(initialUsers);
    setDevices(initialDevices);
    setSyncLogs(initialSyncLogs);
    setDuplicates(initialDuplicates);
    setNotifications(initialNotifications);
    setSettings(initialSettings);
    setQuestionnaires(initialQuestionnaires);
    localStorage.removeItem('questionnaires_data_v2');
    localStorage.removeItem('questionnaires_data');
    setAuthCredentials(DEFAULT_AUTH_CREDENTIALS);
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        sidebarOpen,
        setSidebarOpen,
        toggleSidebar,
        isAuthenticated,
        setIsAuthenticated,
        authCredentials,
        isCredentialsModalOpen,
        setIsCredentialsModalOpen,
        updateAuthEmail,
        updateAuthPassword,
        deleteAuthCredentials,
        resetAuthCredentialsToDefault,
        enquetes,
        questionnaires,
        users,
        devices,
        syncLogs,
        duplicates,
        notifications,
        settings,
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
        selectedDuplicate,
        setSelectedDuplicate,
        isMergeModalOpen,
        setIsMergeModalOpen,
        viewEnqueteDetail,
        openCreateEnquete,
        openEditEnquete,
        saveEnquete,
        deleteEnquete,
        retrySync,
        retryAllSync,
        forceSyncEnquete,
        markDuplicateValid,
        deleteDuplicateReport,
        mergeDuplicateRecords,
        saveUser,
        toggleUserStatus,
        deleteUser,
        addQuestionnaire: (q) => {
          const newId = `QST-2025-${String(questionnaires.length + 1).padStart(2, '0')}`;
          const now = new Date().toISOString();
          const newQ: Questionnaire = {
            ...q,
            id: newId,
            reponsesCount: 0,
            createdAt: now,
            updatedAt: now,
          };
          setQuestionnaires(prev => [newQ, ...prev]);
        },
        updateQuestionnaire: (id, updates) => {
          setQuestionnaires(prev =>
            prev.map(q => (q.id === id ? { ...q, ...updates, updatedAt: new Date().toISOString() } : q))
          );
        },
        deleteQuestionnaire: (id) => {
          setQuestionnaires(prev =>
            prev.filter(q => q.id !== id && String(q.id_questionnaire) !== String(id))
          );
        },
        deleteMultipleQuestionnaires: (ids) => {
          const idsSet = new Set(ids.map(String));
          setQuestionnaires(prev =>
            prev.filter(
              q => !idsSet.has(String(q.id)) && (!q.id_questionnaire || !idsSet.has(String(q.id_questionnaire)))
            )
          );
        },
        duplicateQuestionnaire: (id) => {
          const target = questionnaires.find(q => q.id === id);
          if (!target) return;
          const newId = `QST-2025-${String(questionnaires.length + 1).padStart(2, '0')}`;
          const now = new Date().toISOString();
          const copy: Questionnaire = {
            ...target,
            id: newId,
            code: `${target.code}-CPY`,
            title: `${target.title} (Copie)`,
            version: 'v1.0',
            status: 'BROUILLON',
            reponsesCount: 0,
            createdAt: now,
            updatedAt: now,
          };
          setQuestionnaires(prev => [copy, ...prev]);
        },
        toggleQuestionnaireStatus: (id) => {
          setQuestionnaires(prev =>
            prev.map(q => {
              if (q.id === id) {
                const nextStatus = q.status === 'ACTIF' ? 'ARCHIVE' : 'ACTIF';
                return { ...q, status: nextStatus, updatedAt: new Date().toISOString() };
              }
              return q;
            })
          );
        },
        pingDevice,
        detachDevice,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        updateSettings,
        resetToDefaultData,
        stats: {
          totalEnquetes,
          totalQuestionnaires,
          enquetesToday,
          nonSynchronisees,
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
