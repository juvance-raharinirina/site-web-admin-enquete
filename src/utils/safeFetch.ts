/**
 * Safe fetch & JSON parsing utilities to prevent
 * "Unexpected end of JSON input" and "Failed to execute 'json' on 'Response'" errors
 * in all production environments (proxies, CDN, serverless, static hosting).
 */

export interface SafeJsonResult<T = any> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  rawText?: string;
}

/**
 * Safely parses the JSON body of a Response.
 * Never throws "Unexpected end of JSON input" even if the body is empty, HTML, or interrupted.
 */
export async function safeResponseJson<T = any>(res: Response): Promise<SafeJsonResult<T>> {
  const status = res.status;
  const ok = res.ok;

  try {
    const text = await res.text();
    if (!text || text.trim().length === 0) {
      return {
        ok,
        status,
        data: null,
        error: ok ? undefined : `Réponse vide du serveur (HTTP ${status})`,
        rawText: '',
      };
    }

    const trimmed = text.trim();
    // Detect if the server returned an HTML error page (e.g. 404/502 from proxy)
    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || trimmed.startsWith('<?xml')) {
      return {
        ok: false,
        status,
        data: null,
        error: `Réponse HTML inattendue du serveur (HTTP ${status})`,
        rawText: trimmed.slice(0, 300),
      };
    }

    const parsed = JSON.parse(trimmed) as T;
    return {
      ok,
      status,
      data: parsed,
      rawText: trimmed,
    };
  } catch (err: any) {
    return {
      ok: false,
      status,
      data: null,
      error: err?.message || 'Erreur d’analyse de la réponse JSON',
    };
  }
}

/**
 * Safely performs a fetch request and returns a parsed JSON result without throwing unhandled exceptions.
 */
export async function safeFetchJson<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<SafeJsonResult<T>> {
  try {
    const res = await fetch(input, init);
    return await safeResponseJson<T>(res);
  } catch (networkErr: any) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: networkErr?.message || 'Erreur réseau ou connexion interrompue',
    };
  }
}
