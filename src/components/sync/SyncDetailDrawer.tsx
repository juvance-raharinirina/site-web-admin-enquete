import React, { useState, useEffect } from 'react';
import {
  X,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Smartphone,
  Server,
  Copy,
  Check,
  ExternalLink,
  FileText,
  User,
  Calendar,
  Shield,
  ChevronLeft,
  ChevronRight,
  Hash,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SyncLog, Enquete } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

interface SyncDetailDrawerProps {
  log: SyncLog | null;
  isOpen: boolean;
  onClose: () => void;
  onRetry: (logId: string) => Promise<void>;
  isRetrying?: boolean;
  matchingEnquete?: Enquete | null;
  onViewEnquete?: (enquete: Enquete) => void;
  apiEndpoint: string;
  allLogs?: SyncLog[];
  onSelectLog?: (log: SyncLog) => void;
}

export const SyncDetailDrawer: React.FC<SyncDetailDrawerProps> = ({
  log,
  isOpen,
  onClose,
  onRetry,
  isRetrying = false,
  matchingEnquete,
  onViewEnquete,
  apiEndpoint,
  allLogs = [],
  onSelectLog,
}) => {
  const [copiedId, setCopiedId] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Lock background body scroll when drawer is open
  useEffect(() => {
    if (isOpen && log) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen, log]);

  // Index of current log in list
  const currentIndex = log ? allLogs.findIndex((l) => l.id === log.id) : -1;
  const totalCount = allLogs.length;

  const handlePrev = () => {
    if (totalCount === 0 || !onSelectLog) return;
    if (currentIndex > 0) {
      onSelectLog(allLogs[currentIndex - 1]);
    } else if (currentIndex === 0) {
      onSelectLog(allLogs[totalCount - 1]);
    }
  };

  const handleNext = () => {
    if (totalCount === 0 || !onSelectLog) return;
    if (currentIndex < totalCount - 1) {
      onSelectLog(allLogs[currentIndex + 1]);
    } else if (currentIndex === totalCount - 1) {
      onSelectLog(allLogs[0]);
    }
  };

  // Keyboard navigation & escape key
  useEffect(() => {
    if (!isOpen || !log) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, log, currentIndex, totalCount]);

  const handleCopyId = () => {
    if (!log) return;
    navigator.clipboard.writeText(log.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyMsg = () => {
    if (!log) return;
    navigator.clipboard.writeText(log.message);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
  };

  const drawerMenuItems: ActionMenuItem[] = log
    ? [
        ...(log.status !== 'SUCCESS'
          ? [
              {
                label: isRetrying ? 'Relance en cours...' : 'Relancer cette transmission',
                icon: <RotateCw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />,
                onClick: () => onRetry(log.id),
                variant: 'success' as const,
              },
            ]
          : []),
        ...(matchingEnquete && onViewEnquete
          ? [
              {
                label: 'Consulter la fiche enquête',
                icon: <ExternalLink className="w-4 h-4" />,
                onClick: () => {
                  onClose();
                  onViewEnquete(matchingEnquete);
                },
                dividerBefore: log.status !== 'SUCCESS',
              },
            ]
          : []),
        {
          label: 'Copier l’identifiant',
          icon: <Copy className="w-4 h-4" />,
          onClick: handleCopyId,
          dividerBefore: log.status === 'SUCCESS' && !matchingEnquete,
        },
        {
          label: 'Copier le message serveur',
          icon: <FileText className="w-4 h-4" />,
          onClick: handleCopyMsg,
        },
      ]
    : [];

  return (
    <AnimatePresence>
      {isOpen && log && (
        <div id="sync-detail-drawer-container" className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop overlay with smooth fade in/out */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs cursor-pointer"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Right-side slide-over drawer panel with spring physics animation */}
          <motion.div
            initial={{ x: '100%', opacity: 0.95 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.9 }}
            transition={{
              type: 'spring',
              damping: 32,
              stiffness: 320,
              mass: 0.85,
            }}
            className="fixed inset-y-0 right-0 w-full sm:w-[560px] md:w-[640px] lg:w-[720px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Drawer Top Header - Matching EnqueteDetailModal */}
            <div className="p-5 sm:p-6 pb-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-lg sm:text-xl tracking-tight">
                      {log.id}
                    </span>
                    <button
                      id="sync-drawer-copy-id-btn"
                      onClick={handleCopyId}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
                      title="Copier l'identifiant"
                      aria-label="Copier l'identifiant"
                    >
                      {copiedId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    Détail de l’événement de synchronisation • {log.action}
                  </p>
                </div>
              </div>

              {/* Navigation between events, Action Menu ⋮ & Close */}
              <div className="flex items-center gap-2 shrink-0">
                {totalCount > 1 && onSelectLog && (
                  <div className="flex items-center gap-1 mr-1">
                    <button
                      id="sync-drawer-prev-btn"
                      onClick={handlePrev}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer active:scale-95"
                      title="Événement précédent (Flèche gauche)"
                      aria-label="Événement précédent"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[11px] font-mono font-bold text-slate-500 px-1 select-none">
                      {currentIndex + 1}/{totalCount}
                    </span>
                    <button
                      id="sync-drawer-next-btn"
                      onClick={handleNext}
                      className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer active:scale-95"
                      title="Événement suivant (Flèche droite)"
                      aria-label="Événement suivant"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* Three-dots (⋮) Menu */}
                <ActionMenu
                  id="sync-drawer-action-menu"
                  items={drawerMenuItems}
                  align="right"
                  label="Actions sur cet événement"
                />

                {/* Close Drawer Button */}
                <button
                  id="sync-drawer-close-btn"
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer active:scale-95"
                  title="Fermer (Échap)"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Subtle separator */}
            <div className="h-px bg-stone-100 mx-6 shrink-0" />

            {/* Drawer Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="space-y-6"
              >
                {/* Transmission Status Banner */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200/80">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-3 h-3 rounded-full shrink-0 ${
                        log.status === 'SUCCESS'
                          ? 'bg-emerald-500 ring-4 ring-emerald-100'
                          : log.status === 'PENDING'
                          ? 'bg-amber-500 ring-4 ring-amber-100'
                          : 'bg-rose-500 ring-4 ring-rose-100'
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-400">
                          Statut de transmission
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                            log.status === 'SUCCESS'
                              ? 'bg-emerald-100 text-emerald-800'
                              : log.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {log.status === 'SUCCESS'
                            ? 'Succès de transmission'
                            : log.status === 'PENDING'
                            ? 'En attente dans la file'
                            : 'Échec de transmission'}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        {log.status === 'SUCCESS'
                          ? 'Paquet de données validé et acquitté par le serveur central.'
                          : log.status === 'PENDING'
                          ? 'En cours de traitement ou en file d’attente locale.'
                          : 'Interruption ou erreur de validation réseau lors du dernier envoi.'}
                      </p>
                    </div>
                  </div>

                  {log.status !== 'SUCCESS' && (
                    <button
                      id="sync-drawer-banner-retry-btn"
                      onClick={() => onRetry(log.id)}
                      disabled={isRetrying}
                      className="text-xs font-bold text-stone-900 bg-white hover:bg-stone-100 border border-stone-300 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 active:scale-95 disabled:opacity-50"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
                      <span>{isRetrying ? 'En cours...' : 'Relancer'}</span>
                    </button>
                  )}
                </div>

                {/* Section 1: Enquête associée */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2">
                      <FileText className="w-4 h-4 text-stone-700" />
                      <span>Enquête associée</span>
                    </h4>
                    {matchingEnquete && onViewEnquete && (
                      <button
                        id="sync-drawer-view-enquete-link"
                        onClick={() => {
                          onClose();
                          onViewEnquete(matchingEnquete);
                        }}
                        className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Voir la fiche</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                        Identifiant Enquête
                      </span>
                      <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                        {log.enquete_id}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                        Répondant / Sujet
                      </span>
                      <p className="text-sm font-semibold text-stone-900 mt-0.5">
                        {log.enquete_nom || 'Non spécifié'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-stone-100" />

                {/* Section 2: Agent enquêteur & Terminal */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2">
                    <User className="w-4 h-4 text-stone-700" />
                    <span>Agent enquêteur & Terminal mobile</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center shrink-0 mt-0.5 text-stone-600">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                          Agent enquêteur
                        </span>
                        <p className="text-sm font-bold text-stone-900 mt-0.5">
                          {log.enqueteur_nom}
                        </p>
                        <p className="text-xs font-mono text-stone-500 mt-0.5">
                          ID: {log.enqueteur_id}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center shrink-0 mt-0.5 text-stone-600">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                          Terminal mobile
                        </span>
                        <p className="text-sm font-bold text-stone-900 mt-0.5 font-mono">
                          {log.device_name}
                        </p>
                        <p className="text-xs font-mono text-stone-500 mt-0.5">
                          Device: {log.device_id}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-stone-100" />

                {/* Section 3: Détails techniques */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2">
                    <Shield className="w-4 h-4 text-stone-700" />
                    <span>Paramètres techniques</span>
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                        Action
                      </span>
                      <p className="text-xs font-mono font-bold text-stone-900 mt-1 inline-block px-2 py-0.5 bg-stone-100 rounded">
                        {log.action}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                        Tentatives
                      </span>
                      <p className="text-sm font-mono font-bold text-stone-900 mt-1">
                        {log.retry_count} / 3
                      </p>
                    </div>

                    <div className="col-span-2">
                      <span className="text-[11px] font-medium text-stone-400 uppercase tracking-wider block">
                        Date de synchronisation
                      </span>
                      <p className="text-sm font-mono text-stone-800 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-stone-400" />
                        <span>{log.synced_at}</span>
                      </p>
                    </div>
                  </div>

                  {/* API Gateway */}
                  <div className="p-3 rounded-lg bg-stone-100/70 border border-stone-200 text-stone-700 text-xs flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Server className="w-4 h-4 text-stone-500 shrink-0" />
                      <span className="text-stone-500 text-[11px] shrink-0">Passerelle API :</span>
                      <code className="font-mono font-semibold text-stone-900 truncate">
                        {apiEndpoint}
                      </code>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 shrink-0">
                      HTTPS 200
                    </span>
                  </div>
                </div>

                <div className="h-px bg-stone-100" />

                {/* Section 4: Message serveur / Terminal d'exécution */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2">
                      <Hash className="w-4 h-4 text-stone-700" />
                      <span>Rapport du serveur / Terminal</span>
                    </h4>
                    <button
                      id="sync-drawer-copy-msg-btn"
                      onClick={handleCopyMsg}
                      className="text-xs text-stone-500 hover:text-stone-800 flex items-center gap-1 cursor-pointer transition-colors"
                      title="Copier le message"
                    >
                      {copiedMsg ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-semibold">Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copier</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="p-4 bg-stone-900 text-stone-100 rounded-xl font-mono text-xs leading-relaxed border border-stone-800 shadow-inner overflow-x-auto">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-800 text-[10px] text-stone-400">
                      <span>STDOUT / SYNC_DAEMON</span>
                      <span>{log.synced_at}</span>
                    </div>
                    <p className="text-stone-200 whitespace-pre-wrap select-all">
                      {log.message}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Drawer Bottom Actions Footer */}
            <div className="p-4 sm:p-5 border-t border-stone-100 flex items-center justify-between gap-3 shrink-0 bg-stone-50/50">
              <div>
                {log.status !== 'SUCCESS' ? (
                  <button
                    id="sync-drawer-footer-retry-btn"
                    onClick={() => onRetry(log.id)}
                    disabled={isRetrying}
                    className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-50 text-stone-50 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer active:scale-95"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${isRetrying ? 'animate-spin' : ''}`} />
                    <span>{isRetrying ? 'Relance en cours...' : 'Relancer cette transmission'}</span>
                  </button>
                ) : (
                  <span className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Transmission archivée avec succès</span>
                  </span>
                )}
              </div>

              <button
                id="sync-drawer-footer-close-btn"
                onClick={onClose}
                className="px-4 py-2 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer active:scale-95"
              >
                Fermer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
