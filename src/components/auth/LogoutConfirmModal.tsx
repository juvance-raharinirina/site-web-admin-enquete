import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogOut, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const LogoutConfirmModal: React.FC = () => {
  const { isLogoutConfirmOpen, cancelLogout, confirmLogout } = useApp();

  // Keyboard shortcut listener (Escape to cancel, Enter to confirm)
  useEffect(() => {
    if (!isLogoutConfirmOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancelLogout();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        confirmLogout();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLogoutConfirmOpen, cancelLogout, confirmLogout]);

  return (
    <AnimatePresence>
      {isLogoutConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            key="logout-confirm-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={cancelLogout}
            className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs cursor-pointer"
          />

          {/* Dialog Card */}
          <motion.div
            key="logout-confirm-dialog"
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 8 }}
            transition={{
              type: 'spring',
              damping: 26,
              stiffness: 350,
              mass: 0.7,
            }}
            className="relative bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-xs overflow-hidden z-10 p-5 space-y-4 my-8"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100 shadow-2xs">
                  <LogOut className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-sm leading-tight">
                    Déconnexion
                  </h3>
                  <p className="text-[11px] text-stone-500 font-serif mt-0.5">
                    Voulez-vous quitter ?
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={cancelLogout}
                className="text-stone-400 hover:text-stone-700 p-1 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
                title="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-600 font-serif leading-relaxed">
              Êtes-vous sûr de vouloir vous déconnecter de votre session ?
            </p>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={cancelLogout}
                className="px-3.5 py-1.5 bg-stone-100 hover:bg-stone-200/80 text-stone-700 border border-stone-200/90 rounded-xl text-xs font-serif font-semibold transition-all cursor-pointer active:scale-95 shadow-2xs"
              >
                Non
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-serif font-semibold transition-all cursor-pointer active:scale-95 shadow-2xs"
              >
                Oui
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
