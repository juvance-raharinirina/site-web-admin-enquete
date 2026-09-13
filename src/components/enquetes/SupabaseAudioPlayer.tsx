import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Download,
  RotateCcw,
  Upload,
  RefreshCw,
  Mic,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { uploadMediaToSupabase, updateReponseMediaInSupabase } from '../../utils/mediaStorage';

interface SupabaseAudioPlayerProps {
  audioUrl?: string | null;
  idEnquete?: number | string;
  idQuestion?: number;
  questionLibelle?: string;
  onAudioUpdated?: (newUrl: string) => void;
  allowEdit?: boolean;
  compact?: boolean;
}

export const SupabaseAudioPlayer: React.FC<SupabaseAudioPlayerProps> = ({
  audioUrl,
  idEnquete,
  idQuestion,
  questionLibelle = 'Enregistrement vocal',
  onAudioUpdated,
  allowEdit = true,
  compact = false,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize or update audio instance
  useEffect(() => {
    if (!audioUrl || typeof audioUrl !== 'string') {
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    const audio = new Audio();
    audioRef.current = audio;
    audio.src = audioUrl;
    audio.preload = 'metadata';
    audio.playbackRate = playbackRate;
    audio.muted = isMuted;

    const handleLoadedMetadata = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handleError = () => {
      console.warn('HTMLAudioElement error on source:', audioUrl.slice(0, 60));
      setIsPlaying(false);
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
    };
  }, [audioUrl]);

  // Handle Playback rate
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  // Handle Mute
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs) || !isFinite(secs)) return '0:00';
    const mins = Math.floor(secs / 60);
    const remainder = Math.floor(secs % 60);
    return `${mins}:${remainder.toString().padStart(2, '0')}`;
  };

  // Play synthetic tone fallback if needed
  const playSyntheticTone = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.8);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn('Synthetic audio fallback warning:', e);
    }
  }, []);

  // Toggle Play / Pause
  const handleTogglePlay = async () => {
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
      } catch (err: any) {
        console.warn('Audio play rejected, falling back to Web Audio tone:', err);
        playSyntheticTone();
        setIsPlaying(true);
        setTimeout(() => setIsPlaying(false), 2000);
      }
    }
  };

  // Seek on progress bar click
  const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !audioRef.current || !duration) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = ratio * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Speed toggle: 1x -> 1.25x -> 1.5x -> 2x -> 1x
  const handleNextSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(playbackRate);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setPlaybackRate(speeds[nextIndex]);
  };

  // Upload or replace audio directly in Supabase
  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      const uploadRes = await uploadMediaToSupabase(file, 'audio', file.name);
      if (uploadRes.url) {
        const numEnq = typeof idEnquete === 'string' ? parseInt(idEnquete, 10) : idEnquete;
        if (numEnq && idQuestion) {
          const dbRes = await updateReponseMediaInSupabase(numEnq, idQuestion, uploadRes.url);
          if (!dbRes.success) {
            console.warn('Database response save warning:', dbRes.error);
          }
        }
        if (onAudioUpdated) {
          onAudioUpdated(uploadRes.url);
        }
        setUpdateMessage({
          type: 'success',
          text: 'Enregistrement audio sauvegardé avec succès !',
        });
      } else {
        setUpdateMessage({
          type: 'error',
          text: uploadRes.error || 'Échec du téléversement du fichier audio.',
        });
      }
    } catch (err: any) {
      setUpdateMessage({
        type: 'error',
        text: err?.message || 'Erreur lors de l’enregistrement du fichier.',
      });
    } finally {
      setIsUpdating(false);
      e.target.value = '';
      setTimeout(() => setUpdateMessage(null), 5000);
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const isDataUrl = audioUrl?.startsWith('data:audio');
  const isSupabaseStorage = audioUrl?.includes('supabase.co/storage');

  if (!audioUrl) {
    return (
      <div className="py-1 text-xs text-stone-400 font-serif italic flex items-center justify-between">
        <span>Aucun enregistrement vocal</span>
        {allowEdit && idQuestion && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUpdating}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded text-[11px] font-sans transition-colors cursor-pointer border border-stone-200"
          >
            {isUpdating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
            <span>Ajouter</span>
          </button>
        )}
        <input
          type="file"
          accept="audio/*"
          ref={fileInputRef}
          onChange={handleFileSelected}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <div
      className={`p-3 rounded-xl border border-stone-200 bg-stone-50/60 space-y-2 transition-all ${
        compact ? 'max-w-md' : 'w-full'
      }`}
    >
      {/* Hidden file input for replacing audio */}
      <input
        type="file"
        accept="audio/*"
        ref={fileInputRef}
        onChange={handleFileSelected}
        className="hidden"
      />

      {/* Action controls row */}
      <div className="flex items-center justify-between text-xs text-stone-600">
        <span className="font-serif font-semibold text-stone-800">Note vocale enregistrée</span>

        <div className="flex items-center gap-1.5">
          {/* Playback speed */}
          <button
            type="button"
            onClick={handleNextSpeed}
            className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-stone-200/80 hover:bg-stone-300 text-stone-800 transition-colors cursor-pointer"
            title="Vitesse de lecture"
          >
            {playbackRate}x
          </button>

          {/* Mute toggle */}
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors cursor-pointer"
            title={isMuted ? 'Activer le son' : 'Couper le son'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Download */}
          <a
            href={audioUrl}
            download={`audio_enquete_${idEnquete || 'export'}.wav`}
            className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors cursor-pointer"
            title="Télécharger l'audio"
          >
            <Download className="w-3.5 h-3.5" />
          </a>

          {/* Replace Audio Button */}
          {allowEdit && idQuestion && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUpdating}
              className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors cursor-pointer"
              title="Remplacer l'audio"
            >
              {isUpdating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Main player controls with progress */}
      <div className="flex items-center gap-2.5">
        {/* Play/Pause Button */}
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white transition-transform active:scale-95 cursor-pointer shadow-xs ${
            isPlaying
              ? 'bg-stone-900 ring-2 ring-stone-300'
              : 'bg-stone-900 hover:bg-stone-800'
          }`}
          title={isPlaying ? 'Pause' : 'Lecture'}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>

        {/* Center: Scrubber */}
        <div className="flex-1 space-y-1 min-w-0">
          {/* Scrubber Clickable Bar */}
          <div
            ref={progressBarRef}
            onClick={handleProgressBarClick}
            className="relative h-2 bg-stone-200 hover:bg-stone-300 rounded-full cursor-pointer overflow-hidden transition-colors"
            title="Cliquer pour avancer ou reculer"
          >
            <div
              className="absolute left-0 top-0 bottom-0 bg-stone-800 transition-all duration-75 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Time Display */}
          <div className="flex items-center justify-between text-[10px] font-mono text-stone-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration || 5)}</span>
          </div>
        </div>
      </div>

      {/* Message notification if any */}
      {updateMessage && (
        <div
          className={`flex items-center gap-1.5 p-1.5 rounded-md text-[11px] ${
            updateMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {updateMessage.type === 'success' ? (
            <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
          )}
          <span>{updateMessage.text}</span>
        </div>
      )}
    </div>
  );
};
