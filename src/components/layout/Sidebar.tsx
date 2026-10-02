import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Monitor,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  Users,
  FileBarChart,
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';
import { OrionEmblem } from '../common/OrionEmblem';

interface SidebarItem {
  id: NavTab | 'logout';
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
  color: string;
  activeColor: string;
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
    triggerLogout,
  } = useApp();

  // Floating tooltip hover state for collapsed rail mode
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [hoveredFooterLabel, setHoveredFooterLabel] = useState<string | null>(null);
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);

  const sidebarRef = useRef<HTMLElement>(null);

  const allSidebarItems: SidebarItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: Monitor,
      color: 'text-blue-600',
      activeColor: 'text-blue-700',
    },
    {
      id: 'enquetes',
      label: 'Enquêtes terrain',
      icon: ClipboardList,
      badge: stats.totalEnquetes,
      color: 'text-emerald-600',
      activeColor: 'text-emerald-700',
    },
    {
      id: 'questionnaires',
      label: 'Questionnaires',
      icon: ClipboardCheck,
      badge: stats.totalQuestionnaires,
      color: 'text-purple-600',
      activeColor: 'text-purple-700',
    },
    {
      id: 'synchronisation',
      label: 'Synchronisation',
      icon: RefreshCw,
      badge: stats.nonSynchronisees > 0 ? stats.nonSynchronisees : undefined,
      color: 'text-cyan-600',
      activeColor: 'text-cyan-700',
    },
    {
      id: 'utilisateurs',
      label: 'Utilisateurs',
      icon: Users,
      badge: stats.totalUsers,
      adminOnly: true,
      color: 'text-indigo-600',
      activeColor: 'text-indigo-700',
    },
    {
      id: 'rapports',
      label: 'Rapports & Stats',
      icon: FileBarChart,
      color: 'text-rose-600',
      activeColor: 'text-rose-700',
    },
    {
      id: 'doublons',
      label: 'Doublons détectés',
      icon: AlertTriangle,
      badge: stats.doublonsDetectes > 0 ? stats.doublonsDetectes : undefined,
      color: 'text-amber-600',
      activeColor: 'text-amber-700',
    },
  ];

  const sidebarItems = allSidebarItems.filter((item) => !item.adminOnly || isAdmin);

  const isItemActive = (item: SidebarItem) => {
    return activeTab === item.id;
  };

  const handleItemClick = (item: SidebarItem) => {
    if (item.id === 'logout') {
      triggerLogout();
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
          PREMIUM WHITE SIDEBAR WITH BLUE HEADER BANNER
         ========================================================================= */}
      <aside
        ref={sidebarRef}
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 select-none flex flex-col bg-white border-r border-[#E2E8F0] shadow-[1px_0_6px_0_rgba(0,0,0,0.03)]
          transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]
          ${
            sidebarOpen
              ? 'translate-x-0 w-[275px] max-w-[calc(100vw-32px)]'
              : '-translate-x-[calc(100%+32px)] lg:translate-x-0'
          }
          ${
            sidebarCollapsed
              ? 'lg:w-[76px]'
              : 'lg:w-[275px]'
          }
          h-screen
        `}
        style={{ willChange: 'width, transform' }}
        aria-label="Navigation principale"
      >
        {/* =======================================================================
            HEADER: EXECUTIVE PRO REFERENCE BANNER
            - Background: Pure White / Dark Slate 900 with bottom border
            - Multi-layered organic curved dynamic blue gradient waves
            - Left: Official Orion SARL emblem (star, rings & laurel foliage)
            - Center: Crisp soft sky-steel vertical divider line (#93B4D7)
            - Right: Bold "ENQUÊTES DE TERRAIN" with brand kicker & slogan
           ======================================================================= */}
        <div
          className={`relative overflow-hidden shrink-0 transition-all bg-white dark:bg-slate-900 ${
            sidebarCollapsed
              ? 'p-2 h-16 flex items-center justify-center'
              : 'px-3 py-2 h-16 flex items-center'
          }`}
        >
          {/* Dynamic Corner Curved Waves matching reference design */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden"
            viewBox="0 0 275 64"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {/* Top Right Blue Wave Gradient */}
              <linearGradient id="proTopRightGrad" x1="1" y1="0" x2="0.3" y2="1">
                <stop offset="0%" stopColor="#003E9E" />
                <stop offset="45%" stopColor="#0066EE" />
                <stop offset="100%" stopColor="#00A8FF" />
              </linearGradient>
              {/* Bottom Left Blue Wave Gradient */}
              <linearGradient id="proBottomLeftGrad" x1="0" y1="1" x2="0.7" y2="0">
                <stop offset="0%" stopColor="#003585" />
                <stop offset="55%" stopColor="#0060E6" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>
            </defs>

            {/* Top-Right Ambient Translucent Wave */}
            <path
              d="M 160 0 C 190 0, 220 6, 240 22 C 255 36, 268 48, 275 56 L 275 0 Z"
              fill="#38BDF8"
              opacity="0.18"
            />
            {/* Top-Right Primary Dynamic Curved Wave */}
            <path
              d="M 185 0 C 208 0, 228 5, 246 18 C 258 30, 268 42, 275 48 L 275 0 Z"
              fill="url(#proTopRightGrad)"
            />
            {/* Top-Right Wave Specular Highlight */}
            <path
              d="M 185 0 C 208 0, 228 5, 246 18 C 258 30, 268 42, 275 48"
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Bottom-Left Ambient Translucent Wave */}
            <path
              d="M 0 32 C 22 32, 40 40, 56 50 C 65 56, 74 64, 88 64 L 0 64 Z"
              fill="#38BDF8"
              opacity="0.16"
            />
            {/* Bottom-Left Primary Curved Wave */}
            <path
              d="M 0 40 C 16 40, 30 46, 44 54 C 52 58, 60 64, 72 64 L 0 64 Z"
              fill="url(#proBottomLeftGrad)"
            />
            {/* Bottom-Left Wave Specular Highlight */}
            <path
              d="M 0 40 C 16 40, 30 46, 44 54 C 52 58, 60 64, 72 64"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`group relative z-10 cursor-pointer hover:opacity-95 active:scale-[0.99] transition-all flex items-center bg-transparent border-0 outline-hidden select-none w-full ${
              sidebarCollapsed ? 'justify-center' : 'justify-start'
            }`}
            title="Orion SARL - Enquêtes de terrain"
          >
            {sidebarCollapsed ? (
              /* Collapsed Rail Seal: Pure logo without background or border */
              <div className="flex items-center justify-center p-1">
                <OrionEmblem className="w-10 h-8 text-[#003882] dark:text-[#38BDF8] transition-transform duration-200 group-hover:scale-110" />
              </div>
            ) : (
              /* Expanded Header Lockup: Pure logo without background or border */
              <div className="flex items-center w-full min-w-0">
                {/* 1. Official Orion Emblem (pure vector, no background, no border) */}
                <div className="shrink-0 flex items-center justify-center">
                  <OrionEmblem className="w-10.5 h-8.5 text-[#003882] dark:text-[#38BDF8] transition-transform duration-200 group-hover:scale-105" />
                </div>

                {/* 2. Soft sky-steel vertical divider line */}
                <div
                  className="h-8 w-[1.5px] rounded-full bg-gradient-to-b from-[#93B4D7]/15 via-[#93B4D7] to-[#93B4D7]/15 dark:from-slate-700/20 dark:via-slate-500/60 dark:to-slate-700/20 mx-2.5 shrink-0"
                  aria-hidden="true"
                />

                {/* 3. Typography Hierarchy */}
                <div className="flex-1 text-left min-w-0 flex flex-col justify-center">
                  {/* Top Brand Kicker */}
                  <div className="flex items-center gap-1.5 leading-none">
                    <span className="font-extrabold text-[10.5px] tracking-[0.16em] text-[#003882] dark:text-[#60A5FA] uppercase select-none">
                      ORION SARL
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0066EE] dark:bg-sky-400" />
                  </div>

                  {/* Main Product Title */}
                  <span className="font-black text-[13.5px] tracking-tight text-[#002B66] dark:text-white uppercase leading-snug block mt-1 truncate">
                    ENQUÊTES DE TERRAIN
                  </span>
                </div>
              </div>
            )}
          </button>
        </div>

        {/* =======================================================================
            NAVIGATION ITEMS LIST (Well-spaced, rounded buttons with ample breathing room)
            ======================================================================= */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overflow-x-visible pt-7 pb-6 flex flex-col space-y-2.5"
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
                  className={`group relative flex items-center cursor-pointer transition-all duration-150 active:scale-[0.97] rounded-none ${
                    sidebarCollapsed
                      ? 'w-9.5 h-9.5 justify-center'
                      : 'w-full h-9.5 justify-between px-3'
                  } ${
                    active
                      ? 'bg-[#EAF2F8] text-[#1F4E79] font-semibold shadow-xs'
                      : 'bg-transparent text-[#64748B] hover:text-[#1F4E79] hover:bg-[#F6F8FB]'
                  }`}
                  aria-current={active ? 'page' : undefined}
                >
                  {/* Icon & Label */}
                  <div
                    className={`flex items-center min-w-0 ${
                      sidebarCollapsed ? 'justify-center' : 'gap-2.5'
                    }`}
                  >
                    <Icon
                      className={`w-4.5 h-4.5 shrink-0 transition-transform duration-150 ${
                        active
                          ? `${item.activeColor} stroke-[2.2]`
                          : `${item.color} group-hover:scale-105 stroke-[1.85]`
                      }`}
                    />

                    {!sidebarCollapsed && (
                      <span
                        className={`text-[13px] tracking-tight truncate leading-none transition-colors duration-150 ${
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
                    <motion.span
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className={`text-[10.5px] px-1.5 py-0.25 rounded-full font-mono font-bold shrink-0 transition-colors ${
                        active
                          ? 'bg-[#1F4E79] text-white'
                          : 'bg-slate-100 text-[#64748B] border border-slate-200 group-hover:bg-[#EAF2F8] group-hover:text-[#1F4E79]'
                      }`}
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* =======================================================================
            FOOTER SIDEBAR: DECONNECTE
            ======================================================================= */}
        <div className="shrink-0 transition-colors">
          {!sidebarCollapsed ? (
            /* Expanded Sidebar Footer */
            <div className="py-2.5 px-3 flex flex-col items-center justify-center gap-1">
              <div className="flex items-center justify-end w-full px-1">
                <button
                  id="sidebar-footer-logout-btn"
                  type="button"
                  onClick={triggerLogout}
                  className="w-8 h-8 rounded-none text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all duration-150 cursor-pointer flex items-center justify-center"
                  title="Se déconnecter"
                  aria-label="Se déconnecter"
                >
                  <LogOut className="w-4 h-4 transition-transform hover:-translate-x-0.5" />
                </button>
              </div>
            </div>
          ) : (
            /* Collapsed Rail Sidebar Footer */
            <div className="py-2 px-2 flex flex-col items-center justify-center gap-1.5">
              <button
                id="sidebar-footer-logout-collapsed-btn"
                type="button"
                onClick={triggerLogout}
                onMouseEnter={(e) => {
                  if (window.innerWidth >= 1024) {
                    setHoveredFooterLabel('Déconnexion');
                    setHoveredRect(e.currentTarget.getBoundingClientRect());
                  }
                }}
                onMouseLeave={() => {
                  setHoveredFooterLabel(null);
                  setHoveredRect(null);
                }}
                className="w-8 h-8 flex items-center justify-center rounded-none text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer"
                title="Se déconnecter"
                aria-label="Se déconnecter"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Floating Hover Tooltip for Inactive Items in Collapsed Rail Mode */}
      <AnimatePresence>
        {sidebarCollapsed && (hoveredItemId || hoveredFooterLabel) && hoveredRect && (
          <motion.div
            key={`tooltip-${hoveredItemId || hoveredFooterLabel}`}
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
              className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-white dark:border-r-slate-800 drop-shadow-xs"
              aria-hidden="true"
            />
            <div className="bg-white dark:bg-slate-800 text-[#0F172A] dark:text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-lg border border-[#E2E8F0] dark:border-slate-700 whitespace-nowrap flex items-center gap-2">
              {hoveredFooterLabel ? (
                <span className="text-rose-600 font-medium">{hoveredFooterLabel}</span>
              ) : (() => {
                const currentHovered = sidebarItems.find((i) => i.id === hoveredItemId);
                if (!currentHovered) return null;
                const HoverIcon = currentHovered.icon;
                return (
                  <>
                    <HoverIcon className={`w-3.5 h-3.5 ${currentHovered.color} shrink-0`} />
                    <span>{currentHovered.label}</span>
                    {currentHovered.badge !== undefined && (
                      <span className="w-5 h-5 rounded-full bg-slate-100 text-[#475569] font-mono text-[10px] flex items-center justify-center font-bold">
                        {currentHovered.badge}
                      </span>
                    )}
                  </>
                );
              })()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

