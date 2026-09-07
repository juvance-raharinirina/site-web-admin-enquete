import React, { useState } from 'react';
import { X, ClipboardCheck, Plus, Sparkles } from 'lucide-react';
import { Questionnaire, QuestionnaireStatus } from '../../types';
import { initialStandardQuestions } from '../../data/initialData';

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
  const [titre, setTitre] = useState('Enquête Terrain');
  const [description, setDescription] = useState('Collecte des informations sur les personnes');
  const [version, setVersion] = useState('1.0');
  const [statut, setStatut] = useState<QuestionnaireStatus>('Brouillon');
  const [preloadStandardQuestions, setPreloadStandardQuestions] = useState(true);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titre.trim()) {
      setError('Le titre du questionnaire est obligatoire');
      return;
    }

    const timestamp = Date.now();
    const newId = `QST-${new Date().getFullYear()}-${String(timestamp).slice(-4)}`;

    // Prepare questions if preloading
    const questionsToInclude = preloadStandardQuestions
      ? initialStandardQuestions.map((q, idx) => ({
          ...q,
          id_question: idx + 1,
          id_questionnaire: 1,
        }))
      : [];

    const newQuestionnaire: Questionnaire = {
      id: newId,
      id_questionnaire: timestamp,
      titre: titre.trim(),
      title: titre.trim(),
      description: description.trim(),
      version: version.trim() || '1.0',
      statut: statut,
      status: statut === 'Publié' ? 'ACTIF' : (statut === 'Archivé' ? 'ARCHIVE' : 'BROUILLON'),
      created_by: 1,
      code: `ENQ-${titre.trim().slice(0, 8).toUpperCase().replace(/[^A-Z0-9]/g, '') || 'MOD'}`,
      category: 'Enquête Terrain & Ménages',
      targetRegions: ['Analamanga', 'Atsinanana', 'Bongolava', 'Vakinankaratra'],
      sectionsCount: 1,
      questionsCount: questionsToInclude.length,
      reponsesCount: 0,
      offlineEnabled: true,
      author: 'Admin Système',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      questions: questionsToInclude,
    };

    onCreated(newQuestionnaire);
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
                <option value="Brouillon">🟠 Brouillon</option>
                <option value="Publié">🟢 Publié</option>
                <option value="Archivé">⚪ Archivé</option>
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
                  Initialiser avec les questions standard terrain (avec Photo & Voix)
                </span>
                <span className="text-[11px] text-emerald-800 font-normal leading-tight block mt-0.5">
                  Nom, Prénom, Sexe (M/F), Âge, Date de naissance, Téléphone, Adresse, Région, District, Commune, Village, Observations, Statut, Photo terrain (Maka sary), et Enregistrement vocal (Maka feo).
                </span>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-medium transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Créer le questionnaire</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
