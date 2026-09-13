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
            HEADER: LOGO ORION & TITRE
           ======================================================================= */}
        <div
          className={`pt-4 pb-3 flex items-center shrink-0 transition-all ${
            sidebarCollapsed ? 'justify-center px-2' : 'px-4 gap-3'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className="w-10 h-10 shrink-0 cursor-pointer hover:scale-105 active:scale-95 transition-transform flex items-center justify-center filter drop-shadow-sm group bg-transparent border-0 outline-hidden"
            title="Orion - Tableau de bord"
          >
            <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              <defs>
                <linearGradient id="sbOrionPlanetGrad" x1="30" y1="20" x2="170" y2="160" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00E5FF" />
                  <stop offset="28%" stopColor="#00B0FF" />
                  <stop offset="60%" stopColor="#3D5AFE" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>

                <linearGradient id="sbOrionOrbitFront" x1="15" y1="130" x2="185" y2="50" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#00B0FF" />
                  <stop offset="35%" stopColor="#00E5FF" />
                  <stop offset="75%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>

                <linearGradient id="sbOrionOrbitBack" x1="30" y1="90" x2="170" y2="55" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0369A1" />
                  <stop offset="50%" stopColor="#0284C7" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>

                <radialGradient id="sbStarGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#00E5FF" stopOpacity="1" />
                  <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Back Part of Orbit Ring (behind the planet) */}
              <path
                d="M 22 108 C 24 86, 56 64, 108 55 C 140 49, 168 53, 178 58"
                stroke="url(#sbOrionOrbitBack)"
                strokeWidth="7"
                strokeLinecap="round"
                opacity="0.9"
              />

              {/* Main Planet Sphere 'O' */}
              <path
                d="M 100 28 C 60.2 28, 28 60.2, 28 100 C 28 139.8, 60.2 172, 100 172 C 139.8 172, 172 139.8, 172 100 C 172 60.2, 139.8 28, 100 28 Z M 100 62 C 121 62, 138 79, 138 100 C 138 121, 121 138, 100 138 C 79 138, 62 121, 62 100 C 62 79, 79 62, 100 62 Z"
                fill="url(#sbOrionPlanetGrad)"
              />

              {/* Top-left Planet Light Reflection */}
              <path
                d="M 46 64 C 58 42, 80 34, 100 34 C 76 40, 56 58, 50 82 C 47 75, 46 70, 46 64 Z"
                fill="#FFFFFF"
                fillOpacity="0.45"
              />

              {/* Front Part of Orbit Ring (wrapping prominently in front of the planet) */}
              <path
                d="M 18 108 C 16 118, 26 126, 48 129 C 84 133, 136 112, 180 62 C 185 57, 183 52, 176 52 C 168 52, 126 84, 82 110 C 46 130, 22 122, 18 108 Z"
                fill="url(#sbOrionOrbitFront)"
                stroke="#0284C7"
                strokeWidth="1.5"
              />
              {/* Inner highlight line on front orbit */}
              <path
                d="M 22 112 C 44 127, 98 121, 174 58"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.95"
              />

              {/* Sparkling 4-point Diamond Star on the Orbit tip */}
              <g transform="translate(176, 54)">
                <circle cx="0" cy="0" r="14" fill="url(#sbStarGlow)" opacity="0.75" />
                <path
                  d="M 0 -17 Q 1.8 -2, 17 0 Q 1.8 2, 0 17 Q -1.8 2, -17 0 Q -1.8 -2, 0 -17 Z"
                  fill="#00E5FF"
                />
                <path
                  d="M 0 -12 Q 1.2 -1.5, 12 0 Q 1.2 1.5, 0 12 Q -1.2 1.5, -12 0 Q -1.2 -1.5, 0 -12 Z"
                  fill="#FFFFFF"
                />
              </g>
            </svg>
          </button>

          {!sidebarCollapsed && (
            <div className="min-w-0 flex-1 flex flex-col justify-center">
              <h1 className="font-bold text-slate-900 text-base tracking-tight truncate leading-tight">
                Orion
              </h1>
              <p className="text-[11px] text-slate-500 truncate leading-tight mt-0.5 font-medium">
                Enquêtes de Terrain
              </p>
            </div>
          )}
        </div>

        {/* =======================================================================
            NAVIGATION ITEMS LIST (Positionné harmonieusement avec espace confortable)
            - Menu normal: #64748B
            - Menu actif: #EAF2F8 + #1F4E79
           ======================================================================= */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overflow-x-visible pt-7 pb-6 flex flex-col space-y-2"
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
                {sidebarItems.find((i) => i.id === hoveredItemId)?.label}
              </span>
              {sidebarItems.find((i) => i.id === hoveredItemId)?.badge !== undefined && (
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
