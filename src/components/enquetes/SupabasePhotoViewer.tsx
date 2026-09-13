import React, { useState, useRef } from 'react';
import {
  Image as ImageIcon,
  ZoomIn,
  ZoomOut,
  Download,
  Upload,
  RefreshCw,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Smartphone,
} from 'lucide-react';
import { isLocalDevicePath, extractFileName, uploadMediaToSupabase, updateReponseMediaInSupabase } from '../../utils/mediaStorage';

interface SupabasePhotoViewerProps {
  photoUrl?: string | null;
  idEnquete?: number | string;
  idQuestion?: number;
  questionLibelle?: string;
  onPhotoUpdated?: (newUrl: string) => void;
  allowEdit?: boolean;
  compact?: boolean;
}

export const SupabasePhotoViewer: React.FC<SupabasePhotoViewerProps> = ({
  photoUrl,
  idEnquete,
  idQuestion,
  questionLibelle = 'Photographie de terrain',
  onPhotoUpdated,
  allowEdit = true,
  compact = false,
}) => {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [imageHasError, setImageHasError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isLocal = isLocalDevicePath(photoUrl);
  const fileName = extractFileName(photoUrl, 'photo_enquete.jpg');
  const isDataUrl = photoUrl?.startsWith('data:image');
  const isSupabaseStorage = photoUrl?.includes('supabase.co/storage');

  // Handle uploading / replacing image directly in Supabase
  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUpdateMessage({ type: 'error', text: 'Veuillez sélectionner un fichier image valide (JPG, PNG, WEBP).' });
      return;
    }

    setIsUpdating(true);
    setUpdateMessage(null);

    try {
      const uploadRes = await uploadMediaToSupabase(file, 'photo', file.name);
      if (uploadRes.url) {
        const numEnq = typeof idEnquete === 'string' ? parseInt(idEnquete, 10) : idEnquete;
        if (numEnq && idQuestion) {
          const dbRes = await updateReponseMediaInSupabase(numEnq, idQuestion, uploadRes.url);
          if (!dbRes.success) {
            console.warn('Database photo save warning:', dbRes.error);
          }
        }
        setImageHasError(false);
        if (onPhotoUpdated) {
          onPhotoUpdated(uploadRes.url);
        }
        setUpdateMessage({
          type: 'success',
          text: 'Photo enregistrée avec succès !',
        });
      } else {
        setUpdateMessage({
          type: 'error',
          text: uploadRes.error || 'Échec du téléversement de la photo.',
        });
      }
    } catch (err: any) {
      setUpdateMessage({
        type: 'error',
        text: err?.message || 'Erreur lors du traitement du fichier.',
      });
    } finally {
      setIsUpdating(false);
      e.target.value = '';
      setTimeout(() => setUpdateMessage(null), 5000);
    }
  };

  if (!photoUrl) {
    return (
      <div className="py-1 text-xs text-stone-400 font-serif italic flex items-center justify-between">
        <span>Aucune photo enregistrée</span>
        {allowEdit && idQuestion && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUpdating}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-stone-500 hover:text-stone-800 hover:bg-stone-100 rounded text-[11px] font-sans transition-colors cursor-pointer border border-stone-200"
          >
            {isUpdating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Upload className="w-3 h-3" />
            )}
            <span>Ajouter</span>
          </button>
        )}
        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileSelected}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <div className="mt-1 space-y-2">
      {/* Hidden file input */}
      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileSelected}
        className="hidden"
      />

      {isLocal || imageHasError ? (
        <div className="p-3 bg-stone-50 border border-stone-200/80 rounded-lg space-y-2 max-w-md">
          <div className="flex items-start gap-2 text-xs text-stone-600">
            <Smartphone className="w-4 h-4 text-stone-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-medium text-stone-700">Fichier local mobile</p>
              <p className="text-[11px] font-mono text-stone-400 break-all">{photoUrl}</p>
            </div>
          </div>
          {allowEdit && idQuestion && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUpdating}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer"
            >
              {isUpdating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              <span>Téléverser la photo</span>
            </button>
          )}
        </div>
      ) : (
        <div className="flex items-start gap-4">
          <div
            onClick={() => {
              setZoomScale(1);
              setIsLightboxOpen(true);
            }}
            className="relative group/img cursor-pointer overflow-hidden rounded-xl border border-stone-200 bg-stone-100 w-36 h-36 shrink-0 shadow-2xs"
          >
            <img
              src={photoUrl}
              alt={questionLibelle || 'Photo'}
              onError={() => setImageHasError(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover/img:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center">
              <ZoomIn className="w-5 h-5 text-white" />
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-stone-500 pt-1">
            <p className="font-serif font-semibold text-stone-800">Photographie de preuve</p>
            <p className="text-[11px] text-stone-400">Cliquez sur l'image pour agrandir</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={photoUrl}
                target="_blank"
                rel="noreferrer"
                download={`photo_enquete_${idEnquete || 'export'}.jpg`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Télécharger</span>
              </a>
              {allowEdit && idQuestion && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUpdating}
                  className="inline-flex items-center gap-1 text-[11px] text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Remplacer</span>
                </button>
              )}
            </div>

            {updateMessage && (
              <p
                className={`text-[11px] pt-1 ${
                  updateMessage.type === 'success' ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {updateMessage.text}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {isLightboxOpen && !isLocal && !imageHasError && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-xs"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Toolbar */}
            <div className="w-full flex items-center justify-between pb-3 text-white">
              <div className="flex items-center gap-2">
                <span className="font-serif font-bold text-sm">{questionLibelle}</span>
                <span className="text-xs text-white/60 font-mono">({fileName})</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomScale((s) => Math.max(0.5, s - 0.25))}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono text-white/80 px-1">{Math.round(zoomScale * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoomScale((s) => Math.min(3, s + 0.25))}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <a
                  href={photoUrl}
                  download={fileName}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  title="Télécharger"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsLightboxOpen(false)}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer ml-2"
                  title="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Image Container with zoom */}
            <div className="overflow-auto max-h-[80vh] flex items-center justify-center rounded-lg bg-black/40 p-2">
              <img
                src={photoUrl}
                alt={questionLibelle}
                style={{ transform: `scale(${zoomScale})`, transformOrigin: 'center center' }}
                className="max-w-full max-h-[75vh] object-contain transition-transform duration-150 rounded"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
