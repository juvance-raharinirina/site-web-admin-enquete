import React, { useState, useMemo } from 'react';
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
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Modèles de Questionnaires
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
                Formulaires configurés pour la collecte hors-ligne des enquêteurs sur mobile
              </p>
            </div>

            <button
              onClick={() => setIsNewModalOpen(true)}
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-2 shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Plus className="w-4 h-4 text-stone-300" />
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
                  className="w-full pl-9 pr-8 py-2 bg-stone-50 hover:bg-stone-100/80 focus:bg-white border border-stone-300 rounded-lg text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-500 focus:border-stone-500 transition-colors"
                />
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 rounded cursor-pointer"
                    title="Effacer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status pills filter */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-stone-500 font-serif">Statut :</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['TOUS', 'Publié', 'Brouillon', 'Archivé'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setSelectedStatusFilter(filter)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        selectedStatusFilter === filter
                          ? 'bg-stone-900 text-stone-50 font-semibold shadow-xs'
                          : 'bg-stone-50 hover:bg-stone-100/80 text-stone-700 border border-stone-300'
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
              <div className="p-2.5 bg-stone-100 rounded-lg border border-stone-300 flex items-center justify-between text-xs text-stone-900 animate-in fade-in duration-100">
                <span className="font-serif font-semibold">
                  {selectedIds.size} questionnaire{selectedIds.size > 1 ? 's' : ''} sélectionné{selectedIds.size > 1 ? 's' : ''}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(new Set())}
                    className="px-3 py-1 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-medium rounded-md shadow-xs transition-colors cursor-pointer"
                  >
                    Hanafoana (Désélectionner tout)
                  </button>
                  <button
                    type="button"
                    id="bulk-delete-questionnaires-btn"
                    onClick={() => setIsBulkDeleteModalOpen(true)}
                    className="px-3 py-1 bg-rose-800 hover:bg-rose-900 text-white font-medium rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Fafao ireo voafidy ({selectedIds.size})</span>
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
                  <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4 w-10 text-center">
                      <button
                        type="button"
                        onClick={handleToggleSelectAll}
                        className="cursor-pointer text-stone-400 hover:text-stone-700"
                        title="Tout sélectionner / Désélectionner"
                      >
                        {filteredQuestionnaires.length > 0 &&
                        filteredQuestionnaires.every((q) => selectedIds.has(q.id)) ? (
                          <CheckSquare className="w-4 h-4 text-stone-900" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-4 font-serif">Titre du Questionnaire</th>
                    <th className="py-3 px-4 font-serif w-24">Version</th>
                    <th className="py-3 px-4 font-serif w-32">Statut</th>
                    <th className="py-3 px-4 font-serif w-32">Questions</th>
                    <th className="py-3 px-4 font-serif w-32">Réponses</th>
                    <th className="py-3 px-4 font-serif text-right w-24">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/60 text-stone-800">
                  {filteredQuestionnaires.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-sm text-stone-400 font-serif italic">
                        Aucun questionnaire ne correspond aux critères de recherche.
                      </td>
                    </tr>
                  ) : (
                    filteredQuestionnaires.map((q) => {
                      const title = q.titre || q.title || 'Sans titre';
                      const version = q.version || '1.0';
                      const questionsCount = q.questions?.length ?? q.questionsCount ?? 0;
                      const isSelected = selectedIds.has(q.id);

                      return (
                        <tr
                          key={q.id}
                          className={`hover:bg-stone-50/80 transition-colors cursor-pointer ${
                            isSelected ? 'bg-stone-50' : ''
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
                              className="cursor-pointer text-stone-400 hover:text-stone-700"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-stone-900" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          </td>

                          {/* Titre */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                                <FileText className="w-4 h-4 text-stone-600" />
                              </div>
                              <div>
                                <span className="font-serif font-semibold text-stone-900 block text-xs sm:text-sm hover:text-stone-700 transition-colors">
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
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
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
