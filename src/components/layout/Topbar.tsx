import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Search,
  Bell,
  MoreHorizontal,
  MessageCircle,
  X,
  ChevronDown,
  ChevronRight,
  AlertTriangle,
  Settings,
  LogOut,
  KeyRound,
  Shield,
  CheckCircle2,
  Database,
  ArrowRightLeft,
  Trash2,
  Check,
  CheckCheck,
  Inbox,
  RefreshCw,
  UserCheck,
  FileSpreadsheet,
  ArrowRight,
  Sparkles,
  Radio,
  Volume2,
  VolumeX,
  FileText,
  AlertCircle,
  Wifi,
  Moon,
  Sun,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime, formatRespondentName } from '../../utils/formatters';
import { AdminAvatar } from '../common/AdminAvatar';

export const Topbar: React.FC = () => {
  const {
    activeTab,
    toggleSidebar,
    sidebarCollapsed,
    searchQuery,
    setSearchQuery,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    clearAllNotifications,
    setActiveTab,
    enquetes,
    viewEnqueteDetail,
    setIsAuthenticated,
    triggerLogout,
    currentUser,
    authCredentials,
    setIsCredentialsModalOpen,
    currentRole,
    setCurrentRole,
    isAdmin,
    showToast,
    isSupabaseConnected,
    refreshAllData,
    simulateEnqueteurSync,
    soundEnabled,
    setSoundEnabled,
    triggerTestRealNotification,
    requestDesktopNotifications,
    desktopNotificationStatus,
    isDarkMode,
    toggleDarkMode,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'all' | 'unread'>('all');
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [isSimulatingSync, setIsSimulatingSync] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const displayedNotifications = useMemo(() => {
    const list =
      notifTab === 'unread'
        ? notifications.filter((n) => !n.lu && !n.read)
        : notifications;

    const seenIds = new Set<string>();
    const seenMessages = new Set<string>();
    const seenEnqueteCodes = new Set<string>();
    const result: typeof notifications = [];

    for (const item of list) {
      const idKey = String(item.id_notification || item.id);
      const rawMsg = (item.message || '').trim();
      const cleanMsg = rawMsg.toLowerCase().replace(/\s+/g, ' ');

      // Extract survey code (e.g. ENQ-U3-2026-005)
      const codeMatch = (item.enquete_code || rawMsg).match(/ENQ-[A-Za-z0-9_-]+/i);
      const enqCodeKey = codeMatch ? codeMatch[0].toUpperCase() : null;

      // Deduplicate: if this survey code is already displayed, do not duplicate
      if (enqCodeKey && seenEnqueteCodes.has(enqCodeKey)) {
        continue;
      }

      if (!seenIds.has(idKey) && !seenMessages.has(cleanMsg)) {
        seenIds.add(idKey);
        if (cleanMsg) seenMessages.add(cleanMsg);
        if (enqCodeKey) seenEnqueteCodes.add(enqCodeKey);
        result.push(item);
      }
    }
    return result;
  }, [notifications, notifTab]);

  const unreadCount = useMemo(() => {
    const seenIds = new Set<string>();
    const seenEnqueteCodes = new Set<string>();
    let count = 0;

    for (const n of notifications) {
      if (n.lu || n.read) continue;
      const idKey = String(n.id_notification || n.id);
      const rawMsg = (n.message || '').trim();
      const codeMatch = (n.enquete_code || rawMsg).match(/ENQ-[A-Za-z0-9_-]+/i);
      const enqCodeKey = codeMatch ? codeMatch[0].toUpperCase() : null;

      if (enqCodeKey && seenEnqueteCodes.has(enqCodeKey)) continue;
      if (seenIds.has(idKey)) continue;

      seenIds.add(idKey);
      if (enqCodeKey) seenEnqueteCodes.add(enqCodeKey);
      count++;
    }
    return count;
  }, [notifications]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];

    const seenCodeUniques = new Set<string>();
    const results: typeof enquetes = [];

    for (const e of enquetes) {
      const codeUnique = (e.code_unique || '').trim();
      const codeKey = codeUnique.toUpperCase();

      // Deduplication: if code_unique is already seen, only show it once
      if (codeKey) {
        if (seenCodeUniques.has(codeKey)) {
          continue;
        }
      } else {
        const fallbackKey = `NO_CU_${e.id || ''}_${(e.nom || '').trim()}_${(e.prenom || '').trim()}`.toUpperCase();
        if (seenCodeUniques.has(fallbackKey)) {
          continue;
        }
      }

      const formattedName = formatRespondentName(e.nom, e.prenom).toLowerCase();
      const fullName = `${e.nom || ''} ${e.prenom || ''}`.toLowerCase();
      const id = (e.id || '').toLowerCase();
      const idEnquete = e.id_enquete ? String(e.id_enquete).toLowerCase() : '';
      const idPersonne = e.id_personne ? String(e.id_personne).toLowerCase() : '';
      const phone = (e.telephone || '').toLowerCase();
      const region = (e.region || '').toLowerCase();
      const commune = (e.commune || '').toLowerCase();
      const district = (e.district || '').toLowerCase();
      const enqueteur = (e.enqueteur_nom || '').toLowerCase();
      const questionnaire = (e.questionnaire_titre || '').toLowerCase();

      // Also check if any linked survey for code_unique matches
      const hasMatchingChild =
        e.all_enquetes_for_code &&
        e.all_enquetes_for_code.some(
          (c) =>
            (c.code_unique && c.code_unique.toLowerCase().includes(q)) ||
            (c.id && c.id.toLowerCase().includes(q))
        );

      const matches =
        codeUnique.toLowerCase().includes(q) ||
        hasMatchingChild ||
        formattedName.includes(q) ||
        fullName.includes(q) ||
        id.includes(q) ||
        idEnquete.includes(q) ||
        idPersonne.includes(q) ||
        phone.includes(q) ||
        region.includes(q) ||
        commune.includes(q) ||
        district.includes(q) ||
        enqueteur.includes(q) ||
        questionnaire.includes(q);

      if (matches) {
        if (codeKey) {
          seenCodeUniques.add(codeKey);
        } else {
          seenCodeUniques.add(`NO_CU_${e.id || ''}_${(e.nom || '').trim()}_${(e.prenom || '').trim()}`.toUpperCase());
        }
        results.push(e);
        if (results.length >= 8) break;
      }
    }

    return results;
  }, [enquetes, searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 12);

      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (scrollY / totalScroll) * 100)));
      } else {
        setScrollProgress(0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const tabTitles: Record<string, string> = {
    dashboard: 'Tableau de bord',
    enquetes: 'Enquêtes terrain',
    questionnaires: 'Questionnaires',
    synchronisation: 'Synchronisation',
    utilisateurs: 'Gestion des utilisateurs',
    rapports: 'Rapports & Statistiques',
    doublons: 'Contrôle & Arbitrage des Doublons',
    parametres: 'Paramètres du système',
  };

  return (
    <motion.header
      id="app-topbar"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className={`sticky top-0 z-30 px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] ${
        isScrolled
          ? 'h-14 bg-white/95 dark:bg-[#242526]/95 backdrop-blur-md border-b border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06)]'
          : 'h-16 bg-white dark:bg-[#242526] border-b border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_0_rgba(0,0,0,0.03)]'
      }`}
    >
      {/* Left: Sidebar Toggle & Title (#0F172A) */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          id="topbar-toggle-sidebar-btn"
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#F6F8FB] transition-colors cursor-pointer border border-transparent hover:border-[#E2E8F0]"
          title={sidebarCollapsed ? 'Déplier le menu (⌘B)' : 'Réduire le menu (⌘B)'}
          aria-label={sidebarCollapsed ? 'Déplier le menu (⌘B)' : 'Réduire le menu (⌘B)'}
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-sm font-bold text-[#0F172A] tracking-tight">
            {tabTitles[activeTab] || 'Tableau de bord'}
          </h2>
        </div>
      </div>

      {/* Center: Search Box (Facebook-style pill matching reference image) */}
      <div className="relative w-52 sm:w-64 md:w-80 lg:w-96 mx-1 sm:mx-2 shrink" ref={searchRef}>
        <div className="relative w-full">
          <Search className="w-4.5 h-4.5 text-[#65676B] dark:text-[#B0B3B8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            id="topbar-search-input"
            type="text"
            placeholder="Rechercher..."
            title="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                setActiveTab('enquetes');
                setSearchFocused(false);
              }
            }}
            className="w-full h-10 pl-10.5 pr-9 bg-[#F0F2F5] hover:bg-[#E4E6EB] focus:bg-[#F0F2F5] dark:bg-[#3A3B3C] dark:hover:bg-[#4E4F50] dark:focus:bg-[#3A3B3C] border-0 rounded-full text-sm text-[#050505] dark:text-[#E4E6EB] placeholder:text-[#65676B] dark:placeholder:text-[#B0B3B8] placeholder:font-normal focus:outline-hidden focus:ring-2 focus:ring-[#1877F2]/25 transition-colors shadow-none"
          />
          {searchQuery && (
            <button
              id="topbar-clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#65676B] dark:text-[#B0B3B8] hover:text-[#050505] dark:hover:text-white p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Effacer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Quick Search Dropdown */}
          {searchFocused && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 top-12 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-[#E2E8F0] dark:border-slate-700 overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-3 bg-[#F8FAFC] dark:bg-slate-750 border-b border-[#E2E8F0] dark:border-slate-700 flex justify-between items-center text-xs text-[#64748B] dark:text-slate-400">
                <span className="font-semibold text-[#0F172A] dark:text-slate-100">Résultats ({searchResults.length})</span>
                <button
                  id="topbar-search-view-enquetes-btn"
                  onClick={() => {
                    setActiveTab('enquetes');
                    setSearchFocused(false);
                  }}
                  className="text-[#1877F2] dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                >
                  Voir dans Enquêtes
                </button>
              </div>

              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-750 max-h-64 overflow-y-auto">
                {searchResults.length > 0 ? (
                  searchResults.map((item, idx) => (
                    <div
                      key={
                        item.code_unique
                          ? `search_cu_${item.code_unique}`
                          : item.id_enquete
                          ? `search_${item.id_enquete}`
                          : `search_${item.id}_${idx}`
                      }
                      onClick={() => {
                        viewEnqueteDetail(item);
                        setSearchFocused(false);
                      }}
                      className="px-4 py-2.5 hover:bg-[#F0F2F5] dark:hover:bg-slate-700/70 cursor-pointer text-xs flex justify-between items-center transition-colors group"
                    >
                      <span className="font-semibold text-[#050505] dark:text-slate-100 group-hover:text-[#1877F2] truncate text-xs sm:text-[13px] transition-colors pr-2">
                        {formatRespondentName(item.nom, item.prenom)}
                      </span>
                      {item.code_unique && (
                        <span className="font-mono text-[11px] px-2 py-0.5 bg-blue-50 dark:bg-blue-900/40 group-hover:bg-[#1877F2] text-[#1877F2] dark:text-blue-300 group-hover:text-white font-bold rounded-full border border-blue-200 dark:border-blue-700/50 shrink-0 transition-colors">
                          {item.code_unique}
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-[#65676B] dark:text-slate-400">
                    Aucun résultat trouvé
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Notifications & User Menu */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Notifications Button */}
        <div className="relative" ref={notifRef}>
          <motion.button
            id="topbar-notifications-btn"
            whileTap={{ scale: 0.92 }}
            whileHover={{ scale: 1.04 }}
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-xl text-[#0F225A] hover:bg-[#F6F8FB] transition-colors cursor-pointer relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-[#0F225A]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <motion.span
                  key={`badge-count-${unreadCount}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, type: 'spring', damping: 20, stiffness: 450 }}
                  className="relative inline-flex rounded-full h-4.5 w-4.5 bg-[#DC2626] text-white text-[10px] font-bold items-center justify-center font-sans ring-2 ring-white shadow-2xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </motion.span>
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ type: 'spring', damping: 25, stiffness: 380 }}
                className="absolute right-0 top-full mt-2 w-84 sm:w-[380px] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#242526] rounded-2xl shadow-[0_12px_28px_0_rgba(0,0,0,0.2),0_2px_4px_0_rgba(0,0,0,0.1)] border border-[#CED0D4]/70 dark:border-[#393A3B] p-3 z-50 origin-top-right overflow-hidden transition-colors"
              >
                {/* Facebook Notifications Header */}
                <div className="flex items-center justify-between px-1 pt-1 pb-2">
                  <h3 className="text-2xl font-bold text-[#050505] dark:text-[#E4E6EB] tracking-tight">
                    Notifications
                  </h3>

                  <div className="flex items-center gap-1">
                    {/* Sound toggle button */}
                    <button
                      type="button"
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className={`p-2 rounded-full transition-colors cursor-pointer ${
                        soundEnabled
                          ? 'text-[#1877F2] bg-[#E7F3FF] dark:bg-[#263951]'
                          : 'text-[#65676B] hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C]'
                      }`}
                      title={soundEnabled ? 'Désactiver les alertes sonores' : 'Activer les alertes sonores'}
                      aria-label="Alertes sonores"
                    >
                      {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>

                    {unreadCount > 0 && (
                      <button
                        id="topbar-mark-all-read-btn"
                        onClick={markAllNotificationsAsRead}
                        className="p-2 rounded-full text-[#65676B] hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C] transition-colors cursor-pointer"
                        title="Tout marquer comme lu"
                        aria-label="Tout marquer comme lu"
                      >
                        <CheckCheck className="w-4 h-4 text-[#1877F2]" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter Pills (Tout / Non lu) */}
                <div className="flex items-center gap-2 px-1 pb-2.5">
                  <button
                    type="button"
                    onClick={() => setNotifTab('all')}
                    className={`px-3.5 py-1.5 rounded-full font-semibold text-[14.5px] transition-colors cursor-pointer ${
                      notifTab === 'all'
                        ? 'bg-[#E7F3FF] dark:bg-[#263951] text-[#1877F2] dark:text-[#2D88FF]'
                        : 'text-[#050505] dark:text-[#E4E6EB] hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C]'
                    }`}
                  >
                    <span>Tout</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotifTab('unread')}
                    className={`px-3.5 py-1.5 rounded-full font-semibold text-[14.5px] transition-colors cursor-pointer flex items-center gap-1.5 ${
                      notifTab === 'unread'
                        ? 'bg-[#E7F3FF] dark:bg-[#263951] text-[#1877F2] dark:text-[#2D88FF]'
                        : 'text-[#050505] dark:text-[#E4E6EB] hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C]'
                    }`}
                  >
                    <span>Non lu</span>
                    {unreadCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-[#1877F2]" />
                    )}
                  </button>
                </div>

                {/* Subheader: "Plus tôt" and "Voir tout / Tout marquer lu" */}
                <div className="flex items-center justify-between px-1.5 py-1 text-sm">
                  <span className="font-semibold text-[15px] text-[#050505] dark:text-[#E4E6EB]">
                    {notifTab === 'unread' ? 'Non lues' : 'Plus tôt'}
                  </span>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={markAllNotificationsAsRead}
                      className="text-[#1877F2] dark:text-[#2D88FF] text-[13.5px] hover:underline cursor-pointer"
                    >
                      Tout marquer lu
                    </button>
                  ) : (
                    <span className="text-[#65676B] text-[13px]">
                      {displayedNotifications.length} notification{displayedNotifications.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* Notifications List */}
                <div className="space-y-0.5 max-h-[360px] overflow-y-auto px-0.5 divide-y-0">
                  {displayedNotifications.length > 0 ? (
                    <AnimatePresence initial={false}>
                      {displayedNotifications.map((n, idx) => {
                        const isUnread = !n.lu && !n.read;

                        const fullDateLabel = (() => {
                          const rawDate = n.created_at || (n as any).date_creation;
                          if (rawDate) {
                            const d = new Date(rawDate);
                            if (!isNaN(d.getTime())) {
                              const day = String(d.getDate()).padStart(2, '0');
                              const month = String(d.getMonth() + 1).padStart(2, '0');
                              const hours = String(d.getHours()).padStart(2, '0');
                              const mins = String(d.getMinutes()).padStart(2, '0');
                              return `${day}/${month} à ${hours}:${mins}`;
                            }
                          }
                          if (n.timestamp) {
                            return n.timestamp;
                          }
                          return 'Récemment';
                        })();

                        // Match linked enquete
                        const targetEnq = n.id_enquete
                          ? enquetes.find((e) => e.id_enquete === n.id_enquete || e.id === `ENQ-${n.id_enquete}`)
                          : enquetes.find((e) => n.enquete_code && (e.code_unique === n.enquete_code || e.id === n.enquete_code));

                        const codeUnique = n.enquete_code || targetEnq?.code_unique || null;

                        return (
                          <motion.div
                            key={n.id_notification ? `notif_${n.id_notification}` : `notif_${n.id || n.enquete_code || 'no_id'}_${idx}`}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                            transition={{ duration: 0.18 }}
                            className={`p-2.5 rounded-xl transition-colors group relative cursor-pointer flex items-start gap-3 ${
                              isUnread
                                ? 'bg-[#F0F7FF] dark:bg-[#1C2C40]/50 hover:bg-[#E4F0FD] dark:hover:bg-[#253952]'
                                : 'hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C]'
                            }`}
                            onClick={() => {
                              if (isUnread) {
                                markNotificationAsRead(n.id_notification || n.id);
                              }
                              if (targetEnq) {
                                setActiveTab('enquetes');
                                viewEnqueteDetail(targetEnq);
                              } else if (codeUnique) {
                                setActiveTab('enquetes');
                              } else if (n.linkTab) {
                                setActiveTab(n.linkTab as any);
                              }
                              setNotifOpen(false);
                            }}
                          >
                            {/* 📝 sans background, border, sy color */}
                            <div className="shrink-0 flex items-center justify-center text-2xl select-none pt-0.5 leading-none">
                              📝
                            </div>

                            {/* Notification details */}
                            <div className="min-w-0 flex-1 text-left space-y-0.5 pr-1">
                              <p className="text-[13.5px] leading-snug text-[#050505] dark:text-[#E4E6EB]">
                                <span className="font-semibold text-[#050505] dark:text-[#E4E6EB]">
                                  {(n.titre || n.title || 'Nouvelle enquête').replace(/^📝\s*/, '')}
                                </span>
                                {n.message && (
                                  <span className="text-[#050505] dark:text-[#CED0D4] font-normal">
                                    {' '}
                                    {n.message}
                                  </span>
                                )}
                              </p>

                              <p
                                className={`text-[12px] pt-0.5 ${
                                  isUnread
                                    ? 'text-[#1877F2] dark:text-[#2D88FF] font-semibold'
                                    : 'text-[#65676B] dark:text-[#B0B3B8] font-normal'
                                }`}
                              >
                                {fullDateLabel}
                              </p>
                            </div>

                            {/* Right Status Dot & Delete Button */}
                            <div className="flex items-center gap-1 shrink-0 pt-2">
                              {isUnread && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#1877F2] shrink-0" />
                              )}
                              <button
                                type="button"
                                title="Supprimer cette notification"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(n.id_notification || n.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  ) : (
                    <div className="p-6 text-center">
                      <Inbox className="w-7 h-7 text-slate-300 dark:text-slate-600 mx-auto mb-1.5" />
                      <p className="text-sm font-semibold text-[#050505] dark:text-[#E4E6EB]">
                        {notifTab === 'unread' ? 'Aucune notification non lue' : 'Aucune notification'}
                      </p>
                      <p className="text-xs text-[#65676B] dark:text-[#B0B3B8] mt-0.5">
                        {notifTab === 'unread'
                          ? 'Toutes vos notifications sont lues.'
                          : 'Votre boîte de notifications est vide.'}
                      </p>
                    </div>
                  )}
                </div>

                {displayedNotifications.length > 0 && (
                  <div className="px-3 pt-2.5 pb-1 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-[#65676B] dark:text-[#B0B3B8] mt-2">
                    <span>
                      {unreadCount} non lue{unreadCount > 1 ? 's' : ''} sur {displayedNotifications.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => clearAllNotifications()}
                      className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
                    >
                      Tout effacer
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Menu */}
        <div className="relative flex items-center gap-2.5 sm:gap-3" ref={profileRef}>
          {/* Thin Vertical Separator Line */}
          <div className="h-7 w-[1px] bg-slate-200/90 my-auto hidden sm:block" />

          <button
            id="topbar-user-profile-btn"
            onClick={() => setProfileOpen(!profileOpen)}
            className="btn-interactive p-0.5 rounded-full active:scale-95 transition-all duration-150 ease-out cursor-pointer relative group focus:outline-hidden"
            title={
              isAdmin
                ? [authCredentials.prenom || currentUser?.prenom, authCredentials.nom || currentUser?.nom].filter(Boolean).join(' ') || 'Juvance RAHARINIRINA'
                : [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ') || 'Profil utilisateur'
            }
            aria-label="Menu profil utilisateur"
          >
            {/* Outer Blue Circle Ring + White Gap matching user image */}
            <div className="relative rounded-full p-[2px] sm:p-[2.5px] border-2 border-[#1877F2] bg-white dark:bg-slate-900 shadow-xs transition-transform duration-150 group-hover:scale-[1.03]">
              {/* Existing Icon preserved without modification */}
              <AdminAvatar className="w-9 h-9 sm:w-10 sm:h-10 rounded-full" />

              {/* Bottom-right circular badge with chevron arrow matching user image */}
              <span className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-[#E4E6EB] dark:bg-[#3A3B3C] border-2 border-white dark:border-slate-900 shadow-xs flex items-center justify-center pointer-events-none transition-transform duration-150 group-hover:bg-[#D8DADF]">
                <ChevronDown className="w-2.5 h-2.5 text-[#050505] dark:text-white stroke-[3] transition-transform duration-200" style={{ transform: profileOpen ? 'rotate(180deg)' : 'none' }} />
              </span>
            </div>
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                transition={{ type: 'spring', damping: 25, stiffness: 380 }}
                className="absolute right-0 top-full mt-2 w-80 sm:w-[350px] bg-white dark:bg-[#242526] rounded-2xl shadow-[0_12px_28px_0_rgba(0,0,0,0.2),0_2px_4px_0_rgba(0,0,0,0.1)] border border-[#CED0D4]/70 dark:border-[#393A3B] p-3 z-50 text-sm origin-top-right overflow-hidden transition-colors"
              >
                {/* Top Profile Card Container (Facebook raised card) */}
                <div className="p-2 rounded-xl bg-white dark:bg-[#242526] shadow-[0_2px_12px_rgba(0,0,0,0.08)] dark:shadow-none border border-[#E4E6EB] dark:border-[#393A3B] mb-2.5">
                  <div
                    onClick={() => {
                      setIsCredentialsModalOpen(true);
                      setProfileOpen(false);
                    }}
                    className="p-1.5 rounded-lg hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C] cursor-pointer flex items-center gap-3 transition-colors group"
                  >
                    <div className="relative shrink-0">
                      <AdminAvatar className="w-10 h-10 rounded-full" />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#242526]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-[#050505] dark:text-[#E4E6EB] text-[15px] leading-tight truncate">
                        {isAdmin
                          ? [authCredentials.prenom || currentUser?.prenom, authCredentials.nom || currentUser?.nom].filter(Boolean).join(' ') || 'Juvance RAHARINIRINA'
                          : [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ') || 'Enquêteur Terrain'}
                      </p>
                      <p className="text-[12px] text-[#65676B] dark:text-[#B0B3B8] font-normal leading-tight mt-0.5">
                        {isAdmin ? 'Administrateur' : 'Connecté'}
                      </p>
                    </div>
                  </div>

                  <div className="h-[1px] bg-slate-200/80 dark:bg-slate-700 my-1.5 mx-0.5" />

                  <button
                    type="button"
                    id="topbar-profile-credentials-btn"
                    onClick={() => {
                      setIsCredentialsModalOpen(true);
                      setProfileOpen(false);
                    }}
                    className="w-full py-2 px-3 rounded-lg bg-[#E4E6EB] hover:bg-[#D8DADF] dark:bg-[#3A3B3C] dark:hover:bg-[#4E4F50] text-[#050505] dark:text-[#E4E6EB] font-semibold text-[13.5px] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-[#050505] dark:text-[#E4E6EB]" />
                    <span>Identifiants de connexion</span>
                  </button>
                </div>

                {/* Menu items list with Facebook-style circular badges */}
                <div className="space-y-0.5">
                  {isAdmin && (
                    <button
                      id="topbar-profile-parametres-btn"
                      type="button"
                      onClick={() => {
                        setActiveTab('parametres');
                        setProfileOpen(false);
                      }}
                      className="w-full p-2 rounded-xl hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C] flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-full bg-[#E4E6EB] dark:bg-[#3A3B3C] flex items-center justify-center shrink-0 text-[#050505] dark:text-[#E4E6EB] group-hover:bg-[#D8DADF] dark:group-hover:bg-[#4E4F50] transition-colors">
                          <Settings className="w-5 h-5 text-[#050505] dark:text-[#E4E6EB]" />
                        </div>
                        <span className="font-medium text-[14px] text-[#050505] dark:text-[#E4E6EB] leading-tight truncate">
                          Paramètres et configuration
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#65676B] dark:text-[#B0B3B8] shrink-0" />
                    </button>
                  )}

                  {/* Dark Mode row (Affichage et accessibilité) */}
                  <div
                    id="topbar-toggle-dark-mode-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDarkMode();
                    }}
                    className="w-full p-2 rounded-xl hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C] flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-full bg-[#E4E6EB] dark:bg-[#3A3B3C] flex items-center justify-center shrink-0 text-[#050505] dark:text-[#E4E6EB] group-hover:bg-[#D8DADF] dark:group-hover:bg-[#4E4F50] transition-colors">
                        {isDarkMode ? (
                          <Moon className="w-5 h-5 text-indigo-400" />
                        ) : (
                          <Moon className="w-5 h-5 text-[#050505] dark:text-[#E4E6EB]" />
                        )}
                      </div>
                      <span className="font-medium text-[14px] text-[#050505] dark:text-[#E4E6EB] leading-tight truncate">
                        Affichage (Mode sombre)
                      </span>
                    </div>

                    {/* Switch ON / OFF */}
                    <div
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out border ${
                        isDarkMode
                          ? 'bg-[#1877F2] border-[#1877F2]'
                          : 'bg-stone-300 dark:bg-slate-600 border-stone-300'
                      }`}
                      aria-label="Basculer le mode sombre"
                    >
                      <span
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out mt-[1px] ml-[1px] ${
                          isDarkMode ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </div>

                  {/* Déconnexion */}
                  <button
                    id="topbar-profile-logout-btn"
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      triggerLogout();
                    }}
                    className="w-full p-2 rounded-xl hover:bg-[#F2F2F2] dark:hover:bg-[#3A3B3C] flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-full bg-[#E4E6EB] dark:bg-[#3A3B3C] flex items-center justify-center shrink-0 text-[#050505] dark:text-[#E4E6EB] group-hover:bg-rose-100 dark:group-hover:bg-rose-950/40 group-hover:text-rose-600 transition-colors">
                        <LogOut className="w-5 h-5 text-[#050505] dark:text-[#E4E6EB] group-hover:text-rose-600 transition-colors" />
                      </div>
                      <span className="font-medium text-[14px] text-[#050505] dark:text-[#E4E6EB] group-hover:text-rose-600 leading-tight truncate transition-colors">
                        Se déconnecter
                      </span>
                    </div>
                  </button>
                </div>

                {/* Footer metadata */}
                <div className="px-3 pt-3 pb-1 text-[11px] text-[#65676B] dark:text-[#B0B3B8] flex flex-wrap gap-x-1.5 gap-y-0.5 leading-relaxed border-t border-slate-100 dark:border-slate-800 mt-2">
                  <span>Confidentialité</span>
                  <span>·</span>
                  <span>Conditions</span>
                  <span>·</span>
                  <span>Sécurité ORION</span>
                  <span>·</span>
                  <span>v2.4</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Modern animated scroll indicator bar when scrolled */}
      {isScrolled && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-slate-100/60 overflow-hidden pointer-events-none"
        >
          <div
            className="h-full bg-linear-to-r from-[#1F4E79] via-[#0082f6] to-[#14B8A6] transition-all duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </motion.div>
      )}
    </motion.header>
  );
};
