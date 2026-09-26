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
import orionSarlLogo from '../../assets/images/orion_sarl_logo.svg';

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
            HEADER: PRO REFERENCE BANNER MATCHING pro.png
            - Background: Pure White (#FFFFFF)
            - Top-Right & Bottom-Left: Dynamic blue curved gradient waves
            - Left: Orion SARL deep royal navy insignia (#003882)
            - Center: Crisp soft sky-steel vertical divider line (#93B4D7)
            - Right: Bold "ENQUÊTES DE TERRAIN" (#002B66)
            - Subtitle: "Collecter  •  Analyser  •  Agir" (#4C729E)
           ======================================================================= */}
        <div
          className={`relative overflow-hidden shrink-0 transition-all rounded-none bg-white ${
            sidebarCollapsed ? 'p-2' : 'px-3 py-3.5'
          }`}
        >
          {/* Dynamic Corner Curved Waves matching pro.png */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden"
            viewBox="0 0 275 80"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              {/* Top Right Blue Wave Gradient */}
              <linearGradient id="proTopRightGrad" x1="1" y1="0" x2="0.55" y2="0.95">
                <stop offset="0%" stopColor="#0046B8" />
                <stop offset="45%" stopColor="#0066EE" />
                <stop offset="100%" stopColor="#00A3FF" />
              </linearGradient>
              {/* Bottom Left Blue Wave Gradient */}
              <linearGradient id="proBottomLeftGrad" x1="0" y1="1" x2="0.55" y2="0.25">
                <stop offset="0%" stopColor="#004CBF" />
                <stop offset="55%" stopColor="#006CEF" />
                <stop offset="100%" stopColor="#00A3FF" />
              </linearGradient>
            </defs>

            {/* Top-Right Corner Blue Wave matching pro.png */}
            <path
              d="M 180 0 C 210 4, 245 18, 275 58 L 275 0 Z"
              fill="url(#proTopRightGrad)"
            />

            {/* Bottom-Left Corner Blue Wave matching pro.png */}
            <path
              d="M 0 46 C 14 58, 30 68, 58 80 L 0 80 Z"
              fill="url(#proBottomLeftGrad)"
            />
          </svg>

          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`group relative z-10 cursor-pointer hover:opacity-95 active:scale-[0.99] transition-all flex items-center bg-transparent border-0 outline-hidden select-none w-full rounded-none ${
              sidebarCollapsed ? 'justify-center py-1' : 'justify-between gap-1.5'
            }`}
            title="Orion SARL - Enquêtes de terrain"
          >
            {/* Deep Navy Orion SARL Logo on Left */}
            <div className="shrink-0 flex items-center justify-center">
              <img
                src={orionSarlLogo}
                alt="ORION SARL"
                className={`object-contain transition-transform duration-200 select-none ${
                  sidebarCollapsed
                    ? 'h-10 w-auto max-w-[48px] group-hover:scale-105'
                    : 'h-13 sm:h-14 w-auto max-w-[56px] group-hover:scale-102'
                }`}
              />
            </div>

            {!sidebarCollapsed && (
              <div className="flex-1 text-left min-w-0 pl-1">
                <span className="font-extrabold text-[14px] sm:text-[14.5px] tracking-tight text-[#002B66] uppercase leading-snug block">
                  ENQUÊTES DE TERRAIN
                </span>
              </div>
            )}
          </button>
        </div>

        {/* =======================================================================
            NAVIGATION ITEMS LIST (Original untouched button styling)
            ======================================================================= */}
        <nav
          id="sidebar-nav"
          className="flex-1 overflow-y-auto overflow-x-visible pt-5 pb-6 flex flex-col space-y-2.5"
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
                      ? 'w-11 h-11 justify-center'
                      : 'w-full h-11 justify-between px-3.5'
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
                      sidebarCollapsed ? 'justify-center' : 'gap-3'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 shrink-0 transition-transform duration-150 ${
                        active
                          ? `${item.activeColor} stroke-[2.2]`
                          : `${item.color} group-hover:scale-110 stroke-[1.85]`
                      }`}
                    />

                    {!sidebarCollapsed && (
                      <span
                        className={`text-[13.5px] tracking-tight truncate leading-none transition-colors duration-150 ${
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
                      className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-bold shrink-0 transition-colors ${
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

