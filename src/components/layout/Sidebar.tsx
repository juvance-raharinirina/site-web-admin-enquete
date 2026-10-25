import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  AlertTriangle,
  BarChart3,
  Megaphone,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';
import arbreLogo from '../../assets/images/arbre_defis_logo.png';
import { AdminAvatar } from '../common/AdminAvatar';

interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: 'default' | 'amber' | 'rose' | 'blue';
  adminOnly?: boolean;
}

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    sidebarOpen,
    setSidebarOpen,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    stats,
    isAdmin,
    currentUser,
    authCredentials,
    triggerLogout,
    setIsCredentialsModalOpen,
  } = useApp();

  const navItems: (NavItem & { iconColor: string })[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: LayoutDashboard,
      iconColor: 'text-indigo-500 dark:text-indigo-400',
    },
    {
      id: 'enquetes',
      label: 'Enquêtes terrain',
      icon: ClipboardList,
      badge: stats.totalEnquetes,
      badgeColor: 'default',
      iconColor: 'text-blue-500 dark:text-blue-400',
    },
    {
      id: 'questionnaires',
      label: 'Questionnaires',
      icon: ClipboardCheck,
      badge: stats.totalQuestionnaires,
      badgeColor: 'default',
      iconColor: 'text-emerald-500 dark:text-emerald-400',
    },
    {
      id: 'synchronisation',
      label: 'Synchronisation',
      icon: RefreshCw,
      badge: stats.nonSynchronisees > 0 ? stats.nonSynchronisees : undefined,
      badgeColor: 'blue',
      iconColor: 'text-sky-500 dark:text-sky-400',
    },
    {
      id: 'doublons',
      label: 'Contrôle doublons',
      icon: AlertTriangle,
      badge: stats.doublonsDetectes > 0 ? stats.doublonsDetectes : undefined,
      badgeColor: 'rose',
      iconColor: 'text-amber-500 dark:text-amber-400',
    },
    {
      id: 'rapports',
      label: 'Rapports & Stats',
      icon: BarChart3,
      iconColor: 'text-purple-500 dark:text-purple-400',
    },
    {
      id: 'annonces',
      label: 'Annonces & Mémos',
      icon: Megaphone,
      badge: stats.unreadAnnonces > 0 ? stats.unreadAnnonces : undefined,
      badgeColor: 'amber',
      iconColor: 'text-rose-500 dark:text-rose-400',
    },
    {
      id: 'utilisateurs',
      label: 'Utilisateurs',
      icon: Users,
      badge: stats.totalUsers,
      adminOnly: true,
      badgeColor: 'default',
      iconColor: 'text-teal-500 dark:text-teal-400',
    },
  ];

  // Filter items based on user role
  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const handleItemClick = (id: NavTab) => {
    setActiveTab(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        if (window.innerWidth < 1024) {
          setSidebarOpen(!sidebarOpen);
        } else {
          toggleSidebarCollapsed();
        }
      }
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen, setSidebarOpen, toggleSidebarCollapsed]);

  const displayName = isAdmin
    ? [authCredentials.prenom || currentUser?.prenom, authCredentials.nom || currentUser?.nom]
        .filter(Boolean)
        .join(' ') || 'Juvance R.'
    : [currentUser?.prenom, currentUser?.nom].filter(Boolean).join(' ') || 'Enquêteur';

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            id="sidebar-mobile-backdrop"
            key="sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs z-40 lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Main Sidebar Shell */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 select-none flex flex-col bg-white/95 dark:bg-[#1E293B]/95 border-r border-stone-200 dark:border-stone-800 shadow-sm
          transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]
          ${
            sidebarOpen
              ? 'translate-x-0 w-[260px] max-w-[calc(100vw-32px)]'
              : '-translate-x-[calc(100%+32px)] lg:translate-x-0'
          }
          ${
            sidebarCollapsed
              ? 'lg:w-[72px]'
              : 'lg:w-[260px]'
          }
          h-screen
        `}
        aria-label="Navigation principale"
      >
        {/* Header: Logo & Brand + 3-Lines Toggle Menu Button */}
        <div className="h-16 shrink-0 flex items-center justify-between px-3.5">
          {sidebarCollapsed ? (
            <button
              type="button"
              id="sidebar-expand-menu-btn"
              onClick={toggleSidebarCollapsed}
              className="p-2 rounded-xl text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer mx-auto flex items-center justify-center group"
              title="Agrandir le menu (3 traits)"
              aria-label="Agrandir le menu"
            >
              <Menu className="w-5 h-5 text-[#1F4E79] dark:text-sky-400 transition-transform group-hover:scale-110" />
            </button>
          ) : (
            <div className="flex items-center justify-between w-full min-w-0 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer text-left bg-transparent border-0 outline-hidden group flex-1"
                title="Tableau de bord Orion SARL"
              >
                <img
                  src={arbreLogo}
                  alt="Logo Orion SARL"
                  className="w-7.5 h-9 object-contain shrink-0 transition-transform group-hover:scale-105 drop-shadow-xs"
                />
                <div className="flex flex-col min-w-0">
                  <span className="font-extrabold text-[10px] tracking-wider text-[#1F4E79] dark:text-sky-400 uppercase leading-none">
                    ORION SARL
                  </span>
                  <span className="font-bold text-[12px] tracking-tight text-stone-900 dark:text-stone-100 uppercase leading-tight truncate mt-0.5">
                    Enquêtes terrain
                  </span>
                </div>
              </button>

              {/* Button 3 traits (Menu) inside sidebar to collapse - No border */}
              <button
                type="button"
                id="sidebar-collapse-menu-btn"
                onClick={() => {
                  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                    setSidebarOpen(false);
                  } else {
                    toggleSidebarCollapsed();
                  }
                }}
                className="p-1.5 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0 active:scale-95"
                title="Réduire le menu (3 traits)"
                aria-label="Réduire le menu"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
            </div>
          )}
        </div>

        {/* Navigation List - Restored original spacing */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto py-6 px-3 space-y-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                type="button"
                onClick={() => handleItemClick(item.id)}
                title={sidebarCollapsed ? `${item.label}${item.badge !== undefined ? ` (${item.badge})` : ''}` : undefined}
                className={`sidebar-item-animated group relative w-full flex items-center cursor-pointer transition-all duration-150 outline-hidden ${
                  sidebarCollapsed
                    ? 'justify-center h-10 w-10 mx-auto'
                    : 'justify-between h-10 px-3'
                } ${
                  active
                    ? 'rounded-none bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 font-semibold hover:bg-orange-100/70 dark:hover:bg-orange-950/50 shadow-xs'
                    : sidebarCollapsed
                    ? 'rounded-xl text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/60 hover:text-stone-900 dark:hover:text-stone-100 font-medium'
                    : 'rounded-lg text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800/60 hover:text-stone-900 dark:hover:text-stone-100 font-medium'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                {/* Icon & Label */}
                <div
                  className={`flex items-center min-w-0 ${
                    sidebarCollapsed ? 'justify-center' : 'gap-3'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      active ? 'text-orange-600 dark:text-orange-400' : item.iconColor
                    }`}
                  />
                  {!sidebarCollapsed && (
                    <span className="text-[13px] tracking-tight truncate leading-tight">
                      {item.label}
                    </span>
                  )}
                </div>

                {/* Badge Counters */}
                {!sidebarCollapsed && item.badge !== undefined && (
                  <span
                    className={`text-[11px] min-w-[20px] h-5 px-1.5 rounded-full font-mono font-bold tabular-nums shrink-0 transition-colors flex items-center justify-center text-center leading-none ${
                      active
                        ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/50 dark:text-orange-300'
                        : item.badgeColor === 'amber'
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300'
                        : item.badgeColor === 'rose'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300'
                        : item.badgeColor === 'blue'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Collapsed Badge with Number (Always visible and centered in circle) */}
                {sidebarCollapsed && item.badge !== undefined && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono font-bold tabular-nums flex items-center justify-center text-center leading-none ring-2 ring-white dark:ring-[#1E293B] shadow-xs select-none z-10 ${
                      active
                        ? 'bg-orange-500 text-white'
                        : item.badgeColor === 'amber'
                        ? 'bg-amber-500 text-white'
                        : item.badgeColor === 'rose'
                        ? 'bg-rose-500 text-white'
                        : item.badgeColor === 'blue'
                        ? 'bg-blue-500 text-white'
                        : 'bg-stone-600 text-white dark:bg-stone-700 dark:text-stone-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer: Logout button */}
        <div className="shrink-0 p-3 bg-transparent">
          <div
            className={`flex items-center ${
              sidebarCollapsed ? 'flex-col gap-2 justify-center' : 'justify-end gap-2'
            }`}
          >
            {sidebarCollapsed && (
              <button
                type="button"
                onClick={toggleSidebarCollapsed}
                className="hidden lg:flex p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-200/60 dark:hover:bg-stone-800 rounded-lg transition-colors cursor-pointer"
                title="Agrandir le menu"
                aria-label="Agrandir le menu"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => triggerLogout()}
              className="p-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer shrink-0"
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
