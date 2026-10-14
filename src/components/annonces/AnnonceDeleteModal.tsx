import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2, X, Loader2 } from 'lucide-react';
import { Annonce } from '../../types';

interface AnnonceDeleteModalProps {
  annonce: Annonce | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (id: string) => Promise<boolean>;
}

export const AnnonceDeleteModal: React.FC<AnnonceDeleteModalProps> = ({
  annonce,
  isOpen,
  onClose,
  onConfirm,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isOpen || !annonce) return null;

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onConfirm(annonce.id_annonce);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl dark:border-stone-800 dark:bg-stone-900"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-300"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4">
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100">
              Supprimer cette annonce ?
            </h3>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              Vous êtes sur le point de supprimer l’annonce :
            </p>
            <div className="mt-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs font-semibold text-stone-800 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-200">
              {annonce.titre}
            </div>
            <p className="mt-3 text-xs text-stone-500 dark:text-stone-500">
              Cette action supprimera également les fichiers joints (<span className="font-semibold">{annonce.fichiers?.length || 0}</span>) et tous les accusés de lecture associés dans <code className="font-mono text-stone-700 dark:text-stone-300">public.annonces</code>.
            </p>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isDeleting}
              onClick={onClose}
              className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 active:scale-95 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800 cursor-pointer"
            >
              Annuler
            </button>

            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Suppression...</span>
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  <span>Supprimer définitivement</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
