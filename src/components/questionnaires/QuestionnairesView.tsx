import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  Search,
  Copy,
  Trash2,
  CheckCircle2,
  Archive,
  Edit3,
  RotateCw,
  Square,
  CheckSquare,
  X,
  FileText,
  Eye,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Questionnaire, QuestionnaireStatus, getQuestionnaireStatusDisplay } from '../../types';
import { NewQuestionnaireModal } from './NewQuestionnaireModal';
import { QuestionnaireDetailView } from './QuestionnaireDetailView';
import { DeleteQuestionnaireModal } from './DeleteQuestionnaireModal';
import { ActionMenu } from '../common/ActionMenu';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { ExpandableSearchInput } from '../common/ExpandableSearchInput';
import { staggeredContainer, staggeredRowItem, pageVariants } from '../../utils/motionVariants';

export const QuestionnairesView: React.FC = () => {
  const {
    questionnaires,
    enquetes,
    uniqueEnquetesDossiers,
    addQuestionnaire,
    updateQuestionnaire,
    deleteQuestionnaire,
    deleteMultipleQuestionnaires,
    duplicateQuestionnaire,
    setActiveTab,
    setSelectedQuestionnaireFilter,
  } = useApp();

  // Dynamically count responses per questionnaire with robust ID and title matching
  const questionnaireResponseCounts = useMemo(() => {
    const countsMap = new Map<string, number>();
    const normTitleToIdMap = new Map<string, string>();

    (questionnaires || []).forEach((q) => {
      const qId = String(q.id_questionnaire || q.id || q.code || q.titre);
      countsMap.set(qId, 0);

      const title = (q.titre || q.title || '').trim();
      const normTitle = title.toLowerCase().replace(/\s+/g, '');
      if (normTitle) {
        normTitleToIdMap.set(normTitle, qId);
      }
    });

    const listToCount = enquetes && enquetes.length > 0 ? enquetes : (uniqueEnquetesDossiers || []);

    (listToCount || []).forEach((e) => {
      const eQId = String(e.id_questionnaire || e.questionnaire_id || e.questionnaires?.id_questionnaire || '');
      const rawTitle = (e.questionnaire_titre || e.questionnaires?.titre || '').trim();
      const normTitle = rawTitle.toLowerCase().replace(/\s+/g, '');

      let matchedId: string | null = null;

      // 1. Try matching by ID first
      if (eQId && countsMap.has(eQId)) {
        matchedId = eQId;
      }
      // 2. Try matching by normalized title (ignoring spaces/case)
      else if (normTitle && normTitleToIdMap.has(normTitle)) {
        matchedId = normTitleToIdMap.get(normTitle)!;
      }
      // 3. Try fuzzy/sub-string title matching
      else if (normTitle) {
        for (const [nT, id] of normTitleToIdMap.entries()) {
          if (nT === normTitle || nT.includes(normTitle) || normTitle.includes(nT)) {
            matchedId = id;
            break;
          }
        }
      }

      if (matchedId && countsMap.has(matchedId)) {
        countsMap.set(matchedId, (countsMap.get(matchedId) || 0) + 1);
      }
    });

    return countsMap;
  }, [questionnaires, enquetes, uniqueEnquetesDossiers]);

  // Navigation state: 'list' | 'detail'
  const [activeView, setActiveView] = useState<'list' | 'detail'>('list');
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState<Questionnaire | null>(null);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'TOUS' | 'Publié' | 'Brouillon' | 'Archivé'>('TOUS');

  // New Questionnaire Modal state (Step 3)
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // Deletion modals & batch selection state
  const [questionnaireToDelete, setQuestionnaireToDelete] = useState<Questionnaire | null>(null);
  const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Pagination state (automatic threshold at 10)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Helper to normalize and display questionnaire status
  const getQStatus = (q: Questionnaire): 'Publié' | 'Brouillon' | 'Archivé' => {
    return getQuestionnaireStatusDisplay(q.statut || q.status);
  };

  // Status counts for each filter option
  const statusCounts = useMemo(() => {
    const counts = {
      TOUS: questionnaires.length,
      Publié: 0,
      Brouillon: 0,
      Archivé: 0,
    };
    questionnaires.forEach((q) => {
      const s = getQStatus(q);
      counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }, [questionnaires]);

  // Filter questionnaires
  const filteredQuestionnaires = useMemo(() => {
    return questionnaires.filter((q) => {
      const qTitle = (q.titre || q.title || '').toLowerCase();
      const qDesc = (q.description || '').toLowerCase();
      const qText = searchQuery.toLowerCase().trim();
      const matchSearch = qText === '' || qTitle.includes(qText) || qDesc.includes(qText);

      const statusDisplay = getQStatus(q);
      const matchStatus =
        selectedStatusFilter === 'TOUS' || statusDisplay === selectedStatusFilter;

      return matchSearch && matchStatus;
    });
  }, [questionnaires, searchQuery, selectedStatusFilter]);

  // Paginated list (if > 10 items)
  const paginatedQuestionnaires = useMemo(() => {
    if (filteredQuestionnaires.length <= 10) return filteredQuestionnaires;
    return filteredQuestionnaires.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  }, [filteredQuestionnaires, currentPage, itemsPerPage]);

  // Reset page when search or status filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedStatusFilter]);

  // Selection handlers
  const handleToggleSelectAll = () => {
    if (selectedIds.size === filteredQuestionnaires.length && filteredQuestionnaires.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredQuestionnaires.map((q) => q.id)));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Open detail view for a specific questionnaire
  const handleOpenDetail = (q: Questionnaire) => {
    setSelectedQuestionnaire(q);
    setActiveView('detail');
  };

  // Handle creation of new questionnaire
  const handleQuestionnaireCreated = (newQ: Questionnaire) => {
    setIsNewModalOpen(false);
    setSelectedQuestionnaire(newQ);
    setActiveView('detail');
    showToast(`✓ Questionnaire « ${newQ.titre || newQ.title} » créé avec succès !`);
  };

  // Handle updates in detail view
  const handleUpdateQuestionnaire = async (updated: Questionnaire) => {
    const targetId = updated.id_questionnaire || updated.id!;
    await updateQuestionnaire(targetId, updated);
    setSelectedQuestionnaire(updated);
    showToast(`✓ Questionnaire « ${updated.titre || updated.title} » mis à jour avec succès`);
  };

  // Quick status updates
  const handleQuickPublish = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    await updateQuestionnaire(targetId, {
      statut: 'PUBLIE',
    });
    showToast(`✓ Questionnaire « ${q.titre || q.title} » publié.`);
  };

  const handleQuickDraft = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    await updateQuestionnaire(targetId, {
      statut: 'BROUILLON',
    });
    showToast(`✓ Questionnaire « ${q.titre || q.title} » défini comme BROUILLON.`);
  };

  const handleQuickArchive = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    await updateQuestionnaire(targetId, {
      statut: 'ARCHIVE',
    });
    showToast(`✓ Questionnaire « ${q.titre || q.title} » archivé.`);
  };

  const handleDuplicate = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    const duplicated = await duplicateQuestionnaire(targetId);
    if (duplicated) {
      showToast(`✓ Duplication réussie : « ${duplicated.titre} »`);
    }
  };

  // Safe delete triggers
  const handleDeleteRequest = (q: Questionnaire) => {
    setQuestionnaireToDelete(q);
  };

  const handleConfirmSingleDelete = async () => {
    if (!questionnaireToDelete) return;
    setIsDeleting(true);
    try {
      const title = questionnaireToDelete.titre || questionnaireToDelete.title || 'Questionnaire';
      const targetId = questionnaireToDelete.id_questionnaire || questionnaireToDelete.id!;
      await deleteQuestionnaire(targetId);
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(String(targetId));
        if (questionnaireToDelete.id) next.delete(questionnaireToDelete.id);
        return next;
      });
      setQuestionnaireToDelete(null);
      showToast(`✓ Questionnaire « ${title} » supprimé avec succès.`);
    } catch (err) {
      console.error('Single delete questionnaire error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleConfirmBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setIsDeleting(true);
    try {
      await deleteMultipleQuestionnaires(ids);
      setSelectedIds(new Set());
      setIsBulkDeleteModalOpen(false);
      showToast(`✓ ${ids.length} questionnaires supprimés avec succès.`);
    } catch (err) {
      console.error('Bulk delete questionnaires error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  // Helper for status badge matching other tables
  const renderStatusBadge = (statut?: QuestionnaireStatus, status?: string) => {
    const s = getQuestionnaireStatusDisplay(statut || status);
    if (s === 'Publié') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
          Publié
        </span>
      );
    }
    if (s === 'Brouillon') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-amber-50 text-amber-800 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
          Brouillon
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-stone-100 text-stone-600 border border-stone-200">
        <span className="w-1.5 h-1.5 rounded-full bg-stone-400" />
        Archivé
      </span>
    );
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-stone-900 text-stone-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-stone-700 animate-in slide-in-from-bottom-5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-xs font-medium font-serif">{toastMessage}</span>
        </div>
      )}

      {/* If viewing Detail of Questionnaire */}
      {activeView === 'detail' && selectedQuestionnaire ? (
        <QuestionnaireDetailView
          questionnaire={selectedQuestionnaire}
          onBack={() => setActiveView('list')}
          onUpdateQuestionnaire={handleUpdateQuestionnaire}
          onDeleteQuestionnaire={(id) => {
            deleteQuestionnaire(id);
            setActiveView('list');
            setSelectedQuestionnaire(null);
            setSelectedIds((prev) => {
              const next = new Set(prev);
              next.delete(id);
              return next;
            });
            showToast('✓ Questionnaire supprimé avec succès.');
          }}
          showToast={showToast}
        />
      ) : (
        /* List View */
        <div className="space-y-6">
          {/* Signature Dashboard-Style Banner Header */}
          <div className="relative overflow-hidden rounded-t-2xl sm:rounded-t-3xl rounded-b-none p-6 sm:p-7 border border-stone-200/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-r from-[#D1FAE5] via-[#FEF9C3] via-40%-[#E0F2FE] to-[#F3E8FF] dark:from-[#132A3E]/95 dark:via-[#1F2D3D]/90 dark:to-[#2A1B40]/90">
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
                  <FileText className="w-5 h-5 text-stone-800 dark:text-stone-100" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 tracking-tight">
                    Modèles de Questionnaires
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 font-normal mt-1 leading-snug">
                    Formulaires configurés pour la collecte hors-ligne des enquêteurs sur mobile
                  </p>
                  <div className="flex items-center gap-2 mt-2.5 text-xs font-semibold text-stone-800 dark:text-stone-200">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      {questionnaires.length} formulaires actifs
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative shrink-0 flex items-center">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(true)}
                  className="px-4 py-2.5 bg-stone-900 text-white dark:bg-white dark:text-stone-900 rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-2xs text-xs font-semibold active:scale-95"
                  title="Nouveau questionnaire"
                  aria-label="Nouveau questionnaire"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nouveau modèle</span>
                </button>
              </div>
            </div>
          </div>

          {/* Search & Filter Bar - Placed Directly Without Background Card Border */}
          <div className="w-full space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              {/* Expandable Search Input with smooth animation */}
              <ExpandableSearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Rechercher..."
                title="Rechercher par titre ou description..."
                expandedWidth="w-full sm:w-64"
              />

              {/* Status pills filter */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-stone-500 font-serif font-medium">Statut :</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(
                    [
                      { id: 'TOUS', label: 'Tous', count: statusCounts.TOUS, dot: null },
                      { id: 'Publié', label: 'Publié', count: statusCounts.Publié, dot: 'bg-emerald-500' },
                      { id: 'Brouillon', label: 'Brouillon', count: statusCounts.Brouillon, dot: 'bg-amber-500' },
                      { id: 'Archivé', label: 'Archivé', count: statusCounts.Archivé, dot: 'bg-stone-400' },
                    ] as const
                  ).map((item) => {
                    const isActive = selectedStatusFilter === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        id={`filter-status-${item.id.toLowerCase()}`}
                        onClick={() => setSelectedStatusFilter(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-serif font-medium transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#1F4E79] text-white font-semibold shadow-xs'
                            : 'bg-stone-100/80 hover:bg-stone-200/80 text-stone-700 border border-stone-200/80'
                        }`}
                      >
                        {item.dot && (
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${item.dot} ${
                              isActive && item.id === 'Publié' ? 'animate-pulse' : ''
                            }`}
                          />
                        )}
                        <span>{item.label}</span>
                        <span
                          className={`text-[10.5px] px-1.5 py-0.2 rounded-full font-mono font-medium ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-stone-200/90 text-stone-700'
                          }`}
                        >
                          {item.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Batch Action Bar if items selected */}
            {selectedIds.size > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-stone-700">
                    {selectedIds.size} questionnaire{selectedIds.size > 1 ? 's' : ''} sélectionné{selectedIds.size > 1 ? 's' : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="text-[11px] text-stone-400 hover:text-stone-600 underline cursor-pointer ml-1"
                  >
                    Désélectionner tout
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    id="bulk-delete-questionnaires-btn"
                    onClick={() => setIsBulkDeleteModalOpen(true)}
                    className="hover:text-rose-600 text-stone-700 font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-stone-500 hover:text-rose-600" />
                    <span>Supprimer ({selectedIds.size})</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Table - Placed Directly Without Background Border (Tahaka ny sasany) */}
          <div className="w-full">
            <div className="overflow-x-auto min-h-[360px] pb-16">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#D7E4F0] dark:border-stone-800 bg-[#F0F5FA] dark:bg-[#1E293B] text-[#1F4E79] dark:text-sky-300 text-[11px] uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">
                      {selectedIds.size > 0 ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleToggleSelectAll}
                            className="cursor-pointer text-[#1F4E79] hover:text-[#163756] transition-colors p-0.5 rounded-sm hover:bg-[#1F4E79]/10"
                            title="Tout sélectionner / Désélectionner"
                          >
                            {filteredQuestionnaires.length > 0 &&
                            filteredQuestionnaires.every((q) => selectedIds.has(q.id)) ? (
                              <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                            ) : (
                              <div className="relative flex items-center justify-center">
                                <Square className="w-4 h-4 text-[#1F4E79]" />
                                <div className="w-2 h-0.5 bg-[#1F4E79] rounded-xs absolute" />
                              </div>
                            )}
                          </button>
                          <span>Titre du Questionnaire</span>
                          <span className="text-[10px] font-mono normal-case px-1.5 py-0.2 rounded-full bg-[#1F4E79]/15 text-[#1F4E79] font-bold">
                            {selectedIds.size} sélect.
                          </span>
                        </div>
                      ) : (
                        <span>Titre du Questionnaire</span>
                      )}
                    </th>
                    <th className="py-3 px-4 w-24">Version</th>
                    <th className="py-3 px-4 w-32">Statut</th>
                    <th className="py-3 px-4 w-32">Questions</th>
                    <th className="py-3 px-4 w-32">Réponses</th>
                    <th className="py-3 px-4 text-right w-24">Actions</th>
                  </tr>
                </thead>
                <motion.tbody
                  variants={staggeredContainer}
                  initial="hidden"
                  animate="show"
                  className="divide-y divide-stone-200/70 text-stone-800"
                >
                  {filteredQuestionnaires.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-sm text-stone-500 font-serif italic">
                        Aucun questionnaire ne correspond aux critères de recherche.
                      </td>
                    </tr>
                  ) : (
                      paginatedQuestionnaires.map((q) => {
                        const title = q.titre || q.title || 'Sans titre';
                        const version = q.version || '1.0';
                        const questionsCount = q.questions?.length ?? q.questionsCount ?? 0;
                        const isSelected = selectedIds.has(q.id);
                        const qIdKey = String(q.id_questionnaire || q.id || q.code || q.titre);
                        const reponsesCount = q.reponsesCount ?? q.enquetesCount ?? questionnaireResponseCounts.get(qIdKey) ?? 0;

                        return (
                          <motion.tr
                            key={q.id}
                            variants={staggeredRowItem}
                            className={`hover:bg-stone-50/70 transition-all duration-150 cursor-pointer group ${
                              isSelected ? 'bg-[#EAF2F8]/70 border-l-4 border-l-[#1F4E79]' : ''
                            }`}
                            onClick={() => handleOpenDetail(q)}
                          >
                            {/* Titre du Questionnaire avec Checkbox intégrée */}
                            <td className="py-3.5 px-4">
                              <div className="flex items-start gap-2.5">
                                {/* Bouton Checkbox / Icône de sélection */}
                                <div
                                  className="flex items-center justify-center shrink-0 mt-0.5"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSelectOne(q.id)}
                                    className="cursor-pointer text-stone-400 hover:text-[#1F4E79] transition-all p-0.5 rounded-md hover:bg-stone-100 flex items-center justify-center"
                                    title={isSelected ? 'Désélectionner' : 'Sélectionner ce questionnaire'}
                                  >
                                    {isSelected ? (
                                      <CheckSquare className="w-4 h-4 text-[#1F4E79]" />
                                    ) : selectedIds.size > 0 ? (
                                      <Square className="w-4 h-4 text-stone-400 hover:text-[#1F4E79]" />
                                    ) : (
                                      <div className="relative group/check flex items-center justify-center">
                                        <FileText className="w-4 h-4 text-[#1F4E79] group-hover:hidden transition-all" />
                                        <Square className="w-4 h-4 text-stone-400 group-hover:text-[#1F4E79] hidden group-hover:block transition-all" />
                                      </div>
                                    )}
                                  </button>
                                </div>

                                <div>
                                  <span className="font-serif font-semibold text-stone-900 block text-xs sm:text-sm group-hover:text-[#1F4E79] transition-colors">
                                    {title}
                                  </span>
                                  {q.description && (
                                    <p className="text-[11px] text-stone-500 font-serif italic line-clamp-1 mt-0.5 max-w-lg">
                                      {q.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </td>

                            {/* Version */}
                            <td className="py-3.5 px-4 font-mono text-xs text-stone-700 font-semibold">
                              v{version}
                            </td>

                            {/* Statut */}
                            <td className="py-3.5 px-4">
                              {renderStatusBadge(q.statut, q.status)}
                            </td>

                            {/* Questions count */}
                            <td className="py-3.5 px-4 font-mono text-xs text-stone-600">
                              {questionsCount} question{questionsCount > 1 ? 's' : ''}
                            </td>

                            {/* Réponses count */}
                            <td
                              className="py-3.5 px-4 font-mono text-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedQuestionnaireFilter(String(q.id_questionnaire || q.id || q.titre));
                                setActiveTab('enquetes');
                              }}
                            >
                              {reponsesCount > 0 ? (
                                <button
                                  type="button"
                                  className="text-emerald-800 hover:text-emerald-900 hover:underline font-semibold cursor-pointer inline-flex items-center gap-1 group font-mono"
                                  title={`Voir les ${reponsesCount} réponses dans le Registre des Enquêtes`}
                                >
                                  <span>{reponsesCount} réponse{reponsesCount > 1 ? 's' : ''}</span>
                                  <ArrowRight className="w-3 h-3 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                              ) : (
                                <span className="text-stone-400 font-mono">0 réponse</span>
                              )}
                            </td>

                          {/* Actions: ONLY inside the three dots (trois points) */}
                          <td
                            className="py-3.5 px-4 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center justify-end">
                              <ActionMenu
                                id={`questionnaire-action-menu-${q.id}`}
                                label={`Actions pour ${title}`}
                                align="right"
                                items={[
                                  {
                                    label: isSelected ? 'Désélectionner' : 'Sélectionner',
                                    icon: isSelected ? <CheckSquare className="w-4 h-4 text-[#1F4E79]" /> : <Square className="w-4 h-4 text-stone-500" />,
                                    onClick: () => handleToggleSelectOne(q.id),
                                  },
                                  {
                                    label: 'Consulter les réponses',
                                    icon: <Eye className="w-4 h-4" />,
                                    onClick: () => {
                                      setSelectedQuestionnaireFilter(q.id);
                                      setActiveTab('enquetes');
                                    },
                                  },
                                  {
                                    label: 'Modifier les questions',
                                    icon: <Edit3 className="w-4 h-4" />,
                                    onClick: () => handleOpenDetail(q),
                                  },
                                  ...(getQStatus(q) !== 'Publié'
                                    ? [
                                        {
                                          label: 'Publier le questionnaire',
                                          icon: <CheckCircle2 className="w-4 h-4" />,
                                          onClick: () => handleQuickPublish(q),
                                          variant: 'success' as const,
                                        },
                                      ]
                                    : [
                                        {
                                          label: 'Remettre en brouillon',
                                          icon: <RotateCw className="w-4 h-4" />,
                                          onClick: () => handleQuickDraft(q),
                                        },
                                      ]),
                                  {
                                    label: 'Dupliquer',
                                    icon: <Copy className="w-4 h-4" />,
                                    onClick: () => handleDuplicate(q),
                                  },
                                  ...(getQStatus(q) !== 'Archivé'
                                    ? [
                                        {
                                          label: 'Archiver',
                                          icon: <Archive className="w-4 h-4" />,
                                          onClick: () => handleQuickArchive(q),
                                        },
                                      ]
                                    : []),
                                  {
                                    label: 'Supprimer',
                                    icon: <Trash2 className="w-4 h-4" />,
                                    onClick: () => handleDeleteRequest(q),
                                    variant: 'danger' as const,
                                    dividerBefore: true,
                                  },
                                ]}
                              />
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })
                  )}
                </motion.tbody>
              </table>
            </div>

            {/* Animated Pagination (Automatically displays if > 10 rows) */}
            <AnimatedTablePagination
              currentPage={currentPage}
              totalItems={filteredQuestionnaires.length}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              onItemsPerPageChange={setItemsPerPage}
              itemsPerPageOptions={[10, 20, 50]}
              label="questionnaires"
              threshold={10}
              className="mt-2"
            />
          </div>
        </div>
      )}

      {/* 3️⃣ Nouveau Questionnaire Modal */}
      <NewQuestionnaireModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onCreated={handleQuestionnaireCreated}
      />

      {/* Single Questionnaire Delete Modal */}
      <DeleteQuestionnaireModal
        isOpen={!!questionnaireToDelete}
        questionnaire={questionnaireToDelete}
        onClose={() => setQuestionnaireToDelete(null)}
        onConfirm={handleConfirmSingleDelete}
        isDeleting={isDeleting}
      />

      {/* Bulk Delete Questionnaires Modal */}
      <DeleteQuestionnaireModal
        isOpen={isBulkDeleteModalOpen}
        questionnaire={null}
        multipleQuestionnaires={questionnaires.filter((q) => selectedIds.has(q.id))}
        onClose={() => setIsBulkDeleteModalOpen(false)}
        onConfirm={handleConfirmBulkDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
};
