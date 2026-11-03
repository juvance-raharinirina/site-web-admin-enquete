import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Plus,
  ArrowUp,
  ArrowDown,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Archive,
  Eye,
  FileCheck,
  Sparkles,
  Smartphone,
  Save,
  Send,
  HelpCircle,
  MoreVertical,
  Camera,
  Mic,
  Square,
  Play,
  Volume2,
  RefreshCw,
  Image as ImageIcon,
  Check,
  MapPin,
  Navigation,
  Compass,
  Crosshair,
  ExternalLink,
} from 'lucide-react';
import {
  Questionnaire,
  Question,
  QuestionnaireStatus,
  cleanQuestionLibelle,
  getQuestionnaireStatusDisplay,
} from '../../types';
import { getGoogleMapsPinUrl } from '../../utils/geoUtils';
import { QuestionEditModal } from './QuestionEditModal';
import { DeleteQuestionnaireModal } from './DeleteQuestionnaireModal';
import { initialStandardQuestions } from '../../data/initialData';
import { useApp } from '../../context/AppContext';
import { uploadMediaToSupabase } from '../../utils/mediaStorage';
import { questionSlideItem, optionsContainer, optionItem, staggeredContainer } from '../../utils/motionVariants';

interface QuestionnaireDetailViewProps {
  questionnaire: Questionnaire;
  onBack: () => void;
  onUpdateQuestionnaire: (updated: Questionnaire) => void;
  onDeleteQuestionnaire?: (id: string) => void;
  showToast: (message: string) => void;
}

export const QuestionnaireDetailView: React.FC<QuestionnaireDetailViewProps> = ({
  questionnaire,
  onBack,
  onUpdateQuestionnaire,
  onDeleteQuestionnaire,
  showToast,
}) => {
  const {
    questionnaires,
    addQuestionToQuestionnaire,
    updateQuestionInQuestionnaire,
    deleteQuestionFromQuestionnaire,
    reorderQuestionsInQuestionnaire,
    updateQuestionnaire,
    deleteQuestionnaire,
  } = useApp();

  // Find live questionnaire from AppContext if available
  const currentQId = questionnaire.id_questionnaire || questionnaire.id;
  const liveQuestionnaire = questionnaires.find(
    (q) => String(q.id_questionnaire) === String(currentQId) || String(q.id) === String(currentQId)
  ) || questionnaire;

  const [questions, setQuestions] = useState<Question[]>(() => {
    if (liveQuestionnaire.questions && liveQuestionnaire.questions.length > 0) {
      const seenIds = new Set<number>();
      const deduped: Question[] = [];
      liveQuestionnaire.questions.forEach((q) => {
        const numId = Number(q.id_question || (q as any).id);
        if (!seenIds.has(numId)) {
          seenIds.add(numId);
          deduped.push(q);
        }
      });
      return deduped.sort((a, b) => a.ordre - b.ordre);
    }
    return [];
  });

  // Keep questions in sync with live questionnaire updates with strict deduplication
  useEffect(() => {
    if (liveQuestionnaire?.questions) {
      const seenIds = new Set<number>();
      const deduped: Question[] = [];
      liveQuestionnaire.questions.forEach((q) => {
        const numId = Number(q.id_question || (q as any).id);
        if (!seenIds.has(numId)) {
          seenIds.add(numId);
          deduped.push(q);
        }
      });
      setQuestions(deduped.sort((a, b) => a.ordre - b.ordre));
    }
    if (liveQuestionnaire?.statut) {
      setCurrentStatut(liveQuestionnaire.statut);
    }
  }, [liveQuestionnaire]);

  const [currentStatut, setCurrentStatut] = useState<QuestionnaireStatus>(
    liveQuestionnaire.statut || (liveQuestionnaire.status === 'ACTIF' ? 'PUBLIE' : 'BROUILLON')
  );

  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [showMobilePreview, setShowMobilePreview] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('orion_show_mobile_preview');
      if (saved !== null) {
        return saved === 'true';
      }
    } catch {}
    return true;
  });

  const toggleMobilePreview = () => {
    setShowMobilePreview((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('orion_show_mobile_preview', String(next));
      } catch {}
      return next;
    });
  };

  // Deletion modal states
  const [isDeleteQuestionnaireOpen, setIsDeleteQuestionnaireOpen] = useState(false);
  const [isDeletingQuestionnaire, setIsDeletingQuestionnaire] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<Question | null>(null);
  const [isClearAllQuestionsModalOpen, setIsClearAllQuestionsModalOpen] = useState(false);

  // Dynamic mobile interactive state: store user responses in preview
  const [mobileAnswers, setMobileAnswers] = useState<Record<number, any>>({});
  const [activeRecordingQId, setActiveRecordingQId] = useState<number | null>(null);
  const [recordingTimer, setRecordingTimer] = useState<number>(0);
  const [playingAudioQId, setPlayingAudioQId] = useState<number | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const filePickerRefs = useRef<Record<number, HTMLInputElement | null>>({});

  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // Helper to persist changes
  const persistChanges = (
    newQuestions: Question[],
    newStatut: QuestionnaireStatus = currentStatut
  ) => {
    setQuestions(newQuestions);
    const updated: Questionnaire = {
      ...liveQuestionnaire,
      questions: newQuestions,
      questionsCount: newQuestions.length,
      statut: newStatut,
      status: newStatut === 'Publié' || newStatut === 'PUBLIE' ? 'ACTIF' : (newStatut === 'Archivé' || newStatut === 'ARCHIVE' ? 'ARCHIVE' : 'BROUILLON'),
      updatedAt: new Date().toISOString(),
    };
    onUpdateQuestionnaire(updated);
  };

  // Quick addition of Photo / Audio questions
  const handleQuickAddPhoto = async () => {
    const nextOrdre = (questions.length > 0 ? Math.max(...questions.map((q) => Number(q.ordre) || 0), 0) : 0) + 1;
    if (currentQId) {
      const created = await addQuestionToQuestionnaire(currentQId, {
        libelle: 'Photo du ménage ou pièce d’identité',
        type: 'PHOTO',
        obligatoire: false,
        ordre: nextOrdre,
        mediaConfig: {
          allowGallery: true,
          highResolution: false,
          compressionQuality: 'Standard (Éco SQLite)',
        },
      });
      if (created) {
        setQuestions((prev) => {
          const map = new Map<number, Question>();
          prev.forEach((q) => map.set(Number(q.id_question), q));
          map.set(Number(created.id_question), created);
          return Array.from(map.values()).sort((a, b) => a.ordre - b.ordre);
        });
      }
      showToast('📸 Champ Photo ajouté avec succès !');
    }
  };

  const handleQuickAddAudio = async () => {
    const nextOrdre = (questions.length > 0 ? Math.max(...questions.map((q) => Number(q.ordre) || 0), 0) : 0) + 1;
    if (currentQId) {
      const created = await addQuestionToQuestionnaire(currentQId, {
        libelle: 'Enregistrement vocal / Déclaration de l’enquêté',
        type: 'AUDIO',
        obligatoire: false,
        ordre: nextOrdre,
        mediaConfig: {
          maxDurationSeconds: 60,
          compressionQuality: 'Standard (Éco SQLite)',
        },
      });
      if (created) {
        setQuestions((prev) => {
          const map = new Map<number, Question>();
          prev.forEach((q) => map.set(Number(q.id_question), q));
          map.set(Number(created.id_question), created);
          return Array.from(map.values()).sort((a, b) => a.ordre - b.ordre);
        });
      }
      showToast('🎙️ Champ Voix (Audio) ajouté avec succès !');
    }
  };

  // Reordering
  const moveQuestion = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === questions.length - 1)
    ) {
      return;
    }

    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const newQuestions = [...questions];
    const temp = newQuestions[index];
    newQuestions[index] = newQuestions[targetIndex];
    newQuestions[targetIndex] = temp;

    const reordered = newQuestions.map((q, idx) => ({
      ...q,
      ordre: idx + 1,
    }));

    setQuestions(reordered);
    if (currentQId) {
      await reorderQuestionsInQuestionnaire(currentQId, reordered);
    }
    showToast(`✓ Ordre des questions mis à jour`);
  };

  // Safe Question Deletion with confirmation
  const confirmDeleteQuestion = async (id_question: number) => {
    const targetQ = questions.find((q) => q.id_question === id_question);
    if (currentQId) {
      await deleteQuestionFromQuestionnaire(currentQId, id_question);
    }

    // Also remove from preview mobile answers if present
    setMobileAnswers((prev) => {
      const next = { ...prev };
      delete next[id_question];
      return next;
    });

    setQuestionToDelete(null);
    showToast(`✓ Question « ${targetQ?.libelle || ''} » supprimée avec succès.`);
  };

  // Clear all questions
  const handleClearAllQuestions = async () => {
    if (currentQId) {
      // Delete questions in sequence
      for (const q of questions) {
        await deleteQuestionFromQuestionnaire(currentQId, q.id_question);
      }
    }
    setQuestions([]);
    setMobileAnswers({});
    setIsClearAllQuestionsModalOpen(false);
    showToast('✓ Toutes les questions ont été supprimées.');
  };

  // Confirm delete of this entire questionnaire
  const handleConfirmDeleteQuestionnaire = async () => {
    setIsDeletingQuestionnaire(true);
    try {
      if (currentQId) {
        await deleteQuestionnaire(currentQId);
      }
      if (onDeleteQuestionnaire) {
        onDeleteQuestionnaire(String(currentQId));
      }
      onBack();
    } catch (err) {
      console.error('Error deleting questionnaire:', err);
    } finally {
      setIsDeletingQuestionnaire(false);
    }
  };

  // Save/Update from Question Modal
  const handleSaveQuestion = async (savedQuestion: Question) => {
    if (!currentQId) return;

    const savedId = Number(savedQuestion.id_question);
    const exists = questions.some((q) => Number(q.id_question) === savedId && savedId > 0 && savedId < 1000000000000);

    if (exists) {
      await updateQuestionInQuestionnaire(currentQId, savedQuestion.id_question, {
        libelle: savedQuestion.libelle,
        type: savedQuestion.type,
        obligatoire: savedQuestion.obligatoire,
        ordre: savedQuestion.ordre,
        options: savedQuestion.options,
        mediaConfig: savedQuestion.mediaConfig,
      });
      setQuestions((prev) => {
        const updated = prev.map((q) => (Number(q.id_question) === savedId ? savedQuestion : q));
        return updated.sort((a, b) => a.ordre - b.ordre);
      });
      showToast(`✓ Question « ${savedQuestion.libelle} » modifiée avec succès`);
    } else {
      const created = await addQuestionToQuestionnaire(currentQId, {
        libelle: savedQuestion.libelle,
        type: savedQuestion.type,
        obligatoire: savedQuestion.obligatoire,
        ordre: savedQuestion.ordre || (questions.length + 1),
        options: savedQuestion.options,
        mediaConfig: savedQuestion.mediaConfig,
      });
      if (created) {
        setQuestions((prev) => {
          const map = new Map<number, Question>();
          prev.forEach((q) => map.set(Number(q.id_question), q));
          map.set(Number(created.id_question), created);
          return Array.from(map.values()).sort((a, b) => a.ordre - b.ordre);
        });
        showToast(`✓ Question « ${savedQuestion.libelle} » ajoutée avec succès`);
      }
    }

    setIsQuestionModalOpen(false);
    setEditingQuestion(null);
  };

  // Status Change actions
  const handleSaveAsDraft = async () => {
    if (currentQId) {
      await updateQuestionnaire(currentQId, { statut: 'BROUILLON' });
      setCurrentStatut('BROUILLON');
      showToast('✓ Statut défini sur Brouillon.');
    }
  };

  const handlePublish = async () => {
    if (currentQId) {
      await updateQuestionnaire(currentQId, { statut: 'PUBLIE' });
      setCurrentStatut('PUBLIE');
      showToast('🎉 Questionnaire publié avec succès !');
    }
  };

  const handleLoadStandard = async () => {
    if (!currentQId) return;
    for (const [idx, q] of initialStandardQuestions.entries()) {
      await addQuestionToQuestionnaire(currentQId, {
        libelle: q.libelle,
        type: q.type,
        obligatoire: q.obligatoire,
        ordre: idx + 1,
        options: q.options?.map((o) => ({ libelle: o.libelle, ordre: o.ordre })),
        mediaConfig: q.mediaConfig,
      });
    }
    showToast('✓ Questions standard terrain (21 questions) chargées.');
  };

  // --- Dynamic Mobile Preview Audio & Photo Handlers ---
  const handleMobilePhotoChange = async (qId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const result = await uploadMediaToSupabase(file, 'photo', file.name);
      if (result.url) {
        setMobileAnswers((prev) => ({ ...prev, [qId]: result.url }));
        showToast('📸 Photo enregistrée avec succès !');
      }
    }
  };

  const startMobileAudioRecord = async (qId: number) => {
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

        recorder.onstop = async () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const result = await uploadMediaToSupabase(blob, 'audio', `mobile_voice_${Date.now()}.webm`);
          if (result.url) {
            setMobileAnswers((prev) => ({ ...prev, [qId]: result.url }));
            showToast('🎙️ Enregistrement audio enregistré avec succès !');
          }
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
            stopMobileAudioRecord(qId);
            return 6;
          }
          return prev + 1;
        });
      }, 1000);
    }
  };

  const stopMobileAudioRecord = (qId: number) => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    } else {
      // Simulated audio blob
      setMobileAnswers((prev) => ({ ...prev, [qId]: 'simulated-audio-clip' }));
    }
    setActiveRecordingQId(null);
    showToast('🎙️ Enregistrement vocal sauvegardé');
  };

  const togglePlayMobileAudio = (audioUrl: string, qId: number) => {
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

  // Status Badge Helper
  const renderStatusBadge = (statut: QuestionnaireStatus) => {
    const s = getQuestionnaireStatusDisplay(statut);
    if (s === 'Publié') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-semibold text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          🟢 Publié
        </span>
      );
    }
    if (s === 'Brouillon') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-semibold text-xs">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          🟠 Brouillon
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 border border-slate-200 rounded-full font-semibold text-xs">
        <span className="w-2 h-2 rounded-full bg-slate-400" />
        ⚪ Archivé
      </span>
    );
  };

  // Render question type badge
  const renderTypeBadge = (type: string) => {
    if (type === 'GPS' || type === 'Géolocalisation (GPS)' || type === 'Géolocalisation') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-50 text-sky-700 border border-sky-200 rounded-md font-semibold text-[11px]">
          <MapPin className="w-3 h-3 text-sky-600" />
          <span>📍 Géolocalisation (GPS)</span>
        </span>
      );
    }
    if (type === 'PHOTO' || type === 'Photo') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#EAF2F8] text-[#1F4E79] border border-[#1F4E79]/20 rounded-md font-semibold text-[11px]">
          <Camera className="w-3 h-3 text-[#1F4E79]" />
          <span>📸 Photo / Image</span>
        </span>
      );
    }
    if (type === 'AUDIO' || type === 'Audio') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-md font-semibold text-[11px]">
          <Mic className="w-3 h-3 text-rose-600" />
          <span>🎙️ Enregistrement vocal / Voix</span>
        </span>
      );
    }
    if (type === 'CHOIX_UNIQUE' || type === 'Choix unique') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-semibold text-[11px]">
          <span>☑️ Choix unique</span>
        </span>
      );
    }
    if (type === 'CHOIX_MULTIPLE' || type === 'Choix multiple') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md font-semibold text-[11px]">
          <span>☑️ Choix multiple</span>
        </span>
      );
    }
    if (type === 'NOMBRE' || type === 'Nombre') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-md font-semibold text-[11px]">
          <span>🔢 Nombre</span>
        </span>
      );
    }
    if (type === 'DATE' || type === 'Date') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 rounded-md font-semibold text-[11px]">
          <span>📅 Date</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md font-semibold text-[11px]">
        <span>{type}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Breadcrumb & Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-xl font-medium text-xs shadow-2xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à la liste des questionnaires</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={toggleMobilePreview}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              showMobilePreview
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>{showMobilePreview ? 'Masquer aperçu mobile' : 'Aperçu Mobile Enquêteur'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Questionnaire Editor */}
        <div className={showMobilePreview ? 'lg:col-span-7 xl:col-span-8' : 'lg:col-span-12'}>
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {/* 4️⃣ En-tête : Détail du Questionnaire */}
            <div className="p-6 bg-slate-50/70 border-b border-slate-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                      <span>📋</span>
                      <span>{questionnaire.titre || questionnaire.title}</span>
                    </h1>
                    {renderStatusBadge(currentStatut)}
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="font-mono">
                      Version : <strong className="text-slate-800">{questionnaire.version || '1.0'}</strong>
                    </span>
                    <span>•</span>
                    <span>
                      Total questions : <strong className="text-slate-800">{questions.length}</strong>
                    </span>
                  </div>
                  {questionnaire.description && (
                    <p className="text-xs text-slate-600 mt-2 max-w-2xl">
                      {questionnaire.description}
                    </p>
                  )}
                </div>

                {/* Quick Status Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {onDeleteQuestionnaire && (
                    <button
                      type="button"
                      id="header-delete-questionnaire-btn"
                      onClick={() => setIsDeleteQuestionnaireOpen(true)}
                      className="px-3 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-xl font-medium text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                      title="Supprimer ce questionnaire"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      <span>Supprimer</span>
                    </button>
                  )}
                  {currentStatut !== 'Brouillon' && (
                    <button
                      onClick={handleSaveAsDraft}
                      className="px-3.5 py-2 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl font-medium text-xs transition-colors cursor-pointer shadow-2xs"
                    >
                      Enregistrer comme brouillon
                    </button>
                  )}
                  {currentStatut !== 'Publié' && (
                    <button
                      onClick={handlePublish}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Publier le questionnaire</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Bar for Questions */}
            <div className="px-6 py-3 bg-slate-50/50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <span className="font-semibold text-slate-800">Gestion des champs du questionnaire</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingQuestion(null);
                    setIsQuestionModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Ajouter une question</span>
                </button>
              </div>
            </div>

            {/* ──────────────────────────────── Section Questions ──────────────────────────────── */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">Questions configurées</h2>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-full font-mono text-xs font-semibold">
                    {questions.length}
                  </span>
                </div>
                {questions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsClearAllQuestionsModalOpen(true)}
                    className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                    title="Vider toutes les questions"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    <span>Vider tout</span>
                  </button>
                )}
              </div>

              {/* Questions List */}
              {questions.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                  <p className="text-sm font-semibold text-slate-700 mb-1">
                    Aucune question dans ce questionnaire
                  </p>
                  <p className="text-xs text-slate-500 mb-4">
                    Commencez par ajouter une première question ou chargez le modèle standard terrain.
                  </p>
                  <div className="flex items-center justify-center gap-3">
                    <button
                      onClick={() => setIsQuestionModalOpen(true)}
                      className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl"
                    >
                      + Ajouter une question
                    </button>
                    <button
                      onClick={handleLoadStandard}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Charger les 21 questions standard terrain</span>
                    </button>
                  </div>
                </div>
              ) : (
                <motion.div
                  variants={staggeredContainer}
                  initial="hidden"
                  animate="show"
                  className="space-y-3"
                >
                  {questions.map((q, index) => {
                    const isChoice = q.type === 'CHOIX_UNIQUE' || q.type === 'Choix unique' || q.type === 'CHOIX_MULTIPLE' || q.type === 'Choix multiple';
                    const hasOptions = isChoice && q.options && q.options.length > 0;
                    const isPhoto = q.type === 'PHOTO' || q.type === 'Photo';
                    const isAudio = q.type === 'AUDIO' || q.type === 'Audio';
                    const isGps = q.type === 'GPS' || q.type === 'Géolocalisation (GPS)' || q.type === 'Géolocalisation';

                    return (
                      <motion.div
                        key={`question-card-${q.id_question ?? 'temp'}-${index}`}
                        variants={questionSlideItem}
                        className={`p-4 bg-white border rounded-xl hover:shadow-xs transition-all group relative ${
                          isPhoto
                            ? 'border-[#1F4E79]/20 hover:border-[#1F4E79]/40 bg-[#EAF2F8]/30'
                            : isAudio
                            ? 'border-rose-200 hover:border-rose-300 bg-rose-50/20'
                            : isGps
                            ? 'border-sky-200 hover:border-sky-300 bg-sky-50/25'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          {/* Left: Number & Question details */}
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900 text-sm">
                                {q.ordre}. {cleanQuestionLibelle(q.libelle)}
                                {q.obligatoire && (
                                  <span className="text-red-500 ml-1 font-bold">*</span>
                                )}
                              </span>

                              {/* Obligatoire indicator */}
                              {q.obligatoire ? (
                                <span className="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded-md text-[10px] font-semibold">
                                  {isGps ? 'Localisation requise' : 'Obligatoire'}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[10px] font-normal">
                                  Facultatif
                                </span>
                              )}
                            </div>

                            {/* Question Type & Info */}
                            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                                <span className="text-slate-400 font-mono text-[11px]">Type :</span>
                                {renderTypeBadge(q.type)}
                              </span>

                              {isPhoto && (
                                <span className="text-[11px] text-[#1F4E79] font-medium">
                                  • Prise de photo terrain (Caméra/Galerie, optimisé SQLite)
                                </span>
                              )}

                              {isAudio && (
                                <span className="text-[11px] text-rose-800 font-medium">
                                  • Enregistrement micro direct (max {q.mediaConfig?.maxDurationSeconds || 60}s)
                                </span>
                              )}

                              {isGps && (
                                <span className="text-[11px] text-sky-700 font-medium flex items-center gap-1">
                                  <span>• Relevé satellite automatique (Latitude, Longitude, Précision)</span>
                                </span>
                              )}
                            </div>

                            {/* Options Preview for Choix unique / Choix multiple */}
                            {hasOptions && (
                              <motion.div
                                variants={optionsContainer}
                                initial="hidden"
                                animate="show"
                                className="pt-1.5 flex flex-wrap items-center gap-1.5"
                              >
                                <span className="text-[11px] text-slate-400 font-medium">
                                  Options ({q.options!.length}) :
                                </span>
                                {q.options!.map((opt, optIdx) => (
                                  <motion.span
                                    key={`opt-tag-${q.id_question ?? index}-${optIdx}-${opt.libelle}`}
                                    variants={optionItem}
                                    className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-md text-[11px] font-medium"
                                  >
                                    {opt.libelle}
                                  </motion.span>
                                ))}
                              </motion.div>
                            )}
                          </div>

                          {/* Right: Actions (Reorder, Edit, Delete) */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveQuestion(index, 'up')}
                              disabled={index === 0}
                              title="Monter"
                              className="p-1.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              <ArrowUp className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => moveQuestion(index, 'down')}
                              disabled={index === questions.length - 1}
                              title="Descendre"
                              className="p-1.5 text-slate-400 hover:text-slate-800 disabled:opacity-30 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                            >
                              <ArrowDown className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditingQuestion(q);
                                setIsQuestionModalOpen(true);
                              }}
                              title="Modifier la question"
                              className="p-1.5 text-slate-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setQuestionToDelete(q)}
                              title="Supprimer cette question"
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </div>

            {/* Actions Bar */}
            <div className="p-6 bg-slate-50/80 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500">
                <span>Dernière mise à jour du formulaire : </span>
                <strong className="text-slate-800">
                  {new Date(questionnaire.updatedAt || Date.now()).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </strong>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                {onDeleteQuestionnaire && (
                  <button
                    type="button"
                    onClick={() => setIsDeleteQuestionnaireOpen(true)}
                    className="flex-1 sm:flex-none px-3.5 py-2.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-xl font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    <span>Supprimer ce questionnaire</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSaveAsDraft}
                  className="flex-1 sm:flex-none px-4 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-medium text-xs transition-colors cursor-pointer shadow-2xs text-center"
                >
                  Enregistrer comme brouillon
                </button>

                <button
                  type="button"
                  onClick={handlePublish}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span>Publier le questionnaire</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 📱 Mobile Interactive Preview Sidebar */}
        {showMobilePreview && (
          <div className="lg:col-span-5 xl:col-span-4 bg-slate-900 p-4 rounded-3xl border-4 border-slate-800 shadow-2xl text-white">
            <div className="text-center pb-3 border-b border-slate-800">
              <span className="text-[10px] font-mono tracking-wider uppercase text-emerald-400 font-semibold flex items-center justify-center gap-1">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Simulateur Mobile Enquêteur (Interactif)</span>
              </span>
              <h3 className="font-bold text-sm text-slate-100 mt-1">
                {questionnaire.titre || questionnaire.title}
              </h3>
              <p className="text-[11px] text-slate-400">
                Vous pouvez tester la saisie, prendre une photo et enregistrer votre voix
              </p>
            </div>

            <div className="py-4 space-y-4 max-h-[640px] overflow-y-auto pr-1 text-xs">
              {questions.map((q, qIndex) => {
                const answer = mobileAnswers[q.id_question];

                return (
                  <div
                    key={`mobile-preview-q-${q.id_question ?? 'temp'}-${qIndex}`}
                    className="p-3 bg-slate-800/90 rounded-xl border border-slate-700 space-y-1.5"
                  >
                    <label className="font-semibold text-slate-200 block text-xs">
                      {q.ordre}. {cleanQuestionLibelle(q.libelle)}
                      {q.obligatoire && <span className="text-red-400 ml-0.5">*</span>}
                    </label>

                    {/* TEXT FIELD */}
                    {(q.type === 'TEXTE' || q.type === 'Texte') && (
                      <input
                        type="text"
                        value={answer || ''}
                        onChange={(e) =>
                          setMobileAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }))
                        }
                        placeholder={`Saisir ${cleanQuestionLibelle(q.libelle).toLowerCase()}...`}
                        className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                      />
                    )}

                    {/* TEXTE LONG */}
                    {(q.type === 'Texte long' || q.type === 'TEXTE_LONG') && (
                      <textarea
                        rows={2}
                        value={answer || ''}
                        onChange={(e) =>
                          setMobileAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }))
                        }
                        placeholder={`Observations ou détails...`}
                        className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                      />
                    )}

                    {/* NOMBRE */}
                    {(q.type === 'NOMBRE' || q.type === 'Nombre') && (
                      <input
                        type="number"
                        value={answer || ''}
                        onChange={(e) =>
                          setMobileAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }))
                        }
                        placeholder="0"
                        className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                      />
                    )}

                    {/* DATE */}
                    {(q.type === 'DATE' || q.type === 'Date') && (
                      <input
                        type="date"
                        value={answer || ''}
                        onChange={(e) =>
                          setMobileAnswers((prev) => ({ ...prev, [q.id_question]: e.target.value }))
                        }
                        className="w-full px-2.5 py-1.5 bg-slate-900/80 border border-slate-700 rounded-lg text-slate-200 text-xs focus:outline-hidden focus:border-emerald-500"
                      />
                    )}

                    {/* CHOIX UNIQUE / MULTIPLE */}
                    {(q.type === 'CHOIX_UNIQUE' || q.type === 'Choix unique' || q.type === 'CHOIX_MULTIPLE' || q.type === 'Choix multiple') && (
                      <div className="space-y-1.5 pt-1">
                        {q.options && q.options.length > 0 ? (
                          q.options.map((opt, oIdx) => (
                            <label
                              key={`mobile-opt-${q.id_question ?? qIndex}-${oIdx}`}
                              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-700/60 cursor-pointer text-slate-300 text-[11px]"
                            >
                              <input
                                type={q.type === 'CHOIX_UNIQUE' || q.type === 'Choix unique' ? 'radio' : 'checkbox'}
                                name={`q_${q.id_question}`}
                                checked={answer === opt.libelle}
                                onChange={() =>
                                  setMobileAnswers((prev) => ({
                                    ...prev,
                                    [q.id_question]: opt.libelle,
                                  }))
                                }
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

                    {/* 📍 DYNAMIC GPS GEOLOCALISATION */}
                    {(q.type === 'GPS' || q.type === 'Géolocalisation (GPS)' || q.type === 'Géolocalisation') && (
                      <div className="space-y-2 pt-1">
                        {answer ? (
                          <div className="p-2.5 bg-sky-950/80 border border-sky-500/50 rounded-xl space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono font-bold text-emerald-400 flex items-center gap-1">
                                <Check className="w-3 h-3" /> Position GPS enregistrée
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setMobileAnswers((prev) => {
                                    const next = { ...prev };
                                    delete next[q.id_question];
                                    return next;
                                  })
                                }
                                className="text-slate-400 hover:text-red-400 p-0.5 cursor-pointer"
                                title="Réinitialiser"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="text-[11px] font-mono text-sky-200 bg-black/40 px-2 py-1.5 rounded-lg border border-sky-800/40">
                              {answer}
                            </div>
                            <div className="flex items-center justify-between pt-0.5 text-[9px] text-sky-300">
                              <a
                                href={getGoogleMapsPinUrl(answer)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 font-bold underline"
                                title="Ouvrir dans Google Maps avec le repère rouge automatique"
                              >
                                <MapPin className="w-2.5 h-2.5 text-red-400" />
                                <span>Google Maps (Point rouge)</span>
                                <ExternalLink className="w-2.5 h-2.5 opacity-70" />
                              </a>
                              <span className="text-emerald-400 font-medium">✓ Validé</span>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              if ('geolocation' in navigator) {
                                navigator.geolocation.getCurrentPosition(
                                  (pos) => {
                                    const lat = pos.coords.latitude.toFixed(6);
                                    const lng = pos.coords.longitude.toFixed(6);
                                    const acc = Math.round(pos.coords.accuracy || 5);
                                    setMobileAnswers((prev) => ({
                                      ...prev,
                                      [q.id_question]: `Lat: ${lat}, Long: ${lng} (±${acc}m)`,
                                    }));
                                  },
                                  () => {
                                    setMobileAnswers((prev) => ({
                                      ...prev,
                                      [q.id_question]: `Lat: -18.879200, Long: 47.507900 (±5m)`,
                                    }));
                                  },
                                  { timeout: 6000 }
                                );
                              } else {
                                setMobileAnswers((prev) => ({
                                  ...prev,
                                  [q.id_question]: `Lat: -18.879200, Long: 47.507900 (±5m)`,
                                }));
                              }
                            }}
                            className="w-full py-2.5 px-3 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs text-xs"
                          >
                            <MapPin className="w-4 h-4" />
                            <span>📍 Acquérir la position GPS</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* 📸 DYNAMIC PHOTO CAPTURE (MAKA SARY) */}
                    {(q.type === 'Photo' || q.type === 'PHOTO') && (
                      <div className="space-y-2 pt-1">
                        <input
                          type="file"
                          accept="image/*"
                          capture="environment"
                          ref={(el) => (filePickerRefs.current[q.id_question] = el)}
                          onChange={(e) => handleMobilePhotoChange(q.id_question, e)}
                          className="hidden"
                        />

                        {answer ? (
                          <div className="relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-black">
                            <img
                              src={answer}
                              alt="Photo capturée"
                              className="w-full h-32 object-cover"
                            />
                            <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => filePickerRefs.current[q.id_question]?.click()}
                                className="p-1 bg-slate-900/80 text-white/80 hover:text-white rounded-md text-[10px]"
                                title="Reprendre la photo"
                              >
                                <RefreshCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setMobileAnswers((prev) => {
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
                            <div className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-black/80 rounded text-[9px] text-[#14B8A6] font-mono">
                              ✓ Photo enregistrée • GPS Horodaté
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => filePickerRefs.current[q.id_question]?.click()}
                            className="w-full py-2.5 px-3 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                          >
                            <Camera className="w-4 h-4" />
                            <span>📷 Prendre une photo</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* DYNAMIC AUDIO RECORDING */}
                    {(q.type === 'Audio' || q.type === 'AUDIO') && (
                      <div className="space-y-2 pt-1">
                        {activeRecordingQId === q.id_question ? (
                          <div className="p-2.5 bg-rose-950/70 border border-rose-500 rounded-xl flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                              <span className="font-mono text-rose-300 text-xs font-bold">
                                Enregistrement... 00:{recordingTimer < 10 ? `0${recordingTimer}` : recordingTimer}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => stopMobileAudioRecord(q.id_question)}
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
                                onClick={() => togglePlayMobileAudio(answer, q.id_question)}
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
                                setMobileAnswers((prev) => {
                                  const next = { ...prev };
                                  delete next[q.id_question];
                                  return next;
                                })
                              }
                              className="text-slate-400 hover:text-red-400 p-1"
                              title="Supprimer l'enregistrement"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startMobileAudioRecord(q.id_question)}
                            className="w-full py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                          >
                            <Mic className="w-4 h-4" />
                            <span>🎙️ Enregistrer la voix</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-800 text-center">
              <span className="text-[10px] text-emerald-400 font-medium">
                ✓ Synchronisation hors-ligne activée
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Edit/Add Question Modal */}
      <QuestionEditModal
        isOpen={isQuestionModalOpen}
        onClose={() => {
          setIsQuestionModalOpen(false);
          setEditingQuestion(null);
        }}
        onSave={handleSaveQuestion}
        initialQuestion={editingQuestion}
        defaultOrdre={questions.length + 1}
      />

      {/* Delete Questionnaire Modal */}
      <DeleteQuestionnaireModal
        isOpen={isDeleteQuestionnaireOpen}
        questionnaire={questionnaire}
        onClose={() => setIsDeleteQuestionnaireOpen(false)}
        onConfirm={handleConfirmDeleteQuestionnaire}
        isDeleting={isDeletingQuestionnaire}
      />

      {/* Delete Question Confirmation Dialog */}
      <AnimatePresence>
        {questionToDelete && (
          <div
            id="delete-question-dialog-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuestionToDelete(null)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-question-title"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative bg-white rounded-2xl border border-red-100 shadow-2xl max-w-sm w-full overflow-hidden z-10 my-8"
            >
              <div className="p-4 bg-red-50/70 border-b border-red-100 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 shadow-2xs">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-100/80 px-1.5 py-0.5 rounded-md">
                    Suppression de champ
                  </span>
                  <h3 id="delete-question-title" className="text-sm font-bold text-slate-900 mt-1">
                    Supprimer cette question ?
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Confirmation de suppression définitive
                  </p>
                </div>
              </div>

              <div className="p-4 space-y-2.5 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-semibold text-slate-900">
                    {questionToDelete.ordre}. {questionToDelete.libelle}
                  </p>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500">
                    <span>Type : <strong className="text-slate-700">{questionToDelete.type}</strong></span>
                    <span>•</span>
                    <span>{questionToDelete.obligatoire ? 'Obligatoire' : 'Facultatif'}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 italic">
                  Cette question ne sera plus proposée aux enquêteurs sur le terrain.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setQuestionToDelete(null)}
                  className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  id="confirm-delete-question-btn"
                  onClick={() => confirmDeleteQuestion(questionToDelete.id_question)}
                  className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Confirmer la suppression</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Clear All Questions Confirmation Dialog */}
      <AnimatePresence>
        {isClearAllQuestionsModalOpen && (
          <div
            id="clear-all-questions-backdrop"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsClearAllQuestionsModalOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs cursor-pointer"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="clear-all-title"
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative bg-white rounded-2xl border border-red-100 shadow-2xl max-w-sm w-full overflow-hidden z-10 my-8"
            >
              <div className="p-4 bg-red-50/70 border-b border-red-100 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 shadow-2xs">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 bg-red-100/80 px-1.5 py-0.5 rounded-md">
                    Suppression groupée
                  </span>
                  <h3 id="clear-all-title" className="text-sm font-bold text-slate-900 mt-1">
                    Vider toutes les questions ?
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Supprimer l'ensemble des {questions.length} questions
                  </p>
                </div>
              </div>

              <div className="p-4 text-xs text-slate-600 space-y-2">
                <p>
                  Toutes les <strong>{questions.length}</strong> questions configurées dans ce formulaire seront supprimées.
                </p>
                <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  ⚠️ Vous pourrez toujours recharger le modèle standard (13 champs) ou ajouter de nouveaux champs ultérieurement.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsClearAllQuestionsModalOpen(false)}
                  className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl text-xs font-medium cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  id="confirm-clear-all-questions-btn"
                  onClick={handleClearAllQuestions}
                  className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Tout supprimer</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
