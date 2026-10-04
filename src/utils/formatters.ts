/**
 * Utility functions for formatting names, labels, and display fields.
 */

/**
 * Formats a respondent's identity cleanly as "Jean Rakoto" (Prénom & Nom),
 * eliminating any duplicated first name or repeated words between nom and prenom.
 *
 * Examples:
 * - formatRespondentName("Rakoto", "Jean") -> "Jean Rakoto"
 * - formatRespondentName("Jean Rakoto", "Jean") -> "Jean Rakoto"
 * - formatRespondentName("Rakoto Jean", "Jean") -> "Jean Rakoto"
 * - formatRespondentName("Jean", "Jean") -> "Jean"
 * - formatRespondentName("Jean Rakoto", "") -> "Jean Rakoto"
 */
export function formatRespondentName(nom?: string | null, prenom?: string | null): string {
  const rawNom = (nom || '').trim();
  const rawPrenom = (prenom || '').trim();

  // If both empty or dashes
  if ((!rawNom || rawNom === '—') && (!rawPrenom || rawPrenom === '—')) {
    return '—';
  }

  // If only nom or only prenom
  if (!rawPrenom || rawPrenom === '—') return rawNom;
  if (!rawNom || rawNom === '—') return rawPrenom;

  // Split both strings into individual tokens (words)
  const prenomTokens = rawPrenom.split(/\s+/).filter(Boolean);
  const nomTokens = rawNom.split(/\s+/).filter(Boolean);

  const seenLower = new Set<string>();
  const finalTokens: string[] = [];

  // 1. Add prenom tokens first (e.g., "Jean")
  for (const token of prenomTokens) {
    const low = token.toLowerCase();
    if (!seenLower.has(low)) {
      seenLower.add(low);
      finalTokens.push(token);
    }
  }

  // 2. Add nom tokens next (e.g., "Rakoto"), skipping any duplicate prenom words
  for (const token of nomTokens) {
    const low = token.toLowerCase();
    if (!seenLower.has(low)) {
      seenLower.add(low);
      finalTokens.push(token);
    }
  }

  if (finalTokens.length === 0) return '—';
  return finalTokens.join(' ');
}

/**
 * Formats an ISO date string into a relative time string (e.g. "2 min", "15 min", "1 h", "Hier").
 */
export function formatRelativeTime(dateString?: string | null): string {
  if (!dateString) return '2 min';
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();

  if (isNaN(diffInMs)) return '2 min';
  if (diffInMs < 0) return 'À l’instant';

  const diffInSeconds = Math.floor(diffInMs / 1000);
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);

  if (diffInMinutes < 1) return 'À l’instant';
  if (diffInMinutes < 60) return `${diffInMinutes} min`;
  if (diffInHours < 24) return `${diffInHours} h`;
  if (diffInDays === 1) return 'Hier';
  if (diffInDays < 7) return `${diffInDays} j`;

  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

/**
 * Cleans a response value by stripping unnecessary prefixes such as "Autre:", "Autre :", "Autre -", "Autre –".
 * For example:
 * - "Autre: betafo2" -> "betafo2"
 * - "Autre : betafo2" -> "betafo2"
 * - "Autre - betafo2" -> "betafo2"
 * - "Autre: Betafo" -> "Betafo"
 * - "Autre" -> "Autre"
 */
export function cleanResponseValue(val: string | undefined | null): string {
  if (!val) return '';
  const trimmed = String(val).trim();
  if (!trimmed) return '';

  // Strip "Autre:", "Autre :", "Autre -", "Autre –", "autre:", "AUTRE -", "Autre: "
  const stripped = trimmed.replace(/^autre\s*[:\-–]\s*/i, '').trim();

  if (stripped.length > 0) {
    return stripped;
  }

  if (/^autre\s*[:\-–]?$/i.test(trimmed)) {
    return 'Autre';
  }

  return trimmed;
}
