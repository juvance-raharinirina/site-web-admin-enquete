import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckSquare,
  Square,
  FileSpreadsheet,
  X,
  Copy,
  FileText,
  User,
  Image as ImageIcon,
  Mic,
  AlertCircle,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Smartphone,
  Calendar,
  SlidersHorizontal,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete } from '../../types';
import { formatRespondentName } from '../../utils/formatters';
import { ActionMenu } from '../common/ActionMenu';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';
import { TableSkeleton } from '../common/SkeletonLoader';
import { EmptyState } from '../common/EmptyState';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { staggeredContainer, staggeredRowItem, staggeredCardItem } from '../../utils/motionVariants';

export const EnquetesView: React.FC = () => {
  const {
    enquetes,
    questionnaires,
    viewEnqueteDetail,
    openEditEnquete,
    deleteEnquete,
    deleteMultipleEnquetes,
    openCreateEnquete,
    forceSyncEnquete,
    selectedQuestionnaireFilter,
    setSelectedQuestionnaireFilter,
    isAdmin,
    isEnqueteur,
    isLoading,
    showToast,
    refreshAllData,
    stats,
    setActiveTab,
  } = useApp();

  // Deletion modals state
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [showBatchDeleteModal, setShowBatchDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters state
  const [localSearch, setLocalSearch] = useState('');
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<string>('TOUS');
  const [selectedEnqueteur, setSelectedEnqueteur] = useState<string>('TOUS');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUS');
  const [selectedSync, setSelectedSync] = useState<string>('TOUS');
  const [selectedDateRange, setSelectedDateRange] = useState<string>('TOUS');
  const [filterDuplicatesOnly, setFilterDuplicatesOnly] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (localSearch.trim()) count++;
    if (selectedQuestionnaire !== 'TOUS') count++;
    if (selectedEnqueteur !== 'TOUS') count++;
    if (selectedRegion !== 'TOUS') count++;
    if (selectedSync !== 'TOUS') count++;
    if (selectedDateRange !== 'TOUS') count++;
    if (filterDuplicatesOnly) count++;
    return count;
  }, [localSearch, selectedQuestionnaire, selectedEnqueteur, selectedRegion, selectedSync, selectedDateRange, filterDuplicatesOnly]);

  // Auto-open filters if any filter is active
  useEffect(() => {
    if (activeFiltersCount > 0 || selectedQuestionnaireFilter) {
      setShowFilters(true);
    }
  }, [activeFiltersCount, selectedQuestionnaireFilter]);

  // Sync with global filter if navigated from QuestionnairesView
  useEffect(() => {
    if (selectedQuestionnaireFilter) {
      setSelectedQuestionnaire(selectedQuestionnaireFilter);
    }
  }, [selectedQuestionnaireFilter]);

  // Multi selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Dynamic lists for filters
  const dynamicRegions = useMemo(() => {
    const list = Array.from(new Set(enquetes.map((e) => e.region).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [enquetes]);

  const dynamicEnqueteurs = useMemo(() => {
    const list = Array.from(new Set(enquetes.map((e) => e.enqueteur_nom).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [enquetes]);

  const dynamicQuestionnaires = useMemo(() => {
    return questionnaires;
  }, [questionnaires]);

  // Dynamic counts for filters
  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    enquetes.forEach((e) => {
      if (e.region) {
        map[e.region] = (map[e.region] || 0) + 1;
      }
    });
    return map;
  }, [enquetes]);

  const syncCounts = useMemo(() => {
    return {
      SYNCHRONISEE: enquetes.filter((e) => e.sync_status === 'SYNCHRONISEE').length,
      EN_ATTENTE: enquetes.filter((e) => e.sync_status === 'EN_ATTENTE').length,
      ECHEC: enquetes.filter((e) => e.sync_status === 'ECHEC').length,
    };
  }, [enquetes]);

  // Filtered dataset before grouping
  const rawFilteredEnquetes = useMemo(() => {
    return enquetes.filter((item) => {
      // Duplicate match
      if (filterDuplicatesOnly && !item.is_duplicate) {
        return false;
      }

      // Search match
      const query = localSearch.toLowerCase().trim();
      const respondentFormatted = formatRespondentName(item.nom, item.prenom).toLowerCase();
      const matchSearch =
        query === '' ||
        respondentFormatted.includes(query) ||
        `${item.nom || ''} ${item.prenom || ''}`.toLowerCase().includes(query) ||
        (item.telephone && item.telephone.includes(query)) ||
        (item.id && item.id.toLowerCase().includes(query)) ||
        (item.code_unique && item.code_unique.toLowerCase().includes(query)) ||
        (item.commune && item.commune.toLowerCase().includes(query)) ||
        (item.questionnaire_titre && item.questionnaire_titre.toLowerCase().includes(query)) ||
        (item.enqueteur_nom && item.enqueteur_nom.toLowerCase().includes(query));

      // Questionnaire match
      const matchQuestionnaire =
        selectedQuestionnaire === 'TOUS' ||
        item.questionnaire_id === selectedQuestionnaire ||
        (item.id_questionnaire && String(item.id_questionnaire) === selectedQuestionnaire);

      // Enqueteur match
      const matchEnqueteur =
        selectedEnqueteur === 'TOUS' || item.enqueteur_nom === selectedEnqueteur;

      // Region match
      const matchRegion = selectedRegion === 'TOUS' || item.region === selectedRegion;

      // Sync status match
      const matchSync = selectedSync === 'TOUS' || item.sync_status === selectedSync;

      // Date range match
      let matchDate = true;
      if (selectedDateRange === 'TODAY') {
        const todayStr = new Date().toISOString().slice(0, 10);
        matchDate = Boolean(item.date_enquete && item.date_enquete.startsWith(todayStr));
      }

      return matchSearch && matchQuestionnaire && matchEnqueteur && matchRegion && matchSync && matchDate;
    });
  }, [enquetes, localSearch, selectedQuestionnaire, selectedEnqueteur, selectedRegion, selectedSync, selectedDateRange, filterDuplicatesOnly]);

  // Group by code_unique so each unique respondent code appears ONLY ONCE in the Registre des Enquêtes list
  const filteredEnquetes = useMemo(() => {
    const map = new Map<string, Enquete[]>();

    rawFilteredEnquetes.forEach((item) => {
      const codeKey = (item.code_unique && item.code_unique.trim() !== '')
        ? item.code_unique.trim().toLowerCase()
        : String(item.id || item.id_enquete || Math.random());

      if (!map.has(codeKey)) {
        map.set(codeKey, []);
      }
      map.get(codeKey)!.push(item);
    });

    const deduplicatedList: Enquete[] = [];

    map.forEach((groupItems) => {
      const primaryItem = groupItems[0];

      const qTitlesSet = new Set<string>();
      groupItems.forEach((it) => {
        if (it.questionnaire_titre) {
          qTitlesSet.add(it.questionnaire_titre);
        }
      });
      const qTitlesArray = Array.from(qTitlesSet);

      let overallSync = primaryItem.sync_status || 'SYNCHRONISEE';
      if (groupItems.some((it) => it.sync_status === 'ECHEC' || it.sync_status === 'ERREUR')) {
        overallSync = 'ECHEC';
      } else if (groupItems.some((it) => it.sync_status === 'EN_ATTENTE')) {
        overallSync = 'EN_ATTENTE';
      }

      const isAnyDuplicate = groupItems.some((it) => it.is_duplicate);

      const nomWithFallback = groupItems.find((it) => it.nom)?.nom || primaryItem.nom;
      const prenomWithFallback = groupItems.find((it) => it.prenom)?.prenom || primaryItem.prenom;
      const telWithFallback = groupItems.find((it) => it.telephone)?.telephone || primaryItem.telephone;
      const regionWithFallback = groupItems.find((it) => it.region)?.region || primaryItem.region;
      const communeWithFallback = groupItems.find((it) => it.commune)?.commune || primaryItem.commune;

      deduplicatedList.push({
        ...primaryItem,
        nom: nomWithFallback,
        prenom: prenomWithFallback,
        telephone: telWithFallback,
        region: regionWithFallback,
        commune: communeWithFallback,
        sync_status: overallSync,
        is_duplicate: isAnyDuplicate,
        total_questionnaires_for_code: groupItems.length,
        questionnaires_titles_for_code: qTitlesArray,
        all_enquetes_for_code: groupItems,
      });
    });

    return deduplicatedList;
  }, [rawFilteredEnquetes]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredEnquetes.length / itemsPerPage) || 1;
  const paginatedList = filteredEnquetes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Selection toggle
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedList.map((e) => e.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Batch actions
  const handleBatchSync = async () => {
    for (const id of selectedIds) {
      await forceSyncEnquete(id);
    }
    showToast({
      type: 'success',
      title: 'Synchronisation groupée',
      message: `${selectedIds.length} enquête(s) synchronisée(s).`,
    });
    setSelectedIds([]);
  };

  const confirmBatchDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMultipleEnquetes(selectedIds);
      setSelectedIds([]);
      setShowBatchDeleteModal(false);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeleting(false);
    }
  };

  const confirmSingleDelete = async () => {
    if (!enqueteToDelete) return;
    setIsDeleting(true);
    try {
      await deleteEnquete(enqueteToDelete.id_enquete || enqueteToDelete.id);
      setEnqueteToDelete(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsDeleting(false);
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSelectedRegion('TOUS');
    setSelectedSync('TOUS');
    setSelectedDateRange('TOUS');
    setSelectedQuestionnaire('TOUS');
    setSelectedEnqueteur('TOUS');
    setSelectedQuestionnaireFilter(null);
    setFilterDuplicatesOnly(false);
    setLocalSearch('');
    setCurrentPage(1);
  };

  // Manual refresh
  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAllData();
      showToast({
        type: 'info',
        title: 'Données actualisées',
        message: 'Le registre a été actualisé avec succès.',
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Code_Unique',
      'Questionnaire_Titre',
      'Nom',
      'Prenom',
      'Sexe',
      'Age',
      'Telephone',
      'Region',
      'Commune',
      'Date_Enquete',
      'Statut_Sync',
      'Enqueteur',
    ];
    const rows = filteredEnquetes.map((e) => [
      e.id,
      `"${e.code_unique || e.id}"`,
      `"${e.questionnaire_titre || ''}"`,
      `"${e.nom || ''}"`,
      `"${e.prenom || ''}"`,
      `"${e.sexe || ''}"`,
      e.age || '',
      `"${e.telephone || ''}"`,
      `"${e.region || ''}"`,
      `"${e.commune || ''}"`,
      `"${e.date_enquete || ''}"`,
      e.sync_status,
      `"${e.enqueteur_nom || ''}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `enquetes_madagascar_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast({
      type: 'success',
      title: 'Export CSV réussi',
      message: `${filteredEnquetes.length} enregistrements exportés en fichier CSV.`,
    });
  };

  return (
    <div className="space-y-5 pb-12 animate-in fade-in duration-150">
      {/* Page Title & Main Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
              Registre des Enquêtes
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[#EAF2F8] border border-[#1F4E79]/20 text-[#1F4E79] font-mono text-xs font-semibold">
              {enquetes.length}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Base de données centrale des questionnaires collectés sur le terrain
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="p-2 text-stone-500 hover:text-[#1F4E79] hover:bg-[#EAF2F8] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            title="Actualiser les données"
            aria-label="Actualiser"
          >
            <RotateCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin text-[#1F4E79]' : 'text-stone-500'}`} />
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="p-2 text-stone-500 hover:text-[#16A34A] hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
            title="Exporter CSV"
            aria-label="Exporter CSV"
          >
            <FileSpreadsheet className="w-5 h-5 text-[#16A34A]" />
          </button>

          <button
            type="button"
            onClick={() => openCreateEnquete()}
            className="px-4 py-2 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle enquête</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar - Placed Directly Without Background Card Border (Tahaka ny sasany) */}
      <div className="w-full space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search input with clean clear button */}
          <div className="relative w-full sm:max-w-sm min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Rechercher par répondant, code unique, commune, enquêteur..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 hover:bg-slate-100/60 focus:bg-white border border-slate-200 focus:border-[#1F4E79] rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/10 transition-all"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                aria-label="Effacer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Toggle Filter Button */}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`px-3 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all duration-150 cursor-pointer shrink-0 ${
              showFilters || activeFiltersCount > 0
                ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                : 'bg-white hover:bg-[#F6F8FB] hover:text-[#1F4E79] hover:border-[#1F4E79]/30 text-[#64748B] border-[#E2E8F0]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filtres</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-white text-[#1F4E79] text-[10px] font-bold flex items-center justify-center shadow-xs">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>

        {/* Animated Filters Dropdown Container */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -6 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -6 }}
              transition={{ duration: 0.22, ease: 'easeInOut' }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 p-3 bg-[#F6F8FB] backdrop-blur-xs border border-[#E2E8F0] rounded-2xl shadow-xs">
                {/* Questionnaire */}
                <select
                  value={selectedQuestionnaire}
                  onChange={(e) => {
                    setSelectedQuestionnaire(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                    selectedQuestionnaire !== 'TOUS'
                      ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                      : 'bg-white hover:bg-[#F6F8FB] hover:border-[#1F4E79]/30 text-[#0F172A] border-[#E2E8F0]'
                  }`}
                >
                  <option value="TOUS" className="bg-white text-slate-900">
                    Tous questionnaires ({dynamicQuestionnaires.length})
                  </option>
                  {dynamicQuestionnaires.map((q) => (
                    <option key={q.id} value={q.id} className="bg-white text-slate-900">
                      {q.titre || q.title || q.id}
                    </option>
                  ))}
                </select>

                {/* Enqueteur */}
                <select
                  value={selectedEnqueteur}
                  onChange={(e) => {
                    setSelectedEnqueteur(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                    selectedEnqueteur !== 'TOUS'
                      ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                      : 'bg-white hover:bg-[#F6F8FB] hover:border-[#1F4E79]/30 text-[#0F172A] border-[#E2E8F0]'
                  }`}
                >
                  <option value="TOUS" className="bg-white text-slate-900">
                    Tous enquêteurs ({dynamicEnqueteurs.length - 1})
                  </option>
                  {dynamicEnqueteurs
                    .filter((enq) => enq !== 'TOUS')
                    .map((enq) => (
                      <option key={enq} value={enq} className="bg-white text-slate-900">
                        {enq}
                      </option>
                    ))}
                </select>

                {/* Region */}
                <select
                  value={selectedRegion}
                  onChange={(e) => {
                    setSelectedRegion(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                    selectedRegion !== 'TOUS'
                      ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                      : 'bg-white hover:bg-[#F6F8FB] hover:border-[#1F4E79]/30 text-[#0F172A] border-[#E2E8F0]'
                  }`}
                >
                  <option value="TOUS" className="bg-white text-slate-900">
                    Toutes régions ({enquetes.length})
                  </option>
                  {dynamicRegions
                    .filter((r) => r !== 'TOUS')
                    .map((r) => (
                      <option key={r} value={r} className="bg-white text-slate-900">
                        {r} ({regionCounts[r] || 0})
                      </option>
                    ))}
                </select>

                {/* Sync status */}
                <select
                  value={selectedSync}
                  onChange={(e) => {
                    setSelectedSync(e.target.value);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                    selectedSync !== 'TOUS'
                      ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                      : 'bg-white hover:bg-[#F6F8FB] hover:border-[#1F4E79]/30 text-[#0F172A] border-[#E2E8F0]'
                  }`}
                >
                  <option value="TOUS" className="bg-white text-slate-900">
                    Tous statuts ({enquetes.length})
                  </option>
                  <option value="SYNCHRONISEE" className="bg-white text-slate-900">
                    Synchronisée ({syncCounts.SYNCHRONISEE})
                  </option>
                  <option value="EN_ATTENTE" className="bg-white text-slate-900">
                    En attente ({syncCounts.EN_ATTENTE})
                  </option>
                  <option value="ECHEC" className="bg-white text-slate-900">
                    Échec ({syncCounts.ECHEC})
                  </option>
                </select>

                {/* Quick Doublons Filter Button */}
                <button
                  type="button"
                  onClick={() => {
                    setFilterDuplicatesOnly((prev) => !prev);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                    filterDuplicatesOnly
                      ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                      : stats.doublonsDetectes > 0
                      ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                  title="Filtrer uniquement les fiches détectées comme doublons"
                >
                  <AlertTriangle className={`w-3.5 h-3.5 ${filterDuplicatesOnly ? 'text-white' : 'text-rose-600'}`} />
                  <span>Doublons ({stats.doublonsDetectes})</span>
                </button>

                {/* Reset button */}
                {activeFiltersCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-2.5 py-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors font-medium flex items-center gap-1 cursor-pointer ml-auto"
                    title="Réinitialiser tous les filtres"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Effacer ({activeFiltersCount})</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Filter Chips & Live Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 pt-1 border-t border-stone-100">
          <div className="flex flex-wrap items-center gap-1.5 font-serif">
            <span className="font-mono text-stone-700 font-semibold text-[11px]">
              {filteredEnquetes.length} {filteredEnquetes.length <= 1 ? 'enquête' : 'enquêtes'}{' '}
              {filteredEnquetes.length !== enquetes.length ? `sur ${enquetes.length}` : 'au total'}
            </span>

            {localSearch.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-100 text-stone-800 rounded-md font-mono text-[11px]">
                Recherche: "{localSearch}"
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-600 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedQuestionnaire !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-100 text-stone-800 rounded-md font-mono text-[11px]">
                Questionnaire:{' '}
                {dynamicQuestionnaires.find((q) => q.id === selectedQuestionnaire)?.titre || selectedQuestionnaire}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedQuestionnaire('TOUS');
                    setSelectedQuestionnaireFilter(null);
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-600 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedRegion !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-100 text-stone-800 rounded-md font-mono text-[11px]">
                Région: {selectedRegion}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRegion('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-600 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {filterDuplicatesOnly && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md font-semibold text-[11px]">
                Doublons uniquement
                <button
                  type="button"
                  onClick={() => {
                    setFilterDuplicatesOnly(false);
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-950 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Batch action bar when items selected */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-stone-700">
                {selectedIds.length} enquête(s) sélectionnée(s)
              </span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[11px] text-stone-400 hover:text-stone-600 underline cursor-pointer ml-1"
              >
                Désélectionner
              </button>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleBatchSync}
                className="hover:text-[#1F4E79] text-stone-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-stone-500" />
                <span>Synchroniser ({selectedIds.length})</span>
              </button>

              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => setShowBatchDeleteModal(true)}
                  className="hover:text-rose-600 text-stone-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-stone-500 hover:text-rose-600" />
                  <span>Supprimer ({selectedIds.length})</span>
                </button>
              ) : (
                <span className="text-[11px] text-stone-400 flex items-center gap-1 italic">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  Suppression réservée à l'administrateur
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Table - Placed Directly Without Background Border (Tahaka ny sasany) */}
      <div className="w-full">
        {isLoading ? (
          <TableSkeleton rows={8} />
        ) : filteredEnquetes.length === 0 ? (
          <EmptyState
            title="Aucune enquête trouvée"
            description="Aucun enregistrement ne correspond à vos filtres actuels. Réinitialisez les filtres ou créez une nouvelle fiche."
            actionLabel="Nouvelle enquête"
            onAction={() => openCreateEnquete()}
            secondaryActionLabel="Réinitialiser les filtres"
            onSecondaryAction={handleResetFilters}
          />
        ) : (
          <>
            <div className="overflow-x-auto min-h-[360px] pb-6">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/70 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4 w-10 text-center">
                      <button
                        type="button"
                        onClick={toggleSelectAll}
                        className="cursor-pointer text-stone-400 hover:text-[#1F4E79] transition-colors"
                        title="Tout sélectionner"
                      >
                        {selectedIds.length === paginatedList.length && paginatedList.length > 0 ? (
                          <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                        ) : (
                          <Square className="w-4 h-4 text-stone-400 hover:text-[#1F4E79]" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-3">Code Unique</th>
                    <th className="py-3 px-3">Répondant</th>
                    <th className="py-3 px-3 hidden md:table-cell">Questionnaire</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Localisation</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Enquêteur</th>
                    <th className="py-3 px-3 hidden xl:table-cell">Date</th>
                    <th className="py-3 px-3">Statut Sync</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <motion.tbody
                  variants={staggeredContainer}
                  initial="hidden"
                  animate="show"
                  className="divide-y divide-stone-200/70 text-stone-800"
                >
                  {paginatedList.map((item, idx) => {
                    const isSelected = selectedIds.includes(item.id);
                    const isSync = item.sync_status === 'SYNCHRONISEE';
                    const isPending = item.sync_status === 'EN_ATTENTE';

                    return (
                      <motion.tr
                        key={item.id_enquete ? `enq_${item.id_enquete}` : `enq_${item.id}_${idx}`}
                        variants={staggeredRowItem}
                        onClick={() => viewEnqueteDetail(item)}
                        className={`hover:bg-stone-50/70 transition-all duration-150 cursor-pointer group ${
                          isSelected
                            ? 'bg-[#EAF2F8]/70 border-l-4 border-l-[#1F4E79]'
                            : ''
                        }`}
                      >
                        {/* Checkbox */}
                        <td
                          className="py-3.5 px-4 text-center"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSelectOne(item.id);
                          }}
                        >
                          <button
                            type="button"
                            className="cursor-pointer text-stone-400 hover:text-[#1F4E79] transition-colors"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                            ) : (
                              <Square className="w-4 h-4 text-stone-400 hover:text-[#1F4E79]" />
                            )}
                          </button>
                        </td>

                        {/* Code Unique */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-mono font-semibold text-stone-600 group-hover:text-[#1F4E79] transition-colors text-xs">
                              {item.code_unique || item.id}
                            </span>
                            {item.total_questionnaires_for_code && item.total_questionnaires_for_code > 1 && (
                              <span
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#1F4E79]/10 text-[#1F4E79] border border-[#1F4E79]/20"
                                title={`Ce code unique possède ${item.total_questionnaires_for_code} questionnaires remplis : ${item.questionnaires_titles_for_code?.join(', ')}`}
                              >
                                <Layers className="w-2.5 h-2.5" />
                                <span>{item.total_questionnaires_for_code} Qst</span>
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Respondent details - clean Nom & Prenom without repetition */}
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-serif font-semibold text-stone-900 text-xs sm:text-sm">
                              {formatRespondentName(item.nom, item.prenom)}
                            </span>
                            {item.is_duplicate && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTab('doublons');
                                }}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition-colors cursor-pointer"
                                title={item.duplicate_reason || 'Doublon détecté - Cliquer pour arbitrer'}
                              >
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Doublon</span>
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Questionnaire */}
                        <td className="py-3.5 px-3 hidden md:table-cell max-w-[200px]">
                          {item.questionnaires_titles_for_code && item.questionnaires_titles_for_code.length > 1 ? (
                            <div className="truncate" title={item.questionnaires_titles_for_code.join(', ')}>
                              <span className="text-stone-900 font-serif font-semibold text-xs block truncate">
                                {item.questionnaires_titles_for_code[0]}
                              </span>
                              <span className="text-[10px] font-mono text-[#1F4E79] font-medium block">
                                +{item.questionnaires_titles_for_code.length - 1} autre(s) form.
                              </span>
                            </div>
                          ) : (
                            <span className="text-stone-800 truncate block font-serif font-medium text-xs">
                              {item.questionnaire_titre || 'Enquête terrain'}
                            </span>
                          )}
                        </td>

                        {/* Region & Commune */}
                        <td className="py-3.5 px-3 hidden lg:table-cell">
                          <span className="text-stone-800 font-serif font-medium block">
                            {item.region || '—'}
                          </span>
                          <span className="text-[11px] text-stone-500 font-serif italic block truncate">
                            {item.commune || item.district || '—'}
                          </span>
                        </td>

                        {/* Enqueteur */}
                        <td className="py-3.5 px-3 hidden sm:table-cell">
                          <span className="text-stone-700 font-serif font-medium block truncate max-w-[140px]">
                            {item.enqueteur_nom || 'Enquêteur'}
                          </span>
                          {item.enqueteur_telephone && (
                            <span className="text-[10px] text-stone-400 font-mono block">
                              {item.enqueteur_telephone}
                            </span>
                          )}
                        </td>

                        {/* Date */}
                        <td className="py-3.5 px-3 hidden xl:table-cell">
                          <span className="text-stone-600 font-mono text-[11px]">
                            {item.date_enquete
                              ? new Date(item.date_enquete).toLocaleDateString('fr-FR', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : '—'}
                          </span>
                        </td>

                        {/* Sync Status Badge */}
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                              isSync
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : isPending
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-rose-50 text-rose-800 border-rose-200'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isSync
                                  ? 'bg-emerald-600'
                                  : isPending
                                  ? 'bg-amber-600 animate-pulse'
                                  : 'bg-rose-600'
                              }`}
                            />
                            <span>
                              {isSync ? 'Synchronisée' : isPending ? 'En attente' : 'Échec'}
                            </span>
                          </span>
                        </td>

                        {/* Actions menu */}
                        <td
                          className="py-3.5 px-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ActionMenu
                            items={[
                              {
                                label: 'Voir les détails',
                                icon: <Eye className="w-3.5 h-3.5 text-[#1F4E79]" />,
                                onClick: () => viewEnqueteDetail(item),
                              },
                              {
                                label: 'Modifier la fiche',
                                icon: <Edit2 className="w-3.5 h-3.5 text-slate-600" />,
                                onClick: () => openEditEnquete(item),
                              },
                              {
                                label: 'Forcer synchronisation',
                                icon: <RotateCw className="w-3.5 h-3.5 text-emerald-600" />,
                                onClick: async () => {
                                  await forceSyncEnquete(item.id_enquete || item.id);
                                },
                              },
                              {
                                label: isAdmin ? 'Supprimer définitivement' : 'Supprimer (Admin requis)',
                                icon: <Trash2 className="w-3.5 h-3.5" />,
                                variant: 'danger',
                                disabled: !isAdmin,
                                dividerBefore: true,
                                onClick: () => {
                                  if (isAdmin) setEnqueteToDelete(item);
                                },
                              },
                            ]}
                            align="right"
                            label={`Actions pour ${item.code_unique || item.id}`}
                          />
                        </td>
                      </motion.tr>
                    );
                  })}
                </motion.tbody>
              </table>
            </div>

            {/* Animated Pagination (Appears automatically when > 10 rows) */}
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
          </>
        )}
      </div>

      {/* Confirmation Modal for Single Deletion */}
      <ConfirmDeleteModal
        isOpen={Boolean(enqueteToDelete)}
        title="Supprimer l'enquête terrain"
        itemName={enqueteToDelete ? `${enqueteToDelete.code_unique || enqueteToDelete.id} • ${enqueteToDelete.nom} ${enqueteToDelete.prenom}` : undefined}
        description="Cette action est irréversible et supprimera définitivement cette fiche et toutes ses réponses associées de la base de données Supabase."
        isLoading={isDeleting}
        onConfirm={confirmSingleDelete}
        onClose={() => setEnqueteToDelete(null)}
      />

      {/* Confirmation Modal for Batch Deletion */}
      <ConfirmDeleteModal
        isOpen={showBatchDeleteModal}
        title="Suppression groupée"
        itemName={`${selectedIds.length} enquêtes sélectionnées`}
        description="Cette action est irréversible. L'ensemble des fiches sélectionnées et leurs réponses seront définitivement supprimées de la base Supabase."
        isLoading={isDeleting}
        onConfirm={confirmBatchDelete}
        onClose={() => setShowBatchDeleteModal(false)}
      />
    </div>
  );
};
