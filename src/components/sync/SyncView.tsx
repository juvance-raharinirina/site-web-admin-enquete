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
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Suivi de Synchronisation
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            État de synchronisation des enquêtes terrain avec la base de données
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="sync-retry-all-btn"
            onClick={handleAllRetry}
            disabled={isRetryingAll || (pendingCount === 0 && errorCount === 0)}
            className="px-4 py-2 bg-[#1F4E79] hover:bg-[#163A5C] active:scale-95 disabled:opacity-40 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-all cursor-pointer disabled:cursor-not-allowed"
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
        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-[#1877F2]/40 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-xs shrink-0">
            <Server className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-semibold">
              Total Enquêtes
            </span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={enquetes.length} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-emerald-200 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#16A34A] text-white flex items-center justify-center shadow-xs shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 dark:text-emerald-300 font-semibold">
              Synchronisées
            </span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-emerald-800 dark:text-emerald-300 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={successCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-amber-200 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shadow-xs shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-amber-300 font-semibold">
              En Attente
            </span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-amber-800 dark:text-amber-300 mt-0.5 tracking-tight font-mono">
              <AnimatedCounter value={pendingCount} />
            </p>
          </div>
        </motion.div>

        <motion.div variants={staggeredCardItem} className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex items-center gap-4 hover:border-rose-200 transition-colors">
          <div className="w-11 h-11 rounded-full bg-[#DC2626] text-white flex items-center justify-center shadow-xs shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-rose-800 dark:text-rose-300 font-semibold">
              En Erreur
            </span>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-rose-800 dark:text-rose-300 mt-0.5 tracking-tight font-mono">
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
            className="p-4 bg-[#EAF2F8] border border-[#1F4E79]/20 rounded-2xl space-y-2 overflow-hidden shadow-xs"
          >
            <div className="flex items-center justify-between text-xs font-serif font-semibold text-[#1F4E79]">
              <span className="flex items-center gap-2">
                <RotateCw className="w-3.5 h-3.5 animate-spin text-[#1F4E79]" />
                Synchronisation en arrière-plan...
              </span>
              <span className="text-[#1F4E79] font-mono">En cours</span>
            </div>
            <div className="w-full bg-[#1F4E79]/15 rounded-full h-1.5 overflow-hidden">
              <motion.div
                className="bg-[#14B8A6] h-full rounded-full"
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
            className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium cursor-pointer transition-all duration-150 ease-out active:scale-95 ${
              filterStatus === 'TOUS'
                ? 'bg-[#1F4E79] text-white font-semibold shadow-xs'
                : 'bg-stone-100/80 hover:bg-stone-200/80 hover:text-[#1F4E79] text-stone-700 border border-stone-200/80'
            }`}
          >
            Toutes ({enquetes.length})
          </button>
          <button
            onClick={() => setFilterStatus('SYNCHRONISEE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'SYNCHRONISEE'
                ? 'bg-emerald-700 text-white font-semibold shadow-[0_2px_8px_rgba(5,150,105,0.3)]'
                : 'bg-stone-100/80 hover:bg-emerald-100/80 hover:text-emerald-800 text-stone-700 border border-stone-200/80'
            }`}
          >
            Synchronisées ({successCount})
          </button>
          <button
            onClick={() => setFilterStatus('EN_ATTENTE')}
            className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'EN_ATTENTE'
                ? 'bg-amber-600 text-white font-semibold shadow-[0_2px_8px_rgba(245,158,11,0.3)]'
                : 'bg-stone-100/80 hover:bg-amber-100/80 hover:text-amber-800 text-stone-700 border border-stone-200/80'
            }`}
          >
            En attente ({pendingCount})
          </button>
          <button
            onClick={() => setFilterStatus('ERREUR')}
            className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium cursor-pointer transition-all duration-200 ease-out active:scale-95 ${
              filterStatus === 'ERREUR'
                ? 'bg-rose-600 text-white font-semibold shadow-[0_2px_8px_rgba(225,29,72,0.3)]'
                : 'bg-stone-100/80 hover:bg-rose-100/80 hover:text-rose-800 text-stone-700 border border-stone-200/80'
            }`}
          >
            En erreur ({errorCount})
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-stone-500 font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Base de données en ligne</span>
        </div>
      </div>

      {/* Table - Placed Directly Without Background Border (Tahaka ny sasany) */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#CED0D4]/70 dark:border-[#393A3B] bg-[#E4E6EB]/60 dark:bg-[#3A3B3C]/60 text-[#050505] dark:text-[#E4E6EB] text-[11px] font-serif uppercase tracking-wider font-semibold">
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
              className="divide-y divide-stone-200/70 text-stone-800"
            >
              {filteredEnquetes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-stone-500 font-serif italic">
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
                      className="hover:bg-stone-50/70 transition-all duration-150 cursor-pointer group"
                      onClick={() => viewEnqueteDetail(item)}
                    >
                      {/* Code Unique */}
                      <td className="py-3.5 px-4 font-mono font-semibold text-stone-600 group-hover:text-[#1F4E79] transition-colors text-xs">
                        {item.code_unique}
                      </td>

                      {/* Questionnaire */}
                      <td className="py-3.5 px-4">
                        <span className="font-serif font-semibold text-stone-900 block text-xs sm:text-sm">
                          {item.questionnaire_titre || 'Enquête Terrain'}
                        </span>
                      </td>

                      {/* Enquêteur */}
                      <td className="py-3.5 px-4">
                        <span className="font-serif font-medium text-stone-800 block text-xs">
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
                        <span className="px-2.5 py-0.5 rounded-md font-mono text-[10px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                          {item.statut}
                        </span>
                      </td>

                      {/* Sync Status Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold ${
                            isSync
                              ? 'text-emerald-700'
                              : isPending
                              ? 'px-2.5 py-1 rounded-md border bg-amber-50 text-amber-800 border-amber-200'
                              : 'px-2.5 py-1 rounded-md border bg-rose-50 text-rose-800 border-rose-200'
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
