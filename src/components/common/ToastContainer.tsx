import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { ToastItem } from '../../types';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div
      aria-live="polite"
      id="toast-container"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const isSuccess = t.type === 'success';
          const isError = t.type === 'error';
          const isWarning = t.type === 'warning';

          const bgBorder = isSuccess
            ? 'bg-emerald-50/95 border-emerald-200 text-emerald-950'
            : isError
            ? 'bg-rose-50/95 border-rose-200 text-rose-950'
            : isWarning
            ? 'bg-amber-50/95 border-amber-200 text-amber-950'
            : 'bg-white/95 border-slate-200 text-slate-900';

          const IconComponent = isSuccess
            ? CheckCircle2
            : isError
            ? AlertCircle
            : isWarning
            ? AlertTriangle
            : Info;

          const iconColor = isSuccess
            ? 'text-emerald-600'
            : isError
            ? 'text-rose-600'
            : isWarning
            ? 'text-amber-600'
            : 'text-[#1F4E79]';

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
              className={`pointer-events-auto w-full p-4 rounded-xl border shadow-lg backdrop-blur-xs flex items-start gap-3 text-xs ${bgBorder}`}
              role="status"
            >
              {isSuccess ? (
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', damping: 18, stiffness: 450, delay: 0.05 }}
                  className="shrink-0 mt-0.5"
                >
                  <IconComponent className={`w-5 h-5 ${iconColor}`} />
                </motion.div>
              ) : (
                <IconComponent className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
              )}
              <div className="flex-1 min-w-0 pr-1">
                {t.title && <p className="font-semibold text-xs tracking-tight mb-0.5">{t.title}</p>}
                <p className="text-xs leading-relaxed opacity-90">{t.message}</p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md transition-all duration-100 active:scale-[0.95] cursor-pointer shrink-0"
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
