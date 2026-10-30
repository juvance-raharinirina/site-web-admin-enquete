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
import { WecollectLogo, WecollectSurveyEmblem } from '../common/WecollectLogo';
import { AdminAvatar } from '../common/AdminAvatar';


interface NavItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeColor?: 'blue' | 'emerald' | 'sky' | 'rose' | 'amber' | 'purple' | 'default';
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
      badgeColor: 'blue',
      iconColor: 'text-blue-500 dark:text-blue-400',
    },
    {
      id: 'questionnaires',
      label: 'Questionnaires',
      icon: ClipboardCheck,
      badge: stats.totalQuestionnaires,
      badgeColor: 'emerald',
      iconColor: 'text-emerald-500 dark:text-emerald-400',
    },
    {
      id: 'synchronisation',
      label: 'Synchronisation',
      icon: RefreshCw,
      badge: stats.nonSynchronisees > 0 ? stats.nonSynchronisees : undefined,
      badgeColor: 'sky',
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
      badgeColor: 'purple',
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
        <div className="h-16 shrink-0 flex items-center justify-between px-3.5 relative">
          {sidebarCollapsed ? (
            <div className="flex items-center justify-center w-full">
              <button
                type="button"
                id="sidebar-expand-menu-btn"
                onClick={toggleSidebarCollapsed}
                className="p-1 rounded-xl text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all duration-200 cursor-pointer mx-auto flex items-center justify-center group relative"
                title="Agrandir le menu (3 traits) - wecollect"
                aria-label="Agrandir le menu"
              >
                <WecollectSurveyEmblem size="md" />
              </button>
            </div>
          ) : (
            <div className="relative flex items-center justify-center w-full min-w-0 pr-6">
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="flex items-center justify-center gap-2.5 cursor-pointer bg-transparent border-0 outline-hidden group py-1 select-none mx-auto"
                title="wecollect - Tableau de bord"
              >
                {/* Logo eo afovoany tsara sady tsy kely loatra (size md: ~42px) */}
                <div className="shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                  <WecollectSurveyEmblem size="md" />
                </div>
                <div className="flex items-center justify-center bg-transparent transition-transform duration-150 group-hover:scale-[1.02]">
                  <WecollectLogo size="md" />
                </div>
              </button>

              {/* Button 3 traits (Menu) inside sidebar to collapse - Positioned absolute right */}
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
                className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 rounded-xl text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer shrink-0 active:scale-95"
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
                    ? 'rounded-none border-l-[3.5px] border-[#102A45] dark:border-[#38BDF8] bg-[#102A45]/12 dark:bg-[#102A45]/40 font-bold'
                    : 'rounded-none border-l-[3.5px] border-transparent text-stone-600 dark:text-stone-300 hover:border-[#102A45] dark:hover:border-[#38BDF8] hover:bg-[#102A45]/10 dark:hover:bg-[#102A45]/40 hover:text-[#102A45] dark:hover:text-white font-medium'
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
                      active
                        ? 'text-[#C25E1A] dark:text-[#FDBA74]'
                        : `${item.iconColor} group-hover:text-[#102A45] dark:group-hover:text-white`
                    }`}
                  />
                  {!sidebarCollapsed && (
                    <span
                      className={`text-[13px] tracking-tight truncate leading-tight ${
                        active
                          ? 'text-[#C25E1A] dark:text-[#FDBA74] font-bold'
                          : 'text-stone-600 dark:text-stone-300 group-hover:text-[#102A45] dark:group-hover:text-white'
                      }`}
                    >
                      {item.label}
                    </span>
                  )}
                </div>

                {/* Badge Counters */}
                {!sidebarCollapsed && item.badge !== undefined && (
                  <span
                    className={`text-[11px] min-w-[20px] h-5 px-1.5 rounded-full font-mono font-bold tabular-nums shrink-0 transition-all flex items-center justify-center text-center leading-none ${
                      item.badgeColor === 'blue'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/60'
                        : item.badgeColor === 'emerald'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60'
                        : item.badgeColor === 'sky'
                        ? 'bg-sky-100 text-sky-700 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/60'
                        : item.badgeColor === 'rose'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/60'
                        : item.badgeColor === 'amber'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60'
                        : item.badgeColor === 'purple'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-200/80 dark:border-purple-800/60'
                        : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border border-stone-200 dark:border-stone-700'
                    } ${
                      active ? 'font-extrabold shadow-2xs' : ''
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Collapsed Badge with Number (Always visible and centered in circle) */}
                {sidebarCollapsed && item.badge !== undefined && (
                  <span
                    className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono font-bold tabular-nums flex items-center justify-center text-center leading-none ring-2 ring-white dark:ring-[#1E293B] shadow-xs select-none z-10 ${
                      item.badgeColor === 'blue'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border border-blue-300 dark:border-blue-700'
                        : item.badgeColor === 'emerald'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-700'
                        : item.badgeColor === 'sky'
                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200 border border-sky-300 dark:border-sky-700'
                        : item.badgeColor === 'rose'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-200 border border-rose-300 dark:border-rose-700'
                        : item.badgeColor === 'amber'
                        ? 'bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700'
                        : item.badgeColor === 'purple'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200 border border-purple-300 dark:border-purple-700'
                        : 'bg-stone-200 text-stone-800 dark:bg-stone-700 dark:text-stone-200 border border-stone-300 dark:border-stone-600'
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
