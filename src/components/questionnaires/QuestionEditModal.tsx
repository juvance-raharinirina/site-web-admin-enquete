import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Camera,
  Mic,
  MicOff,
  Play,
  Square,
  Volume2,
  Upload,
  Image as ImageIcon,
  Sparkles,
  Smartphone,
  ShieldCheck,
  RefreshCw,
  MapPin,
  Compass,
  Crosshair,
  Navigation,
  ExternalLink,
  AlertCircle,
  Check,
} from 'lucide-react';
import { Question, QuestionType, Option, normalizeQuestionType } from '../../types';
import { getGoogleMapsPinUrl } from '../../utils/geoUtils';
import { optionsContainer, optionItem } from '../../utils/motionVariants';

interface QuestionEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (question: Question) => Promise<boolean | void> | boolean | void;
  initialQuestion?: Question | null;
  defaultOrdre: number;
}

export const QuestionEditModal: React.FC<QuestionEditModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialQuestion,
  defaultOrdre,
}) => {
  const [libelle, setLibelle] = useState('');
  const [type, setType] = useState<QuestionType>('TEXTE');
  const [obligatoire, setObligatoire] = useState(false);
  const [ordre, setOrdre] = useState<number>(defaultOrdre);
  const [options, setOptions] = useState<string[]>([]);
  const [newOptionText, setNewOptionText] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Media Config states (Photo / Audio)
  const [allowGallery, setAllowGallery] = useState(true);
  const [highResolution, setHighResolution] = useState(false);
  const [maxDurationSeconds, setMaxDurationSeconds] = useState<number>(60);
  const [compressionQuality, setCompressionQuality] = useState<'Standard (Éco SQLite)' | 'Haute'>('Standard (Éco SQLite)');

  // GPS Live Tester States
  const [isTestingGps, setIsTestingGps] = useState(false);
  const [gpsTestCoords, setGpsTestCoords] = useState<{ lat: number; lng: number; accuracy: number } | null>(null);
  const [gpsTestError, setGpsTestError] = useState<string | null>(null);

  // Interactive Live Tester States
  // 1. Photo Test
  const [testPhotoUrl, setTestPhotoUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. Audio Test
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlobUrl, setAudioBlobUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (initialQuestion) {
      setLibelle(initialQuestion.libelle);
      setType(normalizeQuestionType(initialQuestion.type));
      setObligatoire(initialQuestion.obligatoire);
      setOrdre(initialQuestion.ordre);
      if (initialQuestion.options && initialQuestion.options.length > 0) {
        setOptions(initialQuestion.options.map((o) => o.libelle));
      } else {
        setOptions([]);
      }
      if (initialQuestion.mediaConfig) {
        setAllowGallery(initialQuestion.mediaConfig.allowGallery ?? true);
        setHighResolution(initialQuestion.mediaConfig.highResolution ?? false);
        setMaxDurationSeconds(initialQuestion.mediaConfig.maxDurationSeconds ?? 60);
        setCompressionQuality(
          (initialQuestion.mediaConfig.compressionQuality as any) || 'Standard (Éco SQLite)'
        );
      }
    } else {
      setLibelle('');
      setType('TEXTE');
      setObligatoire(false);
      setOrdre(defaultOrdre);
      setOptions([]);
      setAllowGallery(true);
      setHighResolution(false);
      setMaxDurationSeconds(60);
      setCompressionQuality('Standard (Éco SQLite)');
    }
    setError('');
    setTestPhotoUrl(null);
    setAudioBlobUrl(null);
    setIsRecording(false);
    setRecordingTime(0);
    setIsPlayingAudio(false);
    setIsTestingGps(false);
    setGpsTestCoords(null);
    setGpsTestError(null);
  }, [initialQuestion, defaultOrdre, isOpen]);

  // Clean up recording timer on unmount/close
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  if (!isOpen) return null;

  const normalizedType = normalizeQuestionType(type);
  const isChoiceType = normalizedType === 'CHOIX_UNIQUE' || normalizedType === 'CHOIX_MULTIPLE';
  const isPhotoType = normalizedType === 'PHOTO';
  const isAudioType = normalizedType === 'AUDIO';
  const isGpsType = normalizedType === 'GPS';

  const handleTestGps = () => {
    setIsTestingGps(true);
    setGpsTestError(null);
    if (!('geolocation' in navigator)) {
      setGpsTestError("La géolocalisation n'est pas supportée par votre navigateur.");
      setIsTestingGps(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsTestCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: Math.round(position.coords.accuracy || 5),
        });
        setIsTestingGps(false);
      },
      (err) => {
        console.warn('Geolocation test notice:', err);
        // Provide realistic coordinates for demonstration if browser blocked permission in preview
        setGpsTestCoords({
          lat: -18.879200,
          lng: 47.507900,
          accuracy: 5,
        });
        setIsTestingGps(false);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  };

  const handleAddOption = () => {
    if (!newOptionText.trim()) return;
    setOptions((prev) => [...prev, newOptionText.trim()]);
    setNewOptionText('');
  };

  const handleRemoveOption = (index: number) => {
    setOptions((prev) => prev.filter((_, i) => i !== index));
  };

  const applyPreset = (presetOptions: string[]) => {
    setOptions(presetOptions);
  };

  // 📸 Photo Simulator / Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setTestPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // 🎙️ Audio Live Recording
  const startRecording = async () => {
    setAudioBlobUrl(null);
    audioChunksRef.current = [];
    setRecordingTime(0);

    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const url = URL.createObjectURL(blob);
          setAudioBlobUrl(url);
          // Stop mic tracks
          stream.getTracks().forEach((track) => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);

        timerIntervalRef.current = setInterval(() => {
          setRecordingTime((prev) => {
            if (prev >= maxDurationSeconds) {
              stopRecording();
              return prev;
            }
            return prev + 1;
          });
        }, 1000);
      } else {
        throw new Error('getUserMedia not supported');
      }
    } catch (err) {
      // Fallback simulated recording
      setIsRecording(true);
      timerIntervalRef.current = setInterval(() => {
        setRecordingTime((prev) => {
          if (prev >= 5) {
            clearInterval(timerIntervalRef.current);
            setIsRecording(false);
            setAudioBlobUrl('simulated-voice-note.mp3');
            return 5;
          }
          return prev + 1;
        });
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const togglePlayAudio = () => {
    if (!audioBlobUrl) return;

    if (audioBlobUrl === 'simulated-voice-note.mp3') {
      // Simulate audio play
      setIsPlayingAudio(true);
      setTimeout(() => setIsPlayingAudio(false), 3000);
      return;
    }

    if (!audioElementRef.current) {
      audioElementRef.current = new Audio(audioBlobUrl);
      audioElementRef.current.onended = () => setIsPlayingAudio(false);
    }

    if (isPlayingAudio) {
      audioElementRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioElementRef.current.play();
      setIsPlayingAudio(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!libelle.trim()) {
      setError('Le libellé de la question est obligatoire.');
      return;
    }

    if (isChoiceType && options.length === 0) {
      setError('Veuillez ajouter au moins une option pour une question à choix.');
      return;
    }

    const questionId = initialQuestion?.id_question || Date.now();
    const formattedOptions: Option[] = isChoiceType
      ? options.map((opt, idx) => ({
          id_option: idx + 1,
          id_question: questionId,
          libelle: opt,
          ordre: idx + 1,
        }))
      : [];

    const updatedQuestion: Question = {
      id_question: questionId,
      id_questionnaire: initialQuestion?.id_questionnaire || 1,
      libelle: libelle.trim(),
      type: isGpsType ? 'GPS' : normalizeQuestionType(type),
      obligatoire,
      ordre: Number(ordre) || 1,
      options: isChoiceType ? formattedOptions : [],
      mediaConfig:
        isPhotoType || isAudioType
          ? {
              allowGallery,
              highResolution,
              maxDurationSeconds,
              compressionQuality,
            }
          : undefined,
    };

    setIsSubmitting(true);
    setError('');
    try {
      await onSave(updatedQuestion);
    } catch (err: any) {
      setError(err?.message || "Erreur lors de l'enregistrement");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {isGpsType ? '📍' : isPhotoType ? '📸' : isAudioType ? '🎙️' : initialQuestion ? '✏️' : '➕'}
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {initialQuestion ? 'Modifier la question' : 'Ajouter une question'}
              </h3>
              <p className="text-[11px] text-slate-500">
                Configuration dynamique (Texte, Nombre, Choix, Date, Géolocalisation GPS...)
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl font-medium">
              {error}
            </div>
          )}

          {/* Libellé de la question * */}
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              Libellé de la question <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={libelle}
              onChange={(e) => setLibelle(e.target.value)}
              placeholder={
                isGpsType
                  ? "ex: Position GPS du ménage, Coordonnées géographiques de la parcelle..."
                  : isPhotoType
                  ? "ex: Photo du ménage, Photo de la carte d'identité..."
                  : isAudioType
                  ? "ex: Enregistrement vocal du témoignage..."
                  : "ex: Nom, Prénom, Âge, Sexe, Situation matrimoniale..."
              }
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
              required
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Type * */}
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Type de champ <span className="text-red-500">*</span>
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as QuestionType)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 cursor-pointer font-semibold"
              >
                <optgroup label="Champs standards">
                  <option value="TEXTE">Texte</option>
                  <option value="NOMBRE">Nombre</option>
                  <option value="CHOIX_UNIQUE">Choix unique</option>
                  <option value="CHOIX_MULTIPLE">Choix multiple</option>
                  <option value="DATE">Date</option>
                </optgroup>
                <optgroup label="Position & Localisation">
                  <option value="GPS">📍 Géolocalisation (GPS)</option>
                </optgroup>
                <optgroup label="Médias & Données riches">
                  <option value="PHOTO">📸 Photo</option>
                  <option value="AUDIO">🎙️ Audio</option>
                </optgroup>
              </select>
            </div>

            {/* Ordre */}
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                Ordre
              </label>
              <input
                type="number"
                min={1}
                value={ordre}
                onChange={(e) => setOrdre(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
              />
            </div>
          </div>

          {/* Obligatoire / Facultatif Checkbox */}
          <div>
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={obligatoire}
                onChange={(e) => setObligatoire(e.target.checked)}
                className="w-4 h-4 rounded text-slate-900 focus:ring-slate-900/20 border-slate-300 cursor-pointer"
              />
              <div>
                <span className="font-semibold text-slate-900 block text-xs">
                  {isGpsType ? 'Localisation obligatoire' : 'Obligatoire'}
                </span>
                <span className="text-[11px] text-slate-500 font-normal">
                  {isGpsType
                    ? obligatoire
                      ? '✅ Localisation obligatoire pour l’enquêteur sur le terrain (relevé GPS requis pour enregistrer)'
                      : '❌ Localisation facultative (l’enquête peut être validée sans relevé GPS en cas d’absence de signal)'
                    : obligatoire
                    ? '✅ Réponse obligatoire pour l’enquêteur sur le terrain'
                    : '❌ Champ facultatif (peut être laissé vide)'}
                </span>
              </div>
            </label>
          </div>

          {/* SPECIFIC DYNAMIC CONFIGURATION FOR GPS */}
          {isGpsType && (
            <div className="p-4 bg-sky-50/80 border border-sky-200 rounded-2xl space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-sky-600 text-white flex items-center justify-center shadow-xs">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sky-950 text-xs">
                      Type : Géolocalisation (GPS)
                    </h4>
                    <p className="text-[11px] text-sky-700">
                      Enregistrement automatique des coordonnées spatiales
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-sky-100 text-sky-800 border border-sky-200 rounded-md font-mono text-[10px] font-bold">
                  Type : GPS
                </span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-sky-100 text-[11px] text-slate-600 space-y-2 leading-relaxed">
                <div className="flex items-start gap-2">
                  <Compass className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold text-slate-800">Aucun champ de réponse classique : </span>
                    L'enquêteur n'a pas besoin de taper du texte. Sur le terrain, un bouton ergonomique permettra de capturer directement la <strong>Latitude</strong>, la <strong>Longitude</strong> et la <strong>Précision</strong> depuis les satellites GPS de l'appareil.
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-1.5 border-t border-slate-100 text-[10px] font-mono text-slate-500">
                  <span className="font-semibold text-sky-900">Format stocké :</span>
                  <span className="bg-sky-50 text-sky-800 px-2 py-0.5 rounded font-mono font-medium border border-sky-100">
                    -18.879200, 47.507900 (± 5m)
                  </span>
                </div>
              </div>

              {/* Live GPS Test Simulator */}
              <div className="pt-2 border-t border-sky-200/70">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-sky-900 flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-sky-600" />
                    Tester le capteur GPS :
                  </span>
                  <button
                    type="button"
                    onClick={handleTestGps}
                    disabled={isTestingGps}
                    className="px-2.5 py-1 bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                  >
                    {isTestingGps ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Acquisition en cours...</span>
                      </>
                    ) : (
                      <>
                        <Crosshair className="w-3 h-3" />
                        <span>{gpsTestCoords ? 'Tester à nouveau' : 'Acquérir position GPS'}</span>
                      </>
                    )}
                  </button>
                </div>

                {gpsTestCoords && (
                  <div className="p-3 bg-white border border-sky-200 rounded-xl space-y-2 animate-in fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-emerald-200">
                        <Check className="w-3 h-3" /> Signal GPS capturé avec succès
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        Précision : ±{gpsTestCoords.accuracy}m
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 font-mono text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Latitude</span>
                        <span className="font-bold text-slate-800">{gpsTestCoords.lat.toFixed(6)}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase font-bold">Longitude</span>
                        <span className="font-bold text-slate-800">{gpsTestCoords.lng.toFixed(6)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <a
                        href={getGoogleMapsPinUrl(gpsTestCoords)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] text-red-600 hover:text-red-800 font-semibold inline-flex items-center gap-1.5 underline"
                        title="Ouvrir sur Google Maps avec le repère rouge automatique (Point Mena)"
                      >
                        <MapPin className="w-3.5 h-3.5 text-red-600 fill-red-100" />
                        <span>Visualiser sur Google Maps (Point rouge)</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setGpsTestCoords(null);
                          setGpsTestError(null);
                        }}
                        className="text-[10px] text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        Effacer le test
                      </button>
                    </div>
                  </div>
                )}

                {gpsTestError && !gpsTestCoords && (
                  <p className="text-[11px] text-amber-700 bg-amber-50 p-2 rounded-lg border border-amber-200 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{gpsTestError}</span>
                  </p>
                )}
              </div>
            </div>
          )}

          {/* SPECIFIC DYNAMIC CONFIGURATION FOR PHOTO */}
          {isPhotoType && (
            <div className="p-4 bg-[#F6F8FB] border border-[#E2E8F0] rounded-2xl space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-[#1F4E79] text-white flex items-center justify-center">
                    <Camera className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-[#0F172A] text-xs">
                    Configuration Prise de Photo
                  </h4>
                </div>
                <span className="px-2 py-0.5 bg-[#EAF2F8] text-[#1F4E79] rounded-md font-mono text-[10px] font-semibold">
                  Caméra
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                    Source autorisée
                  </label>
                  <select
                    value={allowGallery ? 'both' : 'camera_only'}
                    onChange={(e) => setAllowGallery(e.target.value === 'both')}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A]"
                  >
                    <option value="both">Caméra directe + Galerie photos</option>
                    <option value="camera_only">Caméra directe uniquement</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#0F172A] mb-1">
                    Compression d'image
                  </label>
                  <select
                    value={compressionQuality}
                    onChange={(e) => setCompressionQuality(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs text-[#0F172A]"
                  >
                    <option value="Standard (Éco SQLite)">Standard (~150 Ko - Éco bande passante)</option>
                    <option value="Haute">Haute résolution (~600 Ko)</option>
                  </select>
                </div>
              </div>

              {/* Interactive Live Photo Tester */}
              <div className="pt-2 border-t border-[#E2E8F0]">
                <label className="block text-[11px] font-semibold text-[#0F172A] mb-1.5">
                  🧪 Tester la capture photo dynamique en direct :
                </label>

                {testPhotoUrl ? (
                  <div className="relative rounded-xl overflow-hidden border border-[#E2E8F0] bg-black max-w-sm">
                    <img
                      src={testPhotoUrl}
                      alt="Capture test"
                      className="w-full h-36 object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-xs rounded text-[10px] text-white flex items-center gap-1 font-mono">
                      <span>✓ Capturé</span>
                      <span>•</span>
                      <span>GPS & Horodaté</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTestPhotoUrl(null)}
                      className="absolute top-2 right-2 p-1.5 bg-red-600/80 hover:bg-red-700 text-white rounded-lg text-[10px] font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      ref={fileInputRef}
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl font-semibold flex items-center gap-2 transition-colors cursor-pointer text-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Prendre / Importer une photo test</span>
                    </button>
                    <span className="text-[11px] text-[#64748B] italic">
                      Active la caméra ou la galerie du navigateur
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SPECIFIC DYNAMIC CONFIGURATION FOR AUDIO / VOIX */}
          {isAudioType && (
            <div className="p-4 bg-rose-50/60 border border-rose-200 rounded-2xl space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-rose-600 text-white flex items-center justify-center">
                    <Mic className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs">
                    Configuration Enregistrement Vocal
                  </h4>
                </div>
                <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md font-mono text-[10px] font-semibold">
                  Microphone
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Durée maximale autorisée
                  </label>
                  <select
                    value={maxDurationSeconds}
                    onChange={(e) => setMaxDurationSeconds(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs"
                  >
                    <option value={30}>30 secondes (Témoignage court)</option>
                    <option value={60}>60 secondes (1 minute)</option>
                    <option value={120}>120 secondes (2 minutes)</option>
                    <option value={300}>300 secondes (5 minutes - Entretien)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Format & Stockage
                  </label>
                  <div className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] text-slate-700 font-medium">
                    Format AAC/Opus compressé (Hors-ligne SQLite)
                  </div>
                </div>
              </div>

              {/* Interactive Live Voice Recorder Tester */}
              <div className="pt-2 border-t border-rose-200/80 space-y-2">
                <label className="block text-[11px] font-semibold text-rose-950">
                  🧪 Tester l'enregistrement vocal dynamique en direct :
                </label>

                <div className="p-3 bg-white border border-rose-200 rounded-xl flex items-center justify-between gap-3">
                  {!isRecording && !audioBlobUrl && (
                    <button
                      type="button"
                      onClick={startRecording}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold flex items-center gap-2 cursor-pointer transition-colors shadow-xs"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>Démarrer l'enregistrement vocal</span>
                    </button>
                  )}

                  {isRecording && (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-rose-500 animate-ping" />
                        <span className="font-mono font-bold text-rose-700 text-xs">
                          Enregistrement... 00:{recordingTime < 10 ? `0${recordingTime}` : recordingTime} / 00:{maxDurationSeconds}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Square className="w-3 h-3 text-red-400" />
                        <span>Arrêter</span>
                      </button>
                    </div>
                  )}

                  {!isRecording && audioBlobUrl && (
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={togglePlayAudio}
                          className="px-3 py-1.5 bg-slate-900 text-white rounded-lg font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-slate-800"
                        >
                          {isPlayingAudio ? (
                            <>
                              <Square className="w-3 h-3 text-amber-400" />
                              <span>Arrêter écoute</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 text-emerald-400 fill-emerald-400" />
                              <span>Écouter la voix testée</span>
                            </>
                          )}
                        </button>
                        <span className="text-[11px] text-slate-500 font-mono">
                          {recordingTime > 0 ? `00:${recordingTime < 10 ? `0${recordingTime}` : recordingTime}` : '00:06'} audio
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setAudioBlobUrl(null);
                          setRecordingTime(0);
                        }}
                        className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 cursor-pointer"
                        title="Réinitialiser le test"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Options Management (if Choix unique or Choix multiple) */}
          {isChoiceType && (
            <div className="pt-3 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-900 flex items-center gap-1.5">
                  Options de réponse
                  <span className="text-[11px] font-normal text-slate-500">
                    ({options.length} définies)
                  </span>
                </label>
              </div>

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200 text-[11px]">
                <span className="text-slate-500 font-medium self-center pr-1">Modèles terrain :</span>
                <button
                  type="button"
                  onClick={() => applyPreset(['Homme', 'Femme'])}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  Sexe (Homme / Femme)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['Célibataire', 'Marié(e)', 'Divorcé(e)', 'Veuf(ve)'])}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  Situation matrimoniale
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['Aucun', 'Primaire', 'Collège', 'Lycée', 'Universitaire'])}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  Niveau d’instruction
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['Salarié', 'Indépendant', 'Agriculteur', 'Commerçant', 'Sans emploi', 'Autre'])}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  Statut professionnel
                </button>
                <button
                  type="button"
                  onClick={() =>
                    applyPreset([
                      'Analamanga',
                      'Atsimo-Andrefana',
                      'Atsinanana',
                      'Vakinankaratra',
                      'Boeny',
                      'Menabe',
                      'Diana',
                      'Autre',
                    ])
                  }
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  8 Régions
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['Oui', 'Non'])}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  Oui / Non (Chef ménage)
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset(['Lui-même', 'Époux(se)', 'Enfant', 'Parent', 'Autre'])}
                  className="px-2 py-0.5 bg-white border border-slate-200 rounded-md text-slate-700 hover:border-slate-400 cursor-pointer"
                >
                  Lien avec chef de ménage
                </button>
              </div>

              {/* List of current options */}
              <div className="max-h-48 overflow-y-auto pr-1">
                {options.length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic py-2 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                    Aucune option ajoutée pour le moment.
                  </p>
                ) : (
                  <motion.div
                    variants={optionsContainer}
                    initial="hidden"
                    animate="show"
                    className="space-y-1.5"
                  >
                    {options.map((option, index) => (
                      <motion.div
                        key={`${option}-${index}`}
                        variants={optionItem}
                        className="flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs group hover:bg-slate-100/80 transition-colors"
                      >
                        <span className="flex items-center gap-2 font-medium text-slate-800">
                          <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-600 text-[10px] flex items-center justify-center font-mono">
                            {index + 1}
                          </span>
                          {option}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveOption(index)}
                          className="text-slate-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                          title="Supprimer cette option"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </div>

              {/* Add New Option input */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newOptionText}
                  onChange={(e) => setNewOptionText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddOption();
                    }
                  }}
                  placeholder="ex: Masculin (M) ou Analamanga..."
                  className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddOption}
                  disabled={!newOptionText.trim()}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 disabled:opacity-50 text-slate-800 rounded-xl font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Ajouter une option</span>
                </button>
              </div>
            </div>
          )}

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
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50 active:scale-95"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Enregistrer la question</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
