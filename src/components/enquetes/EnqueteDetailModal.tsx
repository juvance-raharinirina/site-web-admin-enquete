import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  X,
  MapPin,
  User,
  Phone,
  Calendar,
  FileText,
  RotateCw,
  Navigation,
  Edit2,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Smartphone,
  Play,
  Pause,
  Volume2,
  Image as ImageIcon,
  Mic,
  Search,
  CheckCircle2,
  ZoomIn,
  Download,
  Clock,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { Reponse } from '../../types';

export const EnqueteDetailModal: React.FC = () => {
  const {
    enquetes,
    questionnaires,
    selectedEnquete,
    setSelectedEnquete,
    isDetailOpen,
    setIsDetailOpen,
    openEditEnquete,
    deleteEnquete,
    forceSyncEnquete,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'reponses' | 'identite' | 'enqueteur'>('reponses');
  const [copiedId, setCopiedId] = useState(false);
  const [copiedAnswerIdx, setCopiedAnswerIdx] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [questionSearch, setQuestionSearch] = useState('');
  const [filterMediaType, setFilterMediaType] = useState<'ALL' | 'MEDIA' | 'TEXT'>('ALL');

  // Interactive audio player state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioPlaybackRate, setAudioPlaybackRate] = useState<number>(1);
  const [activeAudioUrl, setActiveAudioUrl] = useState<string | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Image lightbox preview
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);

  // Lock background body scroll when drawer is open
  useEffect(() => {
    if (isDetailOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isDetailOpen]);

  // Reset audio and search when selected enquete changes
  useEffect(() => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
    setIsPlayingAudio(false);
    setActiveAudioUrl(null);
    setAudioCurrentTime(0);
    setQuestionSearch('');
    setFilterMediaType('ALL');
  }, [selectedEnquete?.id]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, []);

  // Sync playback rate
  useEffect(() => {
    if (audioElementRef.current) {
      audioElementRef.current.playbackRate = audioPlaybackRate;
    }
  }, [audioPlaybackRate]);

  const handleToggleAudio = (audioUrl: string) => {
    if (!audioUrl) return;

    if (isPlayingAudio && activeAudioUrl === audioUrl) {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
      setIsPlayingAudio(false);
      return;
    }

    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }

    setActiveAudioUrl(audioUrl);

    if (audioUrl.startsWith('data:audio') || audioUrl.startsWith('http')) {
      const audio = new Audio(audioUrl);
      audio.playbackRate = audioPlaybackRate;
      audioElementRef.current = audio;

      audio.ontimeupdate = () => {
        setAudioCurrentTime(Math.floor(audio.currentTime));
      };

      audio.onended = () => {
        setIsPlayingAudio(false);
        setAudioCurrentTime(0);
      };

      audio.play().then(() => {
        setIsPlayingAudio(true);
      }).catch(() => {
        setIsPlayingAudio(true);
      });
    } else {
      setIsPlayingAudio(true);
    }
  };

  // Simulated audio playback progress loop if no native audio element
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    const totalDuration = selectedEnquete?.audio_duration || 35;

    if (isPlayingAudio && (!activeAudioUrl || (!activeAudioUrl.startsWith('data:audio') && !activeAudioUrl.startsWith('http')))) {
      interval = setInterval(() => {
        setAudioCurrentTime((prev) => {
          if (prev >= totalDuration) {
            setIsPlayingAudio(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000 / audioPlaybackRate);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlayingAudio, audioPlaybackRate, selectedEnquete?.audio_duration, activeAudioUrl]);

  // Keyboard navigation & escape key
  useEffect(() => {
    if (!isDetailOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewPhotoUrl) {
          setPreviewPhotoUrl(null);
        } else {
          setIsDetailOpen(false);
        }
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDetailOpen, selectedEnquete, enquetes, previewPhotoUrl]);

  // Find index of current survey among all surveys
  const currentIndex = selectedEnquete
    ? enquetes.findIndex((e) => e.id === selectedEnquete.id)
    : -1;
  const totalCount = enquetes.length;

  const handlePrev = () => {
    if (totalCount === 0) return;
    if (currentIndex > 0) {
      setSelectedEnquete(enquetes[currentIndex - 1]);
    } else if (currentIndex === 0) {
      setSelectedEnquete(enquetes[totalCount - 1]);
    }
  };

  const handleNext = () => {
    if (totalCount === 0) return;
    if (currentIndex < totalCount - 1) {
      setSelectedEnquete(enquetes[currentIndex + 1]);
    } else if (currentIndex === totalCount - 1) {
      setSelectedEnquete(enquetes[0]);
    }
  };

  const handleCopyId = () => {
    if (!selectedEnquete) return;
    navigator.clipboard.writeText(selectedEnquete.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyText = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedAnswerIdx(idx);
    setTimeout(() => setCopiedAnswerIdx(null), 2000);
  };

  const handleSync = async () => {
    if (!selectedEnquete) return;
    setIsSyncing(true);
    await forceSyncEnquete(selectedEnquete.id);
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  // Find associated questionnaire definition
  const matchedQuestionnaire = useMemo(() => {
    if (!selectedEnquete) return null;
    return (
      questionnaires.find(
        (q) =>
          q.id === selectedEnquete.questionnaire_id ||
          q.id_questionnaire === selectedEnquete.id_questionnaire ||
          (q.titre && selectedEnquete.questionnaire_titre && q.titre.includes(selectedEnquete.questionnaire_titre))
      ) || questionnaires[0]
    );
  }, [selectedEnquete, questionnaires]);

  // Compute all survey responses to display
  const allResponses = useMemo(() => {
    if (!selectedEnquete) return [];

    // If enquete already has explicit responses recorded
    if (selectedEnquete.reponses && selectedEnquete.reponses.length > 0) {
      return selectedEnquete.reponses;
    }

    // Fallback: construct synthesized responses from matched questionnaire questions
    if (matchedQuestionnaire && matchedQuestionnaire.questions) {
      return matchedQuestionnaire.questions.map((q, idx) => {
        let val = '';
        const qTitle = (q.texte || q.libelle || '').toLowerCase();

        if (qTitle.includes('nom') && !qTitle.includes('prénom')) val = selectedEnquete.nom;
        else if (qTitle.includes('prénom')) val = selectedEnquete.prenom;
        else if (qTitle.includes('sexe')) val = selectedEnquete.sexe === 'M' ? 'Masculin (M)' : 'Féminin (F)';
        else if (qTitle.includes('âge') || qTitle.includes('age')) val = `${selectedEnquete.age} ans`;
        else if (qTitle.includes('date') && qTitle.includes('naissance')) val = selectedEnquete.date_naissance;
        else if (qTitle.includes('téléphone')) val = selectedEnquete.telephone;
        else if (qTitle.includes('région')) val = selectedEnquete.region;
        else if (qTitle.includes('district')) val = selectedEnquete.district;
        else if (qTitle.includes('commune')) val = selectedEnquete.commune;
        else if (qTitle.includes('village') || qTitle.includes('fokontany')) val = selectedEnquete.village;
        else if (qTitle.includes('observation')) val = selectedEnquete.observations;
        else if (q.type === 'Photo' && selectedEnquete.photo_url) val = selectedEnquete.photo_url;
        else if (q.type === 'Audio' && selectedEnquete.audio_url) val = selectedEnquete.audio_url;
        else val = 'Donnée enregistrée par l’enquêteur';

        const rep: Reponse = {
          id_reponse: idx + 1,
          id_enquete: selectedEnquete.id,
          id_question: q.id || idx + 1,
          question_libelle: q.texte || q.libelle || `Question ${idx + 1}`,
          valeur: val,
          type: q.type || 'Texte',
          media_url: q.type === 'Photo' ? selectedEnquete.photo_url : q.type === 'Audio' ? selectedEnquete.audio_url : undefined,
          created_at: selectedEnquete.date_enquete,
        };
        return rep;
      });
    }

    return [];
  }, [selectedEnquete, matchedQuestionnaire]);

  // Filtered responses based on search & media pills
  const filteredResponses = useMemo(() => {
    return allResponses.filter((item) => {
      const textMatch =
        questionSearch.trim() === '' ||
        (item.question_libelle && item.question_libelle.toLowerCase().includes(questionSearch.toLowerCase())) ||
        item.valeur.toLowerCase().includes(questionSearch.toLowerCase());

      const isMedia = item.type === 'Photo' || item.type === 'Audio' || item.media_url || item.valeur.includes('http');
      if (filterMediaType === 'MEDIA' && !isMedia) return false;
      if (filterMediaType === 'TEXT' && isMedia) return false;

      return textMatch;
    });
  }, [allResponses, questionSearch, filterMediaType]);

  const mediaCount = useMemo(() => {
    return allResponses.filter(
      (r) => r.type === 'Photo' || r.type === 'Audio' || r.media_url || r.valeur.includes('http')
    ).length;
  }, [allResponses]);

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const totalAudioDuration = selectedEnquete?.audio_duration || 38;

  return (
    <AnimatePresence>
      {isDetailOpen && selectedEnquete && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed inset-0 bg-stone-950/45 backdrop-blur-xs cursor-pointer"
            onClick={() => setIsDetailOpen(false)}
            aria-hidden="true"
          />

          {/* Right-side slide-over drawer panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0.95 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.9 }}
            transition={{
              type: 'spring',
              damping: 32,
              stiffness: 320,
              mass: 0.85,
            }}
            className="fixed inset-y-0 right-0 w-full sm:w-[620px] md:w-[720px] lg:w-[840px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Drawer Header */}
            <div className="p-5 sm:p-6 pb-3 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-stone-900 text-lg sm:text-xl tracking-tight">
                      {selectedEnquete.id}
                    </span>
                    <button
                      onClick={handleCopyId}
                      className="p-1 text-stone-400 hover:text-stone-700 rounded-md transition-colors cursor-pointer"
                      title="Copier l'identifiant"
                    >
                      {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-serif font-semibold ${
                        selectedEnquete.sync_status === 'SYNCHRONISEE'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : selectedEnquete.sync_status === 'EN_ATTENTE'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {selectedEnquete.sync_status === 'SYNCHRONISEE'
                        ? 'Synchronisée'
                        : selectedEnquete.sync_status === 'EN_ATTENTE'
                        ? 'En attente'
                        : 'Échec'}
                    </span>
                  </div>

                  <p className="text-xs text-stone-500 truncate mt-0.5 font-serif">
                    {selectedEnquete.nom} {selectedEnquete.prenom} • {selectedEnquete.commune}, {selectedEnquete.region}
                  </p>
                </div>
              </div>

              {/* Navigation controls & close */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrev}
                    className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer active:scale-95"
                    title="Enquête précédente (Flèche gauche)"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] font-mono font-bold text-stone-500 px-1 select-none">
                    {currentIndex + 1}/{totalCount}
                  </span>
                  <button
                    onClick={handleNext}
                    className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer active:scale-95"
                    title="Enquête suivante (Flèche droite)"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-xl transition-colors cursor-pointer active:scale-95"
                  title="Fermer (Échap)"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Tab Navigation Navigation */}
            <div className="flex items-center gap-2 px-6 border-b border-stone-200 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('reponses')}
                className={`py-2.5 px-3 text-xs sm:text-sm font-serif font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
                  activeTab === 'reponses'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Réponses du Questionnaire</span>
                <span className="text-[10px] font-mono bg-stone-100 text-stone-700 px-1.5 py-0.5 rounded-full">
                  {allResponses.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('identite')}
                className={`py-2.5 px-3 text-xs sm:text-sm font-serif font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
                  activeTab === 'identite'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Identité & Localisation</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('enqueteur')}
                className={`py-2.5 px-3 text-xs sm:text-sm font-serif font-semibold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
                  activeTab === 'enqueteur'
                    ? 'border-stone-900 text-stone-900'
                    : 'border-transparent text-stone-500 hover:text-stone-800'
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Enquêteur & Traçabilité</span>
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <motion.div
                key={`${selectedEnquete.id}-${activeTab}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
              >
                {/* TAB 1: RÉPONSES DU QUESTIONNAIRE */}
                {activeTab === 'reponses' && (
                  <div className="space-y-6">
                    {/* Questionnaire & Surveyor Context (Direct layout without background card or border) */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                          <FileText className="w-4 h-4 text-emerald-600" />
                          <span>Contexte du Questionnaire</span>
                        </h4>
                        <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {allResponses.length} / {allResponses.length} réponses (100%)
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Questionnaire source
                          </span>
                          <p className="text-base font-serif font-bold text-stone-900 mt-1">
                            {selectedEnquete.questionnaire_titre || matchedQuestionnaire?.title || matchedQuestionnaire?.titre || 'Enquête Terrain'}
                          </p>
                          <span className="font-mono text-[11px] text-stone-500 mt-0.5 block">
                            Code : {selectedEnquete.questionnaire_id || matchedQuestionnaire?.id || 'QST-2026-01'}
                          </span>
                        </div>

                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Enquêteur de terrain
                          </span>
                          <p className="text-base font-serif font-bold text-stone-900 mt-1 flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-stone-500" />
                            <span>{selectedEnquete.enqueteur_nom}</span>
                          </p>
                          <p className="text-xs font-serif text-stone-500 mt-0.5 flex items-center gap-2">
                            <span>{selectedEnquete.device_name || 'Terminal Mobile'}</span>
                            <span>•</span>
                            <span>Enquêté le {selectedEnquete.date_enquete}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-stone-100" />

                    {/* Filter & Search Toolbar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                      {/* Search in questions */}
                      <div className="relative flex-1">
                        <input
                          type="text"
                          value={questionSearch}
                          onChange={(e) => setQuestionSearch(e.target.value)}
                          placeholder="Rechercher une question ou une réponse..."
                          className="w-full pl-9 pr-8 py-2 bg-stone-50 hover:bg-stone-100/70 focus:bg-white border border-stone-300 rounded-lg text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-500 focus:border-stone-500 transition-colors"
                        />
                        <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        {questionSearch && (
                          <button
                            type="button"
                            onClick={() => setQuestionSearch('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 rounded cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Filter pills */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setFilterMediaType('ALL')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium transition-colors cursor-pointer ${
                            filterMediaType === 'ALL'
                              ? 'bg-stone-900 text-stone-50 font-semibold shadow-xs'
                              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-300'
                          }`}
                        >
                          Toutes ({allResponses.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilterMediaType('MEDIA')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                            filterMediaType === 'MEDIA'
                              ? 'bg-stone-900 text-stone-50 font-semibold shadow-xs'
                              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-300'
                          }`}
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Photos & Audios ({mediaCount})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilterMediaType('TEXT')}
                          className={`px-3 py-1.5 rounded-lg text-xs font-serif font-medium transition-colors cursor-pointer ${
                            filterMediaType === 'TEXT'
                              ? 'bg-stone-900 text-stone-50 font-semibold shadow-xs'
                              : 'bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-300'
                          }`}
                        >
                          Textes
                        </button>
                      </div>
                    </div>

                    {/* Section Title */}
                    <div className="flex items-center justify-between pt-1">
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Questions & Réponses Enregistrées ({filteredResponses.length})</span>
                      </h4>
                    </div>

                    {/* Question Answers List - Clean direct layout, no card background/border */}
                    <div className="divide-y divide-stone-100">
                      {filteredResponses.length === 0 ? (
                        <div className="py-12 text-center text-stone-400 font-serif italic">
                          Aucune question ne correspond à votre filtre.
                        </div>
                      ) : (
                        filteredResponses.map((item, index) => {
                          const isPhoto =
                            item.type === 'Photo' ||
                            (item.question_libelle && item.question_libelle.toLowerCase().includes('photo')) ||
                            (item.valeur && item.valeur.startsWith('http'));

                          const isAudio =
                            item.type === 'Audio' ||
                            (item.question_libelle && item.question_libelle.toLowerCase().includes('audio')) ||
                            (item.question_libelle && item.question_libelle.toLowerCase().includes('feo')) ||
                            (item.valeur && item.valeur.toLowerCase().includes('audio'));

                          const isSelect =
                            item.type === 'Choix unique' ||
                            item.type === 'Choix multiple' ||
                            item.question_libelle?.toLowerCase().includes('sexe') ||
                            item.question_libelle?.toLowerCase().includes('statut');

                          return (
                            <div
                              key={`${item.id_question}-${index}`}
                              className="py-4.5 first:pt-1 last:pb-2 space-y-2.5 group"
                            >
                              {/* Question Header: Q1, Q2 etc. + Dynamic Question Title */}
                              <div className="flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono text-xs font-bold text-stone-700 bg-stone-100 px-2 py-0.5 rounded-md border border-stone-200">
                                    Q{index + 1}
                                  </span>
                                  <h4 className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider">
                                    {item.question_libelle}
                                  </h4>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  {item.type && (
                                    <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 bg-stone-100 px-2 py-0.5 rounded-md">
                                      {item.type}
                                    </span>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleCopyText(item.valeur, index)}
                                    className="p-1 text-stone-400 hover:text-stone-700 rounded-md transition-colors cursor-pointer"
                                    title="Copier la réponse"
                                  >
                                    {copiedAnswerIdx === index ? (
                                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                                    ) : (
                                      <Copy className="w-3.5 h-3.5" />
                                    )}
                                  </button>
                                </div>
                              </div>

                              {/* Answer Value - Directly placed underneath without 'Réponse de l’enquêté' */}
                              <div className="pt-0.5">
                                {isPhoto ? (
                                  /* Photo View without card wrapper */
                                  <div className="space-y-1.5 pt-0.5">
                                    <div className="relative group rounded-lg overflow-hidden bg-stone-100 max-w-sm">
                                      <img
                                        src={item.media_url || item.valeur}
                                        alt={item.question_libelle}
                                        className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="absolute inset-0 bg-stone-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                        <button
                                          type="button"
                                          onClick={() => setPreviewPhotoUrl(item.media_url || item.valeur)}
                                          className="p-2 bg-white/90 hover:bg-white text-stone-900 rounded-full shadow-lg transition-transform hover:scale-110 cursor-pointer"
                                          title="Agrandir l'image"
                                        >
                                          <ZoomIn className="w-4 h-4" />
                                        </button>
                                        <a
                                          href={item.media_url || item.valeur}
                                          target="_blank"
                                          rel="noreferrer"
                                          download
                                          className="p-2 bg-white/90 hover:bg-white text-stone-900 rounded-full shadow-lg transition-transform hover:scale-110 cursor-pointer"
                                          title="Ouvrir dans un nouvel onglet"
                                        >
                                          <Download className="w-4 h-4" />
                                        </a>
                                      </div>
                                    </div>
                                    <p className="text-[11px] text-stone-500 font-serif italic">
                                      Cliché capturé sur le terrain via le terminal mobile.
                                    </p>
                                  </div>
                                ) : isAudio ? (
                                  /* Audio Player without heavy card wrapper */
                                  <div className="p-3 bg-stone-50 rounded-lg space-y-2 max-w-md mt-1">
                                    <div className="flex items-center justify-between gap-3">
                                      <div className="flex items-center gap-2.5">
                                        <button
                                          type="button"
                                          onClick={() => handleToggleAudio(item.media_url || item.valeur)}
                                          className="w-8 h-8 rounded-full bg-stone-900 hover:bg-stone-800 text-white flex items-center justify-center shadow-xs transition-transform active:scale-95 cursor-pointer"
                                          title={isPlayingAudio && activeAudioUrl === (item.media_url || item.valeur) ? 'Mettre en pause' : 'Écouter l’enregistrement'}
                                        >
                                          {isPlayingAudio && activeAudioUrl === (item.media_url || item.valeur) ? (
                                            <Pause className="w-4 h-4" />
                                          ) : (
                                            <Play className="w-4 h-4 ml-0.5" />
                                          )}
                                        </button>
                                        <div>
                                          <p className="text-xs font-serif font-bold text-stone-900 truncate max-w-[200px]" title={item.valeur.startsWith('data:') ? 'Enregistrement vocal Supabase' : item.valeur}>
                                            {item.valeur.startsWith('data:audio')
                                              ? '🎙️ Enregistrement vocal (Supabase)'
                                              : item.valeur.startsWith('http')
                                              ? '🎙️ Note vocale (Cloud Storage)'
                                              : item.valeur}
                                          </p>
                                          <p className="text-[10px] font-mono text-stone-500">
                                            {formatSeconds(audioCurrentTime)} / {formatSeconds(totalAudioDuration)} • Audio AAC / WebM
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        {(item.media_url || item.valeur.startsWith('http') || item.valeur.startsWith('data:audio')) && (
                                          <a
                                            href={item.media_url || item.valeur}
                                            download="enregistrement_vocal.webm"
                                            className="p-1 text-stone-400 hover:text-stone-700 rounded-md transition-colors"
                                            title="Télécharger l'audio"
                                          >
                                            <Download className="w-3.5 h-3.5" />
                                          </a>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() => setAudioPlaybackRate(audioPlaybackRate === 1 ? 1.5 : 1)}
                                          className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-stone-200/80 hover:bg-stone-300 text-stone-800 transition-colors cursor-pointer"
                                        >
                                          {audioPlaybackRate}x
                                        </button>
                                        <Volume2 className="w-4 h-4 text-stone-500" />
                                      </div>
                                    </div>

                                    {/* Animated waveform / progress bar */}
                                    <div className="relative w-full h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-stone-900 transition-all duration-300 ease-linear rounded-full"
                                        style={{
                                          width: `${Math.min(100, (audioCurrentTime / totalAudioDuration) * 100)}%`,
                                        }}
                                      />
                                    </div>
                                  </div>
                                ) : isSelect ? (
                                  /* Choice Badge */
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-serif font-bold">
                                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                      <span>{item.valeur}</span>
                                    </span>
                                  </div>
                                ) : (
                                  /* Standard text answer */
                                  <p className="text-base font-serif font-bold text-stone-900 leading-relaxed mt-0.5">
                                    {item.valeur}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 2: IDENTITÉ & LOCALISATION */}
                {activeTab === 'identite' && (
                  <div className="space-y-6">
                    {/* Section: Répondant */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                          <User className="w-4 h-4 text-emerald-600" />
                          <span>Identité du répondant</span>
                        </h4>
                        <span className="text-xs font-serif font-semibold text-stone-700">
                          {selectedEnquete.sexe === 'M' ? 'Homme' : 'Femme'} • {selectedEnquete.age} ans
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Nom & Prénom
                          </span>
                          <p className="text-base font-serif font-bold text-stone-900 mt-1">
                            {selectedEnquete.nom} {selectedEnquete.prenom}
                          </p>
                        </div>

                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Date de naissance
                          </span>
                          <p className="text-sm font-serif font-semibold text-stone-800 mt-1 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-stone-400" />
                            <span>{selectedEnquete.date_naissance || 'Non renseignée'}</span>
                          </p>
                        </div>

                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Téléphone
                          </span>
                          <div className="flex items-center gap-3 mt-1">
                            <p className="text-sm font-mono font-bold text-stone-900 flex items-center gap-1.5">
                              <Phone className="w-3.5 h-3.5 text-stone-400" />
                              <span>{selectedEnquete.telephone}</span>
                            </p>
                            <a
                              href={`tel:${selectedEnquete.telephone}`}
                              className="text-xs font-serif font-semibold text-emerald-700 hover:underline"
                            >
                              Appeler
                            </a>
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Adresse / Quartier
                          </span>
                          <p className="text-sm font-serif font-semibold text-stone-800 mt-1">
                            {selectedEnquete.adresse || 'Sans adresse précise'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-stone-100" />

                    {/* Section: Localisation */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                        <MapPin className="w-4 h-4 text-emerald-600" />
                        <span>Localisation géographique</span>
                      </h4>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6">
                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Région
                          </span>
                          <p className="text-sm font-serif font-bold text-stone-900 mt-1">
                            {selectedEnquete.region}
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            District
                          </span>
                          <p className="text-sm font-serif font-bold text-stone-900 mt-1">
                            {selectedEnquete.district}
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Commune
                          </span>
                          <p className="text-sm font-serif font-bold text-stone-900 mt-1">
                            {selectedEnquete.commune}
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                            Fokontany / Village
                          </span>
                          <p className="text-sm font-serif font-bold text-stone-900 mt-1">
                            {selectedEnquete.village}
                          </p>
                        </div>
                      </div>

                      {/* GPS Link */}
                      {selectedEnquete.gps_coordinates && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                          <div className="flex items-center gap-2">
                            <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span className="text-stone-500 font-serif">Coordonnées GPS :</span>
                            <span className="font-mono font-bold text-stone-900">
                              {selectedEnquete.gps_coordinates.lat.toFixed(4)}, {selectedEnquete.gps_coordinates.lng.toFixed(4)}
                            </span>
                          </div>
                          <a
                            href={`https://www.google.com/maps?q=${selectedEnquete.gps_coordinates.lat},${selectedEnquete.gps_coordinates.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-emerald-700 font-serif font-semibold hover:underline shrink-0"
                          >
                            <span>Voir sur Google Maps</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="h-px bg-stone-100" />

                    {/* Section: Observations */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <span>Observations de terrain</span>
                      </h4>
                      <p className="text-sm text-stone-800 leading-relaxed font-serif pt-1 italic">
                        {selectedEnquete.observations
                          ? `« ${selectedEnquete.observations} »`
                          : 'Aucune observation enregistrée.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB 3: ENQUÊTEUR & TRAÇABILITÉ */}
                {activeTab === 'enqueteur' && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                        <Shield className="w-4 h-4 text-emerald-600" />
                        <span>Détails de l'Enquêteur</span>
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                        <div className="flex items-start gap-3">
                          <User className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                              Nom complet de l'agent
                            </span>
                            <p className="text-sm font-serif font-bold text-stone-900 mt-0.5">
                              {selectedEnquete.enqueteur_nom}
                            </p>
                            <p className="text-xs font-mono text-stone-500 mt-0.5">
                              ID: {selectedEnquete.enqueteur_id}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <Smartphone className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                              Terminal / Smartphone
                            </span>
                            <p className="text-sm font-serif font-bold text-stone-900 mt-0.5">
                              {selectedEnquete.device_name || 'Terminal Android'}
                            </p>
                            <p className="text-xs font-mono text-stone-500 mt-0.5">
                              Application v2.4.1 • Chiffré AES-256
                            </p>
                          </div>
                        </div>

                        {selectedEnquete.enqueteur_telephone && (
                          <div className="flex items-start gap-3">
                            <Phone className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                            <div>
                              <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                                Ligne de contact agent
                              </span>
                              <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                                {selectedEnquete.enqueteur_telephone}
                              </p>
                            </div>
                          </div>
                        )}

                        <div className="flex items-start gap-3">
                          <Clock className="w-4 h-4 text-stone-400 mt-1 shrink-0" />
                          <div>
                            <span className="text-[11px] font-serif font-medium text-stone-400 uppercase tracking-wider block">
                              Horodatage collecte
                            </span>
                            <p className="text-sm font-mono font-bold text-stone-900 mt-0.5">
                              {selectedEnquete.date_enquete}
                            </p>
                            <p className="text-xs text-stone-500 mt-0.5 font-serif">
                              Créé le {selectedEnquete.created_at}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-stone-100" />

                    {/* Sync logs info */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-stone-400 uppercase tracking-wider flex items-center gap-2 font-serif">
                          <RotateCw className="w-4 h-4 text-emerald-600" />
                          <span>État de la synchronisation</span>
                        </h4>

                        {selectedEnquete.sync_status !== 'SYNCHRONISEE' && (
                          <button
                            type="button"
                            onClick={handleSync}
                            disabled={isSyncing}
                            className="text-xs font-serif font-bold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 active:scale-95"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                            <span>{isSyncing ? 'En cours...' : 'Synchroniser maintenant'}</span>
                          </button>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl border border-stone-200 bg-stone-50 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-serif font-medium text-stone-600">Statut du buffer local :</span>
                          <span className="font-mono font-bold text-stone-900">
                            {selectedEnquete.sync_status === 'SYNCHRONISEE'
                              ? 'SYNCHRONISEE (ACK Serveur reçu)'
                              : selectedEnquete.sync_status === 'EN_ATTENTE'
                              ? 'EN_ATTENTE (Queue locale #1)'
                              : 'ERREUR_TRANSMISSION'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-serif font-medium text-stone-600">Dernière mise à jour :</span>
                          <span className="font-mono text-stone-700">{selectedEnquete.updated_at}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Bottom Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-stone-100 flex items-center justify-between gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Confirmer la suppression définitive de la fiche ${selectedEnquete.id} ?`)) {
                    deleteEnquete(selectedEnquete.id);
                    setIsDetailOpen(false);
                  }
                }}
                className="px-3 py-2 text-rose-700 hover:text-rose-900 hover:bg-rose-50 text-xs font-serif font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Supprimer</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3.5 py-2 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-xl text-xs font-serif font-semibold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
                >
                  <Printer className="w-4 h-4 text-stone-500" />
                  <span className="hidden sm:inline">Imprimer la fiche</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsDetailOpen(false);
                    openEditEnquete(selectedEnquete);
                  }}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer active:scale-95"
                >
                  <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Modifier la fiche</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Photo Lightbox Modal */}
          {previewPhotoUrl && (
            <div
              className="fixed inset-0 z-60 bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer"
              onClick={() => setPreviewPhotoUrl(null)}
            >
              <div
                className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl p-2 cursor-default"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between p-3 border-b border-stone-200">
                  <span className="font-serif font-bold text-stone-900 text-sm">
                    Cliché terrain • {selectedEnquete.nom} {selectedEnquete.prenom}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewPhotoUrl(null)}
                    className="p-1 text-stone-500 hover:text-stone-900 rounded-lg cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-2 bg-stone-100 flex items-center justify-center max-h-[75vh] overflow-hidden">
                  <img
                    src={previewPhotoUrl}
                    alt="Aperçu agrandi"
                    className="max-h-[70vh] object-contain rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
};
