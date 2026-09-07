import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Smartphone,
  Save,
  Camera,
  Mic,
  Square,
  Play,
  Trash2,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Question, Reponse, Sexe, SyncStatus } from '../../types';
import { initialStandardQuestions } from '../../data/initialData';

export const EnqueteFormModal: React.FC = () => {
  const { isFormOpen, setIsFormOpen, enqueteToEdit, saveEnquete, questionnaires } = useApp();

  // Retrieve the "Enquête Terrain" questionnaire
  const targetQuestionnaire =
    questionnaires.find(
      (q) =>
        q.titre?.toLowerCase().includes('terrain') ||
        q.title?.toLowerCase().includes('terrain') ||
        q.code?.toLowerCase().includes('terrain')
    ) || questionnaires[0];

  const questions: Question[] =
    targetQuestionnaire?.questions && targetQuestionnaire.questions.length > 0
      ? targetQuestionnaire.questions
      : initialStandardQuestions;

  // Answers keyed by question id
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [errors, setErrors] = useState<Record<number, string>>({});

  // Audio recording state
  const [activeRecordingQId, setActiveRecordingQId] = useState<number | null>(null);
  const [recordingTimer, setRecordingTimer] = useState<number>(0);
  const [playingAudioQId, setPlayingAudioQId] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const filePickerRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // Cleanup timers & recorders on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (audioPlayerRef.current) {
        audioPlayerRef.current.pause();
      }
    };
  }, []);

  // Initialize or reset form values
  useEffect(() => {
    if (!isFormOpen) return;

    if (enqueteToEdit) {
      const initialMap: Record<number, any> = {};
      questions.forEach((q) => {
        // Try matching by id_question or label in reponses
        const matchedRep = enqueteToEdit.reponses?.find(
          (r) => r.id_question === q.id_question || r.question_libelle === q.libelle
        );

        if (matchedRep && matchedRep.valeur !== undefined) {
          initialMap[q.id_question] = matchedRep.valeur;
        } else {
          // Fallback to standard Enquete fields
          const lbl = q.libelle.toLowerCase();
          if (lbl.includes('nom') && !lbl.includes('prénom')) initialMap[q.id_question] = enqueteToEdit.nom;
          else if (lbl.includes('prénom')) initialMap[q.id_question] = enqueteToEdit.prenom;
          else if (lbl.includes('sexe')) initialMap[q.id_question] = enqueteToEdit.sexe === 'M' ? 'Masculin (M)' : 'Féminin (F)';
          else if (lbl.includes('âge') || lbl.includes('age')) initialMap[q.id_question] = enqueteToEdit.age;
          else if (lbl.includes('naissance')) initialMap[q.id_question] = enqueteToEdit.date_naissance;
          else if (lbl.includes('téléphone')) initialMap[q.id_question] = enqueteToEdit.telephone;
          else if (lbl.includes('adresse')) initialMap[q.id_question] = enqueteToEdit.adresse;
          else if (lbl.includes('région')) initialMap[q.id_question] = enqueteToEdit.region;
          else if (lbl.includes('district')) initialMap[q.id_question] = enqueteToEdit.district;
          else if (lbl.includes('commune')) initialMap[q.id_question] = enqueteToEdit.commune;
          else if (lbl.includes('village')) initialMap[q.id_question] = enqueteToEdit.village;
          else if (lbl.includes('observation')) initialMap[q.id_question] = enqueteToEdit.observations;
          else if (lbl.includes('statut')) initialMap[q.id_question] = enqueteToEdit.sync_status === 'EN_ATTENTE' ? 'En attente' : 'Synchronisée';
          else if (q.type === 'Photo' && enqueteToEdit.photo_url) initialMap[q.id_question] = enqueteToEdit.photo_url;
          else if (q.type === 'Audio' && enqueteToEdit.audio_url) initialMap[q.id_question] = enqueteToEdit.audio_url;
        }
      });
      setAnswers(initialMap);
    } else {
      // Default standard values for new Enquête Terrain
      const defaultMap: Record<number, any> = {};
      questions.forEach((q) => {
        const lbl = q.libelle.toLowerCase();
        if (lbl.includes('sexe')) defaultMap[q.id_question] = 'Masculin (M)';
        else if (lbl.includes('âge') || lbl.includes('age')) defaultMap[q.id_question] = 30;
        else if (lbl.includes('naissance')) defaultMap[q.id_question] = '1995-01-01';
        else if (lbl.includes('téléphone')) defaultMap[q.id_question] = '034 ';
        else if (lbl.includes('région')) defaultMap[q.id_question] = 'Analamanga';
        else if (lbl.includes('district')) defaultMap[q.id_question] = 'Antananarivo Renivohitra';
        else if (lbl.includes('commune')) defaultMap[q.id_question] = '1er Arrondissement';
        else if (lbl.includes('statut')) defaultMap[q.id_question] = 'Synchronisée';
        else if (q.type === 'Choix unique' && q.options && q.options.length > 0) {
          defaultMap[q.id_question] = q.options[0].libelle;
        }
      });
      setAnswers(defaultMap);
    }
    setErrors({});
  }, [enqueteToEdit, isFormOpen, questions]);

  if (!isFormOpen) return null;

  // Photo handlers
  const handlePhotoChange = (qId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setAnswers((prev) => ({ ...prev, [qId]: reader.result }));
        setErrors((prev) => {
          const next = { ...prev };
          delete next[qId];
          return next;
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Audio handlers
  const startAudioRecord = async (qId: number) => {
    setActiveRecordingQId(qId);
    setRecordingTimer(0);
    audioChunksRef.current = [];

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setAnswers((prev) => ({ ...prev, [qId]: url }));
          setErrors((prev) => {
            const next = { ...prev };
            delete next[qId];
            return next;
          });
          stream.getTracks().forEach((track) => track.stop());
        };

        recorder.start();

        timerIntervalRef.current = setInterval(() => {
          setRecordingTimer((prev) => prev + 1);
        }, 1000);
      } else {
        throw new Error('No getUserMedia');
      }
    } catch {
      // Simulation mode
      timerIntervalRef.current = setInterval(() => {
        setRecordingTimer((prev) => {
          if (prev >= 6) {
            stopAudioRecord(qId);
            return 6;
          }
          return prev + 1;
        });
      }, 1000);
    }
  };

  const stopAudioRecord = (qId: number) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else {
      setAnswers((prev) => ({ ...prev, [qId]: 'simulated-audio-clip' }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[qId];
        return next;
      });
    }
    setActiveRecordingQId(null);
  };

  const togglePlayAudio = (audioUrl: string, qId: number) => {
    if (playingAudioQId === qId) {
      if (audioPlayerRef.current) audioPlayerRef.current.pause();
      setPlayingAudioQId(null);
    } else {
      if (audioUrl === 'simulated-audio-clip') {
        setPlayingAudioQId(qId);
        setTimeout(() => setPlayingAudioQId(null), 4000);
      } else {
        if (!audioPlayerRef.current) {
          audioPlayerRef.current = new Audio(audioUrl);
          audioPlayerRef.current.onended = () => setPlayingAudioQId(null);
        } else {
          audioPlayerRef.current.src = audioUrl;
        }
        audioPlayerRef.current.play();
        setPlayingAudioQId(qId);
      }
    }
  };

  // Validation & Submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<number, string> = {};
    questions.forEach((q) => {
      if (q.obligatoire) {
        const val = answers[q.id_question];
        if (val === undefined || val === null || String(val).trim() === '') {
          newErrors[q.id_question] = 'Ce champ est obligatoire';
        }
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Extract metadata & build responses array
    let nom = '';
    let prenom = '';
    let sexe: Sexe = 'M';
    let age = 30;
    let date_naissance = '1995-01-01';
    let telephone = '';
    let adresse = '';
    let region = 'Analamanga';
    let district = 'Antananarivo Renivohitra';
    let commune = '1er Arrondissement';
    let village = '';
    let observations = '';
    let sync_status: SyncStatus = 'SYNCHRONISEE';
    let photo_url: string | undefined = undefined;
    let audio_url: string | undefined = undefined;

    const reponsesList: Reponse[] = [];

    questions.forEach((q, idx) => {
      const val = answers[q.id_question];
      const strVal = val !== undefined && val !== null ? String(val) : '';
      const lbl = q.libelle.toLowerCase();

      if (lbl.includes('nom') && !lbl.includes('prénom')) nom = strVal;
      else if (lbl.includes('prénom')) prenom = strVal;
      else if (lbl.includes('sexe')) sexe = strVal.includes('F') ? 'F' : 'M';
      else if (lbl.includes('âge') || lbl.includes('age')) age = parseInt(strVal, 10) || 30;
      else if (lbl.includes('naissance')) date_naissance = strVal;
      else if (lbl.includes('téléphone')) telephone = strVal;
      else if (lbl.includes('adresse')) adresse = strVal;
      else if (lbl.includes('région')) region = strVal;
      else if (lbl.includes('district')) district = strVal;
      else if (lbl.includes('commune')) commune = strVal;
      else if (lbl.includes('village') || lbl.includes('fokontany')) village = strVal;
      else if (lbl.includes('observation')) observations = strVal;
      else if (lbl.includes('statut')) sync_status = strVal === 'En attente' ? 'EN_ATTENTE' : 'SYNCHRONISEE';

      if (q.type === 'Photo' && val) {
        photo_url = String(val);
      }
      if (q.type === 'Audio' && val) {
        audio_url = String(val);
      }

      if (val !== undefined && val !== null && strVal !== '') {
        reponsesList.push({
          id_reponse: Date.now() + idx,
          id_enquete: enqueteToEdit ? enqueteToEdit.id : '',
          id_question: q.id_question,
          question_libelle: q.libelle,
          valeur: strVal,
          type: q.type,
          media_url: q.type === 'Photo' ? photo_url : q.type === 'Audio' ? audio_url : undefined,
          created_at: new Date().toISOString(),
        });
      }
    });

    saveEnquete({
      ...(enqueteToEdit || {}),
      id_questionnaire: targetQuestionnaire.id_questionnaire || 1,
      questionnaire_id: targetQuestionnaire.id,
      questionnaire_titre: targetQuestionnaire.titre || targetQuestionnaire.title || 'Enquête Terrain 2026',
      nom: nom || 'Enquêté',
      prenom: prenom || 'Terrain',
      sexe,
      age,
      date_naissance,
      telephone: telephone || '034 00 000 00',
      adresse,
      region,
      district,
      commune,
      village,
      observations: observations || 'Enquête terrain collectée via simulateur mobile.',
      sync_status,
      photo_url,
      audio_url,
      audio_duration: audio_url ? 14 : undefined,
      reponses: reponsesList,
    });

    setIsFormOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150">
      {/* Mobile Device Frame Container (Simulateur Mobile Enquêteur) */}
      <div className="w-full max-w-lg my-auto rounded-3xl bg-slate-900 border-4 border-slate-800 shadow-2xl text-white overflow-hidden flex flex-col max-h-[94vh]">
        {/* Smartphone top bar with speaker / camera notch */}
        <div className="pt-3 px-4 pb-2 text-center relative border-b border-slate-800/80 bg-slate-950/50">
          <div className="w-16 h-3.5 bg-slate-900 rounded-full mx-auto mb-2 flex items-center justify-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            <span className="w-6 h-1 rounded-full bg-slate-800" />
          </div>

          <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            className="absolute top-3 right-3 p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Fermer"
          >
            <X className="w-5 h-5" />
          </button>

          <span className="text-[10px] font-mono tracking-wider uppercase text-emerald-400 font-semibold flex items-center justify-center gap-1">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Simulateur Mobile Enquêteur (Interactif)</span>
          </span>

          <h3 className="font-bold text-sm sm:text-base text-slate-100 mt-0.5">
            {targetQuestionnaire.titre || targetQuestionnaire.title || 'Enquête Terrain 2026'}
          </h3>
          <p className="text-[11px] text-slate-400">
            {enqueteToEdit
              ? `Modification de l'enquête ${enqueteToEdit.id}`
              : 'Vous pouvez tester la saisie, prendre une photo et enregistrer votre voix'}
          </p>
        </div>

        {/* Scrollable Questions List (Exact form from Simulateur Mobile Enquêteur) */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {questions.map((q) => {
            const answer = answers[q.id_question];
            const error = errors[q.id_question];

            return (
              <div
                key={q.id_question}
                className={`p-3 bg-slate-800/90 rounded-xl border transition-colors space-y-1.5 ${
                  error ? 'border-red-500/70 bg-red-950/20' : 'border-slate-700'
                }`}
              >
                <label className="font-semibold text-slate-200 block text-xs">
                  {q.ordre}. {q.libelle}
                  {q.obligatoire && <span className="text-red-400 ml-0.5">*</span>}
                </label>

                {/* TEXT FIELD */}
                {q.type === 'Texte' && (
                  <input
                    type="text"
                    value={answer || ''}
                    onChange={(e) => {
                      setAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }));
                      if (errors[q.id_question]) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next[q.id_question];
                          return next;
                        });
                      }
                    }}
                    placeholder={`Saisir ${q.libelle.toLowerCase()}...`}
                    className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                  />
                )}

                {/* TEXTE LONG */}
                {q.type === 'Texte long' && (
                  <textarea
                    rows={2}
                    value={answer || ''}
                    onChange={(e) => {
                      setAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }));
                      if (errors[q.id_question]) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next[q.id_question];
                          return next;
                        });
                      }
                    }}
                    placeholder="Observations ou détails..."
                    className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                  />
                )}

                {/* NOMBRE */}
                {q.type === 'Nombre' && (
                  <input
                    type="number"
                    value={answer !== undefined && answer !== null ? answer : ''}
                    onChange={(e) => {
                      setAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }));
                      if (errors[q.id_question]) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next[q.id_question];
                          return next;
                        });
                      }
                    }}
                    placeholder="0"
                    className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                  />
                )}

                {/* DATE */}
                {q.type === 'Date' && (
                  <input
                    type="date"
                    value={answer || ''}
                    onChange={(e) => {
                      setAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }));
                      if (errors[q.id_question]) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next[q.id_question];
                          return next;
                        });
                      }
                    }}
                    className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                  />
                )}

                {/* CHOIX UNIQUE / CHOIX MULTIPLE */}
                {(q.type === 'Choix unique' || q.type === 'Choix multiple') && (
                  <div className="space-y-1.5 pt-1">
                    {q.options && q.options.length > 0 ? (
                      q.options.map((opt, oIdx) => (
                        <label
                          key={oIdx}
                          className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-700/60 cursor-pointer text-slate-300 text-[11px]"
                        >
                          <input
                            type={q.type === 'Choix unique' ? 'radio' : 'checkbox'}
                            name={`q_${q.id_question}`}
                            checked={answer === opt.libelle}
                            onChange={() => {
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id_question]: opt.libelle,
                              }));
                              if (errors[q.id_question]) {
                                setErrors((prev) => {
                                  const next = { ...prev };
                                  delete next[q.id_question];
                                  return next;
                                });
                              }
                            }}
                            className="text-emerald-500 focus:ring-emerald-400"
                          />
                          <span>{opt.libelle}</span>
                        </label>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-500 italic">Aucune option définie</span>
                    )}
                  </div>
                )}

                {/* 📸 DYNAMIC PHOTO CAPTURE (MAKA SARY) */}
                {q.type === 'Photo' && (
                  <div className="space-y-2 pt-1">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      ref={(el) => (filePickerRefs.current[q.id_question] = el)}
                      onChange={(e) => handlePhotoChange(q.id_question, e)}
                      className="hidden"
                    />

                    {answer ? (
                      <div className="relative rounded-xl overflow-hidden border border-purple-400/50 bg-black">
                        <img
                          src={answer}
                          alt="Photo capturée"
                          className="w-full h-32 object-cover"
                        />
                        <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => filePickerRefs.current[q.id_question]?.click()}
                            className="p-1 bg-slate-900/80 text-purple-300 hover:text-white rounded-md text-[10px]"
                            title="Reprendre la photo"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setAnswers((prev) => {
                                const next = { ...prev };
                                delete next[q.id_question];
                                return next;
                              })
                            }
                            className="p-1 bg-red-600/80 hover:bg-red-700 text-white rounded-md text-[10px]"
                            title="Supprimer la photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-black/80 rounded text-[9px] text-emerald-400 font-mono">
                          ✓ Sary voarakitra • GPS Horodaté
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => filePickerRefs.current[q.id_question]?.click()}
                        className="w-full py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                      >
                        <Camera className="w-4 h-4" />
                        <span>📷 Maka sary / Prendre photo</span>
                      </button>
                    )}
                  </div>
                )}

                {/* 🎙️ DYNAMIC AUDIO RECORDING (MAKA FEO / VOIX) */}
                {q.type === 'Audio' && (
                  <div className="space-y-2 pt-1">
                    {activeRecordingQId === q.id_question ? (
                      <div className="p-2.5 bg-rose-950/70 border border-rose-500 rounded-xl flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                          <span className="font-mono text-rose-300 text-xs font-bold">
                            Miresaka... 00:{recordingTimer < 10 ? `0${recordingTimer}` : recordingTimer}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => stopAudioRecord(q.id_question)}
                          className="px-2.5 py-1 bg-white hover:bg-rose-100 text-rose-900 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Square className="w-3 h-3 text-red-600 fill-red-600" />
                          <span>Fin</span>
                        </button>
                      </div>
                    ) : answer ? (
                      <div className="p-2.5 bg-slate-900/90 border border-rose-500/40 rounded-xl flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => togglePlayAudio(answer, q.id_question)}
                            className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
                          >
                            {playingAudioQId === q.id_question ? (
                              <Square className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 fill-white" />
                            )}
                          </button>
                          <span className="font-mono text-slate-300 text-[11px]">
                            {playingAudioQId === q.id_question ? 'Lecture en cours...' : '🎙️ Voix enregistrée'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => {
                              const next = { ...prev };
                              delete next[q.id_question];
                              return next;
                            })
                          }
                          className="text-slate-400 hover:text-red-400 p-1 cursor-pointer"
                          title="Supprimer l'enregistrement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startAudioRecord(q.id_question)}
                        className="w-full py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                      >
                        <Mic className="w-4 h-4" />
                        <span>🎙️ Maka feo / Enregistrer voix</span>
                      </button>
                    )}
                  </div>
                )}

                {error && (
                  <p className="text-[11px] font-mono text-red-400 flex items-center gap-1 pt-0.5">
                    <AlertCircle className="w-3 h-3" />
                    <span>{error}</span>
                  </p>
                )}
              </div>
            );
          })}

          {/* Bottom Actions inside form */}
          <div className="pt-2 pb-1 space-y-3">
            <div className="text-center">
              <span className="text-[10px] text-emerald-400 font-medium">
                ✓ Synchronisation hors-ligne SQLite / Supabase activée
              </span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 border border-slate-700 text-slate-300 hover:bg-slate-800 text-xs font-medium rounded-xl transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-md transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{enqueteToEdit ? 'Enregistrer les modifications' : 'Valider l’enquête terrain'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

