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
    parametres: 'Paramètres du système',
  };

  return (
    <header
      id="app-topbar"
      className="h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 shadow-xs"
    >
      {/* Left: Sidebar Toggle & Breadcrumb */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          id="topbar-toggle-sidebar-btn"
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          title="Basculer le menu"
          aria-label="Basculer le menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">
            {tabTitles[activeTab] || 'Tableau de bord'}
          </h2>
        </div>
      </div>

      {/* Center: Search Box */}
      <div className="relative flex-1 max-w-md mx-2 sm:mx-4" ref={searchRef}>
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={searchInputRef}
            id="topbar-search-input"
            type="text"
            placeholder="Rechercher une enquête, un répondant... (⌘K)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            className="w-full pl-9 pr-8 py-1.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#1F4E79] rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/10 transition-all"
          />
          {searchQuery ? (
            <button
              id="topbar-clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
              aria-label="Effacer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden md:inline-flex items-center absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-medium font-mono text-slate-400 bg-white border border-slate-200 rounded select-none pointer-events-none shadow-2xs">
              ⌘K
            </kbd>
          )}

          {/* Quick Search Dropdown */}
          {searchFocused && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 top-11 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center text-xs text-slate-500">
                <span className="font-medium text-slate-600">Résultats ({searchResults.length})</span>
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

              <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                {searchResults.length > 0 ? (
                  searchResults.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        viewEnqueteDetail(item);
                        setSearchFocused(false);
                      }}
                      className="p-3 hover:bg-slate-50 cursor-pointer text-xs flex justify-between items-center transition-colors"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="font-semibold text-slate-900 truncate">
                          {item.nom} {item.prenom}
                        </p>
                        <p className="text-slate-500 text-[11px] truncate">
                          {item.code_unique || item.id} • {item.telephone || 'Sans tél'} • {item.region || 'Région non précisée'}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                          item.sync_status === 'SYNCHRONISEE'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.sync_status === 'EN_ATTENTE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {item.sync_status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-center text-xs text-slate-400">
                    Aucun résultat trouvé
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Status Pill, Notifications, User Menu */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Supabase Status Pill */}
        <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>PostgreSQL Live</span>
        </div>

        {/* Role Badge (Static Indicator) */}
        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border select-none ${
            isAdmin
              ? 'bg-blue-50 border-blue-200 text-[#1F4E79]'
              : 'bg-slate-100 border-slate-300 text-slate-800'
          }`}
        >
          <Shield className="w-3 h-3" />
          <span>{isAdmin ? 'ADMIN' : 'ENQUÊTEUR'}</span>
        </div>

        {/* Notifications Button */}
        <div className="relative" ref={notifRef}>
          <button
            id="topbar-notifications-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer relative"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 text-xs">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-rose-100 text-rose-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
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

              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        markNotificationAsRead(n.id);
                        if (n.linkTab) setActiveTab(n.linkTab as any);
                        setNotifOpen(false);
                      }}
                      className={`p-3 hover:bg-slate-50 cursor-pointer flex gap-3 text-xs transition-colors ${
                        !n.read ? 'bg-blue-50/20' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'sync' ? (
                          <RefreshCw className="w-4 h-4 text-emerald-600" />
                        ) : n.type === 'duplicate' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-600" />
                        ) : (
                          <UserCheck className="w-4 h-4 text-[#1F4E79]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold ${!n.read ? 'text-slate-900 font-bold' : 'text-slate-700'}`}>
                          {n.title}
                        </p>
                        <p className="text-slate-500 mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block font-mono">
                          {n.timestamp}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 text-center text-xs text-slate-400">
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
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#1F4E79] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              {isAdmin ? 'AD' : 'EN'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="font-semibold text-slate-900 text-xs leading-tight">
                {isAdmin ? 'Administrateur' : 'Enquêteur Terrain'}
              </span>
              <span className="text-[10px] text-slate-500 leading-tight">
                {isAdmin ? 'Accès complet' : 'Mode saisie'}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-60 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50 text-xs animate-in fade-in duration-150">
              <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/50">
                <p className="font-bold text-slate-900">
                  {isAdmin ? 'Super Administrateur' : 'Enquêteur Terrain'}
                </p>
                <p className="text-slate-500 text-[11px] font-mono truncate">
                  {authCredentials.email || 'admin@enquetes.mg'}
                </p>
              </div>

              <div className="py-1">
                <button
                  id="topbar-profile-credentials-btn"
                  onClick={() => {
                    setIsCredentialsModalOpen(true);
                    setProfileOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer transition-colors"
                >
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  <span>Informations de connexion</span>
                </button>

                {isAdmin && (
                  <button
                    id="topbar-profile-parametres-btn"
                    onClick={() => {
                      setActiveTab('parametres');
                      setProfileOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    <span>Paramètres</span>
                  </button>
                )}
              </div>

              <div className="border-t border-slate-100 pt-1">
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
                  className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 font-semibold flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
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
