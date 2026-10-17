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
      let errorMsg = `Réponse vide du serveur (HTTP ${status})`;
      if (status === 405) {
        errorMsg = `Erreur HTTP 405 (Méthode non autorisée) : Le serveur web a rejeté la requête POST. En production, assurez-vous que le serveur Node.js est démarré (npm run start) et que votre proxy web (Nginx/Apache) redirige bien les requêtes '/api/*' vers le backend Node.js.`;
      } else if (status === 404) {
        errorMsg = `Erreur HTTP 404 : Route API introuvable sur le serveur.`;
      } else if (status === 502 || status === 503) {
        errorMsg = `Erreur HTTP ${status} : Le backend Node.js est injoignable ou arrêté.`;
      }
      return {
        ok,
        status,
        data: null,
        error: ok ? undefined : errorMsg,
        rawText: '',
      };
    }

    const trimmed = text.trim();
    // Detect if the server returned an HTML error page (e.g. 404/502 from proxy)
    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html') || trimmed.startsWith('<?xml')) {
      let htmlErr = `Réponse HTML inattendue du serveur (HTTP ${status})`;
      if (status === 405) {
        htmlErr = `Erreur HTTP 405 (Méthode non autorisée) : Le serveur web statique a retourné une page HTML au lieu de router la requête POST vers le backend Node.js.`;
      }
      return {
        ok: false,
        status,
        data: null,
        error: htmlErr,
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
