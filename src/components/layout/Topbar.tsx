import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  Search,
  Bell,
  X,
  ChevronDown,
  RefreshCw,
  AlertTriangle,
  UserCheck,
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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/formatters';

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
    authCredentials,
    setIsCredentialsModalOpen,
    currentRole,
    setCurrentRole,
    isAdmin,
    showToast,
    isSupabaseConnected,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [notifFilter, setNotifFilter] = useState<'all' | 'unread'>('all');
  const unreadCount = notifications.filter((n) => !n.lu && !n.read).length;

  const filteredNotifications = notifications.filter((n) => {
    if (notifFilter === 'unread') return !n.lu && !n.read;
    return true;
  });

  const searchResults =
    searchQuery.trim() === ''
      ? []
      : enquetes
          .filter(
            (e) =>
              `${e.nom || ''} ${e.prenom || ''}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              (e.telephone && e.telephone.includes(searchQuery)) ||
              (e.id && e.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
              (e.region && e.region.toLowerCase().includes(searchQuery.toLowerCase())) ||
              (e.commune && e.commune.toLowerCase().includes(searchQuery.toLowerCase()))
          )
          .slice(0, 5);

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
    <header
      id="app-topbar"
      className="h-16 bg-white border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-[0_1px_3px_0_rgba(0,0,0,0.02)] transition-colors"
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

      {/* Center: Search Box */}
      <div className="relative flex-1 max-w-md mx-2 sm:mx-4" ref={searchRef}>
        <div className="relative w-full">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            id="topbar-search-input"
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            className="w-full pl-9 pr-8 py-1.5 bg-[#F6F8FB] hover:bg-slate-100/80 focus:bg-white border border-[#E2E8F0] focus:border-[#1F4E79] rounded-xl text-xs sm:text-sm text-[#0F172A] placeholder:text-[#64748B] focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/15 transition-all"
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
              <div className="p-2.5 bg-[#F6F8FB] border-b border-[#E2E8F0] flex justify-between items-center text-xs text-[#64748B]">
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
                  searchResults.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        viewEnqueteDetail(item);
                        setSearchFocused(false);
                      }}
                      className="p-3 hover:bg-[#EAF2F8]/60 cursor-pointer text-xs flex justify-between items-center transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold text-[#0F172A] truncate">
                          {item.nom} {item.prenom}
                        </p>
                        <p className="text-[#64748B] text-[11px] truncate">
                          {item.code_unique || item.id} • {item.telephone || 'Sans tél'} • {item.region || 'Région non précisée'}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                          item.sync_status === 'SYNCHRONISEE'
                            ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                            : item.sync_status === 'EN_ATTENTE'
                            ? 'bg-amber-50 text-[#F59E0B] border border-amber-200'
                            : 'bg-rose-50 text-[#DC2626] border border-rose-200'
                        }`}
                      >
                        {item.sync_status}
                      </span>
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
              <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center font-mono ring-2 ring-white shadow-xs">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </motion.button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] overflow-hidden z-50 origin-top-right backdrop-blur-xs"
              >
                <div className="p-3.5 border-b border-[#E2E8F0] bg-linear-to-b from-[#F8FAFC] to-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base leading-none" role="img" aria-label="bell">🔔</span>
                      <span className="font-bold text-[#0F172A] text-sm tracking-tight">Notifications</span>
                      {unreadCount > 0 && (
                        <motion.span
                          initial={{ scale: 0.8 }}
                          animate={{ scale: 1 }}
                          className="bg-[#DC2626] text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono shadow-xs"
                        >
                          {unreadCount}
                        </motion.span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        id="topbar-mark-all-read-btn"
                        onClick={markAllNotificationsAsRead}
                        className="text-xs text-[#1F4E79] hover:text-[#163a5c] hover:underline font-semibold cursor-pointer flex items-center gap-1"
                        title="Marquer toutes les notifications comme lues"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Tout marquer lu
                      </button>
                    )}
                  </div>

                  {/* Filter chips */}
                  <div className="flex items-center gap-1.5 mt-2.5">
                    <button
                      type="button"
                      onClick={() => setNotifFilter('all')}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        notifFilter === 'all'
                          ? 'bg-[#1F4E79] text-white shadow-xs'
                          : 'bg-[#E2E8F0]/70 text-[#64748B] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      Toutes ({notifications.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifFilter('unread')}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                        notifFilter === 'unread'
                          ? 'bg-[#1F4E79] text-white shadow-xs'
                          : 'bg-[#E2E8F0]/70 text-[#64748B] hover:bg-[#E2E8F0]'
                      }`}
                    >
                      Non lues ({unreadCount})
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#E2E8F0] max-h-80 overflow-y-auto">
                  {filteredNotifications.length > 0 ? (
                    <AnimatePresence initial={false}>
                      {filteredNotifications.map((n) => {
                        const isUnread = !n.lu && !n.read;
                        const timeLabel = n.timestamp || (n.created_at ? formatRelativeTime(n.created_at) : 'Récemment');
                        const title = n.titre || n.title || '📝 Nouvelle enquête reçue';

                        return (
                          <motion.div
                            key={n.id_notification || n.id}
                            layout
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                            transition={{ duration: 0.18 }}
                            className={`p-3.5 transition-colors group relative cursor-pointer ${
                              isUnread
                                ? 'bg-blue-50/40 hover:bg-blue-50/70 border-l-4 border-l-[#1F4E79]'
                                : 'bg-white hover:bg-[#F8FAFC]'
                            }`}
                            onClick={() => {
                              markNotificationAsRead(n.id_notification || n.id);
                              if (n.id_enquete) {
                                const target = enquetes.find(
                                  (e) => e.id_enquete === n.id_enquete || e.id === `ENQ-${n.id_enquete}`
                                );
                                if (target) {
                                  viewEnqueteDetail(target);
                                } else {
                                  setActiveTab('enquetes');
                                }
                              } else if (n.linkTab) {
                                setActiveTab(n.linkTab as any);
                              }
                              setNotifOpen(false);
                            }}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <h4 className={`text-xs leading-snug flex-1 ${isUnread ? 'font-bold text-[#0F172A]' : 'font-semibold text-slate-700'}`}>
                                {title}
                              </h4>
                              <span className="text-[11px] font-mono text-[#64748B] whitespace-nowrap shrink-0">
                                {timeLabel}
                              </span>
                            </div>

                            <p className="text-xs text-[#475569] mt-1 leading-relaxed">
                              {n.message}
                            </p>

                            <div className="mt-2 flex items-center justify-end pt-1 border-t border-[#E2E8F0]/50 text-[10px] text-[#64748B]">
                              <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                {isUnread && (
                                  <button
                                    type="button"
                                    title="Marquer comme lu"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      markNotificationAsRead(n.id_notification || n.id);
                                    }}
                                    className="px-1.5 py-0.5 rounded text-[10px] text-[#1F4E79] hover:bg-blue-100 font-medium cursor-pointer"
                                  >
                                    Marquer lu
                                  </button>
                                )}
                                <button
                                  type="button"
                                  title="Supprimer la notification"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteNotification(n.id_notification || n.id);
                                  }}
                                  className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="p-8 text-center"
                    >
                      <Inbox className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold text-[#0F172A]">Aucune notification</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5">
                        {notifFilter === 'unread'
                          ? 'Toutes les notifications ont été consultées.'
                          : 'L’historique des notifications est vide.'}
                      </p>
                    </motion.div>
                  )}
                </div>

                {notifications.length > 0 && (
                  <div className="p-2.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>{notifications.length} notification{notifications.length > 1 ? 's' : ''} au total</span>
                    <button
                      type="button"
                      onClick={() => {
                        clearAllNotifications();
                      }}
                      className="text-[11px] text-rose-600 hover:text-rose-700 hover:underline font-medium cursor-pointer"
                    >
                      Effacer l’historique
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
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#F6F8FB] active:scale-95 transition-all duration-150 ease-out cursor-pointer"
          >
            {/* Administrator Silhouette with Laptop & Gear (No background, no border) */}
            <div className="w-9 h-9 flex items-center justify-center shrink-0 bg-transparent border-0 ring-0 shadow-none filter drop-shadow-xs">
              <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                {/* Hair & Head base */}
                <path
                  d="M 50 8 C 36 8 31 16 31 28 C 31 36 33 42 36 46 C 38 53 44 59 50 59 C 56 59 62 53 64 46 C 67 42 69 36 69 28 C 69 16 64 8 50 8 Z"
                  fill="#1E293B"
                />
                {/* Face Inner Cutout */}
                <path
                  d="M 50 18 C 41 18 36.5 24 36.5 33 C 36.5 42 41.5 49 50 49 C 58.5 49 63.5 42 63.5 33 C 63.5 24 59 18 50 18 Z"
                  fill="#FFFFFF"
                />
                {/* Hair Bangs / Swoop style */}
                <path
                  d="M 32 27 C 34 16 43 10 53 10 C 62 10 68 15 68 26 C 63 20 57 22 52 23 C 46 24 42 19 37 21 C 34 22 33 24 32 27 Z"
                  fill="#1E293B"
                />

                {/* Suit Jacket / Shoulders */}
                <path
                  d="M 16 63 C 16 53 25 47 37 46 L 43 59 L 50 73 L 57 59 L 63 46 C 75 47 84 53 84 63 L 84 89 L 16 89 Z"
                  fill="#1E293B"
                />

                {/* White Shirt Collar */}
                <path d="M 38 46 L 50 62 L 44 64 L 35 49 Z" fill="#FFFFFF" />
                <path d="M 62 46 L 50 62 L 56 64 L 65 49 Z" fill="#FFFFFF" />

                {/* Necktie */}
                <path d="M 47.5 48.5 L 52.5 48.5 L 51.5 53 L 48.5 53 Z" fill="#1E293B" />
                <path d="M 48 54 L 52 54 L 53.5 65 L 50 68 L 46.5 65 Z" fill="#1E293B" />

                {/* Laptop Lid (White rectangle with gear) */}
                <rect x="22" y="64" width="56" height="26" rx="3.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.8" />

                {/* Laptop Base Stand */}
                <path
                  d="M 19 90.5 C 19 89.5 20.5 89 22 89 L 78 89 C 79.5 89 81 89.5 81 90.5 C 81 92 79 93.5 77 93.5 L 23 93.5 C 21 93.5 19 92 19 90.5 Z"
                  fill="#1E293B"
                />

                {/* Administrative Gear Icon on Laptop */}
                <g transform="translate(50, 77) scale(0.68)">
                  <path
                    d="M -3 -12 L 3 -12 L 4.5 -8.5 L 8.5 -10 L 12 -5 L 8.5 -2.5 L 9.5 2.5 L 13 4 L 10.5 9 L 6 8 L 3.5 11.5 L 3 15 L -3 15 L -4.5 11.5 L -8.5 10 L -12 5 L -8.5 2.5 L -9.5 -2.5 L -13 -4 L -10.5 -9 L -6 -8 L -3.5 -11.5 Z"
                    fill="#1E293B"
                  />
                  <circle cx="0" cy="1.5" r="4.2" fill="#FFFFFF" />
                </g>
              </svg>
            </div>

            <div className="hidden sm:flex flex-col text-left">
              <span className="font-semibold text-[#0F172A] text-xs leading-tight">
                {isAdmin ? 'Administrateur' : 'Enquêteur Terrain'}
              </span>
              <span className="text-[10px] text-[#64748B] leading-tight">
                {isAdmin ? 'Accès complet' : 'Mode saisie'}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#64748B] ml-0.5 transition-transform duration-150 ease-out" style={{ transform: profileOpen ? 'rotate(180deg)' : 'none' }} />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] py-1.5 z-50 text-xs animate-scale-in">
              <div className="px-3.5 py-2.5 border-b border-[#E2E8F0] bg-[#F6F8FB] rounded-t-2xl flex items-center gap-3">
                <div className="w-9 h-9 shrink-0 bg-transparent">
                  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                    <path
                      d="M 50 8 C 36 8 31 16 31 28 C 31 36 33 42 36 46 C 38 53 44 59 50 59 C 56 59 62 53 64 46 C 67 42 69 36 69 28 C 69 16 64 8 50 8 Z"
                      fill="#1E293B"
                    />
                    <path
                      d="M 50 18 C 41 18 36.5 24 36.5 33 C 36.5 42 41.5 49 50 49 C 58.5 49 63.5 42 63.5 33 C 63.5 24 59 18 50 18 Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M 32 27 C 34 16 43 10 53 10 C 62 10 68 15 68 26 C 63 20 57 22 52 23 C 46 24 42 19 37 21 C 34 22 33 24 32 27 Z"
                      fill="#1E293B"
                    />
                    <path
                      d="M 16 63 C 16 53 25 47 37 46 L 43 59 L 50 73 L 57 59 L 63 46 C 75 47 84 53 84 63 L 84 89 L 16 89 Z"
                      fill="#1E293B"
                    />
                    <path d="M 38 46 L 50 62 L 44 64 L 35 49 Z" fill="#FFFFFF" />
                    <path d="M 62 46 L 50 62 L 56 64 L 65 49 Z" fill="#FFFFFF" />
                    <path d="M 47.5 48.5 L 52.5 48.5 L 51.5 53 L 48.5 53 Z" fill="#1E293B" />
                    <path d="M 48 54 L 52 54 L 53.5 65 L 50 68 L 46.5 65 Z" fill="#1E293B" />
                    <rect x="22" y="64" width="56" height="26" rx="3.5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.8" />
                    <path
                      d="M 19 90.5 C 19 89.5 20.5 89 22 89 L 78 89 C 79.5 89 81 89.5 81 90.5 C 81 92 79 93.5 77 93.5 L 23 93.5 C 21 93.5 19 92 19 90.5 Z"
                      fill="#1E293B"
                    />
                    <g transform="translate(50, 77) scale(0.68)">
                      <path
                        d="M -3 -12 L 3 -12 L 4.5 -8.5 L 8.5 -10 L 12 -5 L 8.5 -2.5 L 9.5 2.5 L 13 4 L 10.5 9 L 6 8 L 3.5 11.5 L 3 15 L -3 15 L -4.5 11.5 L -8.5 10 L -12 5 L -8.5 2.5 L -9.5 -2.5 L -13 -4 L -10.5 -9 L -6 -8 L -3.5 -11.5 Z"
                        fill="#1E293B"
                      />
                      <circle cx="0" cy="1.5" r="4.2" fill="#FFFFFF" />
                    </g>
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-[#0F172A] truncate">
                    {isAdmin ? 'Super Administrateur' : 'Enquêteur Terrain'}
                  </p>
                  <p className="text-[#64748B] text-[11px] font-mono truncate">
                    {authCredentials.email || 'admin@enquetes.mg'}
                  </p>
                </div>
              </div>

              <div className="py-1">
                <button
                  id="topbar-profile-credentials-btn"
                  onClick={() => {
                    setIsCredentialsModalOpen(true);
                    setProfileOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-[#EAF2F8]/60 hover:text-[#1F4E79] active:scale-[0.98] flex items-center gap-2 text-[#0F172A] cursor-pointer transition-all duration-150 ease-out"
                >
                  <KeyRound className="w-4 h-4 text-[#14B8A6]" />
                  <span>Informations de connexion</span>
                </button>

                {isAdmin && (
                  <button
                    id="topbar-profile-parametres-btn"
                    onClick={() => {
                      setActiveTab('parametres');
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#EAF2F8]/60 hover:text-[#1F4E79] active:scale-[0.98] flex items-center gap-2 text-[#0F172A] cursor-pointer transition-all duration-150 ease-out"
                  >
                    <Settings className="w-4 h-4 text-[#64748B]" />
                    <span>Paramètres</span>
                  </button>
                )}
              </div>

              <div className="border-t border-[#E2E8F0] pt-1">
                <button
                  id="topbar-profile-logout-btn"
                  onClick={() => {
                    setIsAuthenticated(false);
                    setProfileOpen(false);
                    showToast({
                      type: 'info',
                      title: 'Déconnexion',
                      message: 'Vous avez été déconnecté avec succès.',
                    });
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-rose-50 active:scale-[0.98] text-[#DC2626] font-semibold flex items-center gap-2 cursor-pointer transition-all duration-150 ease-out"
                >
                  <LogOut className="w-4 h-4 text-[#DC2626]" />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
