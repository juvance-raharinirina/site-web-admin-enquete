import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  Image as ImageIcon,
  Mic,
  Square,
  Play,
  Pause,
  Trash2,
  RefreshCw,
  ZoomIn,
  CheckCircle2,
  Loader2,
  Upload,
  Volume2,
  AlertCircle,
  X,
} from 'lucide-react';
import { uploadMediaToSupabase, compressImageFile } from '../../utils/mediaStorage';

// ---------------------------------------------------------------------------
// 1. PHOTO CAPTURE COMPONENT (MAKA SARY)
// ---------------------------------------------------------------------------
interface PhotoCaptureFieldProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
}

export const PhotoCaptureField: React.FC<PhotoCaptureFieldProps> = ({
  value,
  onChange,
  label = 'Photo du terrain',
  required = false,
  disabled = false,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [storageMode, setStorageMode] = useState<'bucket' | 'database' | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Veuillez sélectionner un fichier image valide (JPG, PNG, WEBP).');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');

    try {
      const result = await uploadMediaToSupabase(file, 'photo', file.name);
      if (result.url) {
        onChange(result.url);
        setStorageMode(result.mode);
      } else if (result.error) {
        setErrorMessage(result.error);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Échec de la capture ou du téléversement de la photo');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
    // reset input so the same file can be selected again if needed
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled || isProcessing) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleRemove = () => {
    onChange('');
    setStorageMode(null);
    setErrorMessage('');
  };

  return (
    <div className="space-y-2">
      {/* Hidden file inputs: one with capture="environment" for live camera, one without for gallery */}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        ref={cameraInputRef}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled || isProcessing}
      />
      <input
        type="file"
        accept="image/*"
        ref={galleryInputRef}
        onChange={handleFileChange}
        className="hidden"
        disabled={disabled || isProcessing}
      />

      {/* When Photo is present */}
      {value ? (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Photo enregistrée</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {storageMode === 'bucket' ? 'Stockage Storage' : 'Stockage Base64'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-200/80 rounded-lg transition-colors cursor-pointer"
                title="Agrandir l'image"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                disabled={disabled || isProcessing}
                className="p-1.5 text-[#1F4E79] hover:text-[#163A5C] hover:bg-[#EAF2F8] rounded-lg transition-colors cursor-pointer"
                title="Changer la photo"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || isProcessing}
                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                title="Supprimer la photo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Photo Thumbnail */}
          <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-900 max-w-xs shadow-inner">
            <img
              src={value}
              alt={label}
              className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-200"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="px-3 py-1.5 bg-white/90 hover:bg-white text-slate-900 rounded-lg text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <ZoomIn className="w-3.5 h-3.5" />
                <span>Voir</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State: Action Buttons & Drag and Drop */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-4 transition-all text-center ${
            isDragging
              ? 'border-[#1F4E79] bg-[#EAF2F8]/50'
              : 'border-[#E2E8F0] bg-[#F6F8FB] hover:border-[#1F4E79]/40'
          }`}
        >
          {isProcessing ? (
            <div className="py-6 flex flex-col items-center justify-center gap-2 text-[#1F4E79]">
              <Loader2 className="w-7 h-7 animate-spin text-[#1F4E79]" />
              <span className="text-xs font-semibold">
                Téléversement de la photo en cours...
              </span>
              <span className="text-[11px] text-slate-500">
                Optimisation et enregistrement sécurisé
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {/* 1. Camera Button */}
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={disabled}
                  className="px-3.5 py-2.5 bg-[#1F4E79] hover:bg-[#163A5C] text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  <Camera className="w-4 h-4" />
                  <span>📸 Prendre une photo (Caméra)</span>
                </button>

                {/* 2. Gallery Button */}
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  disabled={disabled}
                  className="px-3.5 py-2.5 bg-white border border-[#E2E8F0] hover:bg-[#F6F8FB] text-[#0F172A] rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  <ImageIcon className="w-4 h-4 text-[#1F4E79]" />
                  <span>🖼️ Choisir une photo (Galerie)</span>
                </button>
              </div>

              <p className="text-[11px] text-[#64748B]">
                Ou glissez-déposez une image ici • JPG, PNG, WEBP
              </p>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Fullscreen Photo Preview Modal */}
      {isPreviewOpen &&
        value &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs animate-in fade-in"
            onClick={() => setIsPreviewOpen(false)}
          >
            <div
              className="relative max-w-2xl w-full max-h-[90dvh] bg-slate-900 rounded-2xl overflow-hidden shadow-2xl p-2 border border-slate-800 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0 flex items-center justify-between p-3 text-white border-b border-slate-800">
                <span className="text-xs font-bold flex items-center gap-2">
                  <Camera className="w-4 h-4 text-[#14B8A6]" />
                  <span>{label}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setIsPreviewOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-2 flex items-center justify-center bg-black/50 flex-1 min-h-0 overflow-hidden">
                <img
                  src={value}
                  alt={label}
                  className="max-h-[75dvh] w-auto object-contain rounded-lg"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// 2. AUDIO RECORDER COMPONENT (ENREGISTREMENT VOCAL)
// ---------------------------------------------------------------------------
interface AudioRecordingFieldProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
}

export const AudioRecordingField: React.FC<AudioRecordingFieldProps> = ({
  value,
  onChange,
  label = 'Enregistrement vocal / Déclaration',
  required = false,
  disabled = false,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [storageMode, setStorageMode] = useState<'bucket' | 'database' | null>(null);

  // Audio Playback states
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<any>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, []);

  // Update audio element when value changes
  useEffect(() => {
    if (!value) {
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const audio = new Audio(value);
    audioElementRef.current = audio;

    audio.onloadedmetadata = () => {
      setDuration(audio.duration || 0);
    };

    audio.ontimeupdate = () => {
      setCurrentTime(audio.currentTime);
    };

    audio.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.onerror = () => {
      setIsPlaying(false);
    };

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, [value]);

  const startRecording = async () => {
    if (disabled || isProcessing) return;
    setErrorMessage('');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMessage('La capture audio en direct n’est pas prise en charge sur cet appareil (getUserMedia indisponible).');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        setIsProcessing(true);
        stream.getTracks().forEach((track) => track.stop());

        try {
          const mimeType = recorder.mimeType || 'audio/webm';
          const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });

          const result = await uploadMediaToSupabase(
            audioBlob,
            'audio',
            `voix_${Date.now()}.${mimeType.includes('mp4') ? 'm4a' : 'webm'}`
          );

          if (result.url) {
            onChange(result.url);
            setStorageMode(result.mode);
          } else if (result.error) {
            setErrorMessage(result.error);
          }
        } catch (err: any) {
          setErrorMessage(err?.message || 'Échec de la sauvegarde audio.');
        } finally {
          setIsProcessing(false);
        }
      };

      recorder.start(250); // collect in 250ms chunks
      setIsRecording(true);
      setRecordingSeconds(0);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      setErrorMessage(
        'Impossible d’accéder au microphone : veuillez autoriser l’accès au micro dans votre navigateur.'
      );
    }
  };

  const stopRecording = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const togglePlayback = () => {
    if (!audioElementRef.current) return;

    if (isPlaying) {
      audioElementRef.current.pause();
      setIsPlaying(false);
    } else {
      audioElementRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => {
        console.error('Audio play error:', err);
      });
    }
  };

  const handleAudioFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setErrorMessage('');

    try {
      const result = await uploadMediaToSupabase(file, 'audio', file.name);
      if (result.url) {
        onChange(result.url);
        setStorageMode(result.mode);
      } else if (result.error) {
        setErrorMessage(result.error);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Échec du téléversement du fichier audio.');
    } finally {
      setIsProcessing(false);
    }

    e.target.value = '';
  };

  const handleRemove = () => {
    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }
    onChange('');
    setStorageMode(null);
    setErrorMessage('');
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = Math.floor(totalSeconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="space-y-2">
      <input
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.webm,.m4a"
        ref={audioFileInputRef}
        onChange={handleAudioFileSelect}
        className="hidden"
        disabled={disabled || isProcessing}
      />

      {/* 1. STATE: RECORDING IN PROGRESS */}
      {isRecording ? (
        <div className="p-3.5 bg-rose-50 border-2 border-rose-300 rounded-xl flex items-center justify-between gap-3 shadow-inner">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center">
              <span className="w-3.5 h-3.5 rounded-full bg-rose-600 animate-ping absolute" />
              <span className="w-3 h-3 rounded-full bg-rose-600 relative" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-rose-900">
                  Enregistrement en cours...
                </span>
                <span className="font-mono text-xs font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md">
                  {formatTimer(recordingSeconds)}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-1">
                <span className="w-1 h-3 bg-rose-400 animate-pulse rounded-full" />
                <span className="w-1 h-5 bg-rose-600 animate-bounce rounded-full" />
                <span className="w-1 h-2 bg-rose-500 animate-pulse rounded-full" />
                <span className="w-1 h-4 bg-rose-700 animate-bounce rounded-full" />
                <span className="w-1 h-3 bg-rose-500 animate-pulse rounded-full" />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={stopRecording}
            className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95 transition-all"
          >
            <Square className="w-3.5 h-3.5 fill-white" />
            <span>Arrêter</span>
          </button>
        </div>
      ) : value ? (
        /* 2. STATE: AUDIO RECORDED / STORED */
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Audio enregistré</span>
              </span>
              <span className="text-[10px] font-mono text-slate-500">
                {storageMode === 'bucket' ? 'Stockage Audio' : 'Audio Base64'}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={startRecording}
                disabled={disabled || isProcessing}
                className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                title="Réenregistrer"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={disabled || isProcessing}
                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                title="Supprimer l'audio"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Built-in Audio Player Controls */}
          <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={togglePlayback}
              className="w-8 h-8 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0 shadow-xs"
              title={isPlaying ? 'Pause' : 'Lecture'}
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5 fill-white" />
              )}
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 mb-1">
                <span>{formatTimer(currentTime)}</span>
                <span>{formatTimer(duration || 0)}</span>
              </div>
              <div
                className="h-1.5 bg-slate-100 rounded-full overflow-hidden cursor-pointer"
                onClick={(e) => {
                  if (!audioElementRef.current || !duration) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickPos = (e.clientX - rect.left) / rect.width;
                  audioElementRef.current.currentTime = clickPos * duration;
                }}
              >
                <div
                  className="h-full bg-rose-600 rounded-full transition-all duration-100"
                  style={{
                    width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <Volume2 className="w-4 h-4 text-slate-400 shrink-0" />
          </div>
        </div>
      ) : (
        /* 3. STATE: IDLE - RECORD OR UPLOAD */
        <div className="border border-dashed border-slate-300 bg-slate-50/60 rounded-xl p-3.5 text-center">
          {isProcessing ? (
            <div className="py-4 flex flex-col items-center justify-center gap-2 text-rose-700">
              <Loader2 className="w-6 h-6 animate-spin text-rose-600" />
              <span className="text-xs font-semibold">
                Téléversement de l'audio en cours...
              </span>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={startRecording}
                  disabled={disabled}
                  className="px-3.5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-xs cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  <Mic className="w-4 h-4" />
                  <span>🎙️ Enregistrer la voix (Micro)</span>
                </button>

                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  disabled={disabled}
                  className="px-3.5 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 shadow-2xs cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                >
                  <Upload className="w-4 h-4 text-rose-600" />
                  <span>📁 Fichier audio (MP3, WAV)</span>
                </button>
              </div>

              <p className="text-[11px] text-slate-400">
                Parlez directement dans votre micro ou importez un fichier audio existant
              </p>
            </div>
          )}
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-1.5 text-xs text-red-600 font-medium">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
