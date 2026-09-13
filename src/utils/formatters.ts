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
