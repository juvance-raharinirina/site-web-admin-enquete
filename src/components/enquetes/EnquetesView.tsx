import React, { useState, useMemo, useEffect } from 'react';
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
  ShieldAlert,
  Smartphone,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete } from '../../types';
import { ActionMenu } from '../common/ActionMenu';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';
import { TableSkeleton } from '../common/SkeletonLoader';
import { EmptyState } from '../common/EmptyState';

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

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (localSearch.trim()) count++;
    if (selectedQuestionnaire !== 'TOUS') count++;
    if (selectedEnqueteur !== 'TOUS') count++;
    if (selectedRegion !== 'TOUS') count++;
    if (selectedSync !== 'TOUS') count++;
    if (selectedDateRange !== 'TOUS') count++;
    return count;
  }, [localSearch, selectedQuestionnaire, selectedEnqueteur, selectedRegion, selectedSync, selectedDateRange]);

  // Filtered dataset
  const filteredEnquetes = useMemo(() => {
    return enquetes.filter((item) => {
      // Search match
      const query = localSearch.toLowerCase().trim();
      const matchSearch =
        query === '' ||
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
  }, [enquetes, localSearch, selectedQuestionnaire, selectedEnqueteur, selectedRegion, selectedSync, selectedDateRange]);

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
        message: 'Le registre a été actualisé depuis PostgreSQL Supabase.',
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
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Registre des Enquêtes
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-mono text-xs font-semibold">
              {enquetes.length}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Base de données centrale des questionnaires collectés sur le terrain
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            title="Rafraîchir les données depuis Supabase"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-[#1F4E79]' : 'text-slate-500'}`} />
            <span className="hidden sm:inline">Actualiser</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-xl text-xs font-medium flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            title="Exporter la liste filtrée en format CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Exporter CSV</span>
          </button>

          <button
            type="button"
            onClick={openCreateEnquete}
            className="px-4 py-2 bg-[#1F4E79] hover:bg-[#173d60] active:bg-[#13304c] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle enquête</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar - Clean SaaS Container */}
      <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          {/* Search input with clean clear button */}
          <div className="relative flex-1 min-w-0">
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

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Questionnaire */}
            <select
              value={selectedQuestionnaire}
              onChange={(e) => {
                setSelectedQuestionnaire(e.target.value);
                setCurrentPage(1);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                selectedQuestionnaire !== 'TOUS'
                  ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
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
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                selectedEnqueteur !== 'TOUS'
                  ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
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
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                selectedRegion !== 'TOUS'
                  ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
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
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                selectedSync !== 'TOUS'
                  ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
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

            {/* Reset button */}
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-2.5 py-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors font-medium flex items-center gap-1 cursor-pointer"
                title="Réinitialiser tous les filtres"
              >
                <X className="w-3.5 h-3.5" />
                <span>Effacer ({activeFiltersCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Active Filter Chips & Live Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-slate-700 font-semibold text-[11px]">
              {filteredEnquetes.length} {filteredEnquetes.length <= 1 ? 'enquête' : 'enquêtes'}{' '}
              {filteredEnquetes.length !== enquetes.length ? `sur ${enquetes.length}` : 'au total'}
            </span>

            {localSearch.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-mono text-[11px]">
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
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-mono text-[11px]">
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
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-800 rounded-md font-mono text-[11px]">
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
          </div>
        </div>

        {/* Batch action bar when items selected */}
        {selectedIds.length > 0 && (
          <div className="p-3 bg-slate-900 text-white rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-150">
            <span className="font-semibold">
              {selectedIds.length} enquête(s) sélectionnée(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBatchSync}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Synchroniser ({selectedIds.length})</span>
              </button>

              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => setShowBatchDeleteModal(true)}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Supprimer ({selectedIds.length})</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-400 flex items-center gap-1 italic">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  Suppression réservée à l'administrateur
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Main Surveys Table - Enterprise SaaS Design */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={8} />
        ) : filteredEnquetes.length === 0 ? (
          <EmptyState
            title="Aucune enquête trouvée"
            description="Aucun enregistrement ne correspond à vos filtres actuels. Réinitialisez les filtres ou créez une nouvelle fiche."
            actionLabel="Nouvelle enquête"
            onAction={openCreateEnquete}
            secondaryActionLabel="Réinitialiser les filtres"
            onSecondaryAction={handleResetFilters}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-[11px] font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4 w-10 text-center">
                      <button
                        type="button"
                        onClick={toggleSelectAll}
                        className="cursor-pointer text-slate-400 hover:text-slate-700"
                        title="Tout sélectionner"
                      >
                        {selectedIds.length === paginatedList.length && paginatedList.length > 0 ? (
                          <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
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
                <tbody className="divide-y divide-slate-100">
                  {paginatedList.map((item) => {
                    const isSelected = selectedIds.includes(item.id);
                    const isSync = item.sync_status === 'SYNCHRONISEE';
                    const isPending = item.sync_status === 'EN_ATTENTE';

                    return (
                      <tr
                        key={item.id}
                        onClick={() => viewEnqueteDetail(item)}
                        className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                          isSelected ? 'bg-blue-50/40' : ''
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
                            className="cursor-pointer text-slate-400 hover:text-slate-700"
                          >
                            {isSelected ? (
                              <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400" />
                            )}
                          </button>
                        </td>

                        {/* Code Unique */}
                        <td className="py-3.5 px-3">
                          <span className="font-mono font-bold text-slate-900 text-xs">
                            {item.code_unique || item.id}
                          </span>
                        </td>

                        {/* Respondent details */}
                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-slate-900 text-xs">
                            {item.nom || '—'} {item.prenom || ''}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {item.telephone || 'Sans téléphone'}
                            {item.sexe ? ` • ${item.sexe === 'F' ? 'Féminin' : item.sexe === 'M' ? 'Masculin' : item.sexe}` : ''}
                          </div>
                        </td>

                        {/* Questionnaire */}
                        <td className="py-3.5 px-3 hidden md:table-cell max-w-[180px]">
                          <span className="text-slate-700 truncate block font-medium">
                            {item.questionnaire_titre || 'Enquête terrain'}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono block">
                            {item.questionnaire_id || 'QST-001'}
                          </span>
                        </td>

                        {/* Region & Commune */}
                        <td className="py-3.5 px-3 hidden lg:table-cell">
                          <span className="text-slate-800 font-medium block">
                            {item.region || '—'}
                          </span>
                          <span className="text-[11px] text-slate-500 block truncate">
                            {item.commune || item.district || '—'}
                          </span>
                        </td>

                        {/* Enqueteur */}
                        <td className="py-3.5 px-3 hidden sm:table-cell">
                          <span className="text-slate-700 font-medium block truncate max-w-[140px]">
                            {item.enqueteur_nom || 'Enquêteur'}
                          </span>
                          {item.enqueteur_telephone && (
                            <span className="text-[10px] text-slate-400 font-mono block">
                              {item.enqueteur_telephone}
                            </span>
                          )}
                        </td>

                        {/* Date */}
                        <td className="py-3.5 px-3 hidden xl:table-cell">
                          <span className="text-slate-600 font-mono text-[11px]">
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
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              isSync
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : isPending
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="p-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
              {/* Left: Prev / Next & Page numbers */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  aria-label="Page précédente"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum = i + 1;
                  if (totalPages > 5 && currentPage > 3) {
                    pageNum = Math.min(totalPages - 4 + i, currentPage - 2 + i);
                  }
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-7 h-7 rounded-lg font-mono text-xs transition-colors cursor-pointer ${
                        currentPage === pageNum
                          ? 'bg-[#1F4E79] text-white font-bold shadow-2xs'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 rounded-lg border border-slate-200 text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  aria-label="Page suivante"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Right: Items per page & Total summary */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500">Lignes par page:</span>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="border border-slate-200 rounded-lg px-2 py-1 bg-white text-slate-800 font-mono text-xs cursor-pointer focus:outline-hidden"
                  >
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                  </select>
                </div>
                <span className="text-slate-300">•</span>
                <span className="font-mono text-slate-700">
                  Page {currentPage} sur {totalPages} ({filteredEnquetes.length} résultats)
                </span>
              </div>
            </div>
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
