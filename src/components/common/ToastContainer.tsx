import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  ClipboardCheck,
  UserCheck,
  FileText,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import { ToastItem } from '../../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const stripLeadingEmoji = (text?: string): string => {
  if (!text) return '';
  return text.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F]+\s*/gu, '').trim();
};

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      id="toast-container"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm sm:max-w-md w-full pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const isSuccess = t.type === 'success';
          const isError = t.type === 'error';
          const isWarning = t.type === 'warning';
          const isRichSurveyToast = Boolean(t.badge || t.meta || t.onAction);

          const bgBorder = isRichSurveyToast
            ? 'bg-white/95 dark:bg-[#1C1C1E]/95 border-emerald-300/80 dark:border-emerald-700/70 text-stone-900 dark:text-stone-100 shadow-[0_12px_32px_-8px_rgba(16,185,129,0.25)]'
            : isSuccess
            ? 'bg-emerald-50/95 dark:bg-emerald-950/95 border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
            : isError
            ? 'bg-rose-50/95 dark:bg-rose-950/95 border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-100'
            : isWarning
            ? 'bg-amber-50/95 dark:bg-amber-950/95 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-100'
            : 'bg-white/95 dark:bg-[#1C1C1E]/95 border-slate-200 dark:border-stone-700 text-slate-900 dark:text-stone-100';

          const IconComponent = isRichSurveyToast
            ? ClipboardCheck
            : isSuccess
            ? CheckCircle2
            : isError
            ? AlertCircle
            : isWarning
            ? AlertTriangle
            : Info;

          const iconColor = isRichSurveyToast
            ? 'text-emerald-600 dark:text-emerald-400'
            : isSuccess
            ? 'text-emerald-600 dark:text-emerald-400'
            : isError
            ? 'text-rose-600 dark:text-rose-400'
            : isWarning
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-[#1F4E79] dark:text-sky-400';

          const cleanTitle = stripLeadingEmoji(t.title);

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={
                isError
                  ? {
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      x: [0, -3, 3, -2, 2, 0],
                    }
                  : { opacity: 1, y: 0, scale: 1 }
              }
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={
                isError
                  ? {
                      duration: 0.32,
                      ease: 'easeInOut',
                    }
                  : { duration: 0.22, ease: 'easeOut' }
              }
              onClick={() => {
                if (t.onAction) {
                  t.onAction();
                  onDismiss(t.id);
                }
              }}
              className={`pointer-events-auto w-full p-3.5 sm:p-4 rounded-2xl border shadow-xl backdrop-blur-md flex items-start gap-3 text-xs ${bgBorder} ${
                t.onAction ? 'cursor-pointer hover:border-emerald-400 dark:hover:border-emerald-500 transition-colors' : ''
              }`}
              role="status"
            >
              {isSuccess || isRichSurveyToast ? (
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 18, stiffness: 450, delay: 0.05 }}
                  className={`shrink-0 mt-0.5 ${
                    isRichSurveyToast
                      ? 'w-8 h-8 rounded-xl bg-emerald-100/90 dark:bg-emerald-950/70 flex items-center justify-center'
                      : ''
                  }`}
                >
                  <IconComponent className={`w-4.5 h-4.5 ${iconColor}`} />
                </motion.div>
              ) : (
                <IconComponent className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
              )}

              <div className="flex-1 min-w-0 pr-1">
                <div className="flex items-center flex-wrap gap-1.5 mb-0.5">
                  {cleanTitle && (
                    <p className="font-bold text-xs tracking-tight text-stone-900 dark:text-white">
                      {cleanTitle}
                    </p>
                  )}
                  {t.badge && (
                    <span className="px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200/70 dark:border-blue-800/70 font-mono text-[10px] font-bold">
                      {t.badge}
                    </span>
                  )}
                </div>

                <p className="text-xs leading-snug text-stone-600 dark:text-stone-300">
                  {t.message}
                </p>

                {t.meta && (
                  <div className="mt-2 pt-2 border-t border-stone-100 dark:border-stone-800 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-600 dark:text-stone-300">
                    {t.meta.respondent && (
                      <span className="font-semibold text-stone-800 dark:text-stone-100 truncate max-w-[170px]">
                        {t.meta.respondent}
                      </span>
                    )}
                    {t.meta.enqueteur && (
                      <span className="inline-flex items-center gap-1 truncate max-w-[160px]">
                        <UserCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="truncate">{t.meta.enqueteur}</span>
                      </span>
                    )}
                    {t.meta.region && (
                      <span className="inline-flex items-center gap-1 truncate max-w-[130px]">
                        <MapPin className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span className="truncate">{t.meta.region}</span>
                      </span>
                    )}
                    {t.meta.questionnaire && (
                      <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                        <FileText className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
                        <span className="truncate">{t.meta.questionnaire}</span>
                      </span>
                    )}
                    {typeof t.meta.answersCount === 'number' && t.meta.answersCount > 0 && (
                      <span className="font-mono text-[10px] text-stone-500 dark:text-stone-400">
                        {t.meta.answersCount} rép.
                      </span>
                    )}
                  </div>
                )}

                {t.onAction && (
                  <div className="mt-2 flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    <span>{t.actionLabel || 'Consulter la fiche'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismiss(t.id);
                }}
                className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1 rounded-md transition-all duration-100 active:scale-[0.95] cursor-pointer shrink-0"
                aria-label="Fermer la notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
