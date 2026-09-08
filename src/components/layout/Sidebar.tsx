import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  Users,
  FileBarChart,
  ShieldCheck,
  Database,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';

interface MenuItem {
  id: NavTab;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    sidebarOpen,
    setSidebarOpen,
    stats,
    isSupabaseConnected,
  } = useApp();

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Tableau de bord',
      icon: LayoutDashboard,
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
      label: 'Synchronisations',
      icon: RefreshCw,
      badge: stats.nonSynchronisees > 0 ? stats.nonSynchronisees : undefined,
    },
    {
      id: 'utilisateurs',
      label: 'Utilisateurs',
      icon: Users,
      badge: stats.totalUsers,
    },
    {
      id: 'rapports',
      label: 'Rapports & Stats',
      icon: FileBarChart,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          id="sidebar-mobile-backdrop"
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Sidebar */}
      <aside
        id="app-sidebar"
        className={`sidebar-custom fixed top-0 bottom-0 left-0 z-50 h-screen transition-all duration-300 flex flex-col p-4 border-r border-slate-800 ${
          sidebarOpen
            ? 'w-[260px] translate-x-0'
            : '-translate-x-full lg:translate-x-0 lg:w-20'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between shrink-0 pb-4 border-b border-slate-800/80">
          <div className="sidebar-brand p-0">
            <div className="brand-mark shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <strong className="block text-sm font-bold leading-tight truncate text-white">
                  Enquêtes Terrain
                </strong>
                <p className="eyebrow text-[10px] text-emerald-400 font-semibold tracking-wider">
                  COLLECTE & SYNC
                </p>
              </div>
            )}
          </div>

          {/* Close button on mobile */}
          <button
            id="sidebar-close-mobile-btn"
            onClick={() => setSidebarOpen(false)}
            className="p-1 rounded-md text-slate-400 hover:text-white lg:hidden cursor-pointer"
            aria-label="Fermer le menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Menu */}
        <nav
          id="sidebar-nav"
          className="nav-menu mt-6 flex-1 overflow-y-auto overflow-x-hidden space-y-1.5"
          aria-label="Navigation principale"
        >
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={`nav-item-custom w-full flex items-center ${
                  sidebarOpen ? 'justify-between' : 'justify-center'
                } ${isActive ? 'active' : ''}`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-5 h-5 shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </div>

                {sidebarOpen && item.badge !== undefined && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-mono font-bold shrink-0 ml-2 ${
                      isActive
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Live Supabase Connection Badge at Footer */}
        {sidebarOpen ? (
          <div className="mt-auto pt-3 border-t border-slate-800/80">
            <div className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-2.5">
              <div className="relative flex items-center justify-center">
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    isSupabaseConnected ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {isSupabaseConnected && (
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute inset-0 opacity-75" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-200 truncate">
                    Supabase Cloud
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">
                    {isSupabaseConnected ? 'LIVE' : 'SYNC'}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 truncate">
                  PostgreSQL v15
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-auto pt-3 border-t border-slate-800/80 flex justify-center">
            <div
              className={`w-3 h-3 rounded-full ${
                isSupabaseConnected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
              title="Supabase PostgreSQL"
            />
          </div>
        )}
      </aside>
    </>
  );
};
