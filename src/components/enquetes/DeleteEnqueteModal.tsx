import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Loader2, Trash2, FileText, CheckCircle2, User, Layers, Tag } from 'lucide-react';
import { Enquete } from '../../types';
import { useApp } from '../../context/AppContext';

interface DeleteEnqueteModalProps {
  isOpen: boolean;
  enquete: Enquete | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export const DeleteEnqueteModal: React.FC<DeleteEnqueteModalProps> = ({
  isOpen,
  enquete,
  onClose,
  onSuccess,
}) => {
  const {
    enquetes,
    questionnaires,
    deleteEnquete,
    deleteQuestionnaireResponses,
    deleteAllEnquetesForCodeUnique,
    getEnquetesByCodeUnique,
    isAdmin,
  } = useApp();

  const [isDeleting, setIsDeleting] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState<string>('all'); // 'all' or specific enquete id/qid

  // Find all surveys / questionnaires linked to this dossier / code_unique
  const linkedSurveys = useMemo(() => {
    if (!enquete) return [];

    const targetCode = (enquete.code_unique || '').trim().toLowerCase();
    let list: Enquete[] = [];

    if (targetCode) {
      list = enquetes.filter((e) => (e.code_unique || '').trim().toLowerCase() === targetCode);
    }

    if (list.length === 0 && enquete.all_enquetes_for_code && enquete.all_enquetes_for_code.length > 0) {
      list = enquete.all_enquetes_for_code;
    }

    if (list.length === 0) {
      list = [enquete];
    }

    // Sort so Q1 is first, Q2 is second, etc.
    return [...list].sort((a, b) => {
      const qNumA = Number(a.id_questionnaire || 0);
      const qNumB = Number(b.id_questionnaire || 0);
      return qNumA - qNumB;
    });
  }, [enquete, enquetes]);

  const hasMultipleQuestionnaires = linkedSurveys.length > 1;

  // Set default selection when modal opens
  useEffect(() => {
    if (isOpen && enquete) {
      if (linkedSurveys.length > 1) {
        // Default to the first questionnaire or 'all'
        setSelectedTarget(String(linkedSurveys[0].id_enquete || linkedSurveys[0].id || '0'));
      } else {
        setSelectedTarget('all');
      }
    }
  }, [isOpen, enquete, linkedSurveys]);

  if (!isOpen || !enquete) return null;

  const codeDisplay = enquete.code_unique || enquete.id || '';
  const respondentName = `${enquete.nom || ''} ${enquete.prenom || ''}`.trim() || 'Enquêté';

  // Find the selected survey if a specific one is picked
  const selectedSurveyItem = linkedSurveys.find(
    (s) => String(s.id_enquete || s.id) === selectedTarget
  );

  const handleConfirm = async () => {
    if (!isAdmin) return;
    setIsDeleting(true);

    try {
      if (selectedTarget === 'all' || !hasMultipleQuestionnaires) {
        // Delete all questionnaires of this code unique
        if (enquete.code_unique && enquete.code_unique.trim()) {
          await deleteAllEnquetesForCodeUnique(enquete.code_unique);
        } else {
          await deleteEnquete(enquete.id_enquete || enquete.id);
        }
      } else if (selectedSurveyItem) {
        // Delete ONLY this specific questionnaire
        if (selectedSurveyItem.id_questionnaire) {
          await deleteQuestionnaireResponses(
            Number(selectedSurveyItem.id_questionnaire),
            selectedSurveyItem.code_unique || enquete.code_unique,
            selectedSurveyItem.id_enquete || selectedSurveyItem.id
          );
        } else {
          await deleteEnquete(selectedSurveyItem.id_enquete || selectedSurveyItem.id);
        }
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Deletion error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={!isDeleting ? onClose : undefined}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs cursor-pointer"
          />

          {/* Dialog Card: fade + scale(0.96 -> 1) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.18, ease: [0.25, 1, 0.5, 1] }}
            className="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-slate-200 p-5 sm:p-6 z-10 overflow-hidden my-8"
          >
            {/* Header */}
            <div className="flex items-start gap-3.5 pb-4 border-b border-slate-100">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 text-rose-600">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-base font-semibold text-slate-900 tracking-tight">
                  {hasMultipleQuestionnaires
                    ? 'Suppression de questionnaire'
                    : "Supprimer l'enquête terrain"}
                </h3>
                <div className="mt-1 flex items-center gap-2 flex-wrap text-xs text-slate-600">
                  <span className="font-mono font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 inline-flex items-center gap-1">
                    <Tag className="w-3 h-3 text-[#1F4E79]" />
                    {codeDisplay}
                  </span>
                  <span className="font-medium text-slate-700 inline-flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    {respondentName}
                  </span>
                </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="py-3 space-y-3">
              {hasMultipleQuestionnaires ? (
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Sélectionnez l'élément à supprimer :
                  </p>

                  {/* Options List: QST1, QST2... and Tout le dossier */}
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {linkedSurveys.map((survey, index) => {
                      const surveyKey = String(survey.id_enquete || survey.id || index);
                      const isSelected = selectedTarget === surveyKey;
                      const qstCode = `QST${index + 1}`;
                      const qTitle =
                        survey.questionnaire_titre ||
                        survey.questionnaires?.titre ||
                        (questionnaires.find((q) => Number(q.id_questionnaire) === Number(survey.id_questionnaire))?.titre) ||
                        `Questionnaire ${index + 1}`;

                      return (
                        <label
                          key={surveyKey}
                          onClick={() => setSelectedTarget(surveyKey)}
                          className={`btn-interactive flex items-center justify-between px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-rose-500 bg-rose-50/80 text-rose-950 font-semibold shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-slate-50/60 hover:bg-white text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="radio"
                              name="delete_target"
                              checked={isSelected}
                              onChange={() => setSelectedTarget(surveyKey)}
                              className="w-4 h-4 text-rose-600 border-slate-300 focus:ring-rose-500 cursor-pointer radio-inner-transition"
                            />
                            <span className="px-2 py-0.5 text-xs font-mono font-bold rounded-md bg-white border border-slate-200 text-[#1F4E79] shadow-2xs">
                              {qstCode}
                            </span>
                            <span className="text-xs truncate font-medium text-slate-700">
                              {qTitle}
                            </span>
                          </div>
                        </label>
                      );
                    })}

                    {/* Option to delete all */}
                    <label
                      onClick={() => setSelectedTarget('all')}
                      className={`btn-interactive flex items-center justify-between px-3 py-2 rounded-lg border transition-all cursor-pointer ${
                        selectedTarget === 'all'
                          ? 'border-rose-600 bg-rose-50 text-rose-950 font-semibold shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-slate-50/60 hover:bg-white text-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="radio"
                          name="delete_target"
                          checked={selectedTarget === 'all'}
                          onChange={() => setSelectedTarget('all')}
                          className="w-4 h-4 text-rose-600 border-slate-300 focus:ring-rose-500 cursor-pointer radio-inner-transition"
                        />
                        <span className="px-2 py-0.5 text-xs font-mono font-bold rounded-md bg-rose-100 text-rose-700 border border-rose-200">
                          TOUT
                        </span>
                        <span className="text-xs font-semibold text-rose-900 truncate">
                          Tout le dossier ({linkedSurveys.map((_, i) => `QST${i + 1}`).join(', ')})
                        </span>
                      </div>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <FileText className="w-4 h-4 text-[#1F4E79]" />
                      <span>{enquete.questionnaire_titre || 'Enquête Terrain'}</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Cette enquête ainsi que toutes les réponses associées seront définitivement supprimées.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-3.5">
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="btn-interactive px-3.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-all cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={isDeleting}
                className="btn-interactive px-4 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 group"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Suppression...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5 group-hover:scale-[1.08] transition-transform duration-150 text-white" />
                    <span>
                      {selectedTarget === 'all'
                        ? 'Supprimer tout le dossier'
                        : (() => {
                            const foundIndex = linkedSurveys.findIndex(
                              (s) => String(s.id_enquete || s.id) === selectedTarget
                            );
                            const qstName = foundIndex >= 0 ? `QST${foundIndex + 1}` : 'ce questionnaire';
                            return `Supprimer ${qstName}`;
                          })()}
                    </span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
