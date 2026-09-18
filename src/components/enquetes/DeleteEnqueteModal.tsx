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

          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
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
            <div className="py-4 space-y-4">
              {hasMultipleQuestionnaires ? (
                <>
                  <p className="text-xs font-medium text-slate-700">
                    Ce dossier contient <span className="font-bold text-slate-900">{linkedSurveys.length} questionnaires</span>.
                    Choisissez le questionnaire précis à supprimer ou supprimez l'ensemble du dossier :
                  </p>

                  {/* Options List */}
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {linkedSurveys.map((survey, index) => {
                      const surveyKey = String(survey.id_enquete || survey.id || index);
                      const isSelected = selectedTarget === surveyKey;
                      const qIdNum = Number(survey.id_questionnaire || index + 1);
                      const qBadge = `Q${qIdNum}`;
                      const qTitle =
                        survey.questionnaire_titre ||
                        survey.questionnaires?.titre ||
                        (questionnaires.find((q) => Number(q.id_questionnaire) === qIdNum)?.titre) ||
                        `Questionnaire ${index + 1}`;

                      const responseCount = Array.isArray(survey.reponses) ? survey.reponses.length : 0;
                      const surveyDate = survey.date_enquete || survey.created_at?.slice(0, 10) || 'Date non précisée';

                      return (
                        <div
                          key={surveyKey}
                          onClick={() => setSelectedTarget(surveyKey)}
                          className={`p-3 rounded-lg border transition-all cursor-pointer flex items-start gap-3 ${
                            isSelected
                              ? 'border-rose-500 bg-rose-50/50 ring-1 ring-rose-500/20 shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/70'
                          }`}
                        >
                          <div className="pt-0.5 shrink-0">
                            <input
                              type="radio"
                              name="delete_target"
                              checked={isSelected}
                              onChange={() => setSelectedTarget(surveyKey)}
                              className="w-4 h-4 text-rose-600 border-slate-300 focus:ring-rose-500 cursor-pointer"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-1.5 py-0.5 text-[11px] font-bold rounded bg-[#1F4E79]/10 text-[#1F4E79] border border-[#1F4E79]/20">
                                {qBadge}
                              </span>
                              <span className="text-xs font-semibold text-slate-800 truncate">
                                {qTitle}
                              </span>
                            </div>

                            <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-500">
                              <span>📅 {surveyDate}</span>
                              {responseCount > 0 && <span>📝 {responseCount} réponses</span>}
                              {survey.enqueteur_nom && (
                                <span className="truncate">👤 {survey.enqueteur_nom}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Option to delete all */}
                    <div
                      onClick={() => setSelectedTarget('all')}
                      className={`p-3 rounded-lg border transition-all cursor-pointer flex items-start gap-3 ${
                        selectedTarget === 'all'
                          ? 'border-rose-600 bg-rose-50 ring-1 ring-rose-600/30 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50/70'
                      }`}
                    >
                      <div className="pt-0.5 shrink-0">
                        <input
                          type="radio"
                          name="delete_target"
                          checked={selectedTarget === 'all'}
                          onChange={() => setSelectedTarget('all')}
                          className="w-4 h-4 text-rose-600 border-slate-300 focus:ring-rose-500 cursor-pointer"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 text-[11px] font-bold rounded bg-rose-100 text-rose-700 border border-rose-200">
                            TOUT LE DOSSIER
                          </span>
                          <span className="text-xs font-bold text-rose-900">
                            Supprimer tous les {linkedSurveys.length} questionnaires
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-rose-600 leading-tight">
                          Supprime définitivement la fiche entière et l'ensemble de ses questionnaires (Q1, Q2...).
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Consequence note */}
                  <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                    {selectedTarget === 'all' ? (
                      <span className="text-rose-700 font-medium">
                        ⚠️ Attention : Tout le dossier et les {linkedSurveys.length} questionnaires associés seront définitivement effacés.
                      </span>
                    ) : (
                      <span>
                        💡 <strong className="text-slate-800">Précision :</strong> Seul le questionnaire sélectionné sera supprimé. Les autres questionnaires enregistrés pour ce répondant resteront strictement intacts.
                      </span>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <FileText className="w-4 h-4 text-[#1F4E79]" />
                      <span>{enquete.questionnaire_titre || 'Enquête Terrain'}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Date : {enquete.date_enquete || 'Non précisée'} • Région : {enquete.region || 'Non spécifiée'}
                    </p>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Cette action est définitive et supprimera cet enregistrement ainsi que toutes ses réponses associées dans la base de données.
                  </p>
                </div>
              )}
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 active:scale-95 border border-slate-300 rounded-lg transition-all duration-200 ease-out cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={isDeleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 active:scale-95 rounded-lg shadow-xs transition-all duration-200 ease-out flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Suppression en cours...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      {selectedTarget === 'all'
                        ? 'Supprimer tout le dossier'
                        : `Supprimer ce questionnaire`}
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
