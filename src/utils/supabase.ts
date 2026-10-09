import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Default Supabase project containing the active database (enquetes, questionnaires, users, reponses)
export const DEFAULT_SUPABASE_URL = 'https://hcqhrzdskyzdqzdrhisc.supabase.co';
export const DEFAULT_SUPABASE_KEY =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  'sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e';

export const STORAGE_SUPABASE_URL_KEY = 'orion_supabase_url_custom';
export const STORAGE_SUPABASE_KEY_KEY = 'orion_supabase_key_custom';

/**
 * Sanitizes a URL input (adds https:// if missing, removes trailing slashes)
 */
export function sanitizeSupabaseUrl(url: string): string {
  let cleaned = (url || '').trim();
  if (!cleaned) return '';
  if (!cleaned.startsWith('http://') && !cleaned.startsWith('https://')) {
    cleaned = 'https://' + cleaned;
  }
  return cleaned.replace(/\/+$/, '');
}

/**
 * Retrieves the currently active Supabase configuration (localStorage custom or default)
 */
export function getActiveSupabaseConfig(): {
  url: string;
  key: string;
  isCustom: boolean;
  defaultUrl: string;
} {
  let url = DEFAULT_SUPABASE_URL;
  let key = DEFAULT_SUPABASE_KEY;
  let isCustom = false;

  if (typeof window !== 'undefined' && window.localStorage) {
    const customUrl = localStorage.getItem(STORAGE_SUPABASE_URL_KEY);
    const customKey = localStorage.getItem(STORAGE_SUPABASE_KEY_KEY);

    // If an invalid project domain was stored without its proper API key,
    // automatically discard it to preserve access to the real production database
    if (
      customUrl &&
      customUrl.includes('rgrrahhlvttqiqigankv') &&
      (!customKey || customKey === DEFAULT_SUPABASE_KEY || customKey.includes('9xsDUlHz9EkDtdbXqMAA7Q'))
    ) {
      localStorage.removeItem(STORAGE_SUPABASE_URL_KEY);
      localStorage.removeItem(STORAGE_SUPABASE_KEY_KEY);
      return { url: DEFAULT_SUPABASE_URL, key: DEFAULT_SUPABASE_KEY, isCustom: false, defaultUrl: DEFAULT_SUPABASE_URL };
    }

    if (customUrl && customUrl.trim()) {
      url = sanitizeSupabaseUrl(customUrl);
      isCustom = true;
    }
    if (customKey && customKey.trim()) {
      key = customKey.trim();
      isCustom = true;
    }
  } else if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) {
    url = sanitizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
  }

  return { url, key, isCustom, defaultUrl: DEFAULT_SUPABASE_URL };
}

// Active client instance
let activeClient: SupabaseClient = (() => {
  const config = getActiveSupabaseConfig();
  return createClient(config.url, config.key);
})();

/**
 * Saves a new Supabase domain & API key directly in application localStorage
 * and asynchronously persists them to the server database (data/supabase-config.json)
 * and remote Supabase table `supabase_settings`!
 */
export function saveSupabaseConfig(rawUrl: string, rawKey: string): { url: string; key: string } {
  const url = sanitizeSupabaseUrl(rawUrl) || DEFAULT_SUPABASE_URL;
  const key = (rawKey || '').trim() || DEFAULT_SUPABASE_KEY;

  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem(STORAGE_SUPABASE_URL_KEY, url);
    localStorage.setItem(STORAGE_SUPABASE_KEY_KEY, key);
  }

  activeClient = createClient(url, key);

  // Background persist to server database
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
    fetch('/api/supabase/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, key }),
    }).catch((err) => console.warn('[SUPABASE] Erreur sauvegarde serveur:', err));
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('orion-supabase-config-updated', { detail: { url, key } })
    );
  }

  return { url, key };
}

/**
 * Async version of saveSupabaseConfig that awaits server confirmation
 * and returns database persistence status.
 */
export async function saveSupabaseConfigAsync(
  rawUrl: string,
  rawKey: string
): Promise<{
  url: string;
  key: string;
  dbPersisted: boolean;
  supabaseSynced: boolean;
  message?: string;
}> {
  const url = sanitizeSupabaseUrl(rawUrl) || DEFAULT_SUPABASE_URL;
  const key = (rawKey || '').trim() || DEFAULT_SUPABASE_KEY;

  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.setItem(STORAGE_SUPABASE_URL_KEY, url);
    localStorage.setItem(STORAGE_SUPABASE_KEY_KEY, key);
  }

  activeClient = createClient(url, key);

  let dbPersisted = false;
  let supabaseSynced = false;
  let message = 'Configuration enregistrée.';

  try {
    const res = await fetch('/api/supabase/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, key }),
    });
    if (res.ok) {
      const json = await res.json();
      dbPersisted = Boolean(json.data?.dbPersisted);
      supabaseSynced = Boolean(json.data?.supabaseSynced);
      message = json.message || message;
    }
  } catch (err: any) {
    console.warn('[SUPABASE] Erreur appel API config:', err);
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('orion-supabase-config-updated', { detail: { url, key, dbPersisted, supabaseSynced } })
    );
  }

  return { url, key, dbPersisted, supabaseSynced, message };
}

/**
 * Resets the Supabase domain & key back to the default project
 * in localStorage and on the server database.
 */
export function resetSupabaseConfigToDefault(): { url: string; key: string } {
  if (typeof window !== 'undefined' && window.localStorage) {
    localStorage.removeItem(STORAGE_SUPABASE_URL_KEY);
    localStorage.removeItem(STORAGE_SUPABASE_KEY_KEY);
  }

  activeClient = createClient(DEFAULT_SUPABASE_URL, DEFAULT_SUPABASE_KEY);

  if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
    fetch('/api/supabase/reset', { method: 'POST' }).catch((err) =>
      console.warn('[SUPABASE] Erreur reset serveur:', err)
    );
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('orion-supabase-config-updated', {
        detail: { url: DEFAULT_SUPABASE_URL, key: DEFAULT_SUPABASE_KEY },
      })
    );
  }

  return { url: DEFAULT_SUPABASE_URL, key: DEFAULT_SUPABASE_KEY };
}

/**
 * Hydrates client config from the server database (data/supabase-config.json)
 * ensuring persistence across browser sessions, devices and reboots.
 */
export async function initSupabaseConfigFromServer(): Promise<void> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return;

  try {
    const res = await fetch('/api/supabase/config');
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data?.url) {
        const serverUrl = sanitizeSupabaseUrl(json.data.url);
        const serverKey = (json.data.key || '').trim() || DEFAULT_SUPABASE_KEY;

        const localUrl = localStorage.getItem(STORAGE_SUPABASE_URL_KEY);
        // If local is unset, or matches server, align with server
        if (!localUrl || localUrl !== serverUrl) {
          localStorage.setItem(STORAGE_SUPABASE_URL_KEY, serverUrl);
          localStorage.setItem(STORAGE_SUPABASE_KEY_KEY, serverKey);
          activeClient = createClient(serverUrl, serverKey);
          window.dispatchEvent(
            new CustomEvent('orion-supabase-config-updated', {
              detail: { url: serverUrl, key: serverKey },
            })
          );
        }
      }
    }
  } catch (err) {
    // Graceful fallback to existing config
  }
}

// Background auto-hydration on script evaluation
if (typeof window !== 'undefined') {
  initSupabaseConfigFromServer();
}


/**
 * Tests connectivity to the specified or active Supabase URL and API Key
 */
export async function testSupabaseConnection(
  testUrl?: string,
  testKey?: string
): Promise<{ success: boolean; message: string; latencyMs: number }> {
  const targetUrl = sanitizeSupabaseUrl(testUrl || getActiveSupabaseConfig().url);
  const targetKey = (testKey || getActiveSupabaseConfig().key).trim();
  const startTime = Date.now();

  try {
    const testClient = createClient(targetUrl, targetKey);

    // Timeout after 6 seconds
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('TIMEOUT')), 6000)
    );

    // Test connectivity by querying users table
    const queryPromise = (async () => {
      const res = await testClient.from('users').select('id_user').limit(1);
      return res;
    })();

    const result = await Promise.race([queryPromise, timeoutPromise]);
    const latencyMs = Date.now() - startTime;

    // Status 200: Successfully connected and table exists
    if (result.status === 200) {
      return {
        success: true,
        message: `Connexion au domaine Supabase établie avec succès (Base de données active - Latence : ${latencyMs} ms).`,
        latencyMs,
      };
    }

    // Status 404 / PGRST205: Connected with valid API key, but tables not yet created
    if (result.status === 404 || result.error?.code === 'PGRST205' || result.error?.code === '42P01') {
      return {
        success: true,
        message: `Connexion au domaine Supabase réussie (Clé API valide - Les tables n'ont pas encore été créées dans le SQL Editor).`,
        latencyMs,
      };
    }

    // Status 401: Invalid API Key
    if (result.status === 401 || result.error?.message?.toLowerCase().includes('api key')) {
      return {
        success: false,
        message: `Clé API invalide (Erreur HTTP 401). Cette clé n'appartient pas à ce projet Supabase. Veuillez copier la clé 'anon / public' depuis Supabase > Project Settings > API.`,
        latencyMs,
      };
    }

    // Other unexpected error
    return {
      success: false,
      message: `Erreur HTTP ${result.status} : ${result.error?.message || 'Réponse inattendue'}.`,
      latencyMs,
    };
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;
    if (err?.message === 'TIMEOUT') {
      return {
        success: false,
        message: 'Délai d\'attente dépassé (6 secondes). Veuillez vérifier votre connexion Internet et l\'URL du domaine.',
        latencyMs,
      };
    }
    return {
      success: false,
      message: `Impossible de joindre le domaine Supabase (${err?.message || 'Erreur réseau'}).`,
      latencyMs,
    };
  }
}

/**
 * Dynamic Proxy exporting `supabase` so all existing code calling `supabase.from(...)`
 * or `supabase.auth...` seamlessly uses the latest active client without restart!
 */
export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const value = (activeClient as any)[prop];
    if (typeof value === 'function') {
      return value.bind(activeClient);
    }
    return value;
  },
});
