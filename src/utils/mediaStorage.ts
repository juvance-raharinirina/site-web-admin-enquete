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
 * Checks if a response value represents a photo/image
 */
export function isPhotoValue(value?: string | null, questionLibelle?: string): boolean {
  if (!value) return false;
  const val = value.trim();
  if (val.startsWith('data:image/')) return true;
  if (val.startsWith('http') && (val.includes('photo') || val.includes('image') || /\.(jpg|jpeg|png|webp|gif)/i.test(val))) return true;
  if (questionLibelle) {
    const q = questionLibelle.toLowerCase();
    if ((q.includes('photo') || q.includes('sary') || q.includes('cliché')) && (val.startsWith('http') || val.startsWith('data:'))) return true;
  }
  return false;
}

/**
 * Checks if a response value represents a voice/audio note
 */
export function isAudioValue(value?: string | null, questionLibelle?: string): boolean {
  if (!value) return false;
  const val = value.trim();
  if (val.startsWith('data:audio/')) return true;
  if (val.startsWith('http') && (val.includes('audio') || val.includes('voice') || /\.(webm|mp3|wav|ogg|m4a)/i.test(val))) return true;
  if (questionLibelle) {
    const q = questionLibelle.toLowerCase();
    if ((q.includes('audio') || q.includes('voix') || q.includes('feo')) && (val.startsWith('http') || val.startsWith('data:'))) return true;
  }
  return false;
}
