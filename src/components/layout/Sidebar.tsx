import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Database,
  Monitor,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  Users,
  FileBarChart,
  AlertTriangle,
  Settings,
  LogOut,
  X,
  Equal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';

interface SidebarItem {
  id: NavTab | 'logout';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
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
    setIsAuthenticated,
  } = useApp();

  // Floating tooltip hover state for collapsed rail mode
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);

  const sidebarRef = useRef<HTMLElement>(null);

  const allSidebarItems: SidebarItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: Monitor,
    },
    {
      id: 'enquetes',
      label: 'Enquêtes terrain',
      icon: ClipboardList,
      badge: stats.totalEnquetes,
    },
    {
      id: 'questionnaires',
      label: 'Questionnaires',
      icon: ClipboardCheck,
      badge: stats.totalQuestionnaires,
    },
    {
      id: 'synchronisation',
      label: 'Synchronisation',
      icon: RefreshCw,
      badge: stats.nonSynchronisees > 0 ? stats.nonSynchronisees : undefined,
    },
    {
      id: 'utilisateurs',
      label: 'Utilisateurs',
      icon: Users,
      badge: stats.totalUsers,
      adminOnly: true,
    },
    {
      id: 'rapports',
      label: 'Rapports & Stats',
      icon: FileBarChart,
    },
    {
      id: 'doublons',
      label: 'Doublons détectés',
      icon: AlertTriangle,
      badge: stats.doublonsDetectes > 0 ? stats.doublonsDetectes : undefined,
    },
  ];

  const sidebarItems = allSidebarItems.filter((item) => !item.adminOnly || isAdmin);

  const isItemActive = (item: SidebarItem) => {
    return activeTab === item.id;
  };

  const handleItemClick = (item: SidebarItem) => {
    if (item.id === 'logout') {
      setIsAuthenticated(false);
      return;
    }

    setActiveTab(item.id as NavTab);

    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  // Keyboard shortcut listener (Cmd/Ctrl + B to toggle collapse, Escape to close mobile drawer)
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

  // Clear hover state on scroll
  useEffect(() => {
    const handleScroll = () => {
      setHoveredItemId(null);
      setHoveredRect(null);
    };
    window.addEventListener('scroll', handleScroll, true);
    return () => window.removeEventListener('scroll', handleScroll, true);
  }, []);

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
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-40 lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* =========================================================================
          PREMIUM WHITE SIDEBAR
          - Fond: #FFFFFF
          - Logo: #1F4E79
          - Menu normal: #64748B
          - Menu actif: #1F4E79
          - Active background: #EAF2F8
          - Border: #E2E8F0
         ========================================================================= */}
      <aside
        ref={sidebarRef}
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 select-none flex flex-col bg-white border-r border-[#E2E8F0] shadow-[1px_0_4px_0_rgba(0,0,0,0.02)]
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
        style={{ willChange: 'width, transform' }}
        aria-label="Navigation principale"
      >
        {/* =======================================================================
            HEADER: LOGO & TITRE (#FFFFFF + #1F4E79)
           ======================================================================= */}
        <div
          className={`h-16 flex items-center border-b border-[#E2E8F0] shrink-0 transition-all ${
            sidebarCollapsed ? 'justify-center px-2' : 'px-4 gap-3'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="w-10 h-10 rounded-xl bg-[#1F4E79] text-white flex items-center justify-center shadow-xs shrink-0 cursor-pointer hover:bg-[#163A5C] active:scale-95 transition-all"
            title="Enquêtes Terrain - Accueil"
          >
            <Database className="w-5 h-5 text-white stroke-[2.2]" />
          </button>

          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1 flex flex-col">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-[#0F172A] text-sm tracking-tight truncate leading-tight">
                  Enquêtes Terrain
                </h1>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#EAF2F8] text-[#1F4E79] border border-[#1F4E79]/20 font-mono">
                  MG
                </span>
              </div>
              <p className="text-[11px] text-[#64748B] font-medium truncate leading-tight mt-0.5">
                Collecte & Supabase Sync
              </p>
            </div>
          )}
        </div>

        {/* =======================================================================
            NAVIGATION ITEMS LIST
            - Menu normal: #64748B
            - Menu actif: #1F4E79
            - Active background: #EAF2F8
           ======================================================================= */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overflow-x-visible py-3 flex flex-col justify-start space-y-1"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);

            return (
              <div
                key={item.id}
                className={`relative w-full ${
                  sidebarCollapsed ? 'flex justify-center px-2' : 'px-3'
                }`}
              >
                <button
                  id={`sidebar-nav-${item.id}`}
                  type="button"
                  onClick={() => handleItemClick(item)}
                  onMouseEnter={(e) => {
                    if (sidebarCollapsed && window.innerWidth >= 1024) {
                      setHoveredItemId(item.id);
                      setHoveredRect(e.currentTarget.getBoundingClientRect());
                    }
                  }}
                  onMouseLeave={() => {
                    setHoveredItemId(null);
                    setHoveredRect(null);
                  }}
                  className={`group flex items-center transition-all duration-150 cursor-pointer ${
                    sidebarCollapsed
                      ? 'w-11 h-11 justify-center rounded-xl'
                      : 'w-full h-11 justify-between px-3.5 rounded-xl'
                  } ${
                    active
                      ? 'bg-[#EAF2F8] text-[#1F4E79] font-semibold'
                      : 'bg-transparent text-[#64748B] hover:text-[#1F4E79] hover:bg-[#F6F8FB]'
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
                      className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                        active
                          ? 'text-[#1F4E79] stroke-[2.3]'
                          : 'text-[#64748B] group-hover:text-[#1F4E79] stroke-[1.8]'
                      }`}
                    />

                    {!sidebarCollapsed && (
                      <span
                        className={`text-[13.5px] tracking-tight truncate leading-none ${
                          active
                            ? 'text-[#1F4E79] font-bold'
                            : 'text-[#64748B] font-medium group-hover:text-[#1F4E79]'
                        }`}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>

                  {/* Badge Counter */}
                  {!sidebarCollapsed && item.badge !== undefined && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 transition-colors ${
                        active
                          ? 'bg-[#1F4E79] text-white'
                          : 'bg-slate-100 text-[#64748B] border border-slate-200 group-hover:bg-[#EAF2F8] group-hover:text-[#1F4E79]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* =======================================================================
            FOOTER: PARAMÈTRES, DÉCONNEXION & TOGGLE BUTTON
           ======================================================================= */}
        <div
          className={`shrink-0 border-t border-[#E2E8F0] bg-white transition-all duration-300 ${
            sidebarCollapsed
              ? 'flex flex-col items-center gap-2 py-3 px-2'
              : 'flex items-center justify-between px-3.5 py-3'
          }`}
        >
          {/* Action icon buttons: Paramètres & Se déconnecter */}
          <div
            className={`flex items-center ${
              sidebarCollapsed ? 'flex-col gap-2' : 'gap-1'
            }`}
          >
            {/* Paramètres Button */}
            <button
              id="sidebar-footer-settings-btn"
              type="button"
              onClick={() => {
                setActiveTab('parametres');
                if (window.innerWidth < 1024) {
                  setSidebarOpen(false);
                }
              }}
              onMouseEnter={(e) => {
                if (sidebarCollapsed && window.innerWidth >= 1024) {
                  setHoveredItemId('parametres');
                  setHoveredRect(e.currentTarget.getBoundingClientRect());
                }
              }}
              onMouseLeave={() => {
                setHoveredItemId(null);
                setHoveredRect(null);
              }}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-150 cursor-pointer ${
                activeTab === 'parametres'
                  ? 'bg-[#EAF2F8] text-[#1F4E79] font-bold'
                  : 'text-[#64748B] hover:text-[#1F4E79] hover:bg-[#F6F8FB] active:scale-95'
              }`}
              title="Paramètres"
              aria-label="Paramètres"
            >
              <Settings className={`w-4.5 h-4.5 ${activeTab === 'parametres' ? 'stroke-[2.2]' : 'stroke-[1.8]'}`} />
            </button>

            {/* Déconnexion Button */}
            <button
              id="sidebar-footer-logout-btn"
              type="button"
              onClick={() => setIsAuthenticated(false)}
              onMouseEnter={(e) => {
                if (sidebarCollapsed && window.innerWidth >= 1024) {
                  setHoveredItemId('logout');
                  setHoveredRect(e.currentTarget.getBoundingClientRect());
                }
              }}
              onMouseLeave={() => {
                setHoveredItemId(null);
                setHoveredRect(null);
              }}
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#DC2626] hover:bg-rose-50 active:scale-95 transition-all duration-150 cursor-pointer"
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut className="w-4.5 h-4.5 stroke-[1.8]" />
            </button>
          </div>

          {/* Toggle button */}
          <button
            id="sidebar-toggle-button"
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setSidebarOpen(false);
              } else {
                toggleSidebarCollapsed();
              }
            }}
            className="w-9 h-9 rounded-xl bg-[#F6F8FB] hover:bg-[#EAF2F8] border border-[#E2E8F0] text-[#64748B] hover:text-[#1F4E79] shadow-2xs flex items-center justify-center cursor-pointer transition-all duration-150 hover:scale-105 active:scale-95 focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/20 shrink-0"
            aria-label={
              sidebarCollapsed
                ? 'Déplier le menu (⌘B)'
                : 'Réduire le menu (⌘B)'
            }
            title={
              sidebarCollapsed
                ? 'Déplier le menu (⌘B)'
                : 'Réduire le menu (⌘B)'
            }
          >
            <AnimatePresence mode="wait" initial={false}>
              {sidebarCollapsed ? (
                <motion.div
                  key="equal-bars"
                  initial={{ scale: 0.5, rotate: -90, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.5, rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="flex items-center justify-center"
                >
                  <Equal className="w-4.5 h-4.5 stroke-[2.4]" />
                </motion.div>
              ) : (
                <motion.div
                  key="close-x"
                  initial={{ scale: 0.5, rotate: 90, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  exit={{ scale: 0.5, rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="flex items-center justify-center"
                >
                  <X className="w-4.5 h-4.5 stroke-[2.2]" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>
      </aside>

      {/* Floating Hover Tooltip for Inactive Items in Collapsed Rail Mode */}
      <AnimatePresence>
        {sidebarCollapsed && hoveredItemId && hoveredRect && (
          <motion.div
            key={`tooltip-${hoveredItemId}`}
            initial={{ opacity: 0, scale: 0.9, x: -4 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: -2 }}
            transition={{ duration: 0.14 }}
            style={{
              position: 'fixed',
              top: hoveredRect.top + hoveredRect.height / 2,
              left: hoveredRect.right + 10,
              transform: 'translateY(-50%)',
              zIndex: 60,
            }}
            className="pointer-events-none hidden lg:flex items-center"
          >
            <div
              className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-white drop-shadow-sm"
              aria-hidden="true"
            />
            <div className="bg-white text-[#0F172A] font-semibold text-xs px-3.5 py-1.5 rounded-xl shadow-lg border border-[#E2E8F0] whitespace-nowrap flex items-center gap-2">
              <span>
                {hoveredItemId === 'parametres'
                  ? 'Paramètres'
                  : hoveredItemId === 'logout'
                  ? 'Se déconnecter'
                  : sidebarItems.find((i) => i.id === hoveredItemId)?.label}
              </span>
              {hoveredItemId !== 'parametres' &&
                hoveredItemId !== 'logout' &&
                sidebarItems.find((i) => i.id === hoveredItemId)?.badge !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-[#EAF2F8] text-[#1F4E79]">
                    {sidebarItems.find((i) => i.id === hoveredItemId)?.badge}
                  </span>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
