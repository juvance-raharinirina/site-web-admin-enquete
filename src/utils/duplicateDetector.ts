import { Enquete } from '../types';

export interface DuplicateGroup {
  id: string;
  matchType: 'TELEPHONE' | 'NOM_REGION' | 'NOM_INVERSE' | 'NOM_QUESTIONNAIRE' | 'CODE';
  matchValue: string;
  reason: string;
  severity: 'CRITIQUE' | 'HAUTE' | 'MOYENNE';
  enquetes: Enquete[];
  enqueteIds: (string | number)[];
  count: number;
  primaryEnquete: Enquete;
  duplicateEnquetes: Enquete[];
}

export interface DuplicateDetectionResult {
  groups: DuplicateGroup[];
  totalDuplicateRecords: number;
  duplicateIdsSet: Set<string>;
  duplicateMap: Map<string, { reason: string; groupId: string; matchType: string }>;
}

/**
 * Normalizes phone numbers by stripping non-digit characters and standardizing Madagascar format.
 * Returns standard 9-digit suffix (e.g. 341234567) or 10-digit local (0341234567).
 */
export function normalizePhoneNumber(phone?: string | null): string {
  if (!phone) return '';
  let cleaned = phone.replace(/[^0-9]/g, '');
  if (cleaned.startsWith('261') && cleaned.length >= 11) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = cleaned.slice(1);
  }
  return cleaned; // Suffix of 9 digits e.g. 341234567
}

/**
 * Normalizes text for string comparisons (lower case, trim, accents removal, multiple spaces collapsed).
 */
export function normalizeText(str?: string | null): string {
  if (!str) return '';
  return str
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Normalizes and sorts word tokens in a name (handles "Rakoto Jean" vs "Jean Rakoto").
 */
export function normalizeSortedTokens(str?: string | null): string {
  if (!str) return '';
  const norm = normalizeText(str);
  const words = norm.split(' ').filter((w) => w.length >= 2).sort();
  return words.join(' ');
}

/**
 * Calculates a completeness / quality score for an enquête to suggest the best primary record.
 */
export function calculateEnqueteScore(enq: Enquete): number {
  let score = 0;
  if (enq.nom && enq.nom.trim().length > 1) score += 3;
  if (enq.prenom && enq.prenom.trim().length > 1) score += 3;
  if (enq.telephone && enq.telephone.trim().length > 6) score += 4;
  if (enq.age) score += 2;
  if (enq.sexe) score += 2;
  if (enq.region) score += 2;
  if (enq.commune) score += 2;
  if (enq.latitude && enq.longitude) score += 3;
  if (enq.sync_status === 'SYNCHRONISEE') score += 10;
  if (Array.isArray(enq.reponses)) {
    const filledCount = enq.reponses.filter((r) => Boolean(r.valeur || r.id_option)).length;
    score += filledCount * 4;
  }
  return score;
}

/**
 * Runs multi-tiered real-time duplicate detection on the active enquetes list.
 */
export function detectDuplicates(
  enquetes: Enquete[],
  ignoredGroupIds: Set<string> = new Set()
): DuplicateDetectionResult {
  if (!Array.isArray(enquetes) || enquetes.length <= 1) {
    return {
      groups: [],
      totalDuplicateRecords: 0,
      duplicateIdsSet: new Set(),
      duplicateMap: new Map(),
    };
  }

  const phoneClusters = new Map<string, Enquete[]>();
  const nameRegionClusters = new Map<string, Enquete[]>();
  const sortedNameRegionClusters = new Map<string, Enquete[]>();
  const nameQstClusters = new Map<string, Enquete[]>();
  const codeClusters = new Map<string, Enquete[]>();

  for (const enq of enquetes) {
    const rawId = enq.id_enquete || enq.id || enq.code_unique;
    if (!rawId) continue;

    // 1. Phone number clustering (9-digit normalized suffix)
    const cleanPhone = normalizePhoneNumber(enq.telephone);
    if (cleanPhone.length >= 8) {
      const existing = phoneClusters.get(cleanPhone) || [];
      existing.push(enq);
      phoneClusters.set(cleanPhone, existing);
    }

    // 2. Name & Region clustering
    const normNom = normalizeText(enq.nom);
    const normPrenom = normalizeText(enq.prenom);
    const normRegion = normalizeText(enq.region);

    if (normNom.length >= 2 && normPrenom.length >= 2) {
      const fullName = `${normNom} ${normPrenom}`;

      if (normRegion.length >= 2) {
        const key = `${fullName}__${normRegion}`;
        const existing = nameRegionClusters.get(key) || [];
        existing.push(enq);
        nameRegionClusters.set(key, existing);

        // Sorted tokens for inverted names (e.g. "Rasoa Marie" vs "Marie Rasoa")
        const sortedTokens = normalizeSortedTokens(`${enq.nom || ''} ${enq.prenom || ''}`);
        if (sortedTokens.length >= 4) {
          const sortedKey = `${sortedTokens}__${normRegion}`;
          const existingSorted = sortedNameRegionClusters.get(sortedKey) || [];
          existingSorted.push(enq);
          sortedNameRegionClusters.set(sortedKey, existingSorted);
        }
      }

      // 3. Name & Questionnaire clustering
      const qstId = enq.id_questionnaire || enq.questionnaires?.id_questionnaire || 0;
      if (qstId) {
        const key = `${fullName}__QST_${qstId}`;
        const existing = nameQstClusters.get(key) || [];
        existing.push(enq);
        nameQstClusters.set(key, existing);
      }
    }

    // 4. Code Unique clustering
    const code = normalizeText(enq.code_unique);
    if (code.length >= 4) {
      const existing = codeClusters.get(code) || [];
      existing.push(enq);
      codeClusters.set(code, existing);
    }
  }

  const groups: DuplicateGroup[] = [];
  const processedPairKeys = new Set<string>();

  // Helper to sort cluster enquetes: best quality score first (or newest)
  const sortCluster = (list: Enquete[]): Enquete[] => {
    return [...list].sort((a, b) => {
      const scoreA = calculateEnqueteScore(a);
      const scoreB = calculateEnqueteScore(b);
      if (scoreA !== scoreB) return scoreB - scoreA;
      const da = new Date(a.date_enquete || a.created_at || 0).getTime();
      const db = new Date(b.date_enquete || b.created_at || 0).getTime();
      return db - da;
    });
  };

  // Helper to verify if a cluster contains REAL duplicates (different code_uniques, or same questionnaire submitted twice)
  // Multi-questionnaires (e.g. Q1 and Q2) belonging to the same code_unique are NEVER considered duplicates!
  const isRealDuplicateCluster = (list: Enquete[]): boolean => {
    if (!list || list.length <= 1) return false;

    const distinctCodes = new Set<string>();
    list.forEach((e) => {
      const code = (e.code_unique || '').trim().toLowerCase();
      if (code) distinctCodes.add(code);
    });

    // If there are 2 or more DIFFERENT code_uniques in this cluster, it is a real duplicate across persons!
    if (distinctCodes.size > 1) {
      return true;
    }

    // If all items belong to the same code_unique (or code is missing):
    // Check if the EXACT SAME questionnaire is submitted more than once
    const qstCount = new Map<string | number, number>();
    for (const e of list) {
      const qKey = e.id_questionnaire || e.questionnaires?.id_questionnaire || e.questionnaire_titre || 'DEFAULT';
      const count = (qstCount.get(qKey) || 0) + 1;
      if (count > 1) {
        return true; // Duplicate submission for the same questionnaire
      }
      qstCount.set(qKey, count);
    }

    // If code is missing on all records and count > 1
    if (distinctCodes.size === 0 && list.length > 1) {
      return true;
    }

    // If they all share 1 code_unique and have DIFFERENT questionnaires (e.g. Q1, Q2) -> NOT a duplicate!
    return false;
  };

  // 1. Process Code Clusters (Critique) - Only flag if multiple submissions for the EXACT SAME questionnaire
  codeClusters.forEach((list, code) => {
    if (list.length > 1) {
      // Group by questionnaire within the code cluster
      const byQst = new Map<number | string, Enquete[]>();
      list.forEach((e) => {
        const qKey = e.id_questionnaire || e.questionnaires?.id_questionnaire || e.questionnaire_titre || 'DEFAULT';
        const curr = byQst.get(qKey) || [];
        curr.push(e);
        byQst.set(qKey, curr);
      });

      // Only flag if there are multiple submissions for the same questionnaire
      byQst.forEach((qList, qKey) => {
        if (qList.length > 1) {
          const groupId = `dup-code-${code}-qst-${qKey}`;
          if (ignoredGroupIds.has(groupId)) return;

          const groupIds = qList.map((e) => String(e.id_enquete || e.id || e.code_unique));
          const pairKey = [...groupIds].sort().join('___');
          if (processedPairKeys.has(pairKey)) return;
          processedPairKeys.add(pairKey);

          const sorted = sortCluster(qList);
          const qTitle = sorted[0].questionnaire_titre || `Questionnaire #${qKey}`;
          groups.push({
            id: groupId,
            matchType: 'CODE',
            matchValue: `${sorted[0].code_unique || code} (${qTitle})`,
            reason: `Même questionnaire (${qTitle}) soumis plusieurs fois pour le code unique ${sorted[0].code_unique || code}`,
            severity: 'CRITIQUE',
            enquetes: sorted,
            enqueteIds: groupIds,
            count: sorted.length,
            primaryEnquete: sorted[0],
            duplicateEnquetes: sorted.slice(1),
          });
        }
      });
    }
  });

  // 2. Process Phone clusters (Critique / Haute) - Ignore if same code_unique with different questionnaires
  phoneClusters.forEach((list, phone) => {
    if (list.length > 1 && isRealDuplicateCluster(list)) {
      const groupId = `dup-tel-${phone}`;
      if (ignoredGroupIds.has(groupId)) return;

      const groupIds = list.map((e) => String(e.id_enquete || e.id || e.code_unique));
      const pairKey = [...groupIds].sort().join('___');
      if (processedPairKeys.has(pairKey)) return;
      processedPairKeys.add(pairKey);

      const sorted = sortCluster(list);
      const displayPhone = list[0].telephone || `0${phone}`;

      groups.push({
        id: groupId,
        matchType: 'TELEPHONE',
        matchValue: displayPhone,
        reason: `Même numéro de téléphone (${displayPhone}) détecté sur plusieurs codes ou formulaires identiques`,
        severity: 'CRITIQUE',
        enquetes: sorted,
        enqueteIds: groupIds,
        count: sorted.length,
        primaryEnquete: sorted[0],
        duplicateEnquetes: sorted.slice(1),
      });
    }
  });

  // 3. Process Name + Region clusters - Ignore if same code_unique with different questionnaires
  nameRegionClusters.forEach((list, key) => {
    if (list.length > 1 && isRealDuplicateCluster(list)) {
      const [name, region] = key.split('__');
      const groupId = `dup-name-reg-${key.replace(/\s+/g, '-')}`;
      if (ignoredGroupIds.has(groupId)) return;

      const groupIds = list.map((e) => String(e.id_enquete || e.id || e.code_unique));
      const pairKey = [...groupIds].sort().join('___');
      if (processedPairKeys.has(pairKey)) return;
      processedPairKeys.add(pairKey);

      const sorted = sortCluster(list);
      const displayNom = `${list[0].nom || ''} ${list[0].prenom || ''}`.trim();
      const displayReg = list[0].region || region;

      groups.push({
        id: groupId,
        matchType: 'NOM_REGION',
        matchValue: `${displayNom} (${displayReg})`,
        reason: `Même identité répondant (${displayNom}) dans la région ${displayReg}`,
        severity: 'HAUTE',
        enquetes: sorted,
        enqueteIds: groupIds,
        count: sorted.length,
        primaryEnquete: sorted[0],
        duplicateEnquetes: sorted.slice(1),
      });
    }
  });

  // 4. Process Inverted Name tokens in same region - Ignore if same code_unique with different questionnaires
  sortedNameRegionClusters.forEach((list, key) => {
    if (list.length > 1 && isRealDuplicateCluster(list)) {
      const [tokens, region] = key.split('__');
      const groupId = `dup-name-inv-${key.replace(/\s+/g, '-')}`;
      if (ignoredGroupIds.has(groupId)) return;

      const groupIds = list.map((e) => String(e.id_enquete || e.id || e.code_unique));
      const pairKey = [...groupIds].sort().join('___');
      if (processedPairKeys.has(pairKey)) return;
      processedPairKeys.add(pairKey);

      const sorted = sortCluster(list);
      const namesList = list.map((e) => `${e.nom || ''} ${e.prenom || ''}`.trim()).join(' / ');

      groups.push({
        id: groupId,
        matchType: 'NOM_INVERSE',
        matchValue: `${namesList} (${list[0].region || region})`,
        reason: `Noms inversés ou similaires (${namesList}) dans la région ${list[0].region || region}`,
        severity: 'HAUTE',
        enquetes: sorted,
        enqueteIds: groupIds,
        count: sorted.length,
        primaryEnquete: sorted[0],
        duplicateEnquetes: sorted.slice(1),
      });
    }
  });

  // 5. Process Name + Questionnaire clusters - Ignore if same code_unique with different questionnaires
  nameQstClusters.forEach((list, key) => {
    if (list.length > 1 && isRealDuplicateCluster(list)) {
      const groupId = `dup-name-qst-${key.replace(/\s+/g, '-')}`;
      if (ignoredGroupIds.has(groupId)) return;

      const groupIds = list.map((e) => String(e.id_enquete || e.id || e.code_unique));
      const pairKey = [...groupIds].sort().join('___');
      if (processedPairKeys.has(pairKey)) return;
      processedPairKeys.add(pairKey);

      const sorted = sortCluster(list);
      const displayNom = `${list[0].nom || ''} ${list[0].prenom || ''}`.trim();
      const qstTitre = list[0].questionnaire_titre || list[0].questionnaires?.titre || 'Formulaire';

      groups.push({
        id: groupId,
        matchType: 'NOM_QUESTIONNAIRE',
        matchValue: `${displayNom} - ${qstTitre}`,
        reason: `Même répondant (${displayNom}) enregistré plusieurs fois sur "${qstTitre}"`,
        severity: 'MOYENNE',
        enquetes: sorted,
        enqueteIds: groupIds,
        count: sorted.length,
        primaryEnquete: sorted[0],
        duplicateEnquetes: sorted.slice(1),
      });
    }
  });

  // Calculate totals and quick lookup maps
  const duplicateIdsSet = new Set<string>();
  const duplicateMap = new Map<string, { reason: string; groupId: string; matchType: string }>();

  let totalDuplicateRecords = 0;

  for (const g of groups) {
    totalDuplicateRecords += g.duplicateEnquetes.length;
    for (const enq of g.enquetes) {
      const strId = String(enq.id_enquete || enq.id || enq.code_unique);
      duplicateIdsSet.add(strId);
      if (enq.id_enquete) duplicateIdsSet.add(String(enq.id_enquete));
      if (enq.code_unique) duplicateIdsSet.add(String(enq.code_unique));
      duplicateMap.set(strId, {
        reason: g.reason,
        groupId: g.id,
        matchType: g.matchType,
      });
    }
  }

  return {
    groups,
    totalDuplicateRecords,
    duplicateIdsSet,
    duplicateMap,
  };
}
