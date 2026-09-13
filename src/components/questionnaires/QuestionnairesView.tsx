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
import { Questionnaire, QuestionnaireStatus } from '../../types';
import { NewQuestionnaireModal } from './NewQuestionnaireModal';
import { QuestionnaireDetailView } from './QuestionnaireDetailView';
import { DeleteQuestionnaireModal } from './DeleteQuestionnaireModal';
import { ActionMenu } from '../common/ActionMenu';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { staggeredContainer, staggeredRowItem, pageVariants } from '../../utils/motionVariants';

export const QuestionnairesView: React.FC = () => {
  const {
    questionnaires,
    addQuestionnaire,
    updateQuestionnaire,
    deleteQuestionnaire,
    deleteMultipleQuestionnaires,
    duplicateQuestionnaire,
    setActiveTab,
    setSelectedQuestionnaireFilter,
  } = useApp();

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

  // Filter questionnaires
  const filteredQuestionnaires = useMemo(() => {
    return questionnaires.filter((q) => {
      const qTitle = (q.titre || q.title || '').toLowerCase();
      const qDesc = (q.description || '').toLowerCase();
      const qText = searchQuery.toLowerCase().trim();
      const matchSearch = qText === '' || qTitle.includes(qText) || qDesc.includes(qText);

      const itemStatut: QuestionnaireStatus =
        q.statut || (q.status === 'ACTIF' ? 'Publié' : (q.status === 'ARCHIVE' ? 'Archivé' : 'Brouillon'));

      const matchStatus =
        selectedStatusFilter === 'TOUS' ||
        itemStatut === selectedStatusFilter ||
        (selectedStatusFilter === 'Publié' && q.status === 'ACTIF') ||
        (selectedStatusFilter === 'Brouillon' && q.status === 'BROUILLON') ||
        (selectedStatusFilter === 'Archivé' && q.status === 'ARCHIVE');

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
    showToast(`✓ Questionnaire « ${newQ.titre || newQ.title} » nampidirina soamantsara ao amin'ny Supabase !`);
  };

  // Handle updates in detail view
  const handleUpdateQuestionnaire = async (updated: Questionnaire) => {
    const targetId = updated.id_questionnaire || updated.id!;
    await updateQuestionnaire(targetId, updated);
    setSelectedQuestionnaire(updated);
    showToast(`✓ Voaova ao amin'ny Supabase ny questionnaire « ${updated.titre || updated.title} »`);
  };

  // Quick status updates
  const handleQuickPublish = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    await updateQuestionnaire(targetId, {
      statut: 'PUBLIE',
    });
    showToast(`✓ Questionnaire « ${q.titre || q.title} » nivoaka (PUBLIE) ao amin'ny Supabase.`);
  };

  const handleQuickDraft = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    await updateQuestionnaire(targetId, {
      statut: 'BROUILLON',
    });
    showToast(`✓ Questionnaire « ${q.titre || q.title} » napetraka ho BROUILLON.`);
  };

  const handleQuickArchive = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    await updateQuestionnaire(targetId, {
      statut: 'ARCHIVE',
    });
    showToast(`✓ Questionnaire « ${q.titre || q.title} » nambolena (ARCHIVE).`);
  };

  const handleDuplicate = async (q: Questionnaire) => {
    const targetId = q.id_questionnaire || q.id!;
    const duplicated = await duplicateQuestionnaire(targetId);
    if (duplicated) {
      showToast(`✓ Natao kopia soamantsara tao amin'ny Supabase : « ${duplicated.titre} »`);
    }
  };

  // Safe delete triggers
  const handleDeleteRequest = (q: Questionnaire) => {
    setQuestionnaireToDelete(q);
  };

  const handleConfirmSingleDelete = async () => {
    if (!questionnaireToDelete) return;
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
    showToast(`✓ Questionnaire « ${title} » voafafa soamantsara tao amin'ny Supabase.`);
  };

  const handleConfirmBulkDelete = async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    await deleteMultipleQuestionnaires(ids);
    setSelectedIds(new Set());
    setIsBulkDeleteModalOpen(false);
    showToast(`✓ Questionnaires miisa ${ids.length} voafafa soamantsara tao amin'ny Supabase.`);
  };

  // Helper for status badge matching other tables
  const renderStatusBadge = (statut?: QuestionnaireStatus, status?: string) => {
    const s = statut || (status === 'ACTIF' ? 'Publié' : (status === 'ARCHIVE' ? 'Archivé' : 'Brouillon'));
    if (s === 'Publié' || s === 'ACTIF') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
          Publié
        </span>
      );
    }
    if (s === 'Brouillon' || s === 'BROUILLON') {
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
            showToast('✓ Questionnaire voafafa soamantsara.');
          }}
          showToast={showToast}
        />
      ) : (
        /* List View - Directly Placed Without Background Border (Tahaka ny sasany) */
        <div className="space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                Modèles de Questionnaires
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Formulaires configurés pour la collecte hors-ligne des enquêteurs sur mobile
              </p>
            </div>

            <button
              onClick={() => setIsNewModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-[#4F2EBD] to-[#3B1F99] hover:from-[#4323A5] hover:to-[#341883] text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-[0_4px_14px_rgba(79,46,189,0.25)] hover:shadow-[0_6px_20px_rgba(79,46,189,0.35)] transition-all cursor-pointer active:scale-95 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4 text-purple-200" />
              <span>Nouveau questionnaire</span>
            </button>
          </div>

          {/* Search & Filter Bar - Placed Directly Without Background Card Border */}
          <div className="w-full space-y-2.5">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              {/* Search input */}
              <div className="relative flex-1 min-w-0 max-w-md">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher par titre ou description..."
                  className="w-full pl-9 pr-8 py-2 bg-white hover:bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#4F2EBD] rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#4F2EBD]/20 transition-all shadow-xs"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                    title="Effacer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status pills filter */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-500 font-medium">Statut :</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['TOUS', 'Publié', 'Brouillon', 'Archivé'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedStatusFilter(filter)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        selectedStatusFilter === filter
                          ? 'bg-[#4F2EBD] text-white shadow-[0_2px_8px_rgba(79,46,189,0.3)]'
                          : 'bg-white hover:bg-purple-50/60 hover:text-[#4F2EBD] hover:border-purple-200 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {filter === 'TOUS' ? 'Tous' : filter}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Batch Action Bar if items selected */}
            {selectedIds.size > 0 && (
              <div className="p-3 bg-[#241355] rounded-2xl border border-purple-900/40 shadow-lg shadow-purple-950/20 flex items-center justify-between text-xs text-white animate-in fade-in duration-100">
                <span className="font-semibold text-purple-100 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#4F2EBD] animate-pulse" />
                  <span>{selectedIds.size} questionnaire{selectedIds.size > 1 ? 's' : ''} sélectionné{selectedIds.size > 1 ? 's' : ''}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium rounded-xl transition-all cursor-pointer active:scale-95"
                  >
                    Désélectionner tout
                  </button>
                  <button
                    type="button"
                    id="bulk-delete-questionnaires-btn"
                    onClick={() => setIsBulkDeleteModalOpen(true)}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-medium rounded-xl shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
                  <tr className="border-b-2 border-purple-100 bg-slate-50/70 text-slate-600 text-[11px] uppercase tracking-wider font-bold">
                    <th className="py-3 px-4 w-10 text-center">
                      <button
                        type="button"
                        onClick={handleToggleSelectAll}
                        className="cursor-pointer text-slate-400 hover:text-[#4F2EBD] transition-colors"
                        title="Tout sélectionner / Désélectionner"
                      >
                        {filteredQuestionnaires.length > 0 &&
                        filteredQuestionnaires.every((q) => selectedIds.has(q.id)) ? (
                          <CheckSquare className="w-4 h-4 text-[#4F2EBD]" />
                        ) : (
                          <Square className="w-4 h-4 hover:text-[#4F2EBD]" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-4">Titre du Questionnaire</th>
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
                  className="divide-y divide-slate-100 text-slate-800"
                >
                  {filteredQuestionnaires.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-sm text-slate-400 italic">
                        Aucun questionnaire ne correspond aux critères de recherche.
                      </td>
                    </tr>
                  ) : (
                    paginatedQuestionnaires.map((q) => {
                      const title = q.titre || q.title || 'Sans titre';
                      const version = q.version || '1.0';
                      const questionsCount = q.questions?.length ?? q.questionsCount ?? 0;
                      const isSelected = selectedIds.has(q.id);

                      return (
                        <motion.tr
                          key={q.id}
                          variants={staggeredRowItem}
                          className={`hover:bg-purple-50/40 transition-all duration-150 cursor-pointer group ${
                            isSelected ? 'bg-purple-50/70 border-l-4 border-l-[#4F2EBD]' : ''
                          }`}
                          onClick={() => handleOpenDetail(q)}
                        >
                          {/* Checkbox */}
                          <td
                            className="py-3.5 px-4 text-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleSelectOne(q.id)}
                              className="cursor-pointer text-slate-400 hover:text-[#4F2EBD] transition-colors"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-[#4F2EBD]" />
                              ) : (
                                <Square className="w-4 h-4 hover:text-[#4F2EBD]" />
                              )}
                            </button>
                          </td>

                          {/* Titre */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-purple-50 text-[#4F2EBD] border border-purple-100/80 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                                <FileText className="w-4 h-4 text-[#4F2EBD]" />
                              </div>
                              <div>
                                <span className="font-semibold text-slate-900 block text-xs sm:text-sm group-hover:text-[#4F2EBD] transition-colors">
                                  {title}
                                </span>
                                {q.description && (
                                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5 max-w-lg">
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
                              setSelectedQuestionnaireFilter(q.id);
                              setActiveTab('enquetes');
                            }}
                          >
                            {q.reponsesCount ? (
                              <button
                                type="button"
                                className="text-emerald-700 hover:text-emerald-800 hover:underline font-semibold cursor-pointer inline-flex items-center gap-1 group"
                                title="Voir les réponses dans le Registre des Enquêtes"
                              >
                                <span>{q.reponsesCount} réponse{q.reponsesCount > 1 ? 's' : ''}</span>
                                <ArrowRight className="w-3 h-3 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                              </button>
                            ) : (
                              <span className="text-stone-400">0 réponse</span>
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
                                  ...(q.statut !== 'Publié' && q.status !== 'ACTIF'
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
                                  ...(q.statut !== 'Archivé' && q.status !== 'ARCHIVE'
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
      />

      {/* Bulk Delete Questionnaires Modal */}
      <DeleteQuestionnaireModal
        isOpen={isBulkDeleteModalOpen}
        questionnaire={null}
        multipleQuestionnaires={questionnaires.filter((q) => selectedIds.has(q.id))}
        onClose={() => setIsBulkDeleteModalOpen(false)}
        onConfirm={handleConfirmBulkDelete}
      />
    </div>
  );
};
