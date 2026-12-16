import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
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
  Hash,
  ArrowDownAZ,
  ArrowUpAZ,
  ArrowUpDown,
  Download,
} from 'lucide-react';
import { useApp, getQ1Survey, isQuestionnaire1, isQuestionnaire2 } from '../../context/AppContext';
import { Enquete, Questionnaire } from '../../types';
import { formatRespondentName, cleanResponseValue } from '../../utils/formatters';
import { ActionMenu } from '../common/ActionMenu';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';
import { ExpandableSearchInput } from '../common/ExpandableSearchInput';
import { DeleteEnqueteModal } from './DeleteEnqueteModal';
import { TableSkeleton } from '../common/SkeletonLoader';
import { EmptyState } from '../common/EmptyState';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { staggeredContainer, staggeredRowItem, staggeredCardItem } from '../../utils/motionVariants';
import { exportEnquetesToPdf } from '../../utils/pdfExporter';
import { resolvePhotoSrc } from './SupabasePhotoViewer';

/**
 * Helper to extract and resolve the photo for an enquete / unique code dossier,
 * strictly matching what is displayed in the "View Details" modal.
 */
export const getEnquetePhoto = (item?: Enquete | null, allQ?: Questionnaire[]): string | null => {
  if (!item) return null;

  // 1. Direct photo_url on the primary enquete
  if (item.photo_url && typeof item.photo_url === 'string' && item.photo_url.trim() !== '') {
    return resolvePhotoSrc(item.photo_url, item.id_enquete || item.id);
  }

  // 2. Check all surveys belonging to this code unique (Q1, Q2, etc.)
  const surveys = item.all_enquetes_for_code && item.all_enquetes_for_code.length > 0
    ? item.all_enquetes_for_code
    : [item];

  for (const s of surveys) {
    if (s.photo_url && typeof s.photo_url === 'string' && s.photo_url.trim() !== '') {
      return resolvePhotoSrc(s.photo_url, s.id_enquete || s.id);
    }
    if (Array.isArray(s.reponses)) {
      for (const r of s.reponses) {
        const qLib = (r.question_libelle || r.questions?.libelle || '').toLowerCase();
        const repType = String(r.type || r.questions?.type || '').toUpperCase();
        const val = String(r.valeur || r.media_url || '').trim();

        const isPhoto =
          repType === 'PHOTO' ||
          repType === 'IMAGE' ||
          qLib.includes('photo') ||
          qLib.includes('sary') ||
          qLib.includes('image') ||
          val.startsWith('data:image') ||
          val.includes('survey_img') ||
          val.startsWith('/data/user/') ||
          val.startsWith('/storage/emulated/') ||
          val.startsWith('file:///') ||
          /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(val) ||
          (val.startsWith('http') && (val.includes('photo') || val.includes('image')));

        if (isPhoto && (val || r.media_url)) {
          return resolvePhotoSrc(val || r.media_url, r.id_question || s.id_enquete || 140);
        }
      }
    }
  }

  // 3. Check if any questionnaire linked to this dossier has a PHOTO question (as rendered in View Details)
  if (allQ && allQ.length > 0) {
    for (const s of surveys) {
      const qDef = allQ.find((q) => Number(q.id_questionnaire) === Number(s.id_questionnaire));
      if (qDef && Array.isArray(qDef.questions)) {
        const hasPhotoQ = qDef.questions.some((q) => {
          const t = String(q.type).toUpperCase();
          const l = (q.libelle || '').toLowerCase();
          return t === 'PHOTO' || l.includes('photo') || l.includes('sary');
        });
        if (hasPhotoQ) {
          return resolvePhotoSrc(s.photo_url || null, s.id_enquete || s.id || 140);
        }
      }
    }
  }

  return null;
};

export const EnquetesView: React.FC = () => {
  const {
    enquetes,
    questionnaires,
    viewEnqueteDetail,
    openEditEnquete,
    deleteEnquete,
    deleteAllEnquetesForCodeUnique,
    deleteMultipleEnquetes,
    openCreateEnquete,
    forceSyncEnquete,
    selectedQuestionnaireFilter,
    setSelectedQuestionnaireFilter,
    selectedRegionFilter,
    setSelectedRegionFilter,
    isAdmin,
    isEnqueteur,
    isLoading,
    showToast,
    refreshAllData,
    stats,
    setActiveTab,
    searchQuery,
    setSearchQuery,
  } = useApp();

  // Deletion modals state
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [showBatchDeleteModal, setShowBatchDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isActionsOpen, setIsActionsOpen] = useState(false);

  // Quick photo preview lightbox state
  const [previewModalPhoto, setPreviewModalPhoto] = useState<{
    url: string;
    codeUnique: string;
    nom: string;
    enquete?: Enquete;
  } | null>(null);

  // Filters state
  const [localSearch, setLocalSearch] = useState('');
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<string>('TOUS');
  const [selectedEnqueteur, setSelectedEnqueteur] = useState<string>('TOUS');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUS');
  const [selectedSync, setSelectedSync] = useState<string>('TOUS');
  const [selectedDateRange, setSelectedDateRange] = useState<string>('TOUS');
  const [filterDuplicatesOnly, setFilterDuplicatesOnly] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  // Sorting state - Defaults to Alphabetical A - Z (Nom du répondant)
  const [sortBy, setSortBy] = useState<'ALPHA_ASC' | 'ALPHA_DESC' | 'CODE_ASC' | 'CODE_DESC' | 'DATE_DESC' | 'DATE_ASC'>('ALPHA_ASC');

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
    if (activeFiltersCount > 0 || selectedQuestionnaireFilter || selectedRegionFilter) {
      setShowFilters(true);
    }
  }, [activeFiltersCount, selectedQuestionnaireFilter, selectedRegionFilter]);

  // Sync with global filter if navigated from QuestionnairesView or Dashboard Region Chart
  useEffect(() => {
    if (selectedQuestionnaireFilter) {
      setSelectedQuestionnaire(selectedQuestionnaireFilter);
    }
  }, [selectedQuestionnaireFilter]);

  useEffect(() => {
    if (selectedRegionFilter) {
      setSelectedRegion(selectedRegionFilter);
    }
  }, [selectedRegionFilter]);

  // Sync with global searchQuery from Topbar/Navbar
  useEffect(() => {
    if (searchQuery !== undefined && searchQuery.trim() !== '') {
      setLocalSearch(searchQuery);
    }
  }, [searchQuery]);

  // Multi selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Group ALL enquetes by code_unique so each unique person/dossier appears ONLY ONCE
  // All fields (Répondant, Questionnaire, Enquêteur, Région, Commune, Date) are sourced strictly from QST 1.
  const allEnquetesDossiers = useMemo(() => {
    const map = new Map<string, Enquete[]>();

    enquetes.forEach((item) => {
      let codeKey = '';
      if (item.code_unique && item.code_unique.trim() !== '') {
        codeKey = item.code_unique.trim().toLowerCase();
      } else if (item.id_personne) {
        codeKey = `personne_${item.id_personne}`;
      } else {
        codeKey = String(item.id || item.id_enquete || Math.random());
      }

      if (!map.has(codeKey)) {
        map.set(codeKey, []);
      }
      map.get(codeKey)!.push(item);
    });

    const dossiers: Enquete[] = [];

    map.forEach((groupItems) => {
      // Find primary survey dossier
      const q1 = getQ1Survey(groupItems);

      const qTitlesSet = new Set<string>();
      groupItems.forEach((it) => {
        const t = it.questionnaire_titre || it.questionnaires?.titre;
        if (t) qTitlesSet.add(t);
      });
      const qTitlesArray = Array.from(qTitlesSet);

      let overallSync = q1.sync_status || 'SYNCHRONISEE';
      if (groupItems.some((it) => it.sync_status === 'ECHEC' || it.sync_status === 'ERREUR')) {
        overallSync = 'ECHEC';
      } else if (groupItems.some((it) => it.sync_status === 'EN_ATTENTE')) {
        overallSync = 'EN_ATTENTE';
      }

      dossiers.push({
        ...q1,
        // Fields strictly from Q1
        nom: q1.nom || 'Enquêté',
        prenom: q1.prenom || '',
        telephone: q1.telephone || '',
        region: cleanResponseValue(q1.region) || '',
        district: cleanResponseValue(q1.district) || '',
        commune: cleanResponseValue(q1.commune) || '',
        village: cleanResponseValue(q1.village) || '',
        sexe: q1.sexe,
        age: q1.age,
        date_naissance: q1.date_naissance,
        enqueteur_nom: q1.enqueteur_nom || 'Enquêteur',
        enqueteur_telephone: q1.enqueteur_telephone || '',
        questionnaire_titre: q1.questionnaire_titre || 'Enquête Terrain',
        questionnaire_id: q1.questionnaire_id,
        id_questionnaire: q1.id_questionnaire,
        date_enquete: q1.date_enquete,
        sync_status: overallSync,
        is_duplicate: false, // Valid multiple questionnaires for 1 code_unique are not duplicates
        total_questionnaires_for_code: groupItems.length,
        questionnaires_titles_for_code: qTitlesArray,
        all_enquetes_for_code: groupItems,
      });
    });

    return dossiers;
  }, [enquetes]);

  // Dynamic lists for filters based on unique dossiers
  const dynamicRegions = useMemo(() => {
    const list = Array.from(new Set(allEnquetesDossiers.map((e) => e.region).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [allEnquetesDossiers]);

  const dynamicEnqueteurs = useMemo(() => {
    const list = Array.from(new Set(allEnquetesDossiers.map((e) => e.enqueteur_nom).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [allEnquetesDossiers]);

  const dynamicQuestionnaires = useMemo(() => {
    return questionnaires;
  }, [questionnaires]);

  // Total count of unique respondent dossiers in the database
  const totalUniqueEnquetesCount = useMemo(() => {
    return allEnquetesDossiers.length;
  }, [allEnquetesDossiers]);

  // Dynamic counts for filters
  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    allEnquetesDossiers.forEach((e) => {
      if (e.region) {
        map[e.region] = (map[e.region] || 0) + 1;
      }
    });
    return map;
  }, [allEnquetesDossiers]);

  const syncCounts = useMemo(() => {
    return {
      SYNCHRONISEE: allEnquetesDossiers.filter((e) => e.sync_status === 'SYNCHRONISEE').length,
      EN_ATTENTE: allEnquetesDossiers.filter((e) => e.sync_status === 'EN_ATTENTE').length,
      ECHEC: allEnquetesDossiers.filter((e) => e.sync_status === 'ECHEC').length,
    };
  }, [allEnquetesDossiers]);

  // Filtered dataset of unique dossiers
  const filteredEnquetes = useMemo(() => {
    return allEnquetesDossiers.filter((item) => {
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
        (item.region && item.region.toLowerCase().includes(query)) ||
        (item.questionnaire_titre && item.questionnaire_titre.toLowerCase().includes(query)) ||
        (item.questionnaires_titles_for_code &&
          item.questionnaires_titles_for_code.some((t) => t.toLowerCase().includes(query))) ||
        (item.enqueteur_nom && item.enqueteur_nom.toLowerCase().includes(query));

      // Questionnaire match
      const matchQuestionnaire =
        selectedQuestionnaire === 'TOUS' ||
        item.questionnaire_id === selectedQuestionnaire ||
        (item.id_questionnaire && String(item.id_questionnaire) === selectedQuestionnaire) ||
        (item.all_enquetes_for_code &&
          item.all_enquetes_for_code.some(
            (e) =>
              e.questionnaire_id === selectedQuestionnaire ||
              (e.id_questionnaire && String(e.id_questionnaire) === selectedQuestionnaire)
          ));

      // Enqueteur match
      const matchEnqueteur =
        selectedEnqueteur === 'TOUS' ||
        item.enqueteur_nom === selectedEnqueteur ||
        (item.all_enquetes_for_code &&
          item.all_enquetes_for_code.some((e) => e.enqueteur_nom === selectedEnqueteur));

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
  }, [
    allEnquetesDossiers,
    localSearch,
    selectedQuestionnaire,
    selectedEnqueteur,
    selectedRegion,
    selectedSync,
    selectedDateRange,
    filterDuplicatesOnly,
  ]);

  // Sorted dataset: Defaults to Alphabetical A - Z based on respondent name
  const sortedEnquetes = useMemo(() => {
    return [...filteredEnquetes].sort((a, b) => {
      if (sortBy === 'ALPHA_ASC' || sortBy === 'ALPHA_DESC') {
        const nameA = formatRespondentName(a.nom, a.prenom).trim().toLowerCase();
        const nameB = formatRespondentName(b.nom, b.prenom).trim().toLowerCase();
        const cmp = nameA.localeCompare(nameB, 'fr', { sensitivity: 'base', numeric: true });
        if (cmp !== 0) {
          return sortBy === 'ALPHA_ASC' ? cmp : -cmp;
        }
        // Secondary tiebreaker: Code Unique
        const codeA = (a.code_unique || a.id || '').trim();
        const codeB = (b.code_unique || b.id || '').trim();
        return codeA.localeCompare(codeB, 'fr', { sensitivity: 'base', numeric: true });
      }

      if (sortBy === 'CODE_ASC' || sortBy === 'CODE_DESC') {
        const codeA = (a.code_unique || a.id || '').trim();
        const codeB = (b.code_unique || b.id || '').trim();
        const cmp = codeA.localeCompare(codeB, 'fr', { sensitivity: 'base', numeric: true });
        return sortBy === 'CODE_ASC' ? cmp : -cmp;
      }

      if (sortBy === 'DATE_DESC' || sortBy === 'DATE_ASC') {
        const dateA = new Date(a.date_enquete || a.created_at || 0).getTime();
        const dateB = new Date(b.date_enquete || b.created_at || 0).getTime();
        return sortBy === 'DATE_ASC' ? dateA - dateB : dateB - dateA;
      }

      return 0;
    });
  }, [filteredEnquetes, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(sortedEnquetes.length / itemsPerPage) || 1;
  const paginatedList = sortedEnquetes.slice(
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
      if (enqueteToDelete.code_unique && enqueteToDelete.code_unique.trim()) {
        await deleteAllEnquetesForCodeUnique(enqueteToDelete.code_unique);
      } else {
        await deleteEnquete(enqueteToDelete.id_enquete || enqueteToDelete.id);
      }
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
    setSortBy('ALPHA_ASC');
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
    const rows = sortedEnquetes.map((e) => [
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
      message: `${sortedEnquetes.length} enregistrements exportés en fichier CSV.`,
    });
  };

  // Export JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(sortedEnquetes, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `enquetes_madagascar_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast({
      type: 'success',
      title: 'Export JSON réussi',
      message: `${sortedEnquetes.length} dossiers exportés en JSON avec succès.`,
    });
  };

  // Export PDF (Reporting terrain)
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleExportPDF = (onlySelected = false) => {
    const dataToExport =
      onlySelected && selectedIds.length > 0
        ? sortedEnquetes.filter((e) => selectedIds.includes(e.id))
        : sortedEnquetes;

    if (dataToExport.length === 0) {
      showToast({
        type: 'warning',
        title: 'Aucune donnée à exporter',
        message: 'La vue actuelle ne contient aucune enquête à exporter au format PDF.',
      });
      return;
    }

    setIsExportingPdf(true);
    try {
      let customTitle = 'Rapport des Enquêtes de Terrain';
      if (selectedQuestionnaire !== 'TOUS') {
        const qTitle = dynamicQuestionnaires.find((q) => q.id === selectedQuestionnaire)?.titre;
        if (qTitle) {
          customTitle = `Rapport Terrain • ${qTitle}`;
        }
      } else if (selectedRegion !== 'TOUS') {
        customTitle = `Rapport Terrain • Région ${selectedRegion}`;
      }

      exportEnquetesToPdf(
        dataToExport,
        {
          searchQuery: localSearch,
          selectedQuestionnaire:
            selectedQuestionnaire !== 'TOUS'
              ? dynamicQuestionnaires.find((q) => q.id === selectedQuestionnaire)?.titre || selectedQuestionnaire
              : 'TOUS',
          selectedRegion,
          selectedEnqueteur,
          selectedSync,
          selectedDateRange,
          filterDuplicatesOnly,
        },
        customTitle
      );

      showToast({
        type: 'success',
        title: 'Export PDF généré avec succès',
        message: `${dataToExport.length} dossier(s) d'enquêtes exporté(s) en PDF pour le reporting terrain.`,
      });
    } catch (err) {
      console.error('Erreur lors de la génération du PDF:', err);
      showToast({
        type: 'error',
        title: 'Erreur exportation',
        message: 'Impossible de générer le rapport PDF. Veuillez réessayer.',
      });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="space-y-5 pb-12 animate-in fade-in duration-150">
      {/* Signature Dashboard-Style Banner Header */}
      <div className="relative overflow-hidden rounded-t-2xl sm:rounded-t-3xl rounded-b-none p-6 sm:p-7 border border-stone-200/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-r from-[#E0F2FE] via-[#D1FAE5] via-45%-[#FEF9C3] to-[#F3E8FF] dark:from-[#1E293B]/95 dark:via-[#132A3E]/90 dark:to-[#2B1B47]/90">
        {/* Micro-dot grid texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.12) 1.2px, transparent 1.2px)',
            backgroundSize: '14px 14px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-850 dark:text-stone-100 shrink-0 mt-0.5 shadow-2xs">
              <Layers className="w-5 h-5 text-stone-800 dark:text-stone-100" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                Registre des Enquêtes
              </h1>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 font-normal mt-1 leading-snug">
                Base de données centrale des questionnaires collectés sur le terrain
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs font-semibold text-stone-800 dark:text-stone-200">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                  {totalUniqueEnquetesCount} dossiers uniques
                </span>
                <span className="text-stone-400 dark:text-stone-600">•</span>
                <span className="inline-flex items-center gap-1.5 text-emerald-800 dark:text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {syncCounts.SYNCHRONISEE} synchronisées
                </span>
                {syncCounts.EN_ATTENTE > 0 && (
                  <>
                    <span className="text-stone-400 dark:text-stone-600">•</span>
                    <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                      {syncCounts.EN_ATTENTE} en attente
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="relative flex items-center gap-2 shrink-0">
            <AnimatePresence>
              {isActionsOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.88, x: 10 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.88, x: 10 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-1 bg-white/90 dark:bg-stone-800/90 backdrop-blur-md p-1.5 rounded-2xl border border-stone-200/90 dark:border-stone-700 shadow-md z-20"
                >
                  {/* Actualiser Button */}
                  <button
                    type="button"
                    onClick={() => {
                      handleManualRefresh();
                      setIsActionsOpen(false);
                    }}
                    disabled={isRefreshing}
                    className="p-2 text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white hover:bg-stone-200/60 dark:hover:bg-stone-700/60 rounded-xl transition-all cursor-pointer disabled:opacity-50 relative group"
                    title="Actualiser les données"
                    aria-label="Actualiser"
                  >
                    <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-stone-800' : ''}`} />
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-stone-800/90 backdrop-blur-xs text-stone-100 text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-2xs z-30">
                      Actualiser
                    </span>
                  </button>

                  {/* Exporter PDF Button */}
                  <button
                    type="button"
                    onClick={() => {
                      handleExportPDF(false);
                      setIsActionsOpen(false);
                    }}
                    disabled={filteredEnquetes.length === 0 || isExportingPdf}
                    className="p-2 text-stone-600 hover:text-rose-700 hover:bg-rose-50/80 rounded-xl transition-all cursor-pointer relative group disabled:opacity-50"
                    title="Exporter la vue actuelle en PDF (reporting terrain)"
                    aria-label="Exporter en PDF"
                  >
                    <FileText className="w-4 h-4 text-rose-600" />
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-stone-800/90 backdrop-blur-xs text-stone-100 text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-2xs z-30">
                      Exporter PDF
                    </span>
                  </button>

                  {/* Exporter CSV Button */}
                  <button
                    type="button"
                    onClick={() => {
                      handleExportCSV();
                      setIsActionsOpen(false);
                    }}
                    className="p-2 text-stone-600 hover:text-emerald-800 hover:bg-emerald-50/80 rounded-xl transition-all cursor-pointer relative group"
                    title="Exporter CSV (Excel)"
                    aria-label="Exporter CSV"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-700/80" />
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-stone-800/90 backdrop-blur-xs text-stone-100 text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-2xs z-30">
                      Exporter CSV
                    </span>
                  </button>

                  {/* Exporter JSON Button */}
                  <button
                    type="button"
                    onClick={() => {
                      handleExportJSON();
                      setIsActionsOpen(false);
                    }}
                    className="p-2 text-stone-600 hover:text-amber-800 hover:bg-amber-50/80 rounded-xl transition-all cursor-pointer relative group"
                    title="Exporter JSON"
                    aria-label="Exporter JSON"
                  >
                    <Download className="w-4 h-4 text-amber-700/80" />
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-stone-800/90 backdrop-blur-xs text-stone-100 text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-2xs z-30">
                      Exporter JSON
                    </span>
                  </button>

                  {/* Nouvelle enquête Button */}
                  <button
                    type="button"
                    onClick={() => {
                      openCreateEnquete();
                      setIsActionsOpen(false);
                    }}
                    className="px-3.5 py-1.5 bg-stone-900 text-white dark:bg-white dark:text-stone-900 rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-1.5 shadow-2xs text-xs font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Ajouter</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Direct Visible Actualiser Button */}
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshing || isLoading}
              className="h-10 px-3 text-stone-800 hover:text-stone-900 dark:text-stone-100 dark:hover:text-white rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 text-xs font-semibold active:scale-95 disabled:opacity-50"
              title="Actualiser immédiatement les données du registre depuis la base Supabase"
              aria-label="Actualiser le registre"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isRefreshing || isLoading ? 'animate-spin text-[#1F4E79]' : ''}`} />
              <span className="hidden sm:inline font-medium">{isRefreshing || isLoading ? 'Actualisation...' : 'Actualiser'}</span>
            </button>

            {/* Main '+' Toggle Button */}
            <button
              type="button"
              onClick={() => setIsActionsOpen((prev) => !prev)}
              className="w-10 h-10 rounded-xl bg-stone-900 text-white dark:bg-white dark:text-stone-900 flex items-center justify-center shadow-2xs hover:bg-stone-800 dark:hover:bg-stone-100 transition-all cursor-pointer active:scale-95"
              title="Plus d'actions"
            >
              <Plus className={`w-5 h-5 transition-transform duration-200 ${isActionsOpen ? 'rotate-45' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar - Placed Directly Without Background Card Border (Tahaka ny sasany) */}
      <div className="w-full space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Expandable Search Input with smooth animation */}
          <ExpandableSearchInput
            value={localSearch}
            onChange={(val) => {
              setLocalSearch(val);
              setCurrentPage(1);
            }}
            placeholder="Rechercher code, nom..."
            title="Rechercher par Code Unique, nom de répondant, commune, enquêteur..."
            expandedWidth="w-full sm:w-72"
          />

          {/* Toggle Filter Button (Aligned to Right - Frameless) */}
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 sm:ml-auto active:scale-95 ${
              showFilters || activeFiltersCount > 0
                ? 'text-[#1F4E79] font-bold bg-[#1F4E79]/10'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/60'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filtres</span>
            {activeFiltersCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[#1F4E79] text-white text-[10px] font-bold flex items-center justify-center">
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
              <div className="flex flex-wrap items-center gap-2 p-3 bg-white dark:bg-[#242526] border border-[#CED0D4]/70 dark:border-[#393A3B] rounded-2xl shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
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

                {/* Tri selector */}
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as any);
                    setCurrentPage(1);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                    sortBy.startsWith('ALPHA')
                      ? 'bg-[#1F4E79] text-white border-[#1F4E79] shadow-xs'
                      : 'bg-white hover:bg-[#F6F8FB] hover:border-[#1F4E79]/30 text-[#0F172A] border-[#E2E8F0]'
                  }`}
                  title="Ordre de tri des enregistrements"
                >
                  <option value="ALPHA_ASC" className="bg-white text-slate-900">
                    Tri : Alphabétique (A - Z)
                  </option>
                  <option value="ALPHA_DESC" className="bg-white text-slate-900">
                    Tri : Alphabétique (Z - A)
                  </option>
                  <option value="CODE_ASC" className="bg-white text-slate-900">
                    Tri : Code Unique (A - Z)
                  </option>
                  <option value="CODE_DESC" className="bg-white text-slate-900">
                    Tri : Code Unique (Z - A)
                  </option>
                  <option value="DATE_DESC" className="bg-white text-slate-900">
                    Tri : Date (Récente d'abord)
                  </option>
                  <option value="DATE_ASC" className="bg-white text-slate-900">
                    Tri : Date (Ancienne d'abord)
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
              {filteredEnquetes.length !== totalUniqueEnquetesCount
                ? `sur ${totalUniqueEnquetesCount}`
                : 'au total'}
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
              {/* Batch Export to PDF */}
              <button
                type="button"
                onClick={() => handleExportPDF(true)}
                disabled={isExportingPdf}
                className="hover:text-rose-700 text-stone-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Exporter uniquement les enquêtes sélectionnées au format PDF"
              >
                <FileText className="w-3.5 h-3.5 text-rose-600" />
                <span>Exporter PDF ({selectedIds.length})</span>
              </button>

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
                  <tr className="border-b border-[#D7E4F0] dark:border-stone-800 bg-[#F0F5FA] dark:bg-[#1E293B] text-[#1F4E79] dark:text-sky-300 text-[11px] uppercase tracking-wider font-bold">
                    <th 
                      className="py-3 px-3 cursor-pointer select-none group/th hover:text-[#1F4E79] transition-colors"
                      onClick={() => {
                        setSortBy((prev) => (prev === 'CODE_ASC' ? 'CODE_DESC' : 'CODE_ASC'));
                        setCurrentPage(1);
                      }}
                      title="Cliquer pour trier par Code Unique"
                    >
                      {selectedIds.length > 0 ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSelectAll();
                            }}
                            className="cursor-pointer text-[#1F4E79] hover:text-[#163756] transition-colors p-0.5 rounded-sm hover:bg-[#1F4E79]/10"
                            title="Tout sélectionner / Désélectionner"
                          >
                            {selectedIds.length === paginatedList.length && paginatedList.length > 0 ? (
                              <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                            ) : (
                              <div className="relative flex items-center justify-center">
                                <Square className="w-4 h-4 text-[#1F4E79]" />
                                <div className="w-2 h-0.5 bg-[#1F4E79] rounded-xs absolute" />
                              </div>
                            )}
                          </button>
                          <div className="flex items-center gap-1">
                            <span>Code Unique</span>
                            {sortBy === 'CODE_ASC' && <ArrowDownAZ className="w-3.5 h-3.5 text-[#1F4E79]" />}
                            {sortBy === 'CODE_DESC' && <ArrowUpAZ className="w-3.5 h-3.5 text-[#1F4E79]" />}
                          </div>
                          <span className="text-[10px] font-mono normal-case px-1.5 py-0.2 rounded-full bg-[#1F4E79]/15 text-[#1F4E79] font-bold">
                            {selectedIds.length} sélect.
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span>Code Unique</span>
                          {sortBy === 'CODE_ASC' && <ArrowDownAZ className="w-3.5 h-3.5 text-[#1F4E79]" />}
                          {sortBy === 'CODE_DESC' && <ArrowUpAZ className="w-3.5 h-3.5 text-[#1F4E79]" />}
                        </div>
                      )}
                    </th>
                    <th 
                      className="py-3 px-3 cursor-pointer select-none group/th hover:text-[#1F4E79] transition-colors"
                      onClick={() => {
                        setSortBy((prev) => (prev === 'ALPHA_ASC' ? 'ALPHA_DESC' : 'ALPHA_ASC'));
                        setCurrentPage(1);
                      }}
                      title="Cliquer pour trier par Répondant (A - Z / Z - A)"
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Répondant</span>
                        {sortBy === 'ALPHA_ASC' ? (
                          <ArrowDownAZ className="w-3.5 h-3.5 text-[#1F4E79]" />
                        ) : sortBy === 'ALPHA_DESC' ? (
                          <ArrowUpAZ className="w-3.5 h-3.5 text-[#1F4E79]" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-stone-400 opacity-0 group-hover/th:opacity-100 transition-opacity" />
                        )}
                      </div>
                    </th>
                    <th className="py-3 px-3 hidden md:table-cell">Questionnaire</th>
                    <th className="py-3 px-3 hidden lg:table-cell">Localisation</th>
                    <th className="py-3 px-3 hidden sm:table-cell">Enquêteur</th>
                    <th 
                      className="py-3 px-3 hidden xl:table-cell cursor-pointer select-none group/th hover:text-[#1F4E79] transition-colors"
                      onClick={() => {
                        setSortBy((prev) => (prev === 'DATE_DESC' ? 'DATE_ASC' : 'DATE_DESC'));
                        setCurrentPage(1);
                      }}
                      title="Cliquer pour trier par Date"
                    >
                      <div className="flex items-center gap-1">
                        <span>Date</span>
                        {sortBy === 'DATE_DESC' && <span className="text-[10px] text-[#1F4E79] font-mono font-bold">↓</span>}
                        {sortBy === 'DATE_ASC' && <span className="text-[10px] text-[#1F4E79] font-mono font-bold">↑</span>}
                      </div>
                    </th>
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
                    const photoSrc = getEnquetePhoto(item, questionnaires);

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
                        {/* Code Unique avec Checkbox intégrée et Photo miniature si existante */}
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleSelectOne(item.id);
                              }}
                            >
                              <button
                                type="button"
                                className="cursor-pointer text-stone-400 hover:text-[#1F4E79] transition-all p-0.5 rounded-md hover:bg-stone-100 flex items-center justify-center"
                                title={isSelected ? 'Désélectionner' : 'Sélectionner cette enquête'}
                              >
                                {isSelected ? (
                                  <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                                ) : selectedIds.length > 0 ? (
                                  <Square className="w-4 h-4 text-stone-400 hover:text-[#1F4E79]" />
                                ) : (
                                  <div className="relative group/check flex items-center justify-center">
                                    <Hash className="w-3.5 h-3.5 text-stone-400 group-hover:hidden transition-all" />
                                    <Square className="w-4 h-4 text-stone-400 group-hover:text-[#1F4E79] hidden group-hover:block transition-all" />
                                  </div>
                                )}
                              </button>
                            </div>

                            {/* Photo miniature eo alohan'ny CODE UNIQUE raha misy photo ao amin'ny view details */}
                            {photoSrc && (
                              <div
                                className="relative shrink-0 group/photo cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPreviewModalPhoto({
                                    url: photoSrc,
                                    codeUnique: item.code_unique || item.id,
                                    nom: formatRespondentName(item.nom, item.prenom),
                                    enquete: item,
                                  });
                                }}
                                title="Cliquer pour agrandir la photo de terrain"
                              >
                                <img
                                  src={photoSrc}
                                  alt={`Photo terrain ${item.code_unique || item.id}`}
                                  className="w-8 h-8 rounded-lg object-cover ring-1 ring-stone-200 dark:ring-stone-700 group-hover/photo:ring-2 group-hover/photo:ring-[#1F4E79] shadow-2xs group-hover/photo:scale-110 transition-all duration-200 bg-stone-100 dark:bg-stone-800"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 bg-stone-900/35 opacity-0 group-hover/photo:opacity-100 rounded-lg flex items-center justify-center transition-opacity">
                                  <Eye className="w-3.5 h-3.5 text-white drop-shadow-xs" />
                                </div>
                              </div>
                            )}

                            <span className="font-mono font-bold text-stone-700 dark:text-stone-200 group-hover:text-[#1F4E79] transition-colors text-xs whitespace-nowrap">
                              {item.code_unique || item.id}
                            </span>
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
                                title={item.duplicate_reason || 'Doublon détecté - Cliquer pour voir les doublons'}
                              >
                                <AlertTriangle className="w-3 h-3 text-rose-600" />
                                <span>Doublon</span>
                              </button>
                            )}
                          </div>
                        </td>

                        {/* Questionnaire */}
                        <td className="py-3.5 px-3 hidden md:table-cell max-w-[220px]">
                          <span className="text-stone-800 truncate block font-serif font-medium text-xs">
                            {item.questionnaire_titre || (item.questionnaires_titles_for_code && item.questionnaires_titles_for_code[0]) || 'Enquête terrain'}
                          </span>
                        </td>

                        {/* Region & Commune */}
                        <td className="py-3.5 px-3 hidden lg:table-cell">
                          <span className="text-stone-800 font-serif font-medium block">
                            {cleanResponseValue(item.region) || '—'}
                          </span>
                          <span className="text-[11px] text-stone-500 font-serif italic block truncate">
                            {cleanResponseValue(item.commune || item.district) || '—'}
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
                            className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold ${
                              isSync
                                ? 'text-emerald-700'
                                : isPending
                                ? 'px-2.5 py-0.5 rounded-md border bg-amber-50 text-amber-800 border-amber-200'
                                : 'px-2.5 py-0.5 rounded-md border bg-rose-50 text-rose-800 border-rose-200'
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
                                label: isSelected ? 'Désélectionner' : 'Sélectionner',
                                icon: isSelected ? <CheckSquare className="w-3.5 h-3.5 text-[#1F4E79]" /> : <Square className="w-3.5 h-3.5 text-stone-500" />,
                                onClick: () => toggleSelectOne(item.id),
                              },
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

      {/* Confirmation Modal for Single Deletion (Allows selecting Q1 vs Q2 vs All) */}
      <DeleteEnqueteModal
        isOpen={Boolean(enqueteToDelete)}
        enquete={enqueteToDelete}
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

      {/* Quick Photo Lightbox Preview Modal */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {previewModalPhoto && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-stone-950/80 backdrop-blur-xs select-none"
                onClick={() => setPreviewModalPhoto(null)}
              >
                <motion.div
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.92, opacity: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="bg-white dark:bg-[#1E293B] rounded-2xl overflow-hidden shadow-2xl max-w-lg w-full max-h-[90dvh] border border-stone-200 dark:border-stone-700 flex flex-col"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Header */}
                  <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-stone-100 dark:border-stone-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#1F4E79]/10 text-[#1F4E79] flex items-center justify-center shrink-0">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-900 dark:text-stone-100 font-mono leading-tight">
                          {previewModalPhoto.codeUnique}
                        </p>
                        <p className="text-[11px] text-stone-500 font-serif leading-tight mt-0.5">
                          {previewModalPhoto.nom}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPreviewModalPhoto(null)}
                      className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors cursor-pointer"
                      title="Fermer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Image Display */}
                  <div className="relative bg-stone-950 flex items-center justify-center flex-1 min-h-0 max-h-[65dvh] overflow-hidden p-2">
                    <img
                      src={previewModalPhoto.url}
                      alt={previewModalPhoto.codeUnique}
                      className="w-full h-auto max-h-[60dvh] object-contain rounded-lg shadow-inner"
                    />
                  </div>

                  {/* Footer actions */}
                  <div className="shrink-0 flex items-center justify-between px-4 py-3 bg-stone-50 dark:bg-stone-900 border-t border-stone-100 dark:border-stone-800 text-xs">
                    <a
                      href={previewModalPhoto.url}
                      download={`photo_${previewModalPhoto.codeUnique}.jpg`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-white dark:hover:bg-stone-800 text-stone-700 dark:text-stone-300 font-medium transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-stone-500" />
                      <span>Télécharger</span>
                    </a>

                    {previewModalPhoto.enquete && (
                      <button
                        type="button"
                        onClick={() => {
                          const enq = previewModalPhoto.enquete;
                          setPreviewModalPhoto(null);
                          if (enq) viewEnqueteDetail(enq);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1F4E79] text-white hover:bg-[#163756] font-semibold transition-colors cursor-pointer shadow-xs active:scale-95"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Voir détails complets</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
