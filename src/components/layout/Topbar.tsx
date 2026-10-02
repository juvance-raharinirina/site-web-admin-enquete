import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Search,
  Bell,
  X,
  ChevronDown,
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

  const unreadCount = notifications.filter((n) => !n.lu && !n.read).length;
  const displayedNotifications =
    notifTab === 'unread'
      ? notifications.filter((n) => !n.lu && !n.read)
      : notifications;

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
          ? 'h-14 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08)]'
          : 'h-16 bg-white border-b border-[#E2E8F0] shadow-[0_1px_3px_0_rgba(0,0,0,0.02)]'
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

      {/* Center: Search Box (Compact & balanced) */}
      <div className="relative w-44 sm:w-60 md:w-72 mx-1 sm:mx-2 shrink" ref={searchRef}>
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            className="w-full pl-9 pr-8 py-1.5 bg-[#F8FAFC] hover:bg-slate-100/80 focus:bg-white border border-[#E2E8F0] focus:border-[#1F4E79] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/15 transition-all"
          />
          {searchQuery ? (
            <button
              id="topbar-clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] p-0.5 rounded cursor-pointer"
              aria-label="Effacer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden md:inline-flex items-center absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium font-mono text-[#64748B] bg-white border border-[#E2E8F0] rounded select-none pointer-events-none shadow-2xs">
              ⌘K
            </kbd>
          )}

          {/* Quick Search Dropdown */}
          {searchFocused && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 top-11 bg-white rounded-xl shadow-lg border border-[#E2E8F0] overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex justify-between items-center text-xs text-[#64748B]">
                <span className="font-medium text-[#0F172A]">Résultats ({searchResults.length})</span>
                <button
                  id="topbar-search-view-enquetes-btn"
                  onClick={() => {
                    setActiveTab('enquetes');
                    setSearchFocused(false);
                  }}
                  className="text-[#1F4E79] font-semibold hover:underline cursor-pointer"
                >
                  Voir dans Enquêtes
                </button>
              </div>

              <div className="divide-y divide-[#E2E8F0] max-h-64 overflow-y-auto">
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
                      className="px-3.5 py-2.5 hover:bg-[#EAF2F8]/70 cursor-pointer text-xs flex justify-between items-center transition-colors group"
                    >
                      <span className="font-semibold text-[#0F172A] group-hover:text-[#1F4E79] truncate text-xs sm:text-[13px] transition-colors pr-2">
                        {formatRespondentName(item.nom, item.prenom)}
                      </span>
                      {item.code_unique && (
                        <span className="font-mono text-[11px] px-2 py-0.5 bg-[#EAF2F8] group-hover:bg-[#1F4E79] text-[#1F4E79] group-hover:text-white font-bold rounded border border-[#1F4E79]/20 shrink-0 transition-colors">
                          {item.code_unique}
                        </span>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-[#64748B]">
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
            className="p-2 rounded-xl text-[#64748B] hover:text-[#1F4E79] hover:bg-[#F6F8FB] transition-colors cursor-pointer relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4.5 w-4.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                <motion.span
                  key={`badge-count-${unreadCount}`}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, type: 'spring', damping: 20, stiffness: 450 }}
                  className="relative inline-flex rounded-full h-4.5 w-4.5 bg-[#DC2626] text-white text-[10px] font-bold items-center justify-center font-mono ring-2 ring-white shadow-xs"
                >
                  {unreadCount > 99 ? '99+' : unreadCount}
                </motion.span>
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.98 }}
                transition={{ duration: 0.15, ease: [0.25, 1, 0.5, 1] }}
                className="absolute right-0 top-12 w-84 sm:w-[420px] bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] overflow-hidden z-50 origin-top-right"
              >
                {/* Header */}
                <div className="p-3.5 border-b border-[#E2E8F0] bg-linear-to-b from-[#F8FAFC] to-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base leading-none" role="img" aria-label="bell">🔔</span>
                      <span className="font-bold text-[#0F172A] text-sm tracking-tight">Notifications</span>
                      {unreadCount > 0 && (
                        <span className="bg-[#DC2626] text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono shadow-xs">
                          {unreadCount}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Sound toggle button */}
                      <button
                        type="button"
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                          soundEnabled
                            ? 'text-emerald-700 hover:bg-emerald-50 bg-emerald-50/60'
                            : 'text-slate-400 hover:bg-slate-100'
                        }`}
                        title={soundEnabled ? 'Désactiver les alertes sonores' : 'Activer les alertes sonores'}
                      >
                        {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                      </button>

                      {unreadCount > 0 && (
                        <button
                          id="topbar-mark-all-read-btn"
                          onClick={markAllNotificationsAsRead}
                          className="px-2 py-1 rounded-lg text-[11px] text-[#1F4E79] hover:bg-slate-100 font-semibold cursor-pointer flex items-center gap-1"
                          title="Marquer toutes les notifications comme lues"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Tout marquer comme lu</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Filter Tabs: Toutes & Non lues */}
                <div className="flex items-center gap-1.5 px-3.5 py-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                  <button
                    type="button"
                    onClick={() => setNotifTab('all')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                      notifTab === 'all'
                        ? 'bg-[#1F4E79] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>Toutes</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${notifTab === 'all' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                      {notifications.length}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifTab('unread')}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1.5 ${
                      notifTab === 'unread'
                        ? 'bg-[#1F4E79] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>Non lues</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${notifTab === 'unread' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'}`}>
                      {unreadCount}
                    </span>
                  </button>
                </div>

                {/* Notifications List */}
                <div className="divide-y divide-[#E2E8F0] max-h-[380px] overflow-y-auto">
                  {displayedNotifications.length > 0 ? (
                    <AnimatePresence initial={false}>
                      {displayedNotifications.map((n, idx) => {
                        const isUnread = !n.lu && !n.read;
                        const timeLabel = n.timestamp || (n.created_at ? formatRelativeTime(n.created_at) : 'À l’instant');

                        // Match linked enquete
                        const targetEnq = n.id_enquete
                          ? enquetes.find((e) => e.id_enquete === n.id_enquete || e.id === `ENQ-${n.id_enquete}`)
                          : enquetes.find((e) => n.enquete_code && (e.code_unique === n.enquete_code || e.id === n.enquete_code));

                        const codeUnique = n.enquete_code || targetEnq?.code_unique || null;
                        const enqueteur = n.enqueteur_nom || targetEnq?.enqueteur_nom;
                        const notifType = n.type || 'NOUVELLE_ENQUETE';

                        return (
                          <motion.div
                            key={n.id_notification ? `notif_${n.id_notification}` : `notif_${n.id || n.enquete_code || 'no_id'}_${idx}`}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                            transition={{ duration: 0.18 }}
                            className={`p-3.5 transition-colors group relative cursor-pointer border-b border-[#E2E8F0] last:border-b-0 ${
                              isUnread
                                ? 'bg-[#F0F7FF] hover:bg-[#E2F0FE]'
                                : 'bg-white hover:bg-slate-50'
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
                            <div className="flex items-start justify-between gap-2.5">
                              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                {/* Type Icon */}
                                <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center mt-0.5 ${
                                  notifType === 'ENQUETE_REJETEE' || notifType === 'SYNCHRONISATION_ERREUR'
                                    ? 'bg-rose-100 text-rose-700'
                                    : notifType === 'DOUBLON_DETECTE'
                                    ? 'bg-amber-100 text-amber-700'
                                    : notifType === 'ENQUETE_VALIDEE'
                                    ? 'bg-purple-100 text-purple-700'
                                    : notifType === 'SYNCHRONISATION'
                                    ? 'bg-sky-100 text-sky-700'
                                    : 'bg-emerald-100 text-emerald-700'
                                }`}>
                                  {notifType === 'ENQUETE_REJETEE' || notifType === 'SYNCHRONISATION_ERREUR' ? (
                                    <AlertCircle className="w-4 h-4" />
                                  ) : notifType === 'DOUBLON_DETECTE' ? (
                                    <AlertTriangle className="w-4 h-4" />
                                  ) : notifType === 'ENQUETE_VALIDEE' ? (
                                    <CheckCircle2 className="w-4 h-4" />
                                  ) : notifType === 'SYNCHRONISATION' ? (
                                    <RefreshCw className="w-4 h-4" />
                                  ) : (
                                    <FileText className="w-4 h-4" />
                                  )}
                                </div>

                                <div className="min-w-0 flex-1">
                                  {/* Title & Status */}
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <h4 className={`text-xs leading-tight ${isUnread ? 'font-bold text-[#0F172A]' : 'font-semibold text-slate-700'}`}>
                                      {n.titre || n.title || '📝 Notification'}
                                    </h4>
                                    {isUnread ? (
                                      <span className="w-2 h-2 rounded-full bg-[#1F4E79] inline-block shrink-0" title="Non lu" />
                                    ) : (
                                      <span className="text-[10px] text-slate-400 font-medium">Lu</span>
                                    )}
                                  </div>

                                  {/* Message Body */}
                                  {n.message && (
                                    <p className={`text-[11.5px] mt-1 leading-relaxed line-clamp-2 ${isUnread ? 'text-slate-700' : 'text-slate-500'}`}>
                                      {n.message}
                                    </p>
                                  )}

                                  {/* Meta tags: Code and Enqueteur */}
                                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                    {codeUnique && (
                                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                        {codeUnique}
                                      </span>
                                    )}
                                    {enqueteur && (
                                      <span className="text-[10.5px] text-slate-500 font-medium truncate max-w-[140px]">
                                        👤 {enqueteur}
                                      </span>
                                    )}
                                    {targetEnq && (
                                      <span className="text-[10.5px] text-[#1F4E79] font-medium inline-flex items-center gap-0.5 hover:underline">
                                        Voir <ArrowRight className="w-2.5 h-2.5" />
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Time & Delete Action */}
                              <div className="flex flex-col items-end gap-1.5 shrink-0">
                                <span className="text-[10.5px] font-medium text-[#64748B] whitespace-nowrap">
                                  {timeLabel}
                                </span>
                                <button
                                  type="button"
                                  title="Supprimer cette notification de Supabase"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteNotification(n.id_notification || n.id);
                                  }}
                                  className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer opacity-80 hover:opacity-100"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  ) : (
                    <div className="p-8 text-center">
                      <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-[#0F172A]">
                        {notifTab === 'unread' ? 'Aucune notification non lue' : 'Aucune notification trouvée'}
                      </p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {notifTab === 'unread'
                          ? 'Toutes vos notifications sont lues.'
                          : 'La table Supabase des notifications est vide.'}
                      </p>
                    </div>
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="p-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>
                      {unreadCount} non lue{unreadCount > 1 ? 's' : ''} sur {notifications.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        clearAllNotifications();
                      }}
                      className="text-[11px] text-rose-600 hover:text-rose-700 hover:underline font-medium cursor-pointer"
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
        <div className="relative" ref={profileRef}>
          <button
            id="topbar-user-profile-btn"
            onClick={() => setProfileOpen(!profileOpen)}
            className="btn-interactive flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-[#F6F8FB] active:scale-95 transition-all duration-150 ease-out cursor-pointer group"
          >
            {/* Executive Administrator Logo with Colors */}
            <AdminAvatar className="w-9 h-9" />

            <div className="hidden sm:flex flex-col text-left">
              <span className="font-serif font-bold text-[#0F172A] text-xs leading-tight tracking-tight truncate max-w-[150px]">
                {isAdmin
                  ? [authCredentials.prenom || currentUser?.prenom, authCredentials.nom || currentUser?.nom].filter(Boolean).join(' ') || 'Administrateur'
                  : [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ') || 'Enquêteur Terrain'}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[11px] text-emerald-600 font-medium leading-none">
                  Connecté
                </span>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B] ml-0.5 transition-transform duration-150 ease-out group-hover:text-[#1F4E79]" style={{ transform: profileOpen ? 'rotate(180deg)' : 'none' }} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, x: 16, scale: 0.96 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 16, scale: 0.96 }}
                transition={{ type: 'spring', damping: 25, stiffness: 380 }}
                className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-[#E2E8F0] dark:border-slate-700 p-1 z-50 text-xs origin-top-right overflow-hidden transition-colors"
              >
                <div className="px-2.5 py-2 border-b border-[#E2E8F0] dark:border-slate-700 bg-slate-50/70 dark:bg-slate-750/70 rounded-lg flex items-center gap-2.5">
                  <AdminAvatar className="w-8 h-8 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="font-bold text-[#0F172A] dark:text-slate-100 truncate text-xs leading-tight">
                        {isAdmin
                          ? [authCredentials.prenom || currentUser?.prenom, authCredentials.nom || currentUser?.nom].filter(Boolean).join(' ') || 'Administrateur'
                          : [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ') || 'Enquêteur'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                      </span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium leading-none">
                        Connecté
                      </span>
                    </div>
                    <p className="text-[#64748B] dark:text-slate-400 text-[10px] font-mono truncate mt-0.5">
                      {authCredentials.email || 'admin@enquetes.mg'}
                    </p>
                  </div>
                </div>

                <div className="py-1 space-y-0.5">
                  {/* Bouton On / Off Mode Sombre */}
                  <button
                    id="topbar-toggle-dark-mode-btn"
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleDarkMode();
                    }}
                    className="w-full px-2.5 py-1.5 text-left rounded-lg hover:bg-[#EAF2F8]/70 dark:hover:bg-slate-700/60 active:scale-[0.98] flex items-center justify-between text-[#0F172A] dark:text-slate-200 cursor-pointer transition-all duration-150 ease-out group"
                  >
                    <div className="flex items-center gap-2">
                      {isDarkMode ? (
                        <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      ) : (
                        <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      )}
                      <span className="text-xs font-medium">Mode sombre</span>
                    </div>

                    {/* Switch ON / OFF */}
                    <div
                      className={`relative inline-flex h-4 w-7 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ease-in-out border ${
                        isDarkMode
                          ? 'bg-blue-600 border-blue-500'
                          : 'bg-stone-300 dark:bg-slate-600 border-stone-300'
                      }`}
                      aria-label="Basculer le mode sombre"
                    >
                      <span
                        className={`pointer-events-none inline-block h-3 w-3 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out mt-[1px] ml-[1px] ${
                          isDarkMode ? 'translate-x-3' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>

                  <button
                    id="topbar-profile-credentials-btn"
                    onClick={() => {
                      setIsCredentialsModalOpen(true);
                      setProfileOpen(false);
                    }}
                    className="w-full px-2.5 py-1.5 text-left rounded-lg hover:bg-[#EAF2F8]/70 dark:hover:bg-slate-700/60 hover:text-[#1F4E79] dark:hover:text-blue-400 active:scale-[0.98] flex items-center gap-2 text-[#0F172A] dark:text-slate-200 cursor-pointer transition-all duration-150 ease-out"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-[#14B8A6] shrink-0" />
                    <span className="text-xs">Identifiants de connexion</span>
                  </button>

                  {isAdmin && (
                    <button
                      id="topbar-profile-parametres-btn"
                      onClick={() => {
                        setActiveTab('parametres');
                        setProfileOpen(false);
                      }}
                      className="w-full px-2.5 py-1.5 text-left rounded-lg hover:bg-[#EAF2F8]/70 dark:hover:bg-slate-700/60 hover:text-[#1F4E79] dark:hover:text-blue-400 active:scale-[0.98] flex items-center gap-2 text-[#0F172A] dark:text-slate-200 cursor-pointer transition-all duration-150 ease-out"
                    >
                      <Settings className="w-3.5 h-3.5 text-[#64748B] dark:text-slate-400 shrink-0" />
                      <span className="text-xs">Paramètres</span>
                    </button>
                  )}
                </div>

                <div className="border-t border-[#E2E8F0] dark:border-slate-700 pt-1 mt-0.5">
                  <button
                    id="topbar-profile-logout-btn"
                    onClick={() => {
                      setProfileOpen(false);
                      triggerLogout();
                    }}
                    className="w-full px-2.5 py-1.5 text-left rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 active:scale-[0.98] text-[#DC2626] font-medium flex items-center gap-2 cursor-pointer transition-all duration-150 ease-out"
                  >
                    <LogOut className="w-3.5 h-3.5 text-[#DC2626] shrink-0" />
                    <span className="text-xs">Déconnexion</span>
                  </button>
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
