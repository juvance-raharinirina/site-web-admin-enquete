import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { LoginView } from './components/auth/LoginView';
import { DashboardView } from './components/dashboard/DashboardView';
import { EnquetesView } from './components/enquetes/EnquetesView';
import { QuestionnairesView } from './components/questionnaires/QuestionnairesView';
import { AnnoncesView } from './components/annonces/AnnoncesView';
import { UrgentAnnonceBanner } from './components/annonces/UrgentAnnonceBanner';
import { SyncView } from './components/sync/SyncView';
import { UsersView } from './components/utilisateurs/UsersView';
import { RapportsView } from './components/rapports/RapportsView';
import { SettingsView } from './components/settings/SettingsView';
import { DoublonsView } from './components/doublons/DoublonsView';
import { SchemaView } from './components/schema/SchemaView';
import { EnqueteDetailModal } from './components/enquetes/EnqueteDetailModal';
import { EnqueteFormModal } from './components/enquetes/EnqueteFormModal';
import { AccountCredentialsModal } from './components/auth/AccountCredentialsModal';
import { LogoutConfirmModal } from './components/auth/LogoutConfirmModal';
import { LogoutTransition } from './components/auth/LogoutTransition';
import { SslSecurityModal } from './components/security/SslSecurityModal';
import { ToastContainer } from './components/common/ToastContainer';
import { pageVariants, authPageVariants, appLayoutContainerVariants } from './utils/motionVariants';
import appWaveBg from './assets/images/app_wave_bg.png';

const AppContent: React.FC = () => {
  const {
    activeTab,
    sidebarCollapsed,
    isAuthenticated,
    toasts,
    dismissToast,
    isEnqueteur,
  } = useApp();

  return (
    <>
      <AnimatePresence mode="wait">
        {!isAuthenticated ? (
          <motion.div
            key="auth-view"
            variants={authPageVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="w-full min-h-screen"
          >
            <LoginView />
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
          </motion.div>
        ) : (
          <motion.div
            key="app-main"
            variants={appLayoutContainerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="min-h-screen flex text-stone-900 dark:text-stone-100 font-sans antialiased relative bg-[#F4F8FD] dark:bg-[#121212]"
          >
            {/* Floating Collapsible Sidebar with Icon Rail */}
            <Sidebar />

            {/* Main Content Area with translucent overlay so fluid waves are visible */}
            <div
              className={`flex-1 flex flex-col min-w-0 bg-transparent dark:bg-[#141517]/85 backdrop-blur-[0.5px] transition-[padding] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] main-panel-custom ${
                sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
              }`}
            >
              {/* Topbar */}
              <Topbar />

              {/* Dynamic Page Content with consistent page transitions */}
              <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
                {activeTab !== 'annonces' && activeTab !== 'dashboard' && <UrgentAnnonceBanner />}
                <AnimatePresence mode="wait">
                  {activeTab === 'dashboard' && (
                    <motion.div
                      key="dashboard"
                      {...pageVariants.statistiques}
                    >
                      <DashboardView />
                    </motion.div>
                  )}

                  {activeTab === 'enquetes' && (
                    <motion.div
                      key="enquetes"
                      {...pageVariants.enquetes}
                    >
                      <EnquetesView />
                    </motion.div>
                  )}

                  {activeTab === 'questionnaires' && (
                    <motion.div
                      key="questionnaires"
                      {...pageVariants.questionnaires}
                    >
                      <QuestionnairesView />
                    </motion.div>
                  )}

                  {activeTab === 'annonces' && (
                    <motion.div
                      key="annonces"
                      {...pageVariants.questionnaires}
                    >
                      <AnnoncesView />
                    </motion.div>
                  )}

                  {activeTab === 'synchronisation' && (
                    <motion.div
                      key="synchronisation"
                      {...pageVariants.synchronisation}
                    >
                      <SyncView />
                    </motion.div>
                  )}

                  {activeTab === 'utilisateurs' && (
                    <motion.div
                      key="utilisateurs"
                      {...pageVariants.utilisateurs}
                    >
                      {!isEnqueteur ? <UsersView /> : <EnquetesView />}
                    </motion.div>
                  )}

                  {activeTab === 'rapports' && (
                    <motion.div
                      key="rapports"
                      {...pageVariants.statistiques}
                    >
                      <RapportsView />
                    </motion.div>
                  )}

                  {activeTab === 'doublons' && (
                    <motion.div
                      key="doublons"
                      {...pageVariants.doublons}
                    >
                      <DoublonsView />
                    </motion.div>
                  )}

                  {activeTab === 'schema' && (
                    <motion.div
                      key="schema"
                      {...pageVariants.parametres}
                    >
                      <SchemaView />
                    </motion.div>
                  )}

                  {activeTab === 'parametres' && (
                    <motion.div
                      key="parametres"
                      {...pageVariants.parametres}
                    >
                      <SettingsView />
                    </motion.div>
                  )}
                </AnimatePresence>
              </main>

              {/* Application Footer - Aligned to the right */}
              <footer className="mt-auto py-3 px-6 sm:px-8 text-right text-xs text-[#65676B] dark:text-[#B0B3B8] select-none font-medium tracking-wide">
                v1.0.0 • © 2026
              </footer>
            </div>

            {/* Global Modals & Drawers */}
            <EnqueteDetailModal />
            <EnqueteFormModal />
            <AccountCredentialsModal />
            <LogoutConfirmModal />
            <SslSecurityModal />

            {/* Global Toasts */}
            <ToastContainer toasts={toasts} onDismiss={dismissToast} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Pro Logout Transition */}
      <LogoutTransition />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
