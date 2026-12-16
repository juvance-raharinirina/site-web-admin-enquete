import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X, ClipboardCheck, Plus, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Questionnaire, QuestionnaireStatus } from '../../types';
import { initialStandardQuestions } from '../../data/initialData';
import { useApp } from '../../context/AppContext';

interface NewQuestionnaireModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (createdQuestionnaire: Questionnaire) => void;
}

export const NewQuestionnaireModal: React.FC<NewQuestionnaireModalProps> = ({
  isOpen,
  onClose,
  onCreated,
}) => {
  const { addQuestionnaire } = useApp();
  const [titre, setTitre] = useState('Enquête Terrain');
  const [description, setDescription] = useState('Collecte des informations sur les personnes');
  const [version, setVersion] = useState('v1.0');
  const [statut, setStatut] = useState<QuestionnaireStatus>('BROUILLON');
  const [preloadStandardQuestions, setPreloadStandardQuestions] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titre.trim()) {
      setError('Le titre du questionnaire est obligatoire');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      // Prepare questions if preloading
      const questionsToInclude = preloadStandardQuestions
        ? initialStandardQuestions.map((q, idx) => ({
            libelle: q.libelle,
            type: q.type,
            obligatoire: q.obligatoire,
            ordre: idx + 1,
            options: q.options?.map((o) => ({
              libelle: o.libelle,
              ordre: o.ordre,
            })),
            mediaConfig: q.mediaConfig,
          }))
        : [];

      const created = await addQuestionnaire({
        titre: titre.trim(),
        description: description.trim(),
        version: version.trim() || 'v1.0',
        statut,
        questions: questionsToInclude,
      });

      if (!created) {
        setError('Une erreur est survenue lors de la création. Veuillez réessayer.');
        setIsSubmitting(false);
        return;
      }

      onCreated(created);
    } catch (err: any) {
      console.error('Error creating questionnaire:', err);
      setError(err?.message || 'Impossible de créer le questionnaire.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
          {/* Backdrop with fade animation */}
          <motion.div
            key="new-questionnaire-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={!isSubmitting ? onClose : undefined}
            className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs cursor-pointer"
          />

          {/* Dialog Card: Professional spring/scale entrance & exit */}
          <motion.div
            key="new-questionnaire-dialog"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{
              type: 'spring',
              damping: 26,
              stiffness: 300,
              mass: 0.8,
            }}
            className="relative bg-white rounded-2xl shadow-2xl border border-stone-200 w-full max-w-lg max-h-[90dvh] overflow-hidden flex flex-col z-10"
          >
            {/* Header */}
            <div className="shrink-0 p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-stone-100 text-stone-800 flex items-center justify-center border border-stone-200/80 shadow-2xs">
                  <ClipboardCheck className="w-4 h-4 text-[#1F4E79]" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-stone-900 text-base leading-tight">
                    📋 Nouveau Questionnaire
                  </h3>
                  <p className="text-[11px] text-stone-500 font-serif">
                    Créer un formulaire type destiné à la collecte mobile
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200/60 transition-all duration-150 active:scale-95 cursor-pointer"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-6 space-y-4 text-xs">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl font-medium"
                >
                  {error}
                </motion.div>
              )}

              {/* Titre * */}
              <div>
                <label className="block font-serif font-semibold text-stone-800 mb-1">
                  Titre <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={titre}
                  onChange={(e) => setTitre(e.target.value)}
                  placeholder="ex: Enquête Terrain"
                  className="w-full px-3.5 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-serif font-medium text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/20 focus:border-[#1F4E79] transition-all duration-150"
                  required
                  autoFocus
                />
              </div>

              {/* Description */}
              <div>
                <label className="block font-serif font-semibold text-stone-800 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Collecte des informations sur les personnes..."
                  rows={3}
                  className="w-full px-3.5 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-serif text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/20 focus:border-[#1F4E79] transition-all duration-150"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Version */}
                <div>
                  <label className="block font-serif font-semibold text-stone-800 mb-1">
                    Version
                  </label>
                  <input
                    type="text"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    placeholder="1.0"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-mono text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/20 focus:border-[#1F4E79] transition-all duration-150"
                  />
                </div>

                {/* Statut */}
                <div>
                  <label className="block font-serif font-semibold text-stone-800 mb-1">
                    Statut
                  </label>
                  <select
                    value={statut}
                    onChange={(e) => setStatut(e.target.value as QuestionnaireStatus)}
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-300 rounded-xl text-xs font-serif text-stone-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-[#1F4E79]/20 focus:border-[#1F4E79] cursor-pointer font-medium transition-all duration-150"
                  >
                    <option value="BROUILLON">🟠 Brouillon (En cours d'édition)</option>
                    <option value="PUBLIE">🟢 Publié (Actif sur le terrain)</option>
                    <option value="ARCHIVE">⚪ Archivé (Non disponible)</option>
                  </select>
                </div>
              </div>

              {/* Preset Standard Fields */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 cursor-pointer hover:bg-emerald-50 transition-colors group">
                  <input
                    type="checkbox"
                    checked={preloadStandardQuestions}
                    onChange={(e) => setPreloadStandardQuestions(e.target.checked)}
                    className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer transition-transform duration-100 active:scale-90"
                  />
                  <div>
                    <span className="font-serif font-semibold block text-xs flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600 group-hover:scale-110 transition-transform" />
                      Initialiser avec les questions standard terrain
                    </span>
                    <span className="text-[11px] text-emerald-800 font-serif font-normal leading-tight block mt-0.5">
                      Collecte des informations sur les personnes (21 questions) : Nom, Prénom(s), Photo, CIN, Sexe, Âge, Date de naissance, Téléphone, Situation matrimoniale, Enfants, Niveau d’instruction, Profession, Statut, Région, District, Commune, Fokontany, Village/Quartier, Ménage, Chef de ménage, Lien.
                    </span>
                  </div>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2 border border-stone-300 text-stone-700 hover:bg-stone-100 rounded-xl font-serif text-xs font-medium transition-all cursor-pointer disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-serif text-xs font-semibold flex items-center gap-2 shadow-2xs hover:shadow-xs transition-all cursor-pointer disabled:opacity-50 active:scale-95 group border border-stone-800"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Création en cours...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 text-stone-300 group-hover:scale-110 transition-transform" />
                      <span>Créer le questionnaire</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
