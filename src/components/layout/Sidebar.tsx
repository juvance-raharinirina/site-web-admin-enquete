import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  Users,
  FileBarChart,
  X,
  Shield,
  UserCheck,
  LogOut,
  ChevronRight,
  Database,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { NavTab } from '../../types';

interface MenuItem {
  id: NavTab;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  adminOnly?: boolean;
}

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    sidebarOpen,
    setSidebarOpen,
    stats,
    currentRole,
    setCurrentRole,
    isAdmin,
    setIsAuthenticated,
    showToast,
  } = useApp();

  const allMenuItems: MenuItem[] = [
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
  ];

  // Filter based on active role
  const menuItems = allMenuItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          id="sidebar-mobile-backdrop"
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Sidebar */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-50 h-screen transition-all duration-300 flex flex-col bg-[#0F172A] text-slate-100 border-r border-slate-800 shadow-xl select-none ${
          sidebarOpen ? 'w-[260px] p-4' : '-translate-x-full lg:translate-x-0 lg:w-20 p-3'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800/80 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#1F4E79] border border-blue-400/30 flex items-center justify-center text-white font-bold tracking-tight shadow-xs shrink-0">
              EM
            </div>
            {sidebarOpen && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h1 className="font-bold text-sm text-white tracking-tight truncate">Enquêtes MG</h1>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <p className="text-[11px] text-slate-400 truncate">Système National Terrain</p>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button
              id="sidebar-close-btn"
              onClick={() => setSidebarOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-white lg:hidden cursor-pointer"
              aria-label="Fermer le menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Menu */}
        <nav id="sidebar-nav" className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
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
                className={`w-full flex items-center rounded-xl transition-all duration-150 cursor-pointer ${
                  sidebarOpen ? 'px-3.5 py-2.5 justify-between' : 'p-2.5 justify-center'
                } ${
                  isActive
                    ? 'bg-[#1F4E79] text-white font-semibold shadow-xs'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  {sidebarOpen && <span className="text-xs truncate">{item.label}</span>}
                </div>
                {sidebarOpen && item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 text-[11px] rounded-full font-mono font-medium ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="pt-3 mt-2 border-t border-slate-800/80 shrink-0">
          {sidebarOpen ? (
            <div className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-white text-xs truncate">
                  {isAdmin ? 'Admin Central' : 'Enquêteur Terrain'}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <Database className="w-3 h-3 text-emerald-400" />
                  <span>Supabase Live</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAuthenticated(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                title="Se déconnecter"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsAuthenticated(false)}
              className="w-full py-2 flex justify-center text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Se déconnecter"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
