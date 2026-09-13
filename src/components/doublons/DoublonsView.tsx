import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  Phone,
  User,
  MapPin,
  Calendar,
  Layers,
  Trash2,
  Eye,
  ShieldCheck,
  Search,
  RefreshCw,
  X,
  FileText,
  AlertCircle,
  Check,
  GitMerge,
  Sparkles,
  ArrowRight,
  Filter,
  FileSpreadsheet,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DuplicateGroup, calculateEnqueteScore } from '../../utils/duplicateDetector';
import { Enquete } from '../../types';
import { formatRespondentName } from '../../utils/formatters';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { ArbitrationModal } from './ArbitrationModal';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { staggeredContainer, staggeredCardItem, staggeredRowItem } from '../../utils/motionVariants';

export const DoublonsView: React.FC = () => {
  const {
    duplicateGroups,
    stats,
    enquetes,
    viewEnqueteDetail,
    deleteEnquete,
    isAdmin,
    showToast,
    refreshAllData,
    ignoreDuplicateGroup,
    unignoreDuplicateGroup,
    ignoredDuplicateGroupIds,
    mergeAndResolveDuplicates,
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedMatchType, setSelectedMatchType] = useState<string>('TOUS');
  const [isDeletingId, setIsDeletingId] = useState<string | number | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Active Arbitration Modal state
  const [arbitratingGroup, setArbitratingGroup] = useState<DuplicateGroup | null>(null);

  // Quick Single Delete Confirmation Modal state
  const [quickDeleteTarget, setQuickDeleteTarget] = useState<{
    group: DuplicateGroup;
    primaryEnquete: Enquete;
    duplicateToRemove: Enquete;
  } | null>(null);

  // Pagination state (automatic threshold at 10)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Reset page when filter or search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedMatchType]);

  // Filter groups based on search & filter
  const filteredGroups = useMemo(() => {
    return duplicateGroups.filter((group) => {
      if (selectedMatchType !== 'TOUS' && group.matchType !== selectedMatchType) {
        return false;
      }
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase();
      return (
        group.reason.toLowerCase().includes(term) ||
        group.matchValue.toLowerCase().includes(term) ||
        group.enquetes.some(
          (e) =>
            `${e.nom || ''} ${e.prenom || ''}`.toLowerCase().includes(term) ||
            (e.code_unique && e.code_unique.toLowerCase().includes(term)) ||
            (e.telephone && e.telephone.includes(term)) ||
            (e.region && e.region.toLowerCase().includes(term))
        )
      );
    });
  }, [duplicateGroups, selectedMatchType, searchTerm]);

  const paginatedGroups = useMemo(() => {
    if (filteredGroups.length <= 10) return filteredGroups;
    return filteredGroups.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredGroups, currentPage, itemsPerPage]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshAllData();
    setIsRefreshing(false);
    showToast({
      type: 'success',
      title: 'Contrôle terminé',
      message: 'L’analyse d’intégrité des doublons a été actualisée en temps réel.',
    });
  };

  const handleExecuteQuickDelete = async () => {
    if (!quickDeleteTarget || !isAdmin) return;
    const { primaryEnquete, duplicateToRemove } = quickDeleteTarget;
    const idToDelete = duplicateToRemove.id_enquete || duplicateToRemove.id || duplicateToRemove.code_unique;
    if (!idToDelete) return;

    setIsDeletingId(idToDelete);
    try {
      const success = await deleteEnquete(idToDelete);
      if (success) {
        showToast({
          type: 'success',
          title: 'Doublon supprimé',
          message: `La fiche ${duplicateToRemove.code_unique} a été retirée. Fiche principale ${primaryEnquete.code_unique} conservée.`,
        });
      }
    } finally {
      setIsDeletingId(null);
      setQuickDeleteTarget(null);
    }
  };

  const handleModalKeepPrimary = async (
    primaryEnquete: Enquete,
    duplicateIds: (string | number)[]
  ) => {
    await mergeAndResolveDuplicates(primaryEnquete, duplicateIds);
  };

  const handleModalMergeAndResolve = async (
    primaryEnquete: Enquete,
    duplicateIds: (string | number)[],
    mergedFields: Partial<Enquete>
  ) => {
    await mergeAndResolveDuplicates(primaryEnquete, duplicateIds, mergedFields);
  };

  const handleExportCSV = () => {
    if (duplicateGroups.length === 0) {
      showToast({
        type: 'info',
        title: 'Aucun doublon',
        message: 'Il n’y a aucun doublon à exporter.',
      });
      return;
    }

    const headers = [
      'ID_Groupe',
      'Type_Conflit',
      'Motif',
      'Valeur_Identifiante',
      'Role_Fiche',
      'Code_Unique',
      'Nom_Repondant',
      'Telephone',
      'Region',
      'Commune',
      'Date_Enquete',
      'Score_Qualite',
    ];

    const rows: (string | number)[][] = [];
    filteredGroups.forEach((group) => {
      group.enquetes.forEach((enq, idx) => {
        const isPrimary = idx === 0;
        rows.push([
          group.id,
          group.matchType,
          `"${group.reason.replace(/"/g, '""')}"`,
          `"${group.matchValue}"`,
          isPrimary ? 'PRINCIPALE' : `DOUBLON_${idx}`,
          `"${enq.code_unique || enq.id}"`,
          `"${formatRespondentName(enq.nom, enq.prenom).replace(/"/g, '""')}"`,
          `"${enq.telephone || ''}"`,
          `"${enq.region || ''}"`,
          `"${enq.commune || ''}"`,
          `"${enq.date_enquete || ''}"`,
          calculateEnqueteScore(enq),
        ]);
      });
    });

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rapport_doublons_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast({
      type: 'success',
      title: 'Export CSV réussi',
      message: `${filteredGroups.length} groupe(s) de doublons exporté(s).`,
    });
  };

  const uniquenessRate =
    enquetes.length > 0
      ? Math.max(0, Math.min(100, Math.round(((enquetes.length - stats.doublonsDetectes) / enquetes.length) * 100)))
      : 100;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Page Header (Clean, minimalist layout) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight flex items-center gap-2.5">
            <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
            <span>Détection & Arbitrage des Doublons</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1 font-sans">
            Contrôle d'intégrité en temps réel des fiches et répondants dans la base PostgreSQL
          </p>
        </div>

        {/* Action buttons: Clean borderless transparent icon-only buttons */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="p-2 text-stone-500 hover:text-stone-900 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            title="Actualiser la détection des doublons"
            aria-label="Actualiser"
          >
            <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin text-rose-600' : 'text-stone-600'}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="p-2 text-stone-500 hover:text-emerald-700 rounded-lg transition-colors cursor-pointer"
            title="Exporter CSV les doublons"
            aria-label="Exporter CSV"
          >
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
          </button>
        </div>
      </div>

      {/* Summary KPI Cards with Dynamic Interactive Borders */}
      <motion.div
        variants={staggeredContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-1"
      >
        {/* 1. Fiches en doublon */}
        <motion.div
          variants={staggeredCardItem}
          className={`p-4.5 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 space-y-1.5 shadow-2xs ${
            stats.doublonsDetectes > 0
              ? 'border-2 border-rose-300 hover:border-rose-500 bg-rose-50/30 hover:bg-rose-50/60'
              : 'border border-emerald-200/90 hover:border-emerald-400 bg-emerald-50/20 hover:bg-emerald-50/40'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
              Fiches en doublon
            </span>
            {stats.doublonsDetectes > 0 ? (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            ) : (
              <span className="inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            )}
          </div>
          <div className="flex items-baseline gap-2 pt-0.5">
            <span
              className={`text-2xl sm:text-3xl font-bold font-mono ${
                stats.doublonsDetectes > 0 ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              <AnimatedCounter value={stats.doublonsDetectes} />
            </span>
            <span
              className={`text-[11px] font-medium px-1.5 py-0.5 rounded-full font-mono ${
                stats.doublonsDetectes > 0
                  ? 'text-rose-700 bg-rose-100/80 border border-rose-200'
                  : 'text-emerald-700 bg-emerald-100/80 border border-emerald-200'
              }`}
            >
              {stats.doublonsDetectes > 0 ? 'à arbitrer' : '0 conflit'}
            </span>
          </div>
        </motion.div>

        {/* 2. Groupes d'arbitrage */}
        <motion.div
          variants={staggeredCardItem}
          className={`p-4.5 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 space-y-1.5 shadow-2xs ${
            duplicateGroups.length > 0
              ? 'border-2 border-amber-300 hover:border-amber-500 bg-amber-50/20 hover:bg-amber-50/50'
              : 'border border-stone-200/90 hover:border-stone-400 bg-white hover:bg-stone-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
              Groupes d'arbitrage
            </span>
            <Layers
              className={`w-3.5 h-3.5 ${
                duplicateGroups.length > 0 ? 'text-amber-600' : 'text-stone-400'
              }`}
            />
          </div>
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-stone-900">
              <AnimatedCounter value={duplicateGroups.length} />
            </span>
            <span className="text-[11px] text-stone-500 font-mono">cluster(s)</span>
          </div>
        </motion.div>

        {/* 3. Taux d'unicité */}
        <motion.div
          variants={staggeredCardItem}
          className={`p-4.5 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 space-y-1.5 shadow-2xs ${
            uniquenessRate >= 98
              ? 'border-2 border-emerald-300 hover:border-emerald-500 bg-emerald-50/20 hover:bg-emerald-50/50'
              : 'border-2 border-amber-300 hover:border-amber-500 bg-amber-50/20 hover:bg-amber-50/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
              Taux d'unicité
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-700">
              <AnimatedCounter value={uniquenessRate} />%
            </span>
            <span className="text-[11px] text-emerald-700 bg-emerald-100/80 border border-emerald-200 px-1.5 py-0.5 rounded-full font-mono font-medium">
              intégrité
            </span>
          </div>
        </motion.div>

        {/* 4. Base surveillée */}
        <motion.div variants={staggeredCardItem} className="p-4.5 rounded-xl border border-stone-200/90 hover:border-stone-900 bg-white hover:bg-stone-50/50 transition-all duration-300 ease-out hover:-translate-y-0.5 space-y-1.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
              Base surveillée
            </span>
            <FileText className="w-3.5 h-3.5 text-stone-500" />
          </div>
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono text-stone-900">
              <AnimatedCounter value={enquetes.length} />
            </span>
            <span className="text-[11px] text-stone-500 font-mono">fiches</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Filter and Search Bar (Clean without heavy borders) */}
      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher (nom, téléphone, code unique, région)..."
            className="w-full pl-9 pr-8 py-2 bg-stone-50 hover:bg-stone-100/70 focus:bg-white rounded-lg text-xs text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-400 transition-all font-sans border-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedMatchType}
            onChange={(e) => setSelectedMatchType(e.target.value)}
            className="px-3 py-2 bg-stone-50 rounded-lg text-xs font-serif font-medium text-stone-800 focus:outline-hidden cursor-pointer border-none"
          >
            <option value="TOUS">Tous les types ({duplicateGroups.length})</option>
            <option value="TELEPHONE">📞 Téléphone identique</option>
            <option value="NOM_REGION">👤 Même nom & région</option>
            <option value="NOM_INVERSE">🔄 Noms inversés</option>
            <option value="NOM_QUESTIONNAIRE">📋 Questionnaire répété</option>
            <option value="CODE">🔑 Code unique identique</option>
          </select>
        </div>
      </div>

      {/* Main Groups & Tables List (NO heavy background borders) */}
      {duplicateGroups.length === 0 ? (
        /* Empty State: 100% Clean */
        <div className="py-16 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-serif font-bold text-stone-900">
              Base de données 100% Intègre & Conforme
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed font-sans">
              Aucun doublon n'a été détecté dans les {enquetes.length} fiches enregistrées. Le moteur phonétique et d'intégrité analyse en continu les fiches PostgreSQL.
            </p>
          </div>
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="py-12 text-center text-xs text-stone-500 font-serif italic">
          Aucun groupe de doublons ne correspond à votre filtre "{searchTerm}".
        </div>
      ) : (
        <>
          <motion.div
            variants={staggeredContainer}
            initial="hidden"
            animate="show"
            className="space-y-8"
          >
            {paginatedGroups.map((group, gIdx) => {
              const actualIndex = (currentPage - 1) * itemsPerPage + gIdx + 1;
              return (
                <motion.div
                  key={group.id}
                  variants={staggeredCardItem}
                  className="space-y-2"
                >
                  {/* Group Header (Clean, borderless minimal line) */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-200/80">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs font-bold text-stone-400">
                        #{actualIndex}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider ${
                          group.matchType === 'TELEPHONE' || group.matchType === 'CODE'
                            ? 'bg-rose-100 text-rose-800'
                            : group.matchType === 'NOM_REGION' || group.matchType === 'NOM_INVERSE'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-stone-200 text-stone-800'
                        }`}
                      >
                        {group.matchType}
                      </span>
                      <h3 className="font-serif font-bold text-stone-900 text-sm">
                        {group.reason}
                      </h3>
                      <span className="text-xs text-stone-400 font-mono">
                        ({group.count} fiches)
                      </span>
                    </div>

                    {/* Arbitration Actions */}
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => setArbitratingGroup(group)}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-[#4F2EBD] to-[#3B1F99] hover:from-[#4323A5] hover:to-[#341883] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-[0_4px_12px_rgba(79,46,189,0.25)] hover:shadow-[0_6px_16px_rgba(79,46,189,0.35)] transition-all cursor-pointer active:scale-95"
                        title="Ouvrir la vue comparative et choisir les données à conserver"
                      >
                        <GitMerge className="w-3.5 h-3.5 text-purple-200" />
                        <span>Comparer & Arbitrer</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => ignoreDuplicateGroup(group.id)}
                        className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-[#4F2EBD] hover:bg-purple-50/70 rounded-xl transition-colors cursor-pointer"
                        title="Considérer ces fiches comme distinctes et légitimes"
                      >
                        Ignorer
                      </button>
                    </div>
                  </div>

                  {/* Conflicting Surveys Table (Clean, borderless, airy) */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b-2 border-purple-100 bg-slate-50/70 text-slate-600 uppercase tracking-wider text-[10px] font-bold">
                          <th className="py-2.5 px-3 w-28">Rôle</th>
                          <th className="py-2.5 px-3">Code Unique</th>
                          <th className="py-2.5 px-3">Répondant</th>
                          <th className="py-2.5 px-3">Téléphone</th>
                          <th className="py-2.5 px-3">Questionnaire & Région</th>
                          <th className="py-2.5 px-3">Date & Enquêteur</th>
                          <th className="py-2.5 px-3">Qualité</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <motion.tbody
                        variants={staggeredContainer}
                        initial="hidden"
                        animate="show"
                        className="divide-y divide-slate-100 font-sans text-slate-800"
                      >
                        {group.enquetes.map((enq, idx) => {
                          const isPrimary = idx === 0;
                          const score = calculateEnqueteScore(enq);
                          const isBeingDeleted =
                            isDeletingId === (enq.id_enquete || enq.id || enq.code_unique);

                          return (
                            <motion.tr
                              key={enq.id_enquete || enq.code_unique || idx}
                              variants={staggeredRowItem}
                              className={`hover:bg-purple-50/40 transition-all duration-150 cursor-pointer group ${
                                isPrimary ? 'bg-purple-50/20' : ''
                              }`}
                            >
                              {/* Role Badge */}
                              <td className="py-2.5 px-3">
                                {isPrimary ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    <CheckCircle2 className="w-3 h-3" /> Fiche Principale
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                    <AlertCircle className="w-3 h-3" /> Doublon #{idx}
                                  </span>
                                )}
                              </td>

                              {/* Code unique */}
                              <td className="py-2.5 px-3 font-mono font-bold text-slate-900 group-hover:text-[#4F2EBD] transition-colors">
                                {enq.code_unique || enq.id}
                              </td>

                              {/* Nom & Prenom */}
                              <td className="py-2.5 px-3 font-semibold text-slate-900">
                                {formatRespondentName(enq.nom, enq.prenom)}
                              </td>

                              {/* Téléphone */}
                              <td className="py-2.5 px-3 font-mono text-slate-600">
                                {enq.telephone || '—'}
                              </td>

                              {/* Questionnaire & Region */}
                              <td className="py-2.5 px-3">
                                <div className="font-medium text-slate-800 truncate max-w-[200px]">
                                  {enq.questionnaire_titre || enq.questionnaires?.titre || 'Enquête'}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {enq.region ? `Région ${enq.region}` : 'Région non précisée'}
                                </div>
                              </td>

                              {/* Date & Enquêteur */}
                              <td className="py-2.5 px-3 text-slate-600">
                                <div className="font-mono text-[11px]">{enq.date_enquete || '—'}</div>
                                <div className="text-[11px] text-slate-400">
                                  {enq.enqueteur_nom || 'Enquêteur'}
                                </div>
                              </td>

                              {/* Qualité Score */}
                              <td className="py-2.5 px-3">
                                <span className="text-[11px] font-mono font-semibold text-slate-700">
                                  {score} pts
                                </span>
                              </td>

                              {/* Actions */}
                              <td className="py-2.5 px-3 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => viewEnqueteDetail(enq)}
                                    className="p-1.5 text-slate-400 hover:text-[#4F2EBD] hover:bg-purple-50 rounded-lg transition-colors cursor-pointer"
                                    title="Consulter les détails de cette fiche"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>

                                  {!isPrimary && isAdmin && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQuickDeleteTarget({
                                          group,
                                          primaryEnquete: group.primaryEnquete,
                                          duplicateToRemove: enq,
                                        })
                                      }
                                      disabled={isBeingDeleted}
                                      className="px-2 py-1 text-[11px] text-rose-700 hover:bg-rose-50 rounded-lg font-semibold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                                      title="Supprimer ce doublon et valider la fiche principale"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      <span>Supprimer</span>
                                    </button>
                                  )}
                                </div>
                              </td>
                            </motion.tr>
                          );
                        })}
                      </motion.tbody>
                    </table>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Animated Pagination (Automatically displayed when > 10 groups) */}
          <AnimatedTablePagination
            currentPage={currentPage}
            totalItems={filteredGroups.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
            itemsPerPageOptions={[10, 20, 50]}
            label="groupes de doublons"
            threshold={10}
            className="mt-6"
          />
        </>
      )}

      {/* Side-by-Side Comparison & Full Arbitration Modal */}
      {arbitratingGroup && (
        <ArbitrationModal
          isOpen={Boolean(arbitratingGroup)}
          group={arbitratingGroup}
          onClose={() => setArbitratingGroup(null)}
          onKeepPrimary={handleModalKeepPrimary}
          onMergeAndResolve={handleModalMergeAndResolve}
          onIgnoreGroup={ignoreDuplicateGroup}
          isAdmin={isAdmin}
        />
      )}

      {/* Quick Delete Confirmation Modal */}
      {quickDeleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4 text-stone-800">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center">
                <Trash2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif font-bold text-base text-stone-900">
                Confirmer la suppression du doublon
              </h3>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed font-sans">
              Êtes-vous sûr de vouloir supprimer la fiche doublon{' '}
              <strong className="font-mono text-stone-900">
                {quickDeleteTarget.duplicateToRemove.code_unique ||
                  quickDeleteTarget.duplicateToRemove.id}
              </strong>{' '}
              au profit de la fiche principale{' '}
              <strong className="font-mono text-stone-900">
                {quickDeleteTarget.primaryEnquete.code_unique}
              </strong>{' '}
              ? Cette action est irréversible dans la base PostgreSQL.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setQuickDeleteTarget(null)}
                className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-800 rounded-lg transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleExecuteQuickDelete}
                disabled={Boolean(isDeletingId)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-serif font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeletingId ? 'Suppression...' : 'Supprimer définitivement'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
