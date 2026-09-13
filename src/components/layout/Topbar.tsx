import React, { useState, useRef, useEffect } from 'react';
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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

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

  const unreadCount = notifications.filter((n) => !n.read).length;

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
          <button
            id="topbar-notifications-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-xl text-[#64748B] hover:text-[#1F4E79] hover:bg-[#F6F8FB] transition-colors cursor-pointer relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#DC2626]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-[#E2E8F0] overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-3.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F6F8FB]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#0F172A] text-xs">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-rose-100 text-[#DC2626] text-[10px] px-2 py-0.5 rounded-full font-bold">
                      {unreadCount}
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    id="topbar-mark-all-read-btn"
                    onClick={markAllNotificationsAsRead}
                    className="text-xs text-[#1F4E79] hover:underline font-semibold cursor-pointer"
                  >
                    Tout marquer lu
                  </button>
                )}
              </div>

              <div className="divide-y divide-[#E2E8F0] max-h-72 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationAsRead(n.id);
                        if (n.linkTab) setActiveTab(n.linkTab as any);
                        setNotifOpen(false);
                      }}
                      className={`p-3 hover:bg-[#EAF2F8]/40 cursor-pointer flex gap-3 text-xs transition-colors ${
                        !n.read ? 'bg-[#EAF2F8]/25' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'sync' ? (
                          <RefreshCw className="w-4 h-4 text-[#16A34A]" />
                        ) : n.type === 'duplicate' ? (
                          <AlertTriangle className="w-4 h-4 text-[#DC2626]" />
                        ) : (
                          <UserCheck className="w-4 h-4 text-[#1F4E79]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold ${!n.read ? 'text-[#0F172A] font-bold' : 'text-slate-700'}`}>
                          {n.title}
                        </p>
                        <p className="text-[#64748B] mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-[10px] text-[#64748B] mt-1 block font-mono">
                          {n.timestamp}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-[#64748B]">
                    Aucune notification
                  </div>
                )}
              </div>
            </div>
          )}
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
