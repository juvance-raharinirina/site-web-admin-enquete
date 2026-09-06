import React, { useState } from 'react';
import {
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Smartphone,
  Server,
  Filter,
  FileText,
  ExternalLink,
  Copy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SyncLog } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';
import { SyncDetailDrawer } from './SyncDetailDrawer';

export const SyncView: React.FC = () => {
  const {
    syncLogs,
    retrySync,
    retryAllSync,
    settings,
    enquetes,
    viewEnqueteDetail,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<string>('TOUS');
  const [selectedLog, setSelectedLog] = useState<SyncLog | null>(null);
  const [isRetryingAll, setIsRetryingAll] = useState(false);
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  const filteredLogs = syncLogs.filter((log) => {
    if (filterStatus === 'TOUS') return true;
    return log.status === filterStatus;
  });

  const successCount = syncLogs.filter((l) => l.status === 'SUCCESS').length;
  const pendingCount = syncLogs.filter((l) => l.status === 'PENDING').length;
  const failedCount = syncLogs.filter((l) => l.status === 'FAILED').length;

  const handleSingleRetry = async (logId: string) => {
    setRetryingLogId(logId);
    await retrySync(logId);
    setRetryingLogId(null);
  };

  const handleAllRetry = async () => {
    setIsRetryingAll(true);
    await retryAllSync();
    setIsRetryingAll(false);
  };

  return (
    <div id="sync-view-container" className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Suivi de Synchronisation
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Journalisation des échanges de données entre les terminaux mobiles terrain et le serveur central
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            id="sync-retry-all-btn"
            onClick={handleAllRetry}
            disabled={isRetryingAll || (pendingCount === 0 && failedCount === 0)}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRetryingAll ? 'animate-spin' : ''}`} />
            <span>{isRetryingAll ? 'Synchronisation en cours...' : 'Relancer la file d’attente'}</span>
          </button>
        </div>
      </div>

      {/* Sync Status KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center shadow-xs shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">
              Total requêtes
            </span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">
              {syncLogs.length}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">
              Succès
            </span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">
              {successCount}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-700 text-white flex items-center justify-center shadow-xs shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">
              En attente
            </span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-rose-800 text-white flex items-center justify-center shadow-xs shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">
              Échecs
            </span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">
              {failedCount}
            </p>
          </div>
        </div>
      </div>

      {/* Sync Logs Table */}
      <div className="w-full">
        {/* Table Filter Header */}
        <div className="pb-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="font-serif font-bold text-stone-900 text-sm tracking-tight">
              Journal des transmissions
            </h3>
            <span className="text-xs font-mono text-stone-500">
              ({filteredLogs.length} événements)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-stone-400" />
            <select
              id="sync-status-filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs bg-white border border-stone-300 rounded-md px-2.5 py-1.5 font-medium text-stone-800 focus:outline-hidden cursor-pointer"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="SUCCESS">Succès uniquement</option>
              <option value="PENDING">En attente uniquement</option>
              <option value="FAILED">Échecs uniquement</option>
            </select>
          </div>
        </div>

        {/* Table Content with bottom space for menus */}
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Enquête</th>
                <th className="py-3 px-4">Enquêteur</th>
                <th className="py-3 px-4">Device</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Message / Détails</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {filteredLogs.map((log) => {
                const isRetrying = retryingLogId === log.id;
                const matchingEnquete = enquetes.find((e) => e.id === log.enquete_id);

                const rowMenuItems: ActionMenuItem[] = [
                  {
                    label: 'Détail de l’événement',
                    icon: <FileText className="w-4 h-4" />,
                    onClick: () => setSelectedLog(log),
                  },
                  ...(log.status !== 'SUCCESS'
                    ? [
                        {
                          label: isRetrying
                            ? 'Relance en cours...'
                            : 'Relancer la synchronisation',
                          icon: (
                            <RotateCw
                              className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`}
                            />
                          ),
                          onClick: () => handleSingleRetry(log.id),
                          variant: 'success' as const,
                        },
                      ]
                    : []),
                  ...(matchingEnquete
                    ? [
                        {
                          label: 'Voir l’enquête associée',
                          icon: <ExternalLink className="w-4 h-4" />,
                          onClick: () => viewEnqueteDetail(matchingEnquete),
                          dividerBefore: true,
                        },
                      ]
                    : []),
                  {
                    label: 'Copier l’identifiant',
                    icon: <Copy className="w-4 h-4" />,
                    onClick: () => navigator.clipboard.writeText(log.id),
                    dividerBefore: !matchingEnquete && log.status === 'SUCCESS',
                  },
                  {
                    label: 'Copier le message serveur',
                    icon: <FileText className="w-4 h-4" />,
                    onClick: () => navigator.clipboard.writeText(log.message),
                  },
                ];

                return (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-stone-50/80 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <span className="font-mono text-xs font-bold text-stone-900 group-hover:text-emerald-800 transition-colors block">
                        {log.enquete_id}
                      </span>
                      <span className="text-xs text-stone-500 font-serif italic">
                        {log.enquete_nom}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-900 text-xs">
                      {log.enqueteur_nom}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-stone-600">
                      <div className="flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span className="font-mono">{log.device_name}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] font-bold text-stone-700">
                      <span className="px-2 py-0.5 bg-stone-100 rounded text-stone-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {log.status === 'SUCCESS' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-700" />
                          Succès
                        </span>
                      ) : log.status === 'PENDING' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-amber-50 text-amber-800 border border-amber-200">
                          <Clock className="w-3 h-3 text-amber-700" />
                          En attente
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-rose-50 text-rose-800 border border-rose-200">
                          <AlertTriangle className="w-3 h-3 text-rose-700" />
                          Échec
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-stone-600">
                      {log.synced_at}
                    </td>
                    <td
                      className="py-3.5 px-4 text-xs text-stone-600 max-w-xs truncate font-mono"
                      title={log.message}
                    >
                      {log.message}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div
                        className="inline-flex items-center justify-end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ActionMenu
                          id={`sync-action-menu-${log.id}`}
                          items={rowMenuItems}
                          align="right"
                          label="Actions de l’événement"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Side-over Drawer for Sync Event Detail (Exact same slide-in experience as Enquête Detail) */}
      <SyncDetailDrawer
        log={selectedLog}
        isOpen={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        onRetry={handleSingleRetry}
        isRetrying={retryingLogId === selectedLog?.id}
        matchingEnquete={
          selectedLog
            ? enquetes.find((e) => e.id === selectedLog.enquete_id) || null
            : null
        }
        onViewEnquete={viewEnqueteDetail}
        apiEndpoint={settings.apiEndpoint}
        allLogs={filteredLogs}
        onSelectLog={setSelectedLog}
      />
    </div>
  );
};
