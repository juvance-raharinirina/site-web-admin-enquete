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

  // Exact real application buttons (Tableau de bord, Enquêtes, Questionnaires, Synchronisation, etc.)
  const allSidebarItems: SidebarItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: Monitor, // Monitor screen icon matching image.png style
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
      {/* =========================================================================
          MOBILE BACKDROP OVERLAY
         ========================================================================= */}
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
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* =========================================================================
          FUTURISTIC SCIENCE AESTHETICS SIDEBAR (Biovera Inspired Theme)
          - Deep dark petroleum navy / slate-teal midnight gradient
          - Clean plain flush left dock (top-0 bottom-0 left-0, h-screen)
          - Top Header: Logo + Titre (Enquêtes Terrain)
          - Active navigation tab with concave fillets in vibrant oceanic cyan (#0284C7)
          - Floating Collapsible Sidebar toggle button with background color matching container
         ========================================================================= */}
      <aside
        ref={sidebarRef}
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 select-none flex flex-col bg-gradient-to-b from-[#08151F] via-[#0D2332] to-[#07131B] border-r border-[#16384C]/80
          shadow-[4px_0_28px_rgba(4,14,22,0.45)]
          transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]
          ${
            /* Mobile drawer visibility */
            sidebarOpen
              ? 'translate-x-0 w-[260px] max-w-[calc(100vw-32px)]'
              : '-translate-x-[calc(100%+32px)] lg:translate-x-0'
          }
          ${
            /* Desktop rail vs expanded state */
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
            HEADER: LOGO & TITRE AO AMBONY
           ======================================================================= */}
        <div
          className={`h-16 flex items-center border-b border-[#16384C]/70 shrink-0 transition-all ${
            sidebarCollapsed ? 'justify-center px-2' : 'px-4 gap-3'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#1C4158] via-[#0F2A3D] to-[#081926] text-cyan-300 flex items-center justify-center border border-cyan-400/30 shadow-[0_0_18px_rgba(6,182,212,0.25)] shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition-transform"
            title="Enquêtes Terrain - Accueil"
          >
            <Database className="w-5 h-5 text-cyan-300 stroke-[2.2]" />
          </button>

          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1 flex flex-col">
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-slate-100 text-sm tracking-tight truncate leading-tight">
                  Enquêtes Terrain
                </h1>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#0C293C] text-cyan-300 border border-cyan-500/30 font-mono">
                  MG
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium truncate leading-tight mt-0.5">
                Collecte & Supabase Sync
              </p>
            </div>
          )}
        </div>

        {/* =======================================================================
            NAVIGATION ITEMS LIST (Tableau de bord, Enquêtes, Questionnaires, etc.)
            - In expanded mode: items have left margin and extend flush to right edge.
            - When active: background is vibrant oceanic cyan (#0284C7), left is rounded pill cap,
              and right edge has top & bottom concave fillets filling the corners!
           ======================================================================= */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overflow-x-visible py-3 flex flex-col justify-start space-y-1.5"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);

            return (
              <div
                key={item.id}
                className={`relative w-full transition-all ${
                  sidebarCollapsed ? 'flex justify-center px-0' : 'pl-3 pr-0'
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
                  className={`group relative flex items-center transition-all duration-200 cursor-pointer ${
                    sidebarCollapsed
                      ? 'w-full h-11 justify-center'
                      : 'w-full h-12 justify-between pl-4 pr-4'
                  } ${
                    active
                      ? 'bg-[#F8FAFC] text-[#08151F] z-10 shadow-[-3px_0_12px_rgba(0,0,0,0.18)]'
                      : 'bg-transparent text-slate-300 hover:text-cyan-300 hover:bg-[#132F42]/60'
                  } ${
                    active && !sidebarCollapsed
                      ? 'rounded-l-[24px] rounded-r-none'
                      : ''
                  } ${
                    active && sidebarCollapsed
                      ? 'rounded-l-full rounded-r-none'
                      : !active && sidebarCollapsed
                      ? 'rounded-full mx-1.5 w-[52px]'
                      : !active && !sidebarCollapsed
                      ? 'rounded-[20px] mr-3'
                      : ''
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  {/* =================================================================
                      SIGNATURE INVERTED CURVED FILLETS (Only on active item)
                      Matches container background color (#F8FAFC) to blend seamlessly
                     ================================================================= */}
                  {active && (
                    <>
                      {/* Top-Right Concave Fillet */}
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        className="absolute -top-[19px] right-0 w-5 h-5 pointer-events-none text-[#F8FAFC] z-20"
                        aria-hidden="true"
                      >
                        <path
                          d="M 0 20 A 20 20 0 0 0 20 0 V 20 H 0 Z"
                          fill="currentColor"
                        />
                      </svg>

                      {/* Bottom-Right Concave Fillet */}
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        className="absolute -bottom-[19px] right-0 w-5 h-5 pointer-events-none text-[#F8FAFC] z-20"
                        aria-hidden="true"
                      >
                        <path
                          d="M 0 0 A 20 20 0 0 1 20 20 V 0 H 0 Z"
                          fill="currentColor"
                        />
                      </svg>
                    </>
                  )}

                  {/* Icon & Label Container */}
                  <div
                    className={`flex items-center min-w-0 ${
                      sidebarCollapsed ? 'justify-center' : 'gap-3.5'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                        active
                          ? 'text-[#0284C7] stroke-[2.4]'
                          : 'text-slate-400 group-hover:text-cyan-300 stroke-[1.9]'
                      }`}
                    />

                    {/* Label Text */}
                    {!sidebarCollapsed && (
                      <span
                        className={`text-[13.5px] tracking-tight truncate leading-none ${
                          active
                            ? 'text-[#08151F] font-bold'
                            : 'text-slate-300 font-medium group-hover:text-cyan-200'
                        }`}
                      >
                        {item.label}
                      </span>
                    )}
                  </div>

                  {/* Badge Counter in expanded mode */}
                  {!sidebarCollapsed && item.badge !== undefined && (
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 transition-colors ${
                        active
                          ? 'bg-[#0284C7]/15 text-[#0284C7]'
                          : 'bg-[#123145] text-cyan-300 border border-cyan-500/20 group-hover:bg-[#183E58]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>

                {/* ===============================================================
                    SPEECH BUBBLE CALLOUT FOR ACTIVE ITEM IN COLLAPSED RAIL
                   =============================================================== */}
                {active && sidebarCollapsed && (
                  <div
                    className="absolute left-[calc(100%+10px)] top-1/2 -translate-y-1/2 hidden lg:flex items-center pointer-events-none z-50 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div
                      className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-[#F8FAFC] drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]"
                      aria-hidden="true"
                    />
                    <div className="bg-[#F8FAFC] text-[#08151F] font-bold text-xs px-3.5 py-1.5 rounded-xl shadow-[0_8px_25px_-4px_rgba(0,0,0,0.25)] border border-slate-200/80 whitespace-nowrap flex items-center gap-1.5">
                      <span className="text-[#08151F]">{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="px-1.5 py-0.2 text-[10px] font-mono font-bold rounded-full bg-[#0284C7]/15 text-[#0284C7]">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* =======================================================================
            FOOTER: PARAMÈTRES, DÉCONNEXION & TOGGLE BUTTON
            - Background color matching container (#08151F)
           ======================================================================= */}
        <div
          className={`shrink-0 border-t border-[#16384C]/80 bg-[#08151F]/90 transition-all duration-300 ${
            sidebarCollapsed
              ? 'flex flex-col items-center gap-2 py-3.5 px-2'
              : 'flex items-center justify-between px-3.5 py-3'
          }`}
        >
          {/* Action icon buttons: Paramètres & Se déconnecter */}
          <div
            className={`flex items-center ${
              sidebarCollapsed ? 'flex-col gap-2' : 'gap-1.5'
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
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer ${
                activeTab === 'parametres'
                  ? 'bg-[#F8FAFC] text-[#08151F] shadow-md shadow-black/20'
                  : 'text-slate-400 hover:text-cyan-300 hover:bg-[#132F42]/70 active:scale-95'
              }`}
              title="Paramètres"
              aria-label="Paramètres"
            >
              <Settings className={`w-5 h-5 ${activeTab === 'parametres' ? 'stroke-[2.2]' : 'stroke-[1.8]'}`} />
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
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 active:scale-95 transition-all duration-200 cursor-pointer"
              title="Se déconnecter"
              aria-label="Se déconnecter"
            >
              <LogOut className="w-5 h-5 stroke-[1.8]" />
            </button>
          </div>

          {/* Bottom toggle button - background color matching container (#08151F / container) */}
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
            className="w-10 h-10 rounded-xl bg-[#08151F] hover:bg-[#132F42] border border-[#16384C] hover:border-cyan-400/50 text-cyan-300 hover:text-white shadow-sm flex items-center justify-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 group focus:outline-hidden focus:ring-2 focus:ring-cyan-400/40 shrink-0"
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
                  <Equal className="w-5 h-5 stroke-[2.8]" />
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
                  <X className="w-5 h-5 stroke-[2.5]" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>
      </aside>

      {/* =========================================================================
          DYNAMIC HOVER TOOLTIP FOR INACTIVE ITEMS IN COLLAPSED RAIL MODE
         ========================================================================= */}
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
              className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-white drop-shadow-[0_2px_4px_rgba(15,23,42,0.08)]"
              aria-hidden="true"
            />
            <div className="bg-white text-slate-800 font-bold text-xs px-3.5 py-1.5 rounded-xl shadow-[0_8px_25px_-4px_rgba(15,23,42,0.12)] border border-slate-200/80 whitespace-nowrap flex items-center gap-2">
              <span className="text-slate-800">
                {hoveredItemId === 'parametres'
                  ? 'Paramètres'
                  : hoveredItemId === 'logout'
                  ? 'Se déconnecter'
                  : sidebarItems.find((i) => i.id === hoveredItemId)?.label}
              </span>
              {hoveredItemId !== 'parametres' &&
                hoveredItemId !== 'logout' &&
                sidebarItems.find((i) => i.id === hoveredItemId)?.badge !== undefined && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-purple-100 text-[#4F2EBD]">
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
