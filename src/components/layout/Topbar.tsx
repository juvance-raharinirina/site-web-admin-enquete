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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Topbar: React.FC = () => {
  const {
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
              `${e.nom} ${e.prenom}`
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              e.telephone.includes(searchQuery) ||
              e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
              e.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
              e.commune.toLowerCase().includes(searchQuery.toLowerCase())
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

  return (
    <header id="app-topbar" className="topbar topbar-custom">
      {/* Left: Sidebar Toggle */}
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
      </div>

      {/* Center: Search Box (Compact & Professional) */}
      <div className="relative mx-2 sm:mx-4 w-52 sm:w-64 md:w-80 shrink-0" ref={searchRef}>
        <div className="search-box search-box-custom relative w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input
            ref={searchInputRef}
            id="topbar-search-input"
            type="text"
            placeholder="Rechercher..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
          />
          {searchQuery ? (
            <button
              id="topbar-clear-search-btn"
              onClick={() => {
                setSearchQuery('');
                searchInputRef.current?.focus();
              }}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded hover:bg-slate-200/50 cursor-pointer transition-colors"
              aria-label="Effacer la recherche"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium font-mono text-slate-400 bg-white border border-slate-200 rounded select-none pointer-events-none shadow-2xs">
              ⌘K
            </kbd>
          )}

          {/* Quick Search Dropdown */}
          {searchFocused && searchQuery.trim() !== '' && (
            <div className="absolute left-0 right-0 sm:right-auto sm:w-96 top-10 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in zoom-in-98 duration-150">
              <div className="p-2.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center text-xs text-slate-500">
                <span className="font-medium text-slate-600">Résultats ({searchResults.length})</span>
                <button
                  id="topbar-search-view-enquetes-btn"
                  onClick={() => {
                    setActiveTab('enquetes');
                    setSearchFocused(false);
                  }}
                  className="text-emerald-600 font-semibold hover:underline cursor-pointer"
                >
                  Voir dans Enquêtes
                </button>
              </div>

              <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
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
                      <div>
                        <p className="font-semibold text-slate-900">
                          {item.nom} {item.prenom}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          {item.id} • {item.telephone} • {item.region}
                        </p>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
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

      {/* Right: Actions */}
      <div className="topbar-actions flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            id="topbar-notifications-btn"
            onClick={() => setNotifOpen(!notifOpen)}
            className="notification-btn"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && <span className="notification-dot" />}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden z-50 animate-in fade-in duration-150">
              <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 text-sm">
                    Notifications
                  </span>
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
                    className="text-xs text-emerald-600 hover:underline font-semibold cursor-pointer"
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
                        !n.read ? 'bg-emerald-50/25' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'sync' ? (
                          <RefreshCw className="w-4 h-4 text-emerald-600" />
                        ) : n.type === 'duplicate' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-600" />
                        ) : (
                          <UserCheck className="w-4 h-4 text-blue-600" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p
                          className={`font-semibold ${
                            !n.read ? 'text-slate-900 font-bold' : 'text-slate-700'
                          }`}
                        >
                          {n.title}
                        </p>
                        <p className="text-slate-500 mt-0.5">{n.message}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">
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

        {/* User Profile */}
        <div className="relative" ref={profileRef}>
          <div
            id="topbar-user-profile-btn"
            className="topbar-user bg-transparent border-0 shadow-none hover:bg-transparent hover:shadow-none"
            onClick={() => setProfileOpen(!profileOpen)}
            role="button"
            tabIndex={0}
          >
            <div className="avatar-custom small">AD</div>
            <div className="topbar-user-text hidden sm:flex">
              <strong>Super Admin</strong>
              <span>Connecté</span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </div>

          {profileOpen && (
            <div className="absolute right-0 top-12 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1 z-50 text-xs animate-in fade-in duration-150">
              <div className="px-3.5 py-2.5 border-b border-slate-100">
                <p className="font-bold text-slate-900">Super Administrateur</p>
                <p className="text-slate-500 text-[11px] font-mono truncate">{authCredentials.email || 'admin@enquetes.mg'}</p>
              </div>

              <div className="py-1">
                <button
                  id="topbar-profile-credentials-btn"
                  onClick={() => {
                    setIsCredentialsModalOpen(true);
                    setProfileOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-emerald-600" />
                  <span>Informations de connexion</span>
                </button>

                <button
                  id="topbar-profile-parametres-btn"
                  onClick={() => {
                    setActiveTab('parametres');
                    setProfileOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-slate-50 flex items-center gap-2 text-slate-700 cursor-pointer"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  <span>Paramètres</span>
                </button>
              </div>

              <div className="border-t border-slate-100 pt-1">
                <button
                  id="topbar-profile-logout-btn"
                  onClick={() => {
                    setIsAuthenticated(false);
                    setProfileOpen(false);
                  }}
                  className="w-full px-3.5 py-2 text-left hover:bg-rose-50 text-rose-600 font-semibold flex items-center gap-2 cursor-pointer"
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
