/**
 * Utility functions for formatting names, labels, and display fields.
 */

/**
 * Formats a respondent's identity cleanly with NOM FIRST in UPPERCASE,
 * followed by Prénom in proper case (e.g., "RASOANANDRASA Sandra"),
 * eliminating any duplicated tokens between nom and prenom.
 *
 * Examples:
 * - formatRespondentName("RASOANANDRASA", "Sandra") -> "RASOANANDRASA Sandra"
 * - formatRespondentName("Rakoto", "Jean") -> "RAKOTO Jean"
 * - formatRespondentName("Rakoto Jean", "Jean") -> "RAKOTO Jean"
 * - formatRespondentName("Sandra", "Sandra") -> "SANDRA"
 * - formatRespondentName("rasoanandrasa", "sandra") -> "RASOANANDRASA Sandra"
 * - formatRespondentName("RASOANANDRASA", "") -> "RASOANANDRASA"
 */
export function formatRespondentName(nom?: string | null, prenom?: string | null): string {
  const rawNom = cleanResponseValue(nom);
  const rawPrenom = cleanResponseValue(prenom);

  // If both empty or dashes
  if ((!rawNom || rawNom === '—') && (!rawPrenom || rawPrenom === '—')) {
    return '—';
  }

  const capitalizeWord = (w: string) => {
    if (!w) return '';
    return w
      .split('-')
      .map((part) => (part.length > 0 ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ''))
      .join('-');
  };

  // If only nom or only prenom
  if (!rawPrenom || rawPrenom === '—') {
    return rawNom
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.toUpperCase())
      .join(' ');
  }
  if (!rawNom || rawNom === '—') {
    return rawPrenom
      .split(/\s+/)
      .filter(Boolean)
      .map(capitalizeWord)
      .join(' ');
  }

  const nomTokens = rawNom.split(/\s+/).filter(Boolean);
  const prenomTokens = rawPrenom.split(/\s+/).filter(Boolean);

  const seenLower = new Set<string>();
  const finalTokens: string[] = [];

  // 1. Add NOM tokens FIRST in UPPERCASE (e.g., "RASOANANDRASA")
  for (const token of nomTokens) {
    const low = token.toLowerCase();
    const isAlsoInPrenom = prenomTokens.some((pt) => pt.toLowerCase() === low);

    // If token is also in prenom and nom has multiple tokens, leave it to be formatted as prenom
    if (!isAlsoInPrenom && !seenLower.has(low)) {
      seenLower.add(low);
      finalTokens.push(token.toUpperCase());
    } else if (isAlsoInPrenom && nomTokens.length === 1 && !seenLower.has(low)) {
      seenLower.add(low);
      finalTokens.push(token.toUpperCase());
    }
  }

  // 2. Add PRENOM tokens AFTER in Title Case (e.g., "Sandra")
  for (const token of prenomTokens) {
    const low = token.toLowerCase();
    if (!seenLower.has(low)) {
      seenLower.add(low);
      finalTokens.push(capitalizeWord(token));
    }
  }

  if (finalTokens.length === 0) {
    for (const token of nomTokens) {
      finalTokens.push(token.toUpperCase());
    }
  }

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
 * Cleans a response value so that "Autre :" or "Autre:" is NEVER displayed.
 * Examples:
 * - "Autre : betafo2" -> "betafo2"
 * - "Autre: betafo2" -> "betafo2"
 * - "Autre - betafo2" -> "betafo2"
 * - "Autre : Betafo" -> "Betafo"
 * - "Autre :" -> ""
 * - "Autre:" -> ""
 * - "Autre" -> ""
 * - "Salarié, Autre : Commerçant" -> "Salarié, Commerçant"
 */
export function cleanResponseValue(val: string | undefined | null): string {
  if (!val) return '';
  let str = String(val).trim();
  if (!str) return '';

  // If it's literally "Autre", "Autre :", "Autre:", "Autre -", "Autre –" with no other content, hide it completely
  if (/^autre\s*[:\-–]?\s*$/i.test(str)) {
    return '';
  }

  // Strip leading "Autre :", "Autre:", "Autre -", "Autre –"
  str = str.replace(/^autre\s*[:\-–]\s*/i, '').trim();

  // Strip occurrences inside lists: e.g. "Salarié, Autre : Commerçant" -> "Salarié, Commerçant"
  str = str.replace(/(^|,\s*|\/\s*|;\s*)autre\s*[:\-–]\s*/gi, '$1').trim();

  // If after stripping it became empty or just punctuation
  if (/^[:\-–\s]*$/.test(str)) {
    return '';
  }

  return str;
}
