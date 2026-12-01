import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Search,
  Bell,
  BellRing,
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
  Megaphone,
  Type,
  ClipboardCheck,
  MapPin,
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
    fontSize,
    toggleFontSize,
    stats,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'all' | 'unread'>('all');
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [isSimulatingSync, setIsSimulatingSync] = useState(false);
  const [bellRingKey, setBellRingKey] = useState(0);
  const [liveBellAlert, setLiveBellAlert] = useState<(typeof notifications)[number] | null>(null);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const knownNotifKeysRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    const currentKeys = new Set(
      notifications.map((n) => String(n.id_notification || n.id || n.enquete_code || ''))
    );

    if (knownNotifKeysRef.current === null) {
      knownNotifKeysRef.current = currentKeys;
      return;
    }

    const newlyArrivedUnread = notifications.find((n) => {
      const key = String(n.id_notification || n.id || n.enquete_code || '');
      return !n.lu && !n.read && key !== '' && !knownNotifKeysRef.current!.has(key);
    });

    currentKeys.forEach((k) => {
      if (k) knownNotifKeysRef.current!.add(k);
    });

    if (newlyArrivedUnread) {
      setBellRingKey((prev) => prev + 1);
      if (!notifOpen) {
        setLiveBellAlert(newlyArrivedUnread);
      }
    }
  }, [notifications, notifOpen]);

  useEffect(() => {
    if (!liveBellAlert) return;
    const timer = setTimeout(() => {
      setLiveBellAlert(null);
    }, 6500);
    return () => clearTimeout(timer);
  }, [liveBellAlert]);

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

  // Global keyboard shortcuts (Ctrl+K or '/' to search, Escape to close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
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
          ? 'h-14 bg-white/85 dark:bg-[#18181B]/90 backdrop-blur-md border-b border-sky-200/60 dark:border-stone-800 shadow-[0_2px_12px_-2px_rgba(30,58,138,0.06)]'
          : 'h-16 bg-white/70 dark:bg-[#18181B]/80 backdrop-blur-md border-b border-sky-100/70 dark:border-stone-800 shadow-[0_1px_4px_0_rgba(30,58,138,0.03)]'
      }`}
    >
      {/* Left: Mobile Sidebar Toggle (visible only on small screens) & Title */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          id="topbar-toggle-sidebar-btn"
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-xl text-stone-700 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-300 dark:hover:text-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
          title="Ouvrir le menu"
          aria-label="Ouvrir le menu"
        >
          <Menu className="w-5 h-5 text-[#1F4E79] dark:text-sky-400" />
        </button>

        <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 tracking-tight">
          {tabTitles[activeTab] || 'Tableau de bord'}
        </h2>
      </div>

      {/* Center: Search Box */}
      <div className="relative w-52 sm:w-64 md:w-80 lg:w-96 mx-1 sm:mx-2 shrink" ref={searchRef}>
        <div className="relative w-full">
          <Search className="w-4.5 h-4.5 text-stone-400 dark:text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            className="w-full h-10 pl-10.5 pr-9 bg-stone-100 hover:bg-stone-200/70 focus:bg-white dark:bg-stone-800 dark:hover:bg-stone-800/80 dark:focus:bg-[#1C1C1E] border border-transparent focus:border-[#1F4E79]/50 dark:focus:border-sky-500/50 rounded-full text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 placeholder:font-normal focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/20 transition-all shadow-none"
          />
          {searchQuery && (
            <button
              id="topbar-clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1 rounded-full hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Effacer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Quick Search Dropdown */}
          {searchFocused && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 top-12 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200/80 dark:border-slate-700 overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-3 bg-slate-50 dark:bg-slate-750 border-b border-slate-200/80 dark:border-slate-700 flex justify-between items-center text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Résultats ({searchResults.length})</span>
                <button
                  id="topbar-search-view-enquetes-btn"
                  onClick={() => {
                    setActiveTab('enquetes');
                    setSearchFocused(false);
                  }}
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                >
                  Voir dans Enquêtes
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-750 max-h-64 overflow-y-auto">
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
                      className="px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-700/70 cursor-pointer text-xs flex justify-between items-center transition-colors group"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 truncate text-xs sm:text-[13px] transition-colors pr-2">
                        {formatRespondentName(item.nom, item.prenom)}
                      </span>
                      {item.code_unique && (
                        <span className="font-mono text-[11px] px-2 py-0.5 bg-blue-50 dark:bg-blue-900/40 group-hover:bg-blue-600 text-blue-600 dark:text-blue-300 group-hover:text-white font-bold rounded-full border border-blue-200/60 dark:border-blue-700/50 shrink-0 transition-colors">
                          {item.code_unique}
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-500 dark:text-slate-400">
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
        {/* Annonces / Communications Button (sans background color) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.04 }}
          onClick={() => setActiveTab('annonces')}
          className={`p-2 rounded-xl transition-colors cursor-pointer relative bg-transparent ${
            activeTab === 'annonces'
              ? 'text-amber-600 dark:text-amber-400'
              : 'text-stone-700 dark:text-stone-300 hover:text-amber-600 dark:hover:text-amber-400'
          }`}
          title="Annonces & Communications terrain"
          aria-label="Annonces"
        >
          <Megaphone className="w-5 h-5" />
          {stats.unreadAnnonces > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
              <motion.span
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative inline-flex rounded-full h-4.5 w-4.5 bg-amber-500 text-white text-[10px] font-bold items-center justify-center font-sans ring-2 ring-white dark:ring-stone-900 shadow-2xs"
              >
                {stats.unreadAnnonces > 99 ? '99+' : stats.unreadAnnonces}
              </motion.span>
            </span>
          )}
        </motion.button>

        {/* Notifications Button */}
        <div className="relative" ref={notifRef}>
          <motion.button
            id="topbar-notifications-btn"
            whileTap={{ scale: 0.92 }}
            whileHover={{ scale: 1.04 }}
            onClick={() => {
              setNotifOpen(!notifOpen);
              setLiveBellAlert(null);
            }}
            className={`p-2 rounded-xl transition-all cursor-pointer relative ${
              unreadCount > 0
                ? 'bg-rose-50/90 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 ring-1 ring-rose-200/80 dark:ring-rose-800/60 hover:bg-rose-100/80 dark:hover:bg-rose-950/60 shadow-2xs'
                : 'text-stone-700 dark:text-stone-300 hover:text-[#1F4E79] hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
            title={unreadCount > 0 ? `${unreadCount} notification(s) non lue(s)` : 'Notifications'}
            aria-label="Notifications"
          >
            <motion.div
              key={`bell-ring-${bellRingKey}`}
              animate={
                bellRingKey > 0
                  ? { rotate: [0, -16, 14, -12, 10, -5, 0] }
                  : { rotate: 0 }
              }
              transition={{ duration: 0.65, ease: 'easeInOut' }}
            >
              {unreadCount > 0 ? (
                <BellRing className="w-5 h-5" />
              ) : (
                <Bell className="w-5 h-5" />
              )}
            </motion.div>

            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex min-w-[19px] h-[19px]">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <motion.span
                  key={`badge-count-${unreadCount}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, type: 'spring', damping: 20, stiffness: 450 }}
                  className="relative inline-flex items-center justify-center rounded-full min-w-[19px] h-[19px] px-1 bg-rose-500 text-white text-[10px] font-mono font-bold ring-2 ring-white dark:ring-[#18181B] shadow-xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </motion.span>
              </span>
            )}
          </motion.button>

          {/* Live Callout Banner anchored right below the Bell Icon on new arrival */}
          <AnimatePresence>
            {!notifOpen && liveBellAlert && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                onClick={() => {
                  const target = liveBellAlert.id_enquete
                    ? enquetes.find((e) => Number(e.id_enquete) === Number(liveBellAlert.id_enquete))
                    : enquetes.find(
                        (e) =>
                          liveBellAlert.enquete_code &&
                          (e.code_unique || '').trim().toUpperCase() === liveBellAlert.enquete_code.trim().toUpperCase()
                      );
                  markNotificationAsRead(liveBellAlert.id_notification || liveBellAlert.id);
                  setLiveBellAlert(null);
                  if (target) {
                    setActiveTab('enquetes');
                    viewEnqueteDetail(target);
                  } else {
                    setNotifOpen(true);
                  }
                }}
                className="absolute right-0 top-full mt-2.5 w-72 sm:w-80 bg-white/95 dark:bg-[#1C1C1E]/95 backdrop-blur-md rounded-xl shadow-xl border border-emerald-300/80 dark:border-emerald-700/70 p-2.5 z-50 cursor-pointer hover:border-emerald-400 transition-colors"
              >
                {/* Top pointer triangle aligned under bell */}
                <div className="absolute -top-1.5 right-3.5 w-3 h-3 rotate-45 bg-white dark:bg-[#1C1C1E] border-l border-t border-emerald-300/80 dark:border-emerald-700/70" />

                <div className="relative flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <ClipboardCheck className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11.5px] font-bold text-stone-900 dark:text-white truncate">
                        {(liveBellAlert.titre || 'Nouvelle enquête reçue')
                          .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F]+\s*/gu, '')
                          .trim()}
                      </span>
                      {liveBellAlert.enquete_code && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-mono text-[9.5px] font-bold shrink-0">
                          {liveBellAlert.enquete_code}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-600 dark:text-stone-300 truncate mt-0.5">
                      {liveBellAlert.respondent_nom || liveBellAlert.message}
                    </p>
                    {(liveBellAlert.enqueteur_nom || liveBellAlert.region) && (
                      <p className="text-[10px] text-stone-500 dark:text-stone-400 truncate mt-0.5 flex items-center gap-1.5">
                        {liveBellAlert.enqueteur_nom && <span>{liveBellAlert.enqueteur_nom}</span>}
                        {liveBellAlert.region && <span>· {liveBellAlert.region}</span>}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLiveBellAlert(null);
                    }}
                    className="p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded cursor-pointer shrink-0"
                    aria-label="Fermer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-80 sm:w-[390px] max-w-[calc(100vw-1.5rem)] bg-white dark:bg-[#1C1C1E] rounded-2xl shadow-xl border border-stone-200/90 dark:border-stone-800 p-3 z-50 origin-top-right overflow-hidden transition-colors"
              >
                {/* Notifications Header */}
                <div className="flex items-center justify-between px-1 pb-2.5 border-b border-stone-100 dark:border-stone-800">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] font-mono font-bold leading-none">
                        {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Sound toggle button */}
                    <button
                      type="button"
                      onClick={() => setSoundEnabled(!soundEnabled)}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        soundEnabled
                          ? 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400'
                          : 'text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                      title={soundEnabled ? 'Désactiver les alertes sonores' : 'Activer les alertes sonores'}
                      aria-label="Alertes sonores"
                    >
                      {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                    </button>

                    {unreadCount > 0 && (
                      <button
                        id="topbar-mark-all-read-btn"
                        onClick={markAllNotificationsAsRead}
                        className="p-1.5 rounded-lg text-stone-500 hover:text-blue-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                        title="Tout marquer comme lu"
                        aria-label="Tout marquer comme lu"
                      >
                        <CheckCheck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter Pills (Tout / Non lu) */}
                <div className="flex items-center gap-1.5 px-0.5 pt-2.5 pb-2">
                  <button
                    type="button"
                    onClick={() => setNotifTab('all')}
                    className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-colors cursor-pointer ${
                      notifTab === 'all'
                        ? 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-semibold'
                        : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                    }`}
                  >
                    <span>Toutes ({notifications.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNotifTab('unread')}
                    className={`px-2.5 py-1 rounded-lg font-medium text-[11px] transition-colors cursor-pointer flex items-center gap-1.5 ${
                      notifTab === 'unread'
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 font-semibold'
                        : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-200'
                    }`}
                  >
                    <span>Non lues</span>
                    {unreadCount > 0 && (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    )}
                  </button>
                </div>

                {/* Desktop Notification Alert Banner if not granted */}
                {desktopNotificationStatus !== 'granted' && (
                  <div className="mx-0.5 mt-0.5 mb-2 p-2 bg-sky-50 dark:bg-sky-950/40 border border-sky-200/60 dark:border-sky-900/40 rounded-xl flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-sky-800 dark:text-sky-200 leading-tight font-medium">
                      Activer les alertes bureau (Desktop)
                    </span>
                    <button
                      type="button"
                      onClick={requestDesktopNotifications}
                      className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-semibold text-[10px] shrink-0 cursor-pointer shadow-xs transition-colors"
                    >
                      Activer
                    </button>
                  </div>
                )}

                {/* Notifications List */}
                <div className="space-y-1.5 max-h-[340px] overflow-y-auto px-0.5" style={{ scrollbarWidth: 'thin' }}>
                  {displayedNotifications.length > 0 ? (
                    <AnimatePresence initial={false}>
                      {displayedNotifications.map((n, idx) => {
                        const isUnread = !n.lu && !n.read;

                        const fullDateLabel = (() => {
                          const rawDate = n.created_at || (n as any).date_creation;
                          if (rawDate) {
                            const d = new Date(rawDate);
                            if (!isNaN(d.getTime())) {
                              const now = new Date();
                              const isToday = d.toDateString() === now.toDateString();
                              const hours = String(d.getHours()).padStart(2, '0');
                              const mins = String(d.getMinutes()).padStart(2, '0');
                              if (isToday) return `${hours}:${mins}`;
                              const day = String(d.getDate()).padStart(2, '0');
                              const month = String(d.getMonth() + 1).padStart(2, '0');
                              return `${day}/${month} ${hours}:${mins}`;
                            }
                          }
                          return n.timestamp || 'Récemment';
                        })();

                        // Match linked enquete by id_enquete or code_unique
                        const targetEnq = n.id_enquete
                          ? enquetes.find((e) => Number(e.id_enquete) === Number(n.id_enquete) || e.id === `ENQ-${n.id_enquete}`)
                          : enquetes.find(
                              (e) =>
                                n.enquete_code &&
                                ((e.code_unique || '').trim().toLowerCase() === n.enquete_code.trim().toLowerCase() ||
                                  e.id === n.enquete_code)
                            );

                        const codeUnique = n.enquete_code || targetEnq?.code_unique || null;
                        const respondentName = targetEnq
                          ? formatRespondentName(targetEnq.nom, targetEnq.prenom)
                          : n.respondent_nom && n.respondent_nom !== '—'
                          ? n.respondent_nom
                          : null;
                        const enqueteurName = targetEnq?.enqueteur_nom || n.enqueteur_nom || null;
                        const questionnaireTitle = targetEnq?.questionnaire_titre || n.questionnaire_titre || null;
                        const regionName = (targetEnq?.region || n.region || '')
                          .replace(/^Autre\s*:\s*/i, '')
                          .trim();
                        const validRegion = regionName && regionName !== 'Non spécifié' ? regionName : null;
                        const answersCount = targetEnq?.reponses?.length || n.answers_count || 0;

                        const cleanTitle = (n.titre || n.title || 'Nouvelle enquête')
                          .replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F]+\s*/gu, '')
                          .trim();

                        const isNewSurvey = n.type === 'NOUVELLE_ENQUETE' || n.type === 'ENQUETE_VALIDEE';
                        const isSync = n.type === 'SYNCHRONISATION';
                        const isWarning = n.type === 'DOUBLON_DETECTE';
                        const isError = n.type === 'ENQUETE_REJETEE' || n.type === 'SYNCHRONISATION_ERREUR';
                        const isQuest = n.type === 'QUESTIONNAIRE_PUBLIE';

                        const IconComp = isNewSurvey
                          ? ClipboardCheck
                          : isSync
                          ? RefreshCw
                          : isWarning
                          ? AlertTriangle
                          : isError
                          ? AlertCircle
                          : isQuest
                          ? FileText
                          : Bell;

                        const iconBadgeClass = isNewSurvey
                          ? 'bg-emerald-100/90 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-400'
                          : isSync
                          ? 'bg-sky-100/90 text-sky-700 dark:bg-sky-950/70 dark:text-sky-400'
                          : isWarning
                          ? 'bg-amber-100/90 text-amber-700 dark:bg-amber-950/70 dark:text-amber-400'
                          : isError
                          ? 'bg-rose-100/90 text-rose-700 dark:bg-rose-950/70 dark:text-rose-400'
                          : isQuest
                          ? 'bg-purple-100/90 text-purple-700 dark:bg-purple-950/70 dark:text-purple-400'
                          : 'bg-indigo-100/90 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-400';

                        return (
                          <motion.div
                            key={n.id_notification ? `notif_${n.id_notification}` : `notif_${n.id || n.enquete_code || 'no_id'}_${idx}`}
                            layout
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                            transition={{ duration: 0.15 }}
                            className={`p-2.5 rounded-xl transition-all group relative cursor-pointer flex items-start gap-2.5 border ${
                              isUnread
                                ? 'bg-blue-50/70 dark:bg-blue-950/25 border-blue-200/60 dark:border-blue-800/40 hover:bg-blue-50 dark:hover:bg-blue-950/40'
                                : 'bg-transparent border-transparent hover:bg-stone-50 dark:hover:bg-stone-800/50 hover:border-stone-200/60 dark:hover:border-stone-700/60'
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
                            {/* Type Icon */}
                            <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center relative mt-0.5 ${iconBadgeClass}`}>
                              <IconComp className="w-4 h-4" />
                              {isUnread && (
                                <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-[#1C1C1E]" />
                              )}
                            </div>

                            {/* Notification Details */}
                            <div className="min-w-0 flex-1 text-left space-y-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-xs font-bold text-stone-900 dark:text-white truncate">
                                    {cleanTitle}
                                  </span>
                                  {codeUnique && (
                                    <span className="px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/60 font-mono text-[9.5px] font-bold shrink-0">
                                      {codeUnique}
                                    </span>
                                  )}
                                </div>
                                <span
                                  className={`text-[10px] font-mono shrink-0 ${
                                    isUnread ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'text-stone-400 dark:text-stone-500'
                                  }`}
                                >
                                  {fullDateLabel}
                                </span>
                              </div>

                              {/* Message or Respondent summary */}
                              <p className="text-[11.5px] leading-snug text-stone-600 dark:text-stone-300 line-clamp-2">
                                {respondentName && respondentName !== '—' && !n.message?.includes(respondentName) ? (
                                  <>
                                    <strong className="font-semibold text-stone-800 dark:text-stone-100">{respondentName}</strong>
                                    {n.message ? ` — ${n.message}` : ''}
                                  </>
                                ) : (
                                  n.message
                                )}
                              </p>

                              {/* Survey metadata chips */}
                              {(enqueteurName || questionnaireTitle || validRegion || answersCount > 0) && (
                                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-0.5 text-[10.5px] text-stone-500 dark:text-stone-400">
                                  {enqueteurName && (
                                    <span className="inline-flex items-center gap-1 truncate max-w-[140px]">
                                      <UserCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                      <span className="truncate font-medium text-stone-700 dark:text-stone-300">{enqueteurName}</span>
                                    </span>
                                  )}
                                  {validRegion && (
                                    <span className="inline-flex items-center gap-0.5 truncate max-w-[110px]">
                                      <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                                      <span className="truncate">{validRegion}</span>
                                    </span>
                                  )}
                                  {questionnaireTitle && (
                                    <span className="inline-flex items-center gap-1 truncate max-w-[155px]">
                                      <FileText className="w-3 h-3 text-indigo-500 dark:text-indigo-400 shrink-0" />
                                      <span className="truncate">{questionnaireTitle}</span>
                                    </span>
                                  )}
                                  {answersCount > 0 && (
                                    <span className="font-mono text-[10px] text-stone-400 dark:text-stone-500">
                                      {answersCount} rép.
                                    </span>
                                  )}
                                </div>
                              )}

                              {(targetEnq || codeUnique) && (
                                <div className="flex items-center justify-between pt-0.5">
                                  <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                                    <span>Consulter la fiche</span>
                                    <ArrowRight className="w-2.5 h-2.5" />
                                  </span>
                                </div>
                              )}
                            </div>

                            {/* Delete Button */}
                            <div className="flex items-center shrink-0 pt-0.5">
                              <button
                                type="button"
                                title="Supprimer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(n.id_notification || n.id);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-md transition-all cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  ) : (
                    <div className="py-7 text-center">
                      <Inbox className="w-6 h-6 text-stone-300 dark:text-stone-600 mx-auto mb-1.5" />
                      <p className="text-xs font-medium text-stone-600 dark:text-stone-300">
                        {notifTab === 'unread' ? 'Aucune notification non lue' : 'Aucune notification'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="px-1.5 pt-2.5 mt-1 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-[11px] text-stone-400">
                  <span>
                    {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                  </span>
                  <div>
                    {displayedNotifications.length > 0 && (
                      <button
                        type="button"
                        onClick={() => clearAllNotifications()}
                        className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
                      >
                        Effacer tout
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Profile Menu */}
        <div className="relative flex items-center gap-2.5 sm:gap-3" ref={profileRef}>
          {/* Thin Vertical Separator Line */}
          <div className="h-7 w-[1px] bg-slate-200 dark:bg-slate-700 my-auto hidden sm:block" />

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
            {/* Outer Blue Circle Ring + White Gap */}
            <div className="relative rounded-full p-[2px] sm:p-[2.5px] border-2 border-blue-500 bg-white dark:bg-slate-900 shadow-xs transition-transform duration-150 group-hover:scale-[1.03]">
              <AdminAvatar className="w-9 h-9 sm:w-10 sm:h-10 rounded-full" />

              {/* Bottom-right circular badge with chevron arrow */}
              <span className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-slate-100 dark:bg-slate-700 border-2 border-white dark:border-slate-900 shadow-xs flex items-center justify-center pointer-events-none transition-transform duration-150 group-hover:bg-slate-200">
                <ChevronDown className="w-2.5 h-2.5 text-slate-700 dark:text-slate-200 stroke-[3] transition-transform duration-200" style={{ transform: profileOpen ? 'rotate(180deg)' : 'none' }} />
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
                className="absolute right-0 top-full mt-2 w-80 sm:w-[350px] bg-white dark:bg-[#1E293B] rounded-2xl shadow-[0_12px_28px_0_rgba(15,23,42,0.12),0_2px_4px_0_rgba(15,23,42,0.06)] border border-slate-200/80 dark:border-slate-800 p-3 z-50 text-sm origin-top-right overflow-hidden transition-colors"
              >
                {/* Top Profile Card Container */}
                <div className="p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 mb-2.5">
                  <div
                    onClick={() => {
                      setIsCredentialsModalOpen(true);
                      setProfileOpen(false);
                    }}
                    className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-750 cursor-pointer flex items-center gap-3 transition-colors group"
                  >
                    <div className="relative shrink-0">
                      <AdminAvatar className="w-10 h-10 rounded-full" />
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-800" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 dark:text-white text-[15px] leading-tight truncate">
                        {isAdmin
                          ? [authCredentials.prenom || currentUser?.prenom, authCredentials.nom || currentUser?.nom].filter(Boolean).join(' ') || 'Juvance RAHARINIRINA'
                          : [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ') || 'Enquêteur Terrain'}
                      </p>
                      <p className="text-[12px] text-slate-500 dark:text-slate-400 font-normal leading-tight mt-0.5">
                        {isAdmin ? 'Administrateur' : 'Connecté'}
                      </p>
                    </div>
                  </div>

                  <div className="h-[1px] bg-slate-200/70 dark:bg-slate-700 my-1.5 mx-0.5" />

                  <button
                    type="button"
                    id="topbar-profile-credentials-btn"
                    onClick={() => {
                      setIsCredentialsModalOpen(true);
                      setProfileOpen(false);
                    }}
                    className="w-full py-2 px-3 rounded-lg bg-white hover:bg-slate-100 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-600 font-medium text-[13px] flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
                  >
                    <KeyRound className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span>Identifiants de connexion</span>
                  </button>
                </div>

                {/* Menu items list */}
                <div className="space-y-0.5">
                  {isAdmin && (
                    <button
                      id="topbar-profile-parametres-btn"
                      type="button"
                      onClick={() => {
                        setActiveTab('parametres');
                        setProfileOpen(false);
                      }}
                      className="w-full p-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-slate-800/70 flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300 group-hover:bg-slate-200/80 dark:group-hover:bg-slate-700 transition-colors">
                          <Settings className="w-5 h-5" />
                        </div>
                        <span className="font-medium text-[14px] text-slate-800 dark:text-slate-200 leading-tight truncate">
                          Paramètres et configuration
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0" />
                    </button>
                  )}

                  {/* Font Size Row */}
                  <div
                    id="topbar-toggle-font-size-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFontSize();
                    }}
                    className="w-full p-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-slate-800/70 flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                    title="Changer la taille du texte (Compacte 13px / Très petite 12px / Normale 14.5px)"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300 group-hover:bg-slate-200/80 dark:group-hover:bg-slate-700 transition-colors">
                        <Type className="w-4.5 h-4.5 text-slate-700 dark:text-slate-300" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-[13px] text-slate-800 dark:text-slate-200 leading-tight block truncate">
                          Taille du texte
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-sans">
                          {fontSize === 'compact' ? 'Compacte (13px)' : fontSize === 'small' ? 'Très compacte (12px)' : 'Normale (14.5px)'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-750 p-1 rounded-lg text-[10px] font-mono font-bold text-slate-700 dark:text-slate-200">
                      <span className={`px-1.5 py-0.5 rounded transition-all ${fontSize === 'small' ? 'bg-white dark:bg-slate-600 shadow-2xs text-[#1F4E79] dark:text-sky-400' : 'opacity-50'}`}>A-</span>
                      <span className={`px-1.5 py-0.5 rounded transition-all ${fontSize === 'compact' ? 'bg-white dark:bg-slate-600 shadow-2xs text-[#1F4E79] dark:text-sky-400' : 'opacity-50'}`}>A</span>
                      <span className={`px-1.5 py-0.5 rounded transition-all ${fontSize === 'normal' ? 'bg-white dark:bg-slate-600 shadow-2xs text-[#1F4E79] dark:text-sky-400' : 'opacity-50'}`}>A+</span>
                    </div>
                  </div>

                  {/* Dark Mode row */}
                  <div
                    id="topbar-toggle-dark-mode-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDarkMode();
                    }}
                    className="w-full p-2 rounded-xl hover:bg-slate-100/70 dark:hover:bg-slate-800/70 flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300 group-hover:bg-slate-200/80 dark:group-hover:bg-slate-700 transition-colors">
                        {isDarkMode ? (
                          <Moon className="w-5 h-5 text-indigo-400" />
                        ) : (
                          <Moon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
                        )}
                      </div>
                      <span className="font-medium text-[14px] text-slate-800 dark:text-slate-200 leading-tight truncate">
                        Affichage (Mode sombre)
                      </span>
                    </div>

                    {/* Switch ON / OFF */}
                    <div
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out border ${
                        isDarkMode
                          ? 'bg-blue-600 border-blue-600'
                          : 'bg-slate-300 dark:bg-slate-600 border-slate-300'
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
                    className="w-full p-2 rounded-xl hover:bg-rose-50/70 dark:hover:bg-rose-950/30 flex items-center justify-between text-left cursor-pointer transition-colors duration-150 group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0 text-slate-700 dark:text-slate-300 group-hover:bg-rose-100 dark:group-hover:bg-rose-950/60 group-hover:text-rose-600 transition-colors">
                        <LogOut className="w-5 h-5 text-slate-600 dark:text-slate-400 group-hover:text-rose-600 transition-colors" />
                      </div>
                      <span className="font-medium text-[14px] text-slate-800 dark:text-slate-200 group-hover:text-rose-600 leading-tight truncate transition-colors">
                        Se déconnecter
                      </span>
                    </div>
                  </button>
                </div>

                {/* Footer metadata */}
                <div className="px-3 pt-3 pb-1 text-[11px] text-slate-400 dark:text-slate-500 flex flex-wrap gap-x-1.5 gap-y-0.5 leading-relaxed border-t border-slate-100 dark:border-slate-800 mt-2">
                  <span>Confidentialité</span>
                  <span>·</span>
                  <span>Conditions</span>
                  <span>·</span>
                  <span>Sécurité wecollect</span>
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
