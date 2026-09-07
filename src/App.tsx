import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { LoginView } from './components/auth/LoginView';
import { DashboardView } from './components/dashboard/DashboardView';
import { EnquetesView } from './components/enquetes/EnquetesView';
import { QuestionnairesView } from './components/questionnaires/QuestionnairesView';
import { SyncView } from './components/sync/SyncView';
import { DoublonsView } from './components/doublons/DoublonsView';
import { UsersView } from './components/utilisateurs/UsersView';
import { DevicesView } from './components/devices/DevicesView';
import { RapportsView } from './components/rapports/RapportsView';
import { DatabaseSchemaView } from './components/schema/DatabaseSchemaView';
import { SettingsView } from './components/settings/SettingsView';
import { EnqueteDetailModal } from './components/enquetes/EnqueteDetailModal';
import { EnqueteFormModal } from './components/enquetes/EnqueteFormModal';
import { AccountCredentialsModal } from './components/auth/AccountCredentialsModal';

const AppContent: React.FC = () => {
  const { activeTab, sidebarOpen, isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <LoginView />;
  }

  return (
    <div className="min-h-screen bg-[#f5f7fa] flex text-[#0f172a] font-sans antialiased">
      {/* Fixed Left Sidebar (260px width as specified in CSS) */}
      <Sidebar />

      {/* Main Content Area (offset by the fixed sidebar) */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          sidebarOpen ? 'lg:pl-[260px]' : 'lg:pl-20'
        } main-panel-custom`}
      >
        {/* Topbar */}
        <Topbar />

        {/* Dynamic Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'enquetes' && <EnquetesView />}
          {activeTab === 'questionnaires' && <QuestionnairesView />}
          {activeTab === 'synchronisation' && <SyncView />}
          {activeTab === 'doublons' && <DoublonsView />}
          {activeTab === 'utilisateurs' && <UsersView />}
          {activeTab === 'devices' && <DevicesView />}
          {activeTab === 'rapports' && <RapportsView />}
          {activeTab === 'schema' && <DatabaseSchemaView />}
          {activeTab === 'parametres' && <SettingsView />}
        </main>
      </div>

      {/* Global Modals */}
      <EnqueteDetailModal />
      <EnqueteFormModal />
      <AccountCredentialsModal />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
