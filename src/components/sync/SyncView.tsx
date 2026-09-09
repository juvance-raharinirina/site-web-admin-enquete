import React, { useState } from 'react';
import {
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Server,
  Filter,
  FileText,
  User,
  Eye,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete } from '../../types';

export const SyncView: React.FC = () => {
  const {
    enquetes,
    forceSyncEnquete,
    retryAllSync,
    viewEnqueteDetail,
    isSupabaseConnected,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<string>('TOUS');
  const [isRetryingAll, setIsRetryingAll] = useState(false);
  const [retryingId, setRetryingId] = useState<number | null>(null);

  const filteredEnquetes = enquetes.filter((item) => {
    if (filterStatus === 'TOUS') return true;
    if (filterStatus === 'SYNCHRONISEE') return item.sync_status === 'SYNCHRONISEE';
    if (filterStatus === 'EN_ATTENTE') return item.sync_status === 'EN_ATTENTE';
    if (filterStatus === 'ERREUR') return item.sync_status === 'ERREUR' || item.sync_status === 'ECHEC';
    return true;
  });

  const successCount = enquetes.filter((e) => e.sync_status === 'SYNCHRONISEE').length;
  const pendingCount = enquetes.filter((e) => e.sync_status === 'EN_ATTENTE').length;
  const errorCount = enquetes.filter((e) => e.sync_status === 'ERREUR' || e.sync_status === 'ECHEC').length;

  const handleSingleSync = async (id: number) => {
    setRetryingId(id);
    await forceSyncEnquete(id);
    setRetryingId(null);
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
            État de synchronisation des enquêtes terrain avec la base de données PostgreSQL Supabase
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            id="sync-retry-all-btn"
            onClick={handleAllRetry}
            disabled={isRetryingAll || (pendingCount === 0 && errorCount === 0)}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:opacity-40 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRetryingAll ? 'animate-spin' : ''}`} />
            <span>{isRetryingAll ? 'Synchronisation...' : 'Synchroniser la file d’attente'}</span>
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
              Total Enquêtes
            </span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">
              {enquetes.length}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-medium">
              Synchronisées
            </span>
            <p className="text-3xl font-serif font-bold text-emerald-900 mt-0.5 tracking-tight">
              {successCount}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-medium">
              En Attente
            </span>
            <p className="text-3xl font-serif font-bold text-amber-900 mt-0.5 tracking-tight">
              {pendingCount}
            </p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-rose-700 text-white flex items-center justify-center shadow-xs shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-rose-700 font-medium">
              En Erreur
            </span>
            <p className="text-3xl font-serif font-bold text-rose-900 mt-0.5 tracking-tight">
              {errorCount}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Tabs - Clean Toolbar Placement */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setFilterStatus('TOUS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              filterStatus === 'TOUS'
                ? 'bg-stone-900 text-stone-50'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            Toutes ({enquetes.length})
          </button>
          <button
            onClick={() => setFilterStatus('SYNCHRONISEE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              filterStatus === 'SYNCHRONISEE'
                ? 'bg-emerald-800 text-white'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            Synchronisées ({successCount})
          </button>
          <button
            onClick={() => setFilterStatus('EN_ATTENTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              filterStatus === 'EN_ATTENTE'
                ? 'bg-amber-600 text-white'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            En attente ({pendingCount})
          </button>
          <button
            onClick={() => setFilterStatus('ERREUR')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
              filterStatus === 'ERREUR'
                ? 'bg-rose-700 text-white'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            En erreur ({errorCount})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-500 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Base Supabase en ligne</span>
        </div>
      </div>

      {/* Table - Placed Directly Without Background Border (Tahaka ny sasany) */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Code Unique</th>
                <th className="py-3 px-4">Questionnaire</th>
                <th className="py-3 px-4">Enquêteur</th>
                <th className="py-3 px-4">Date Enquête</th>
                <th className="py-3 px-4">Statut Métier</th>
                <th className="py-3 px-4">Sync Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {filteredEnquetes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-stone-400 font-serif italic">
                    Aucune enquête ne correspond à ce filtre de synchronisation.
                  </td>
                </tr>
              ) : (
                filteredEnquetes.map((item) => {
                  const isSync = item.sync_status === 'SYNCHRONISEE';
                  const isPending = item.sync_status === 'EN_ATTENTE';
                  const isError = item.sync_status === 'ERREUR' || item.sync_status === 'ECHEC';
                  const isCurrentRetrying = retryingId === item.id_enquete;

                  return (
                    <tr
                      key={item.id_enquete}
                      className="hover:bg-stone-50/80 transition-colors cursor-pointer"
                      onClick={() => viewEnqueteDetail(item)}
                    >
                      {/* Code Unique */}
                      <td className="py-3.5 px-4 font-mono font-bold text-stone-900 text-xs">
                        {item.code_unique}
                      </td>

                      {/* Questionnaire */}
                      <td className="py-3.5 px-4">
                        <span className="font-serif font-medium text-stone-900 block text-xs sm:text-sm">
                          {item.questionnaire_titre || 'Enquête Terrain'}
                        </span>
                        <span className="text-[10px] text-stone-400 font-mono">
                          ID #{item.id_questionnaire}
                        </span>
                      </td>

                      {/* Enquêteur */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-stone-800 block text-xs">
                          {item.enqueteur_nom}
                        </span>
                        {item.enqueteur_telephone && (
                          <span className="text-[10px] text-stone-400 font-mono">
                            {item.enqueteur_telephone}
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 font-mono text-xs text-stone-600">
                        {item.date_enquete}
                      </td>

                      {/* Statut Métier */}
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-stone-100 text-stone-700">
                          {item.statut}
                        </span>
                      </td>

                      {/* Sync Status Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium ${
                            isSync
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : isPending
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {isSync ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : isPending ? (
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                          )}
                          <span>
                            {isSync
                              ? 'Synchronisée'
                              : isPending
                              ? 'En attente'
                              : 'Erreur'}
                          </span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => viewEnqueteDetail(item)}
                            className="p-1.5 text-stone-400 hover:text-stone-700 rounded hover:bg-stone-100 transition-colors"
                            title="Voir les réponses"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {!isSync && (
                            <button
                              onClick={() => handleSingleSync(item.id_enquete)}
                              disabled={isCurrentRetrying}
                              className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-[11px] font-medium flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                              title="Synchroniser vers Supabase"
                            >
                              <RotateCw
                                className={`w-3 h-3 ${isCurrentRetrying ? 'animate-spin' : ''}`}
                              />
                              <span>Sync</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
