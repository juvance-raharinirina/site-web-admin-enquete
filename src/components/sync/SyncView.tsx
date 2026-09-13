import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { staggeredContainer, staggeredCardItem, staggeredRowItem } from '../../utils/motionVariants';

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

  // Pagination state (automatic threshold at 10)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Reset page when filterStatus changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [filterStatus]);

  const filteredEnquetes = React.useMemo(() => {
    return enquetes.filter((item) => {
      if (filterStatus === 'TOUS') return true;
      if (filterStatus === 'SYNCHRONISEE') return item.sync_status === 'SYNCHRONISEE';
      if (filterStatus === 'EN_ATTENTE') return item.sync_status === 'EN_ATTENTE';
      if (filterStatus === 'ERREUR') return item.sync_status === 'ERREUR' || item.sync_status === 'ECHEC';
      return true;
    });
  }, [enquetes, filterStatus]);

  const paginatedEnquetes = React.useMemo(() => {
    if (filteredEnquetes.length <= 10) return filteredEnquetes;
    return filteredEnquetes.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredEnquetes, currentPage, itemsPerPage]);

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
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Suivi de Synchronisation
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            État de synchronisation des enquêtes terrain avec la base de données PostgreSQL Supabase
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            id="sync-retry-all-btn"
            onClick={handleAllRetry}
            disabled={isRetryingAll || (pendingCount === 0 && errorCount === 0)}
            className="px-4 py-2 bg-gradient-to-r from-[#4F2EBD] to-[#3B1F99] hover:from-[#4323A5] hover:to-[#341883] active:scale-95 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-[0_4px_14px_rgba(79,46,189,0.25)] hover:shadow-[0_6px_20px_rgba(79,46,189,0.35)] transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRetryingAll ? 'animate-spin' : ''}`} />
            <span>{isRetryingAll ? 'Synchronisation...' : 'Synchroniser la file d’attente'}</span>
          </button>
        </div>
      </div>

      {/* Sync Status KPI Cards */}
      <motion.div
        variants={staggeredContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-4 gap-4"
      >
        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-[#4F2EBD] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(79,46,189,0.3)] shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">
              Total Enquêtes
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={enquetes.length} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(5,150,105,0.3)] shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
              Synchronisées
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={successCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(245,158,11,0.3)] shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 font-semibold">
              En Attente
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-amber-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={pendingCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_4px_20px_-4px_rgba(40,16,110,0.05)] flex items-center gap-4 hover:border-purple-200 transition-colors">
          <div className="w-11 h-11 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-[0_4px_12px_rgba(225,29,72,0.3)] shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-rose-700 font-semibold">
              En Erreur
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-rose-900 mt-0.5 tracking-tight">
              <AnimatedCounter value={errorCount} />
            </p>
          </div>
        </motion.div>
      </motion.div>

      {/* Sync Progress Indicator if syncing */}
      <AnimatePresence>
        {isRetryingAll && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl space-y-2 overflow-hidden shadow-xs"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#4F2EBD]">
              <span className="flex items-center gap-2">
                <RotateCw className="w-3.5 h-3.5 animate-spin text-[#4F2EBD]" />
                Synchronisation en arrière-plan vers Supabase...
              </span>
              <span className="text-purple-700">En cours</span>
            </div>
            <div className="w-full bg-purple-200/70 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="bg-[#4F2EBD] h-full rounded-full"
                initial={{ width: '10%' }}
                animate={{ width: '90%' }}
                transition={{ duration: 1.2, repeat: Infinity, repeatType: 'reverse' }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs - Clean Toolbar Placement */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setFilterStatus('TOUS')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'TOUS'
                ? 'bg-[#4F2EBD] text-white shadow-[0_2px_8px_rgba(79,46,189,0.3)]'
                : 'bg-white hover:bg-purple-50/60 hover:text-[#4F2EBD] text-slate-600 border border-slate-200'
            }`}
          >
            Toutes ({enquetes.length})
          </button>
          <button
            onClick={() => setFilterStatus('SYNCHRONISEE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'SYNCHRONISEE'
                ? 'bg-emerald-600 text-white shadow-[0_2px_8px_rgba(5,150,105,0.3)]'
                : 'bg-white hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 border border-slate-200'
            }`}
          >
            Synchronisées ({successCount})
          </button>
          <button
            onClick={() => setFilterStatus('EN_ATTENTE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'EN_ATTENTE'
                ? 'bg-amber-500 text-white shadow-[0_2px_8px_rgba(245,158,11,0.3)]'
                : 'bg-white hover:bg-amber-50 hover:text-amber-700 text-slate-600 border border-slate-200'
            }`}
          >
            En attente ({pendingCount})
          </button>
          <button
            onClick={() => setFilterStatus('ERREUR')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'ERREUR'
                ? 'bg-rose-600 text-white shadow-[0_2px_8px_rgba(225,29,72,0.3)]'
                : 'bg-white hover:bg-rose-50 hover:text-rose-700 text-slate-600 border border-slate-200'
            }`}
          >
            En erreur ({errorCount})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Base Supabase en ligne</span>
        </div>
      </div>

      {/* Table - Placed Directly Without Background Border (Tahaka ny sasany) */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-purple-100 bg-slate-50/70 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Code Unique</th>
                <th className="py-3 px-4">Questionnaire</th>
                <th className="py-3 px-4">Enquêteur</th>
                <th className="py-3 px-4">Date Enquête</th>
                <th className="py-3 px-4">Statut Métier</th>
                <th className="py-3 px-4">Sync Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <motion.tbody
              variants={staggeredContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-slate-100 text-slate-800"
            >
              {filteredEnquetes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-slate-400 italic">
                    Aucune enquête ne correspond à ce filtre de synchronisation.
                  </td>
                </tr>
              ) : (
                paginatedEnquetes.map((item) => {
                  const isSync = item.sync_status === 'SYNCHRONISEE';
                  const isPending = item.sync_status === 'EN_ATTENTE';
                  const isError = item.sync_status === 'ERREUR' || item.sync_status === 'ECHEC';
                  const isCurrentRetrying = retryingId === item.id_enquete;

                  return (
                    <motion.tr
                      key={item.id_enquete}
                      variants={staggeredRowItem}
                      className="hover:bg-purple-50/40 transition-all duration-150 cursor-pointer group"
                      onClick={() => viewEnqueteDetail(item)}
                    >
                      {/* Code Unique */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 group-hover:text-[#4F2EBD] transition-colors text-xs">
                        {item.code_unique}
                      </td>

                      {/* Questionnaire */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-900 block text-xs sm:text-sm">
                          {item.questionnaire_titre || 'Enquête Terrain'}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ID #{item.id_questionnaire}
                        </span>
                      </td>

                      {/* Enquêteur */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-800 block text-xs">
                          {item.enqueteur_nom}
                        </span>
                        {item.enqueteur_telephone && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {item.enqueteur_telephone}
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                        {item.date_enquete}
                      </td>

                      {/* Statut Métier */}
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {item.statut}
                        </span>
                      </td>

                      {/* Sync Status Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                            isSync
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : isPending
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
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
                            className="p-1.5 text-slate-400 hover:text-[#4F2EBD] rounded-lg hover:bg-purple-50 transition-colors"
                            title="Voir les réponses"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {!isSync && (
                            <button
                              onClick={() => handleSingleSync(item.id_enquete)}
                              disabled={isCurrentRetrying}
                              className="px-2.5 py-1 bg-gradient-to-r from-[#4F2EBD] to-[#3B1F99] hover:from-[#4323A5] hover:to-[#341883] text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 shadow-xs transition-all cursor-pointer active:scale-95"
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
                    </motion.tr>
                  );
                })
              )}
            </motion.tbody>
          </table>
        </div>

        {/* Animated Pagination (Automatically displayed when > 10 rows) */}
        <AnimatedTablePagination
          currentPage={currentPage}
          totalItems={filteredEnquetes.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemsPerPageOptions={[10, 20, 50]}
          label="enquêtes"
          threshold={10}
          className="mt-2"
        />
      </div>
    </div>
  );
};
