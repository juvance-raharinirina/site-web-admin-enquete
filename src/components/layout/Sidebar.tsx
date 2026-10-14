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
  Megaphone,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';
import { OrionEmblem } from '../common/OrionEmblem';

interface SidebarItem {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
  color: string;
  activeColor: string;
  gradient: string;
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
  const [hoveredRect, setHoveredRect] = useState<DOMRect | null>(null);

  const sidebarRef = useRef<HTMLElement>(null);

  const allSidebarItems: SidebarItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: Monitor,
      color: 'text-blue-600',
      activeColor: 'text-blue-700',
      gradient: 'from-[#1877F2] to-[#0A64E0]',
    },
    {
      id: 'enquetes',
      label: 'Enquêtes terrain',
      icon: ClipboardList,
      badge: stats.totalEnquetes,
      color: 'text-emerald-600',
      activeColor: 'text-emerald-700',
      gradient: 'from-[#10B981] to-[#059669]',
    },
    {
      id: 'questionnaires',
      label: 'Questionnaires',
      icon: ClipboardCheck,
      badge: stats.totalQuestionnaires,
      color: 'text-purple-600',
      activeColor: 'text-purple-700',
      gradient: 'from-[#8B5CF6] to-[#7C3AED]',
    },
    {
      id: 'annonces',
      label: 'Annonces',
      icon: Megaphone,
      badge: stats.unreadAnnonces > 0 ? stats.unreadAnnonces : undefined,
      color: 'text-amber-600',
      activeColor: 'text-amber-700',
      gradient: 'from-[#F59E0B] to-[#D97706]',
    },
    {
      id: 'synchronisation',
      label: 'Synchronisation',
      icon: RefreshCw,
      badge: stats.nonSynchronisees > 0 ? stats.nonSynchronisees : undefined,
      color: 'text-cyan-600',
      activeColor: 'text-cyan-700',
      gradient: 'from-[#06B6D4] to-[#0891B2]',
    },
    {
      id: 'utilisateurs',
      label: 'Utilisateurs',
      icon: Users,
      badge: stats.totalUsers,
      adminOnly: true,
      color: 'text-indigo-600',
      activeColor: 'text-indigo-700',
      gradient: 'from-[#2563EB] to-[#1D4ED8]',
    },
    {
      id: 'rapports',
      label: 'Rapports & Stats',
      icon: FileBarChart,
      color: 'text-rose-600',
      activeColor: 'text-rose-700',
      gradient: 'from-[#EC4899] to-[#DB2777]',
    },
    {
      id: 'doublons',
      label: 'Doublons détectés',
      icon: AlertTriangle,
      badge: stats.doublonsDetectes > 0 ? stats.doublonsDetectes : undefined,
      color: 'text-amber-600',
      activeColor: 'text-amber-700',
      gradient: 'from-[#F59E0B] to-[#D97706]',
    },
  ];

  const sidebarItems = allSidebarItems.filter((item) => !item.adminOnly || isAdmin);

  const isItemActive = (item: SidebarItem) => {
    return activeTab === item.id;
  };

  const handleItemClick = (item: SidebarItem) => {
    setActiveTab(item.id);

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
        className={`fixed top-0 bottom-0 left-0 z-40 select-none flex flex-col bg-white dark:bg-[#18181B] border-r border-stone-200/80 dark:border-stone-800 shadow-[1px_0_4px_0_rgba(0,0,0,0.03)]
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
            - Background: Pure White / Dark Slate with subtle bottom border
            - Multi-layered organic curved dynamic blue gradient waves
            - Left: Official Orion SARL emblem (star, rings & laurel foliage)
            - Center: Crisp steel-blue vertical divider line
            - Right: Bold "ENQUÊTES DE TERRAIN" with brand kicker & slogan
           ======================================================================= */}
        <div
          className={`relative overflow-hidden shrink-0 transition-all bg-white dark:bg-[#18181B] ${
            sidebarCollapsed
              ? 'p-2 h-16 flex items-center justify-center'
              : 'px-3 py-2 h-16 flex items-center'
          }`}
        >
          {/* Dynamic Corner Curved Waves with authentic Orion deep royal blues */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden"
            viewBox="0 0 275 64"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {/* Top Right Royal Blue Gradient */}
              <linearGradient id="proTopRightGrad" x1="1" y1="0" x2="0.3" y2="1">
                <stop offset="0%" stopColor="#0052CC" stopOpacity="0.95" />
                <stop offset="50%" stopColor="#0066FF" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#0099FF" stopOpacity="1" />
              </linearGradient>
              {/* Bottom Left Deep Blue Gradient */}
              <linearGradient id="proBottomLeftGrad" x1="0" y1="1" x2="0.7" y2="0">
                <stop offset="0%" stopColor="#003D99" stopOpacity="0.95" />
                <stop offset="55%" stopColor="#0052CC" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#0080FF" stopOpacity="1" />
              </linearGradient>
            </defs>

            {/* Top-Right Ambient Translucent Wave */}
            <path
              d="M 160 0 C 190 0, 220 6, 240 22 C 255 36, 268 48, 275 56 L 275 0 Z"
              fill="#0099FF"
              opacity="0.3"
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
              fill="#0052CC"
              opacity="0.25"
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
              /* Collapsed Rail Seal: Pure logo */
              <div className="flex items-center justify-center p-1">
                <OrionEmblem className="w-10 h-8 text-[#0052CC] dark:text-sky-400 transition-transform duration-200 group-hover:scale-110" />
              </div>
            ) : (
              /* Expanded Header Lockup */
              <div className="flex items-center w-full min-w-0">
                {/* 1. Official Orion Emblem */}
                <div className="shrink-0 flex items-center justify-center">
                  <OrionEmblem className="w-10.5 h-8.5 text-[#0052CC] dark:text-sky-400 transition-transform duration-200 group-hover:scale-105" />
                </div>

                {/* 2. Steel-blue vertical divider line */}
                <div
                  className="h-8 w-[1.5px] rounded-full bg-[#0052CC]/25 dark:bg-white/20 mx-2.5 shrink-0"
                  aria-hidden="true"
                />

                {/* 3. Typography Hierarchy */}
                <div className="flex-1 text-left min-w-0 flex flex-col justify-center">
                  {/* Top Brand Kicker */}
                  <div className="flex items-center leading-none">
                    <span className="font-extrabold text-[10.5px] tracking-[0.16em] text-[#0052CC] dark:text-sky-400 uppercase select-none">
                      ORION SARL
                    </span>
                  </div>

                  {/* Main Product Title */}
                  <span className="font-bold text-[13.5px] tracking-tight text-stone-900 dark:text-stone-100 uppercase leading-snug block mt-0.5 truncate font-serif">
                    ENQUÊTES DE TERRAIN
                  </span>
                </div>
              </div>
            )}
          </button>
        </div>

        {/* =======================================================================
            NAVIGATION ITEMS LIST (Clean List with Pill Badges)
            ======================================================================= */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overflow-x-visible pt-8 sm:pt-9 pb-8 flex flex-col space-y-1.5 px-3"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);

            return (
              <div
                key={item.id}
                className={`relative w-full ${
                  sidebarCollapsed ? 'flex justify-center' : ''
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
                  className={`group relative flex items-center cursor-pointer rounded-none transition-all duration-150 active:scale-[0.98] ${
                    sidebarCollapsed
                      ? 'w-11 h-11 justify-center'
                      : 'w-full h-11 justify-between px-3'
                  } ${
                    active
                      ? 'bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 font-bold shadow-2xs rounded-none'
                      : 'bg-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100/70 dark:hover:bg-stone-800/50 rounded-none'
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
                      className={`w-5 h-5 shrink-0 ${active ? 'text-[#1F4E79] dark:text-sky-400' : item.color} transition-transform duration-150 group-hover:scale-105 stroke-[2]`}
                    />

                    {!sidebarCollapsed && (
                      <span
                        className="text-[14px] tracking-tight truncate leading-tight font-sans"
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
                      className={`text-[11px] px-2 py-0.5 rounded-full font-sans font-semibold shrink-0 transition-colors ${
                        active
                          ? 'bg-[#1F4E79] text-white shadow-xs'
                          : 'bg-stone-200/80 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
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

        {/* Sidebar Footer - Small Logout Button aligned to the right */}
        <div className={`shrink-0 py-2.5 px-3 flex items-center ${sidebarCollapsed ? 'justify-center' : 'justify-end'}`}>
          <button
            type="button"
            onClick={() => triggerLogout()}
            className="p-2 text-stone-500 hover:text-rose-600 dark:text-stone-400 dark:hover:text-rose-400 hover:bg-rose-50/80 dark:hover:bg-rose-950/40 rounded-xl transition-all duration-150 cursor-pointer active:scale-95 group relative"
            title="Se déconnecter"
            aria-label="Se déconnecter"
          >
            <LogOut className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
            <span className="sr-only">Se déconnecter</span>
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
              className="w-0 h-0 border-y-[5px] border-y-transparent border-r-[6px] border-r-white dark:border-r-slate-800 drop-shadow-xs"
              aria-hidden="true"
            />
            <div className="bg-white dark:bg-slate-800 text-[#0F172A] dark:text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg shadow-lg border border-[#E2E8F0] dark:border-slate-700 whitespace-nowrap flex items-center gap-2">
              {(() => {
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

