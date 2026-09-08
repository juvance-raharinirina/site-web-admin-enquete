import React, { useState } from 'react';
import { X, ClipboardCheck, Plus, Sparkles, Loader2 } from 'lucide-react';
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

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titre.trim()) {
      setError('Ilaina ny lohatenin\'ny questionnaire (Le titre est obligatoire)');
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
        setError('Nisy olana teo am-pampidirana ao amin\'ny Supabase. Andramo indray.');
        setIsSubmitting(false);
        return;
      }

      onCreated(created);
    } catch (err: any) {
      console.error('Error creating questionnaire in Supabase:', err);
      setError(err?.message || 'Tsy afaka nampiditra questionnaire ao amin\'ny Supabase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                📋 Nouveau Questionnaire
              </h3>
              <p className="text-[11px] text-slate-500">
                Créer un formulaire type destiné à la collecte mobile
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg font-medium">
              {error}
            </div>
          )}

          {/* Titre * */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Titre <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={titre}
              onChange={(e) => setTitre(e.target.value)}
              placeholder="ex: Enquête Terrain"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
              required
              autoFocus
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Collecte des informations sur les personnes..."
              rows={3}
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Version */}
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Version
              </label>
              <input
                type="text"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="1.0"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
              />
            </div>

            {/* Statut */}
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Statut
              </label>
              <select
                value={statut}
                onChange={(e) => setStatut(e.target.value as QuestionnaireStatus)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 cursor-pointer font-medium"
              >
                <option value="BROUILLON">🟠 Brouillon (Tsy mbola mivoaka)</option>
                <option value="PUBLIE">🟢 Publié (Miasa eny an-kianja)</option>
                <option value="ARCHIVE">⚪ Archivé (Tehirizina)</option>
              </select>
            </div>
          </div>

          {/* Preset Standard Fields */}
          <div className="pt-2">
            <label className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 text-emerald-950 cursor-pointer hover:bg-emerald-50 transition-colors">
              <input
                type="checkbox"
                checked={preloadStandardQuestions}
                onChange={(e) => setPreloadStandardQuestions(e.target.checked)}
                className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
              />
              <div>
                <span className="font-semibold block text-xs flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Initialiser avec les questions standard terrain (Supabase)
                </span>
                <span className="text-[11px] text-emerald-800 font-normal leading-tight block mt-0.5">
                  Nom, Prénom, Sexe (Masculin/Féminin), Âge, Date de naissance, Téléphone, Région, District, Commune, Village (ampidirina avy hatrany ao amin'ny Supabase).
                </span>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-medium transition-colors cursor-pointer disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Mampiditra ao amin'ny Supabase...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-emerald-200" />
                  <span>Ampidiro ao amin'ny Supabase</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
