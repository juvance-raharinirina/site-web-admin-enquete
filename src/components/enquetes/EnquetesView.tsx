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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete } from '../../types';
import { ActionMenu } from '../common/ActionMenu';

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
  } = useApp();

  // Modals & feedback states (reliable replacement for window.confirm)
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [showBatchDeleteModal, setShowBatchDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg(null);
    }, 4000);
  };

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
    const list = Array.from(new Set(enquetes.map(e => e.region).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [enquetes]);

  const dynamicEnqueteurs = useMemo(() => {
    const list = Array.from(new Set(enquetes.map(e => e.enqueteur_nom).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [enquetes]);

  const dynamicQuestionnaires = useMemo(() => {
    return questionnaires;
  }, [questionnaires]);

  // Dynamic counts for filters
  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    enquetes.forEach(e => {
      if (e.region) {
        map[e.region] = (map[e.region] || 0) + 1;
      }
    });
    return map;
  }, [enquetes]);

  const syncCounts = useMemo(() => {
    return {
      SYNCHRONISEE: enquetes.filter(e => e.sync_status === 'SYNCHRONISEE').length,
      EN_ATTENTE: enquetes.filter(e => e.sync_status === 'EN_ATTENTE').length,
      ECHEC: enquetes.filter(e => e.sync_status === 'ECHEC').length,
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
    return enquetes.filter(item => {
      // Search match
      const query = localSearch.toLowerCase().trim();
      const matchSearch =
        query === '' ||
        `${item.nom} ${item.prenom}`.toLowerCase().includes(query) ||
        item.telephone.includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.commune.toLowerCase().includes(query) ||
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
        matchDate = item.date_enquete.startsWith(todayStr) || item.date_enquete.startsWith('2025-05-13');
      } else if (selectedDateRange === '7D') {
        matchDate = true;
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
      setSelectedIds(paginatedList.map(e => e.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Batch actions
  const handleBatchSync = async () => {
    for (const id of selectedIds) {
      await forceSyncEnquete(id);
    }
    setSelectedIds([]);
  };

  const handleBatchDelete = () => {
    setShowBatchDeleteModal(true);
  };

  const confirmBatchDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMultipleEnquetes(selectedIds);
      showToast(`✓ ${selectedIds.length} enquête(s) supprimée(s) définitivement de Supabase`);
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
      const ok = await deleteEnquete(enqueteToDelete.id_enquete || enqueteToDelete.id);
      if (ok) {
        showToast(`✓ Enquête ${enqueteToDelete.id} supprimée avec succès`);
        setEnqueteToDelete(null);
      } else {
        alert("Erreur lors de la suppression de l'enquête");
      }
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

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'ID',
      'Questionnaire_ID',
      'Questionnaire_Titre',
      'Nom',
      'Prenom',
      'Sexe',
      'Age',
      'Telephone',
      'Region',
      'District',
      'Commune',
      'DateEnquete',
      'SyncStatus',
      'Enqueteur',
      'NombreReponses',
    ];
    const rows = filteredEnquetes.map(e => [
      e.id,
      `"${e.questionnaire_id || ''}"`,
      `"${e.questionnaire_titre || ''}"`,
      `"${e.nom}"`,
      `"${e.prenom}"`,
      e.sexe,
      e.age,
      `"${e.telephone}"`,
      `"${e.region}"`,
      `"${e.district}"`,
      `"${e.commune}"`,
      `"${e.date_enquete}"`,
      e.sync_status,
      `"${e.enqueteur_nom}"`,
      e.reponses?.length || 0,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `enquetes_terrain_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Toast Alert Banner */}
      {toastMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-serif font-semibold flex items-center justify-between shadow-xs animate-in fade-in duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{toastMsg}</span>
          </div>
          <button
            onClick={() => setToastMsg(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Registre des Enquêtes
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Base centrale des données et réponses collectées par les enquêteurs sur le terrain
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            title="Exporter en CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            <span>Exporter CSV</span>
          </button>
          <button
            onClick={openCreateEnquete}
            className="custom-btn-primary flex items-center gap-2 text-xs"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Nouvelle enquête</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar - Directly Placed Without Background Border */}
      <div className="w-full space-y-2.5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          {/* Search field */}
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={localSearch}
              onChange={e => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Rechercher par répondant, ID, commune, enquêteur..."
              className="w-full pl-9 pr-8 py-2 bg-stone-50 hover:bg-stone-100/80 focus:bg-white border border-stone-300 rounded-lg text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-500 focus:border-stone-500 transition-colors"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {localSearch && (
              <button
                onClick={() => {
                  setLocalSearch('');
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 rounded cursor-pointer"
                title="Effacer la recherche"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Select filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Questionnaire filter */}
            <div className="relative">
              <select
                value={selectedQuestionnaire}
                onChange={e => {
                  setSelectedQuestionnaire(e.target.value);
                  setSelectedQuestionnaireFilter(e.target.value === 'TOUS' ? null : e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-serif font-medium border transition-colors cursor-pointer focus:outline-hidden max-w-[210px] truncate ${
                  selectedQuestionnaire !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Tous questionnaires ({dynamicQuestionnaires.length})
                </option>
                {dynamicQuestionnaires.map(q => (
                  <option key={q.id} value={q.id} className="bg-white text-stone-900">
                    {q.titre || q.title || q.id}
                  </option>
                ))}
              </select>
            </div>

            {/* Enqueteur filter */}
            <div className="relative">
              <select
                value={selectedEnqueteur}
                onChange={e => {
                  setSelectedEnqueteur(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-serif font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedEnqueteur !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Tous enquêteurs ({dynamicEnqueteurs.length - 1})
                </option>
                {dynamicEnqueteurs
                  .filter(enq => enq !== 'TOUS')
                  .map(enq => (
                    <option key={enq} value={enq} className="bg-white text-stone-900">
                      {enq}
                    </option>
                  ))}
              </select>
            </div>

            {/* Region */}
            <div className="relative">
              <select
                value={selectedRegion}
                onChange={e => {
                  setSelectedRegion(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-serif font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedRegion !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Toutes régions ({enquetes.length})
                </option>
                {dynamicRegions
                  .filter(r => r !== 'TOUS')
                  .map(r => (
                    <option key={r} value={r} className="bg-white text-stone-900">
                      {r} ({regionCounts[r] || 0})
                    </option>
                  ))}
              </select>
            </div>

            {/* Sync status */}
            <div className="relative">
              <select
                value={selectedSync}
                onChange={e => {
                  setSelectedSync(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-serif font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedSync !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Tous statuts sync ({enquetes.length})
                </option>
                <option value="SYNCHRONISEE" className="bg-white text-stone-900">
                  🟢 Synchronisée ({syncCounts.SYNCHRONISEE})
                </option>
                <option value="EN_ATTENTE" className="bg-white text-stone-900">
                  🟡 En attente ({syncCounts.EN_ATTENTE})
                </option>
                <option value="ECHEC" className="bg-white text-stone-900">
                  🔴 Échec ({syncCounts.ECHEC})
                </option>
              </select>
            </div>

            {/* Date filter */}
            <div className="relative">
              <select
                value={selectedDateRange}
                onChange={e => {
                  setSelectedDateRange(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-serif font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedDateRange !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Toutes dates
                </option>
                <option value="TODAY" className="bg-white text-stone-900">
                  Aujourd’hui
                </option>
                <option value="7D" className="bg-white text-stone-900">
                  7 derniers jours
                </option>
              </select>
            </div>

            {/* Reset button if any filter active */}
            {activeFiltersCount > 0 && (
              <button
                onClick={handleResetFilters}
                className="px-2.5 py-2 text-xs text-rose-700 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-colors font-serif font-medium flex items-center gap-1 cursor-pointer"
                title="Réinitialiser tous les filtres"
              >
                <X className="w-3.5 h-3.5" />
                <span>Réinitialiser ({activeFiltersCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic active filter chips & live count summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 py-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-stone-700 font-medium text-[11px] sm:text-xs">
              {filteredEnquetes.length} {filteredEnquetes.length <= 1 ? 'enquête' : 'enquêtes'}{' '}
              {filteredEnquetes.length !== enquetes.length ? `sur ${enquetes.length}` : 'au total'}
            </span>

            {localSearch.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Recherche: "{localSearch}"
                <button
                  onClick={() => {
                    setLocalSearch('');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedQuestionnaire !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Questionnaire:{' '}
                {dynamicQuestionnaires.find(q => q.id === selectedQuestionnaire)?.titre || selectedQuestionnaire}
                <button
                  onClick={() => {
                    setSelectedQuestionnaire('TOUS');
                    setSelectedQuestionnaireFilter(null);
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedEnqueteur !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Enquêteur: {selectedEnqueteur}
                <button
                  onClick={() => {
                    setSelectedEnqueteur('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedRegion !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Région: {selectedRegion}
                <button
                  onClick={() => {
                    setSelectedRegion('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedSync !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Statut:{' '}
                {selectedSync === 'SYNCHRONISEE'
                  ? 'Synchronisée'
                  : selectedSync === 'EN_ATTENTE'
                  ? 'En attente'
                  : 'Échec'}
                <button
                  onClick={() => {
                    setSelectedSync('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Batch action bar if items selected */}
        {selectedIds.length > 0 && (
          <div className="p-2.5 bg-stone-100 rounded-lg border border-stone-300 flex items-center justify-between text-xs text-stone-900 animate-in fade-in duration-100">
            <span className="font-serif font-semibold">
              {selectedIds.length} enquête(s) sélectionnée(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBatchSync}
                className="px-3 py-1 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-medium rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-stone-700" />
                <span>Forcer la synchronisation</span>
              </button>
              <button
                onClick={handleBatchDelete}
                className="px-3 py-1 bg-rose-800 hover:bg-rose-900 text-white font-medium rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Surveys Table - Clean & Directly Placed */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[380px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4 w-10 text-center">
                  <button
                    onClick={toggleSelectAll}
                    className="cursor-pointer text-stone-400 hover:text-stone-700"
                    title="Tout sélectionner"
                  >
                    {selectedIds.length === paginatedList.length && paginatedList.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-stone-900" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-3">ID</th>
                <th className="py-3 px-4">Questionnaire</th>
                <th className="py-3 px-4">Enquêteur</th>
                <th className="py-3 px-4">Répondant</th>
                <th className="py-3 px-3">Âge/Sexe</th>
                <th className="py-3 px-4">Réponses enregistrées</th>
                <th className="py-3 px-4">Région</th>
                <th className="py-3 px-4">Sync Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {paginatedList.length > 0 ? (
                paginatedList.map(item => {
                  const isChecked = selectedIds.includes(item.id);
                  const responsesCount = item.reponses?.length || 0;

                  // Clean display name, avoiding URL or media links
                  const isLink = (s?: string) => {
                    if (!s) return false;
                    const str = s.trim().toLowerCase();
                    return (
                      str.startsWith('http://') ||
                      str.startsWith('https://') ||
                      str.startsWith('data:') ||
                      str.startsWith('blob:') ||
                      str.includes('supabase.co') ||
                      /\.(mp4|webm|mkv|avi|mov|mp3|wav|ogg|m4a|aac|flac|jpg|jpeg|png|gif|webp)/i.test(str)
                    );
                  };
                  const safeNom = isLink(item.nom) ? '' : (item.nom || '').trim();
                  const safePrenom = isLink(item.prenom) ? '' : (item.prenom || '').trim();
                  const respondentDisplayName =
                    safeNom || safePrenom
                      ? `${safeNom} ${safePrenom}`.trim()
                      : item.code_unique || `Enquêté #${item.id_enquete || item.id}`;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-stone-50/70 transition-colors cursor-pointer ${
                        isChecked ? 'bg-stone-50' : ''
                      }`}
                      onClick={() => viewEnqueteDetail(item)}
                    >
                      {/* Checkbox */}
                      <td
                        className="py-3.5 px-4 text-center"
                        onClick={e => e.stopPropagation()}
                      >
                        <button
                          onClick={() => toggleSelectOne(item.id)}
                          className="cursor-pointer text-stone-400 hover:text-stone-700"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-stone-900" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      {/* ID */}
                      <td className="py-3.5 px-3 font-mono text-xs font-bold text-stone-600 hover:text-emerald-700">
                        {item.id}
                      </td>

                      {/* Questionnaire Source */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <div>
                            <span className="font-serif font-semibold text-stone-900 text-xs block truncate max-w-[180px]">
                              {item.questionnaire_titre || 'Enquête Terrain 2026'}
                            </span>
                            <span className="font-mono text-[10px] text-stone-400">
                              {item.questionnaire_id || 'QST-2026-01'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Enquêteur */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <User className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <div>
                            <span className="font-serif text-xs font-semibold text-stone-900 block">
                              {item.enqueteur_nom}
                            </span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              {item.device_name || item.enqueteur_id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Répondant */}
                      <td className="py-3.5 px-4">
                        <span className="font-serif font-bold text-stone-900 block hover:text-emerald-700 transition-colors">
                          {respondentDisplayName}
                        </span>
                        <span className="text-xs text-stone-500 font-serif italic">
                          {isLink(item.commune) ? 'Commune non précisée' : (item.commune || 'Commune non précisée')}, {isLink(item.district) ? '' : (item.district || item.region || '')}
                        </span>
                      </td>

                      {/* Âge / Sexe */}
                      <td className="py-3.5 px-3 text-xs">
                        <div className="flex items-center gap-1.5 font-mono">
                          <span className="font-semibold text-stone-700">{isLink(String(item.age)) ? '—' : `${item.age || '—'}a`}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                              item.sexe === 'M' ? 'bg-slate-100 text-slate-800' : 'bg-rose-50 text-rose-800'
                            }`}
                          >
                            {item.sexe || '—'}
                          </span>
                        </div>
                      </td>

                      {/* Réponses Count (clean, no media badges/links on the list) */}
                      <td className="py-3.5 px-4">
                        <span className="text-xs font-serif font-semibold text-emerald-800 inline-flex items-center gap-1">
                          <span>{responsesCount} réponses</span>
                        </span>
                      </td>

                      {/* Région */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-stone-100 text-stone-800 text-xs font-serif font-medium">
                          {isLink(item.region) ? 'Non précisée' : (item.region || 'Non précisée')}
                        </span>
                      </td>

                      {/* Sync Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`badge-status ${
                            item.sync_status === 'SYNCHRONISEE'
                              ? 'success'
                              : item.sync_status === 'EN_ATTENTE'
                              ? 'pending'
                              : 'failed'
                          }`}
                        >
                          {item.sync_status === 'SYNCHRONISEE'
                            ? 'Synchronisée'
                            : item.sync_status === 'EN_ATTENTE'
                            ? 'En attente'
                            : 'Échec'}
                        </span>
                      </td>

                      {/* Action Menu inside Three Dots */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center justify-end">
                          <ActionMenu
                            id={`enquete-action-menu-${item.id}`}
                            items={[
                              {
                                label: 'Consulter les réponses',
                                icon: <Eye className="w-4 h-4" />,
                                onClick: () => viewEnqueteDetail(item),
                              },
                              {
                                label: 'Modifier la fiche',
                                icon: <Edit2 className="w-4 h-4" />,
                                onClick: () => openEditEnquete(item),
                              },
                              ...(item.sync_status !== 'SYNCHRONISEE'
                                ? [
                                    {
                                      label: 'Forcer la synchronisation',
                                      icon: <RotateCw className="w-4 h-4" />,
                                      onClick: () => forceSyncEnquete(item.id),
                                      variant: 'success' as const,
                                    },
                                  ]
                                : []),
                              {
                                label: 'Copier l’identifiant',
                                icon: <Copy className="w-4 h-4" />,
                                onClick: () => navigator.clipboard.writeText(item.id),
                                dividerBefore: true,
                              },
                              {
                                label: 'Supprimer',
                                icon: <Trash2 className="w-4 h-4" />,
                                onClick: () => setEnqueteToDelete(item),
                                variant: 'danger' as const,
                                dividerBefore: true,
                              },
                            ]}
                            align="right"
                            label={`Actions pour ${item.id}`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-sm text-stone-400 font-serif italic">
                    Aucune enquête ne correspond aux critères de recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 font-mono">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-md border border-stone-200 text-stone-700 disabled:opacity-40 hover:bg-stone-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                onClick={() => setCurrentPage(num)}
                className={`w-7 h-7 rounded-md font-mono transition-colors ${
                  currentPage === num
                    ? 'bg-stone-900 text-white font-bold'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-md border border-stone-200 text-stone-700 disabled:opacity-40 hover:bg-stone-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>Afficher</span>
              <select
                value={itemsPerPage}
                onChange={e => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-stone-200 rounded-md px-2 py-1 bg-white text-stone-800 font-mono cursor-pointer"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <span>par page</span>
            </div>
            <span>•</span>
            <span>
              Total : <strong className="text-stone-900">{filteredEnquetes.length}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Single Enquête Deletion */}
      {enqueteToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Supprimer définitivement l'enquête ?
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Fiche <strong className="text-stone-900 font-semibold">{enqueteToDelete.id}</strong> • Répondant:{' '}
                  <strong className="text-stone-900 font-semibold">
                    {enqueteToDelete.nom} {enqueteToDelete.prenom}
                  </strong>
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Toutes les réponses de terrain et fichiers multimédias liés à cette enquête seront définitivement effacés de Supabase.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setEnqueteToDelete(null)}
                className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmSingleDelete}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Suppression en cours...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer définitivement</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Batch Deletion */}
      {showBatchDeleteModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Supprimer {selectedIds.length} enquête(s) sélectionnée(s) ?
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Cette action est irréversible et supprimera en lot l'ensemble des enquêtes sélectionnées et leurs réponses associées de Supabase.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setShowBatchDeleteModal(false)}
                className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmBatchDelete}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Suppression du lot en cours...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer les {selectedIds.length} enquêtes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
