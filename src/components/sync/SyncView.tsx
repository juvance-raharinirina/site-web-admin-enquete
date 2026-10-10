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
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight">
            Suivi de Synchronisation
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-serif italic mt-0.5">
            État de synchronisation des enquêtes terrain avec la base de données
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="sync-retry-all-btn"
            onClick={handleAllRetry}
            disabled={isRetryingAll || (pendingCount === 0 && errorCount === 0)}
            className="px-4 py-2 bg-[#1F4E79] hover:bg-[#163A5C] active:scale-95 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:cursor-not-allowed"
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
        <motion.div variants={staggeredCardItem} className="stat-card-custom flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#1F4E79]/10 text-[#1F4E79] dark:bg-blue-950/50 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-semibold">
              Total Enquêtes
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 mt-0.5 tracking-tight font-mono font-serif">
              <AnimatedCounter value={enquetes.length} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="stat-card-custom flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400 font-semibold">
              Synchronisées
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={successCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="stat-card-custom flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-700 dark:text-amber-400 font-semibold">
              En Attente
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-amber-700 dark:text-amber-400 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={pendingCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="stat-card-custom flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-rose-700 dark:text-rose-400 font-semibold">
              En Erreur
            </span>
            <p className="text-2xl sm:text-3xl font-bold text-rose-700 dark:text-rose-400 mt-0.5 tracking-tight font-mono">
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
            className="p-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/50 rounded-2xl space-y-2 overflow-hidden shadow-xs"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-blue-700 dark:text-blue-300">
              <span className="flex items-center gap-2">
                <RotateCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                Synchronisation en arrière-plan...
              </span>
              <span className="text-blue-600 dark:text-blue-400 font-mono">En cours</span>
            </div>
            <div className="w-full bg-blue-200/60 dark:bg-blue-900/50 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="bg-[#1F4E79] h-full rounded-full"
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
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all active:scale-95 ${
              filterStatus === 'TOUS'
                ? 'bg-[#1F4E79] text-white font-semibold shadow-xs'
                : 'bg-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            Toutes ({enquetes.length})
          </button>
          <button
            onClick={() => setFilterStatus('SYNCHRONISEE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all active:scale-95 ${
              filterStatus === 'SYNCHRONISEE'
                ? 'bg-emerald-600 text-white font-semibold shadow-xs'
                : 'bg-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            Synchronisées ({successCount})
          </button>
          <button
            onClick={() => setFilterStatus('EN_ATTENTE')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all active:scale-95 ${
              filterStatus === 'EN_ATTENTE'
                ? 'bg-amber-600 text-white font-semibold shadow-xs'
                : 'bg-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            En attente ({pendingCount})
          </button>
          <button
            onClick={() => setFilterStatus('ERREUR')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-all active:scale-95 ${
              filterStatus === 'ERREUR'
                ? 'bg-rose-600 text-white font-semibold shadow-xs'
                : 'bg-transparent text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            En erreur ({errorCount})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Base de données en ligne</span>
        </div>
      </div>

      {/* Table Container */}
      <div className="w-full bg-white dark:bg-[#1C1C1E] rounded-2xl border border-stone-200/80 dark:border-stone-800 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto min-h-[360px] pb-6">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200/80 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-850/60 text-stone-600 dark:text-stone-400 text-[11px] font-serif uppercase tracking-wider font-semibold">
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
              className="divide-y divide-stone-200/70 dark:divide-stone-800 text-stone-800 dark:text-stone-200"
            >
              {filteredEnquetes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-stone-500 dark:text-stone-400 font-serif italic">
                    Aucune enquête ne correspond à ce filtre de synchronisation.
                  </td>
                </tr>
              ) : (
                paginatedEnquetes.map((item, idx) => {
                  const isSync = item.sync_status === 'SYNCHRONISEE';
                  const isPending = item.sync_status === 'EN_ATTENTE';
                  const isError = item.sync_status === 'ERREUR' || item.sync_status === 'ECHEC';
                  const isCurrentRetrying = retryingId === item.id_enquete;

                  return (
                    <motion.tr
                      key={item.id_enquete ? `sync_enq_${item.id_enquete}` : `sync_${item.id}_${idx}`}
                      variants={staggeredRowItem}
                      className="hover:bg-stone-50/80 dark:hover:bg-stone-800/40 transition-colors cursor-pointer group"
                      onClick={() => viewEnqueteDetail(item)}
                    >
                      {/* Code Unique */}
                      <td className="py-3.5 px-4 font-mono font-bold text-stone-700 dark:text-stone-300 group-hover:text-[#1F4E79] transition-colors text-xs">
                        {item.code_unique}
                      </td>

                      {/* Questionnaire */}
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-[#050505] dark:text-[#E4E6EB] block text-xs sm:text-sm">
                          {item.questionnaire_titre || 'Enquête Terrain'}
                        </span>
                      </td>

                      {/* Enquêteur */}
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-[#050505] dark:text-[#E4E6EB] block text-xs">
                          {item.enqueteur_nom}
                        </span>
                        {item.enqueteur_telephone && (
                          <span className="text-[10px] text-[#65676B] dark:text-[#B0B3B8] font-mono">
                            {item.enqueteur_telephone}
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 font-mono text-xs text-[#65676B] dark:text-[#B0B3B8]">
                        {item.date_enquete}
                      </td>

                      {/* Statut Métier */}
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-[#E4E6EB] dark:bg-[#3A3B3C] text-[#050505] dark:text-[#E4E6EB]">
                          {item.statut}
                        </span>
                      </td>

                      {/* Sync Status Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                            isSync
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-900/60'
                              : isPending
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-900/60'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-900/60'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSync
                                ? 'bg-emerald-500'
                                : isPending
                                ? 'bg-amber-500 animate-pulse'
                                : 'bg-rose-500'
                            }`}
                          />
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
                            className="p-1.5 text-stone-400 hover:text-[#1F4E79] rounded-lg hover:bg-[#EAF2F8] transition-colors cursor-pointer"
                            title="Voir les réponses"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {!isSync && (
                            <button
                              onClick={() => handleSingleSync(item.id_enquete)}
                              disabled={isCurrentRetrying}
                              className="px-2.5 py-1 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-lg text-[11px] font-serif font-semibold flex items-center gap-1 shadow-xs transition-all cursor-pointer active:scale-95"
                              title="Synchroniser"
                            >
                              <RotateCw
                                className={`w-3.5 h-3.5 ${isCurrentRetrying ? 'animate-spin' : ''}`}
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
