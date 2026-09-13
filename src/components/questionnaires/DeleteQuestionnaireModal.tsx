import React from 'react';
import { Trash2, AlertTriangle, X, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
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
  if (!isOpen) return null;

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

  const reponsesCount = !isMultiple && questionnaire
    ? questionnaire.reponsesCount || 0
    : multipleQuestionnaires.reduce((sum, q) => sum + (q.reponsesCount || 0), 0);

  return (
    <div
      id="delete-questionnaire-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isDeleting) onClose();
      }}
    >
      <div
        id="delete-questionnaire-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="bg-white rounded-2xl border border-red-100 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="p-5 bg-red-50/60 border-b border-red-100 flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 shadow-2xs">
            <Trash2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-100/80 px-2 py-0.5 rounded-md">
                Famafana tanteraka
              </span>
            </div>
            <h2 id="delete-modal-title" className="text-base font-bold text-slate-900 mt-1">
              {isMultiple
                ? `Fafana tokoa ve ireto questionnaires ${count} ireto ?`
                : `Fafana tokoa ve ity questionnaire ity ?`}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isMultiple
                ? 'Supprimer définitivement la sélection de formulaires'
                : 'Confirmation de suppression définitive'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-white/80 transition-colors disabled:opacity-50 cursor-pointer"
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
                  Fanontaniana : <strong className="text-slate-700">{questionsCount}</strong>
                </span>
              </div>
            )}

            {isMultiple && (
              <div className="pt-1 text-[11px] text-slate-600 space-y-1 max-h-28 overflow-y-auto pr-1">
                {multipleQuestionnaires.map((q) => (
                  <div key={q.id} className="flex items-center justify-between py-0.5">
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

          {/* Protection & Warning text */}
          <div className="p-3 bg-emerald-50/90 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-emerald-950">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-[11px] leading-relaxed">
              <p className="font-semibold text-emerald-900">
                Fiarovana ny tahirin-kevitra (Protection des données) :
              </p>
              <p className="text-emerald-800">
                Izay données sy valim-panontaniana efa voarakitra tao amin'ny <strong>Registre des Enquêtes</strong> dia <strong>TSY MIFAFA</strong> ary mijanona ho voatahiry soa aman-tsara.
              </p>
            </div>
          </div>

          <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex items-start gap-2.5 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1 text-[11px] leading-relaxed">
              <p className="font-semibold text-amber-900">
                Fanamarihana :
              </p>
              <p className="text-amber-800">
                Rehefa fafana ity questionnaire ity dia hesorina amin'ny lisitra mavitrika izy ka tsy hiseho intsony amin'ny fampidirana fanadihadiana vaovao.
              </p>
            </div>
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
            Hanafoana (Annuler)
          </button>
          <button
            type="button"
            id="confirm-delete-questionnaire-btn"
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isDeleting ? 'Fafana...' : 'Eny, fafao tanteraka'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
