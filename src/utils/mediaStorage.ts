import { supabase } from './supabase';

/**
 * Compresses an image file/blob to an optimized JPEG data URL to ensure
 * minimal payload size and maximum reliability when persisting to Supabase.
 */
export async function compressImageFile(
  fileOrBlob: Blob | File,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxHeight) / height);
            maxHeight = height;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

/**
 * Converts any Blob (like an audio recording) to a base64 Data URL.
 */
export async function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(blob);
  });
}

/**
 * Uploads a photo or audio to Supabase.
 * First tries Supabase Storage buckets ('media', 'enquetes', 'public').
 * If the bucket is not available or restricted, it converts to an optimized
 * base64 Data URL so it is 100% saved into the Supabase PostgreSQL table (reponses.valeur).
 */
export async function uploadMediaToSupabase(
  fileOrBlob: Blob | File,
  type: 'photo' | 'audio',
  fileName?: string
): Promise<{ url: string; mode: 'bucket' | 'database'; error?: string }> {
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const ext = type === 'photo' ? 'jpg' : 'webm';
  const cleanName = fileName ? fileName.replace(/[^a-zA-Z0-9._-]/g, '') : `${type}_${timestamp}_${randomStr}.${ext}`;
  const filePath = `${type}s/${cleanName}`;

  // 1. Try uploading to Supabase Storage
  const candidateBuckets = ['media', 'enquetes', 'public', 'photos', 'audios'];
  for (const bucket of candidateBuckets) {
    try {
      const { data, error } = await supabase.storage.from(bucket).upload(filePath, fileOrBlob, {
        cacheControl: '3600',
        upsert: true,
      });

      if (!error && data) {
        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
        if (publicUrlData?.publicUrl) {
          return { url: publicUrlData.publicUrl, mode: 'bucket' };
        }
      }
    } catch {
      // Continue to next bucket or fallback
    }
  }

  // 2. Storage Bucket fallback: Convert to persistent Base64 Data URL
  // This stores the raw file directly in public.reponses.valeur (text column) in PostgreSQL.
  try {
    if (type === 'photo') {
      const compressedUrl = await compressImageFile(fileOrBlob);
      return { url: compressedUrl, mode: 'database' };
    } else {
      const audioUrl = await blobToDataUrl(fileOrBlob);
      return { url: audioUrl, mode: 'database' };
    }
  } catch (err: any) {
    return {
      url: '',
      mode: 'database',
      error: err?.message || 'Tsy nahomby ny fandraisana ny rakitra (Erreur de traitement média)',
    };
  }
}

/**
 * Detects if a string is a local device path (e.g. Android internal files storage path)
 */
export function isLocalDevicePath(value?: string | null): boolean {
  if (!value) return false;
  const val = value.trim();
  return (
    val.startsWith('/data/user/') ||
    val.startsWith('/storage/emulated/') ||
    val.startsWith('file:///') ||
    val.startsWith('/data/data/')
  );
}

/**
 * Extracts a clean filename from a URL or path
 */
export function extractFileName(pathOrUrl?: string | null, defaultName = 'fichier'): string {
  if (!pathOrUrl) return defaultName;
  if (pathOrUrl.startsWith('data:')) {
    if (pathOrUrl.startsWith('data:image/')) return 'photo_enquete.jpg';
    if (pathOrUrl.startsWith('data:audio/')) return 'enregistrement_vocal.wav';
    return defaultName;
  }
  const clean = pathOrUrl.split('?')[0];
  const parts = clean.split('/');
  return parts[parts.length - 1] || defaultName;
}

/**
 * Checks if a response value represents a photo/image
 */
export function isPhotoValue(value?: string | null, questionLibelle?: string, questionType?: string): boolean {
  if (!value && !questionLibelle && !questionType) return false;
  const val = (value || '').trim();
  const qUpper = (questionType || '').toUpperCase();
  const qLib = (questionLibelle || '').toLowerCase();

  if (qUpper === 'PHOTO' || qLib.includes('[photo]') || qLib.includes('maka sary')) return true;
  if (val.startsWith('data:image/')) return true;
  if (/\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(val)) return true;
  if (val.startsWith('http') && (val.includes('photo') || val.includes('image') || val.includes('supabase.co/storage/v1/object/public/photos') || val.includes('supabase.co/storage/v1/object/public/media'))) return true;
  if (qLib.includes('photo') || qLib.includes('sary') || qLib.includes('cliché')) {
    return Boolean(val);
  }
  return false;
}

/**
 * Checks if a response value represents a voice/audio note
 */
export function isAudioValue(value?: string | null, questionLibelle?: string, questionType?: string): boolean {
  if (!value && !questionLibelle && !questionType) return false;
  const val = (value || '').trim();
  const qUpper = (questionType || '').toUpperCase();
  const qLib = (questionLibelle || '').toLowerCase();

  if (qUpper === 'AUDIO' || qLib.includes('[audio]') || qLib.includes('maka feo')) return true;
  if (val.startsWith('data:audio/')) return true;
  if (/\.(webm|mp3|wav|ogg|m4a|aac|flac|3gp|opus)(\?.*)?$/i.test(val)) return true;
  if (val.startsWith('http') && (val.includes('audio') || val.includes('voice') || val.includes('supabase.co/storage/v1/object/public/audios'))) return true;
  if (qLib.includes('audio') || qLib.includes('voix') || qLib.includes('feo') || qLib.includes('vocal')) {
    return Boolean(val);
  }
  return false;
}

/**
 * Updates or inserts a media response directly into Supabase public.reponses table
 */
export async function updateReponseMediaInSupabase(
  idEnquete: number,
  idQuestion: number,
  mediaDataUrlOrUrl: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if reponse exists
    const { data: existing, error: searchErr } = await supabase
      .from('reponses')
      .select('id_reponse')
      .eq('id_enquete', idEnquete)
      .eq('id_question', idQuestion)
      .maybeSingle();

    if (searchErr) {
      console.warn('Search reponse warning:', searchErr);
    }

    if (existing?.id_reponse) {
      const { error: updErr } = await supabase
        .from('reponses')
        .update({
          valeur: mediaDataUrlOrUrl,
        })
        .eq('id_reponse', existing.id_reponse);

      if (updErr) throw updErr;
    } else {
      const { error: insErr } = await supabase
        .from('reponses')
        .insert({
          id_enquete: idEnquete,
          id_question: idQuestion,
          valeur: mediaDataUrlOrUrl,
        });

      if (insErr) throw insErr;
    }

    return { success: true };
  } catch (err: any) {
    console.error('updateReponseMediaInSupabase error:', err);
    return { success: false, error: err?.message || 'Erreur d’enregistrement dans Supabase' };
  }
}

