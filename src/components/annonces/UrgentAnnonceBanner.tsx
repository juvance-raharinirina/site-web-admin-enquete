import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, ArrowRight, ShieldAlert, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Annonce } from '../../types';

interface UrgentAnnonceBannerProps {
  onSelectAnnonce?: (annonce: Annonce) => void;
}

export const UrgentAnnonceBanner: React.FC<UrgentAnnonceBannerProps> = ({ onSelectAnnonce }) => {
  const { urgentUnreadAnnonce, setActiveTab } = useApp();
  const [dismissedId, setDismissedId] = React.useState<string | null>(null);

  if (!urgentUnreadAnnonce) return null;
  if (dismissedId === urgentUnreadAnnonce.id_annonce) return null;

  const handleOpen = () => {
    setActiveTab('annonces');
    if (onSelectAnnonce) {
      onSelectAnnonce(urgentUnreadAnnonce);
    }
  };

  return (
    <AnimatePresence>
      <motion.aside
        key={`urgent-banner-${urgentUnreadAnnonce.id_annonce || 'current'}`}
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="mb-6 overflow-hidden rounded-2xl border border-rose-200/90 bg-gradient-to-r from-rose-50 via-white to-amber-50/70 p-4 shadow-sm dark:border-rose-900/60 dark:from-rose-950/40 dark:via-stone-900 dark:to-amber-950/20"
        aria-label="Alerte de sécurité urgente"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="relative mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
              <ShieldAlert className="h-5 w-5" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-600" />
              </span>
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-rose-700 uppercase dark:text-rose-400">
                <span>Communication urgente</span>
                <span aria-hidden="true">·</span>
                <span>Diffusion terrain</span>
              </div>
              <h2 className="text-sm font-bold text-stone-900 dark:text-stone-100 sm:text-base">
                {urgentUnreadAnnonce.titre}
              </h2>
              <p className="mt-0.5 line-clamp-1 text-xs text-stone-600 dark:text-stone-400">
                {urgentUnreadAnnonce.contenu || 'Consignes prioritaires de sécurité et d’organisation terrain.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1 sm:pt-0 shrink-0">
            <button
              type="button"
              onClick={handleOpen}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-rose-700 active:scale-95 cursor-pointer"
            >
              <span>Consulter l'annonce</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setDismissedId(urgentUnreadAnnonce.id_annonce)}
              className="rounded-xl p-2 text-stone-400 hover:bg-stone-200/60 hover:text-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-300 transition-colors"
              title="Masquer le bandeau temporairement"
              aria-label="Fermer le bandeau"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
