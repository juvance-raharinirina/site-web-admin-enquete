import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  User,
  Calendar,
  Layers,
  Camera,
  Mic,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Question, Option, EnqueteStatut, EnqueteSyncStatus, cleanQuestionLibelle } from '../../types';
import { PhotoCaptureField, AudioRecordingField } from './MediaCaptureInputs';

export const EnqueteFormModal: React.FC = () => {
  const {
    isFormOpen,
    setIsFormOpen,
    enqueteToEdit,
    saveEnquete,
    questionnaires,
    users,
    currentUser,
  } = useApp();

  const [selectedQuestionnaireId, setSelectedQuestionnaireId] = useState<number>(2);
  const [selectedEnqueteurId, setSelectedEnqueteurId] = useState<number>(1);
  const [dateEnquete, setDateEnquete] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [statut, setStatut] = useState<EnqueteStatut>('TERMINEE');
  const [syncStatus, setSyncStatus] = useState<EnqueteSyncStatus>('SYNCHRONISEE');

  // Answers keyed by question id: { [id_question]: { valeur: string, id_option?: number | null } }
  const [answers, setAnswers] = useState<Record<number, { valeur: string; id_option?: number | null }>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Determine active questionnaire
  const currentQuestionnaire =
    questionnaires.find((q) => q.id_questionnaire === selectedQuestionnaireId) ||
    questionnaires[0];

  const questions: Question[] = currentQuestionnaire?.questions || [];

  // Reset or populate on open
  useEffect(() => {
    if (!isFormOpen) return;

    if (enqueteToEdit) {
      setSelectedQuestionnaireId(enqueteToEdit.id_questionnaire || 2);
      setSelectedEnqueteurId(enqueteToEdit.id_enqueteur || 1);
      setDateEnquete(enqueteToEdit.date_enquete || new Date().toISOString().slice(0, 10));
      setStatut(enqueteToEdit.statut || 'TERMINEE');
      setSyncStatus(enqueteToEdit.sync_status || 'SYNCHRONISEE');

      const existingAnswers: Record<number, { valeur: string; id_option?: number | null }> = {};
      if (enqueteToEdit.reponses) {
        enqueteToEdit.reponses.forEach((rep) => {
          existingAnswers[rep.id_question] = {
            valeur: rep.valeur,
            id_option: rep.id_option || null,
          };
        });
      }
      setAnswers(existingAnswers);
    } else {
      const defaultQId = questionnaires[0]?.id_questionnaire || 2;
      setSelectedQuestionnaireId(defaultQId);
      const defaultEnqId = currentUser?.id_user || users.find((u) => u.role === 'ENQUETEUR')?.id_user || users[0]?.id_user || 1;
      setSelectedEnqueteurId(defaultEnqId);
      setDateEnquete(new Date().toISOString().slice(0, 10));
      setStatut('TERMINEE');
      setSyncStatus('SYNCHRONISEE');

      // Pre-fill sensible defaults for standard questions
      const initialMap: Record<number, { valeur: string; id_option?: number | null }> = {};
      questions.forEach((q) => {
        const lbl = q.libelle.toLowerCase();
        if (lbl.includes('nom') && !lbl.includes('prénom')) {
          initialMap[q.id_question] = { valeur: '' };
        } else if (lbl.includes('prénom')) {
          initialMap[q.id_question] = { valeur: '' };
        } else if (lbl.includes('sexe') && q.options && q.options.length > 0) {
          initialMap[q.id_question] = {
            valeur: q.options[0].libelle,
            id_option: q.options[0].id_option,
          };
        } else if (lbl.includes('région') && q.options && q.options.length > 0) {
          initialMap[q.id_question] = {
            valeur: q.options[0].libelle,
            id_option: q.options[0].id_option,
          };
        }
      });
      setAnswers(initialMap);
    }
    setErrors({});
  }, [enqueteToEdit, isFormOpen, questionnaires, users, currentUser]);

  if (!isFormOpen) return null;

  const handleTextChange = (qId: number, val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { valeur: val, id_option: null },
    }));
    if (errors[qId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
    }
  };

  const handleOptionSelect = (qId: number, option: Option) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: { valeur: option.libelle, id_option: option.id_option },
    }));
    if (errors[qId]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required questions
    const newErrors: Record<number, string> = {};
    questions.forEach((q) => {
      if (q.obligatoire) {
        const ans = answers[q.id_question];
        if (!ans || !ans.valeur || ans.valeur.trim() === '') {
          newErrors[q.id_question] = 'Cette question est obligatoire';
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    const success = await saveEnquete(
      {
        id_questionnaire: selectedQuestionnaireId,
        id_enqueteur: selectedEnqueteurId,
        date_enquete: dateEnquete,
        statut,
        sync_status: syncStatus,
      },
      answers
    );

    setIsSubmitting(false);
    if (success) {
      setIsFormOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {enqueteToEdit
                  ? `Modifier l'Enquête (${enqueteToEdit.code_unique})`
                  : 'Nouvelle Collecte Terrain'}
              </h3>
              <p className="text-xs text-slate-500 font-serif italic">
                Enregistrement direct dans la base PostgreSQL Supabase
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6 overflow-y-auto text-xs flex-1">
          {/* Metadata Section */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Questionnaire select */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 font-bold mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                Questionnaire
              </label>
              <select
                value={selectedQuestionnaireId}
                onChange={(e) => setSelectedQuestionnaireId(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
              >
                {questionnaires.map((q) => (
                  <option key={q.id_questionnaire} value={q.id_questionnaire}>
                    {q.titre} ({q.version})
                  </option>
                ))}
              </select>
            </div>

            {/* Enquêteur select */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 font-bold mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                Enquêteur
              </label>
              <select
                value={selectedEnqueteurId}
                onChange={(e) => setSelectedEnqueteurId(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
              >
                {users.map((u) => (
                  <option key={u.id_user} value={u.id_user}>
                    {u.nom} {u.prenom} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            {/* Date Enquête */}
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-600 font-bold mb-1.5 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Date Enquête
              </label>
              <input
                type="date"
                value={dateEnquete}
                onChange={(e) => setDateEnquete(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
              />
            </div>

            {/* Statut & Sync */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 font-bold mb-1.5">
                  Statut
                </label>
                <select
                  value={statut}
                  onChange={(e) => setStatut(e.target.value as EnqueteStatut)}
                  className="w-full px-2 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                >
                  <option value="TERMINEE">TERMINEE</option>
                  <option value="VALIDEE">VALIDEE</option>
                  <option value="EN_COURS">EN_COURS</option>
                  <option value="REJETE">REJETE</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-600 font-bold mb-1.5">
                  Sync Status
                </label>
                <select
                  value={syncStatus}
                  onChange={(e) => setSyncStatus(e.target.value as EnqueteSyncStatus)}
                  className="w-full px-2 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                >
                  <option value="SYNCHRONISEE">SYNCHRONISEE</option>
                  <option value="EN_ATTENTE">EN_ATTENTE</option>
                  <option value="ERREUR">ERREUR</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dynamic Questionnaire Questions */}
          <div className="space-y-4">
            <h4 className="text-xs font-mono uppercase font-bold text-slate-700 tracking-wider pb-1 border-b border-slate-200">
              Questions du questionnaire ({questions.length})
            </h4>

            {questions.length === 0 ? (
              <p className="text-slate-400 italic py-4 text-center">
                Aucune question dans ce questionnaire.
              </p>
            ) : (
              questions.map((q) => {
                const currentAnswer = answers[q.id_question]?.valeur || '';
                const hasError = Boolean(errors[q.id_question]);

                return (
                  <div
                    key={q.id_question}
                    className={`p-3.5 rounded-xl border transition-all ${
                      hasError
                        ? 'border-red-300 bg-red-50/40'
                        : 'border-slate-200/90 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <label className="font-semibold text-slate-900 text-xs flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-mono text-[10px] font-bold">
                          {q.ordre}
                        </span>
                        <span>{cleanQuestionLibelle(q.libelle)}</span>
                        {q.obligatoire && <span className="text-red-500 font-bold">*</span>}
                      </label>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold flex items-center gap-1 ${
                        q.type === 'PHOTO' || q.type === 'Photo'
                          ? 'bg-[#EAF2F8] text-[#1F4E79]'
                          : q.type === 'AUDIO' || q.type === 'Audio'
                          ? 'bg-rose-100 text-rose-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {q.type === 'PHOTO' || q.type === 'Photo' ? '📸 PHOTO' : q.type === 'AUDIO' || q.type === 'Audio' ? '🎙️ AUDIO' : q.type}
                      </span>
                    </div>

                    {/* Question Input depending on type */}
                    {q.type === 'CHOIX_UNIQUE' && q.options && q.options.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {q.options.map((opt) => {
                          const isSelected =
                            answers[q.id_question]?.id_option === opt.id_option ||
                            currentAnswer === opt.libelle;
                          return (
                            <button
                              key={opt.id_option}
                              type="button"
                              onClick={() => handleOptionSelect(q.id_question, opt)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-slate-900 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {opt.libelle}
                            </button>
                          );
                        })}
                      </div>
                    ) : q.type === 'CHOIX_MULTIPLE' && q.options && q.options.length > 0 ? (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {q.options.map((opt) => {
                          const currentVals = currentAnswer ? currentAnswer.split(', ') : [];
                          const isSelected = currentVals.includes(opt.libelle);

                          return (
                            <button
                              key={opt.id_option}
                              type="button"
                              onClick={() => {
                                let nextVals: string[];
                                if (isSelected) {
                                  nextVals = currentVals.filter((v) => v !== opt.libelle);
                                } else {
                                  nextVals = [...currentVals, opt.libelle];
                                }
                                handleTextChange(q.id_question, nextVals.join(', '));
                              }}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all ${
                                isSelected
                                  ? 'bg-slate-900 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                              }`}
                            >
                              {opt.libelle}
                            </button>
                          );
                        })}
                      </div>
                    ) : q.type === 'NOMBRE' ? (
                      <input
                        type="number"
                        value={currentAnswer}
                        onChange={(e) => handleTextChange(q.id_question, e.target.value)}
                        placeholder="Ex: 25"
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                      />
                    ) : q.type === 'DATE' ? (
                      <input
                        type="date"
                        value={currentAnswer}
                        onChange={(e) => handleTextChange(q.id_question, e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                      />
                    ) : q.type === 'PHOTO' || q.type === 'Photo' || q.libelle.toLowerCase().includes('photo') || q.libelle.toLowerCase().includes('sary') ? (
                      <PhotoCaptureField
                        value={currentAnswer}
                        onChange={(val) => handleTextChange(q.id_question, val)}
                        label={cleanQuestionLibelle(q.libelle)}
                        required={q.obligatoire}
                      />
                    ) : q.type === 'AUDIO' || q.type === 'Audio' || q.libelle.toLowerCase().includes('audio') || q.libelle.toLowerCase().includes('voix') || q.libelle.toLowerCase().includes('feo') ? (
                      <AudioRecordingField
                        value={currentAnswer}
                        onChange={(val) => handleTextChange(q.id_question, val)}
                        label={cleanQuestionLibelle(q.libelle)}
                        required={q.obligatoire}
                      />
                    ) : (
                      <input
                        type="text"
                        value={currentAnswer}
                        onChange={(e) => handleTextChange(q.id_question, e.target.value)}
                        placeholder={`Saisir ${cleanQuestionLibelle(q.libelle).toLowerCase()}...`}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                      />
                    )}

                    {hasError && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-red-600 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{errors[q.id_question]}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 border border-[#E2E8F0] hover:bg-[#F6F8FB] text-[#64748B] rounded-xl font-medium cursor-pointer transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl font-medium flex items-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{isSubmitting ? 'Enregistrement Supabase...' : 'Enregistrer dans la BD'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
