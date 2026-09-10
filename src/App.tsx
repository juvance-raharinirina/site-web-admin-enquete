import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { LoginView } from './components/auth/LoginView';
import { DashboardView } from './components/dashboard/DashboardView';
import { EnquetesView } from './components/enquetes/EnquetesView';
import { QuestionnairesView } from './components/questionnaires/QuestionnairesView';
import { SyncView } from './components/sync/SyncView';
import { UsersView } from './components/utilisateurs/UsersView';
import { RapportsView } from './components/rapports/RapportsView';
import { SettingsView } from './components/settings/SettingsView';
import { EnqueteDetailModal } from './components/enquetes/EnqueteDetailModal';
import { EnqueteFormModal } from './components/enquetes/EnqueteFormModal';
import { AccountCredentialsModal } from './components/auth/AccountCredentialsModal';
import { ToastContainer } from './components/common/ToastContainer';

const AppContent: React.FC = () => {
  const { activeTab, sidebarOpen, isAuthenticated, toasts, dismissToast, isEnqueteur } = useApp();

  if (!isAuthenticated) {
    return (
      <>
        <LoginView />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-[#0F172A] font-sans antialiased">
      {/* Fixed Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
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
          {activeTab === 'utilisateurs' && (!isEnqueteur ? <UsersView /> : <EnquetesView />)}
          {activeTab === 'rapports' && <RapportsView />}
          {activeTab === 'parametres' && <SettingsView />}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <EnqueteDetailModal />
      <EnqueteFormModal />
      <AccountCredentialsModal />

      {/* Global Toasts */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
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
