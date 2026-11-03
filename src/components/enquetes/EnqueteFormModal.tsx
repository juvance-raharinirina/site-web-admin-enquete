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
  Tag,
  Sparkles,
  Link2,
  MapPin,
  Navigation,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Question, Option, EnqueteStatut, EnqueteSyncStatus, cleanQuestionLibelle } from '../../types';
import { getGoogleMapsPinUrl } from '../../utils/geoUtils';
import { PhotoCaptureField, AudioRecordingField } from './MediaCaptureInputs';

export const EnqueteFormModal: React.FC = () => {
  const {
    isFormOpen,
    setIsFormOpen,
    enqueteToEdit,
    formTargetCodeUnique,
    saveEnquete,
    questionnaires,
    users,
    currentUser,
    uniqueCodesList,
    enquetes,
    sidebarCollapsed,
  } = useApp();

  const defaultInitialQId = questionnaires.find((q) => q.id_questionnaire === 5)?.id_questionnaire || questionnaires[0]?.id_questionnaire || 5;
  const [selectedQuestionnaireId, setSelectedQuestionnaireId] = useState<number>(defaultInitialQId);
  const [selectedEnqueteurId, setSelectedEnqueteurId] = useState<number>(1);
  const [dateEnquete, setDateEnquete] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [statut, setStatut] = useState<EnqueteStatut>('TERMINEE');
  const [syncStatus, setSyncStatus] = useState<EnqueteSyncStatus>('SYNCHRONISEE');

  // Code Unique linkage mode
  const [useExistingCode, setUseExistingCode] = useState<boolean>(false);
  const [selectedCodeUnique, setSelectedCodeUnique] = useState<string>('');
  const [customCodeInput, setCustomCodeInput] = useState<string>('');

  const isTargetCodeProvided = typeof formTargetCodeUnique === 'string' && formTargetCodeUnique.trim() !== '';
  const targetCodeStr = isTargetCodeProvided ? formTargetCodeUnique.trim() : null;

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
      setUseExistingCode(true);
      setSelectedCodeUnique(enqueteToEdit.code_unique || '');
      setCustomCodeInput(enqueteToEdit.code_unique || '');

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
    } else if (targetCodeStr) {
      // Pre-filled from an existing Enquête / Code Unique detail view!
      const defaultQId = defaultInitialQId;
      setSelectedQuestionnaireId(defaultQId);
      const defaultEnqId = currentUser?.id_user || users.find((u) => u.role === 'ENQUETEUR')?.id_user || users[0]?.id_user || 1;
      setSelectedEnqueteurId(defaultEnqId);
      setDateEnquete(new Date().toISOString().slice(0, 10));
      setStatut('TERMINEE');
      setSyncStatus('SYNCHRONISEE');
      setUseExistingCode(true);
      setSelectedCodeUnique(targetCodeStr);
      setCustomCodeInput(targetCodeStr);

      // Find respondent info from existing survey of this code_unique
      const existingSurvey = enquetes.find(
        (e) => (e.code_unique || '').trim().toLowerCase() === targetCodeStr.toLowerCase()
      );

      const initialMap: Record<number, { valeur: string; id_option?: number | null }> = {};
      questions.forEach((q) => {
        const lbl = q.libelle.toLowerCase();
        if (existingSurvey) {
          if (lbl.includes('nom') && !lbl.includes('prénom') && existingSurvey.nom) {
            initialMap[q.id_question] = { valeur: existingSurvey.nom };
          } else if (lbl.includes('prénom') && existingSurvey.prenom) {
            initialMap[q.id_question] = { valeur: existingSurvey.prenom };
          } else if (lbl.includes('commune') && existingSurvey.commune) {
            initialMap[q.id_question] = { valeur: existingSurvey.commune };
          } else if (lbl.includes('région') && existingSurvey.region) {
            initialMap[q.id_question] = { valeur: existingSurvey.region };
          }
        }
      });
      setAnswers(initialMap);
    } else {
      const defaultQId = defaultInitialQId;
      setSelectedQuestionnaireId(defaultQId);
      const defaultEnqId = currentUser?.id_user || users.find((u) => u.role === 'ENQUETEUR')?.id_user || users[0]?.id_user || 1;
      setSelectedEnqueteurId(defaultEnqId);
      setDateEnquete(new Date().toISOString().slice(0, 10));
      setStatut('TERMINEE');
      setSyncStatus('SYNCHRONISEE');
      setUseExistingCode(false);
      setSelectedCodeUnique('');
      setCustomCodeInput('');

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
  }, [enqueteToEdit, formTargetCodeUnique, isFormOpen, questionnaires, users, currentUser, enquetes]);

  if (!isFormOpen) return null;

  // Handle selecting an existing code unique
  const handleSelectCodeUnique = (code: string) => {
    setSelectedCodeUnique(code);
    setCustomCodeInput(code);

    const existingSurvey = enquetes.find(
      (e) => (e.code_unique || '').trim().toLowerCase() === code.trim().toLowerCase()
    );

    if (existingSurvey) {
      setAnswers((prev) => {
        const next = { ...prev };
        questions.forEach((q) => {
          const lbl = q.libelle.toLowerCase();
          if (lbl.includes('nom') && !lbl.includes('prénom') && existingSurvey.nom) {
            next[q.id_question] = { valeur: existingSurvey.nom };
          } else if (lbl.includes('prénom') && existingSurvey.prenom) {
            next[q.id_question] = { valeur: existingSurvey.prenom };
          } else if (lbl.includes('commune') && existingSurvey.commune) {
            next[q.id_question] = { valeur: existingSurvey.commune };
          } else if (lbl.includes('région') && existingSurvey.region) {
            next[q.id_question] = { valeur: existingSurvey.region };
          }
        });
        return next;
      });
    }
  };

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

    const determinedCode = useExistingCode
      ? (customCodeInput || selectedCodeUnique || formTargetCodeUnique || undefined)
      : (customCodeInput ? customCodeInput : undefined);

    const success = await saveEnquete(
      {
        id_questionnaire: selectedQuestionnaireId,
        id_enqueteur: selectedEnqueteurId,
        date_enquete: dateEnquete,
        statut,
        sync_status: syncStatus,
        code_unique: determinedCode,
      },
      answers
    );

    setIsSubmitting(false);
    if (success) {
      setIsFormOpen(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150 transition-all duration-300 ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'}`}>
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
                  : targetCodeStr
                  ? `Ajouter un Questionnaire pour (${targetCodeStr})`
                  : 'Nouvelle Collecte Terrain'}
              </h3>
              <p className="text-xs text-slate-500 font-serif italic">
                {targetCodeStr
                  ? 'Ce questionnaire sera automatiquement associé à ce Code Unique'
                  : 'Enregistrement direct dans la base de données'}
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
          {/* Code Unique & Respondent Association Banner */}
          <div className="bg-[#1F4E79]/5 border border-[#1F4E79]/20 p-3.5 rounded-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-[#1F4E79] flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                Code Unique du Répondant
              </span>
              {!enqueteToEdit && !targetCodeStr && (
                <div className="flex items-center gap-1.5 bg-white p-0.5 rounded-lg border border-slate-200 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setUseExistingCode(false);
                      setSelectedCodeUnique('');
                      setCustomCodeInput('');
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      !useExistingCode ? 'bg-[#1F4E79] text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Nouveau Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setUseExistingCode(true);
                      if (uniqueCodesList.length > 0 && !selectedCodeUnique) {
                        handleSelectCodeUnique(uniqueCodesList[0].code_unique);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      useExistingCode ? 'bg-[#1F4E79] text-white' : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Répondant existant
                  </button>
                </div>
              )}
            </div>

            {targetCodeStr ? (
              <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-[#1F4E79]/30">
                <Link2 className="w-4 h-4 text-[#1F4E79]" />
                <span className="font-mono font-bold text-[#1F4E79] text-sm">{targetCodeStr}</span>
                <span className="text-[11px] text-slate-500 ml-auto">
                  Les réponses de ce formulaire s’afficheront automatiquement dans la vue détail de ce code.
                </span>
              </div>
            ) : useExistingCode ? (
              <div className="space-y-1.5">
                <label className="block text-[11px] text-slate-600 font-medium">
                  Sélectionner un répondant / ménage existant :
                </label>
                <select
                  value={selectedCodeUnique}
                  onChange={(e) => handleSelectCodeUnique(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 font-mono text-xs font-semibold focus:ring-2 focus:ring-[#1F4E79]/20 focus:border-[#1F4E79] outline-none"
                >
                  <option value="">-- Choisir un Code Unique existant --</option>
                  {uniqueCodesList.map((item) => (
                    <option key={item.code_unique} value={item.code_unique}>
                      {item.code_unique} — {item.respondent_name} ({item.questionnaires_count} questionnaire(s) déjà rempli(s))
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 italic">
                  Toutes les réponses de ce nouveau questionnaire s’agrégeront automatiquement sous ce même code unique.
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customCodeInput}
                  onChange={(e) => setCustomCodeInput(e.target.value.toUpperCase())}
                  placeholder="Code unique du répondant (ex: ENQ-2026-735)"
                  className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-slate-800 font-mono text-xs focus:ring-2 focus:ring-[#1F4E79]/20 focus:border-[#1F4E79] outline-none"
                />
              </div>
            )}
          </div>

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
                          : q.type === 'GPS' || q.type === 'Géolocalisation (GPS)' || q.type === 'Géolocalisation'
                          ? 'bg-sky-100 text-sky-800 border border-sky-200'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {q.type === 'PHOTO' || q.type === 'Photo'
                          ? '📸 PHOTO'
                          : q.type === 'AUDIO' || q.type === 'Audio'
                          ? '🎙️ AUDIO'
                          : q.type === 'GPS' || q.type === 'Géolocalisation (GPS)' || q.type === 'Géolocalisation'
                          ? '📍 GPS'
                          : q.type}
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
                    ) : (q.type === 'GPS' || q.type === 'Géolocalisation (GPS)' || q.type === 'Géolocalisation') ? (
                      <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-xl space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-sky-950 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-sky-600" />
                            <span>Coordonnées géographiques GPS :</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if ('geolocation' in navigator) {
                                navigator.geolocation.getCurrentPosition(
                                  (pos) => {
                                    const coords = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
                                    handleTextChange(q.id_question, coords);
                                  },
                                  () => {
                                    handleTextChange(q.id_question, '-18.879200, 47.507900');
                                  },
                                  { enableHighAccuracy: true, timeout: 8000 }
                                );
                              } else {
                                handleTextChange(q.id_question, '-18.879200, 47.507900');
                              }
                            }}
                            className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>{currentAnswer ? 'Réactualiser GPS' : '📍 Capturer position GPS'}</span>
                          </button>
                        </div>
                        {currentAnswer ? (
                          <div className="flex items-center justify-between bg-white p-2.5 rounded-lg border border-sky-200 font-mono text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="font-bold text-slate-800">{currentAnswer}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <a
                                href={getGoogleMapsPinUrl(currentAnswer)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-red-600 hover:text-red-700 font-sans font-bold underline flex items-center gap-1"
                                title="Ouvrir sur Google Maps avec le repère rouge automatique"
                              >
                                <MapPin className="w-3 h-3 text-red-600 fill-red-100" />
                                <span>Google Maps (Point rouge)</span>
                              </a>
                              <button
                                type="button"
                                onClick={() => handleTextChange(q.id_question, '')}
                                className="text-slate-400 hover:text-red-600 text-xs cursor-pointer p-0.5"
                                title="Effacer"
                              >
                                ✕
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-[11px] text-slate-500 italic">
                            Aucune coordonnée GPS enregistrée. Cliquez sur le bouton ci-dessus pour capturer la position satellite.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="relative">
                        <input
                          type="text"
                          value={currentAnswer}
                          onChange={(e) => handleTextChange(q.id_question, e.target.value)}
                          placeholder={`Saisir ${cleanQuestionLibelle(q.libelle).toLowerCase()}...`}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-800 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none pr-24"
                        />
                        {(q.libelle.toLowerCase().includes('gps') ||
                          q.libelle.toLowerCase().includes('coord') ||
                          q.libelle.toLowerCase().includes('position') ||
                          q.libelle.toLowerCase().includes('localisation')) && (
                          <button
                            type="button"
                            onClick={() => {
                              if ('geolocation' in navigator) {
                                navigator.geolocation.getCurrentPosition(
                                  (pos) => {
                                    const coords = `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`;
                                    handleTextChange(q.id_question, coords);
                                  },
                                  (err) => {
                                    console.warn('Geolocation capture:', err);
                                  },
                                  { enableHighAccuracy: true, timeout: 8000 }
                                );
                              }
                            }}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 bg-[#1F4E79] hover:bg-[#163A5C] text-white text-[10px] font-mono font-semibold rounded-md flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                            title="Remplir avec ma position GPS actuelle"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>GPS actuel</span>
                          </button>
                        )}
                      </div>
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
