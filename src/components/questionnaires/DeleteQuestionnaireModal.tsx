import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, X, FileText, Loader2 } from 'lucide-react';
import { Questionnaire } from '../../types';

interface DeleteQuestionnaireModalProps {
  isOpen: boolean;
  questionnaire: Questionnaire | null;
  multipleQuestionnaires?: Questionnaire[];
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
}

export const DeleteQuestionnaireModal: React.FC<DeleteQuestionnaireModalProps> = ({
  isOpen,
  questionnaire,
  multipleQuestionnaires = [],
  onClose,
  onConfirm,
  isDeleting = false,
}) => {
  const isMultiple = multipleQuestionnaires.length > 0;
  const count = isMultiple ? multipleQuestionnaires.length : 1;
  const title = isMultiple
    ? `${count} questionnaires sélectionnés`
    : questionnaire?.titre || questionnaire?.title || 'Ce questionnaire';

  const questionsCount = !isMultiple && questionnaire
    ? questionnaire.questions?.length ?? questionnaire.questionsCount ?? 0
    : multipleQuestionnaires.reduce(
        (sum, q) => sum + (q.questions?.length ?? q.questionsCount ?? 0),
        0
      );

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          id="delete-questionnaire-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
        >
          {/* Animated Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={!isDeleting ? onClose : undefined}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
          />

          {/* Animated Modal Card */}
          <motion.div
            id="delete-questionnaire-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="relative bg-white rounded-2xl border border-red-100 shadow-2xl max-w-md w-full overflow-hidden z-10 my-8"
          >
            {/* Header */}
            <div className="p-5 bg-red-50/60 border-b border-red-100 flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 shadow-2xs">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-100/80 px-2 py-0.5 rounded-md">
                    Suppression définitive
                  </span>
                </div>
                <h2 id="delete-modal-title" className="text-base font-bold text-slate-900 mt-1">
                  {isMultiple
                    ? `Voulez-vous supprimer ces ${count} questionnaires ?`
                    : `Voulez-vous supprimer ce questionnaire ?`}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isMultiple
                    ? 'Supprimer définitivement la sélection de formulaires'
                    : 'Confirmation de suppression définitive du formulaire'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-white/80 transition-colors disabled:opacity-50 cursor-pointer"
                title="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-5 space-y-4 text-xs">
              {/* Item details card */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <FileText className="w-4 h-4 text-slate-500 shrink-0" />
                  <span className="truncate">{title}</span>
                </div>

                {!isMultiple && questionnaire && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                    <span>
                      Version : <strong className="text-slate-700">{questionnaire.version || '1.0'}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Statut : <strong className="text-slate-700">{questionnaire.statut || questionnaire.status || 'Brouillon'}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Questions : <strong className="text-slate-700">{questionsCount}</strong>
                    </span>
                  </div>
                )}

                {isMultiple && (
                  <div className="pt-1 text-[11px] text-slate-600 space-y-1 max-h-36 overflow-y-auto pr-1">
                    {multipleQuestionnaires.map((q) => (
                      <div key={q.id} className="flex items-center justify-between py-1 border-b border-slate-200/40 last:border-0">
                        <span className="truncate max-w-[240px] font-medium text-slate-800">
                          • {q.titre || q.title}
                        </span>
                        <span className="text-slate-400 font-mono text-[10px]">
                          {q.questions?.length ?? q.questionsCount ?? 0} q.
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                id="cancel-delete-questionnaire-btn"
                onClick={onClose}
                disabled={isDeleting}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl font-medium text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                id="confirm-delete-questionnaire-btn"
                onClick={onConfirm}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Suppression en cours...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmer la suppression</span>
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

