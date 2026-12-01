import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ClipboardList,
  Calendar,
  Cloud,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Edit2,
  Trash2,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Copy,
  Loader2,
  Search,
  RefreshCw,
  Users,
  UserCheck,
  CheckCheck,
  Clock,
  MapPin,
  Database,
  Filter,
  Check,
  X,
  Radio,
  Home,
  ArrowUpRight,
  BarChart3,
  FileText,
  Zap,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Sparkline, RegionDonutChart, EvolutionLineChart, getRegionTheme } from './Charts';
import { Enquete } from '../../types';
import { formatRespondentName } from '../../utils/formatters';
import { ActionMenu } from '../common/ActionMenu';
import { DeleteEnqueteModal } from '../enquetes/DeleteEnqueteModal';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { ExpandableSearchInput } from '../common/ExpandableSearchInput';
import { UrgentAnnonceBanner } from '../annonces/UrgentAnnonceBanner';
import {
  dashboardContainerVariants,
  progressiveSectionVariants,
  staggeredContainer,
  staggeredRowItem,
  staggeredCardItem,
} from '../../utils/motionVariants';

const AVATAR_PALETTES = [
  { bg: 'bg-blue-100 dark:bg-blue-950/60', text: 'text-blue-700 dark:text-blue-300', ring: 'ring-blue-300/80 dark:ring-blue-800' },
  { bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-emerald-700 dark:text-emerald-300', ring: 'ring-emerald-300/80 dark:ring-emerald-800' },
  { bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-800 dark:text-amber-300', ring: 'ring-amber-300/80 dark:ring-amber-800' },
  { bg: 'bg-purple-100 dark:bg-purple-950/60', text: 'text-purple-700 dark:text-purple-300', ring: 'ring-purple-300/80 dark:ring-purple-800' },
  { bg: 'bg-rose-100 dark:bg-rose-950/60', text: 'text-rose-700 dark:text-rose-300', ring: 'ring-rose-300/80 dark:ring-rose-800' },
  { bg: 'bg-teal-100 dark:bg-teal-950/60', text: 'text-teal-700 dark:text-teal-300', ring: 'ring-teal-300/80 dark:ring-teal-800' },
  { bg: 'bg-indigo-100 dark:bg-indigo-950/60', text: 'text-indigo-700 dark:text-indigo-300', ring: 'ring-indigo-300/80 dark:ring-indigo-800' },
  { bg: 'bg-cyan-100 dark:bg-cyan-950/60', text: 'text-cyan-700 dark:text-cyan-300', ring: 'ring-cyan-300/80 dark:ring-cyan-800' },
];

const QUESTIONNAIRE_THEMES = [
  {
    bg: 'bg-indigo-50/90 dark:bg-indigo-950/70',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    bar: 'bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-600',
    text: 'text-indigo-950 dark:text-indigo-100',
    pill: 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white',
    badgeSecondary: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/80 dark:text-indigo-200',
    dot: 'bg-indigo-500',
  },
  {
    bg: 'bg-emerald-50/90 dark:bg-emerald-950/70',
    border: 'border-emerald-200 dark:border-emerald-800/70',
    bar: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600',
    text: 'text-emerald-950 dark:text-emerald-100',
    pill: 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-white',
    badgeSecondary: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-200',
    dot: 'bg-emerald-500',
  },
  {
    bg: 'bg-amber-50/90 dark:bg-amber-950/70',
    border: 'border-amber-200 dark:border-amber-800/70',
    bar: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600',
    text: 'text-amber-950 dark:text-amber-100',
    pill: 'bg-amber-600 text-white dark:bg-amber-500 dark:text-white',
    badgeSecondary: 'bg-amber-100 text-amber-800 dark:bg-amber-900/80 dark:text-amber-200',
    dot: 'bg-amber-500',
  },
  {
    bg: 'bg-purple-50/90 dark:bg-purple-950/70',
    border: 'border-purple-200 dark:border-purple-800/70',
    bar: 'bg-gradient-to-r from-purple-500 via-fuchsia-500 to-purple-600',
    text: 'text-purple-950 dark:text-purple-100',
    pill: 'bg-purple-600 text-white dark:bg-purple-500 dark:text-white',
    badgeSecondary: 'bg-purple-100 text-purple-800 dark:bg-purple-900/80 dark:text-purple-200',
    dot: 'bg-purple-500',
  },
  {
    bg: 'bg-rose-50/90 dark:bg-rose-950/70',
    border: 'border-rose-200 dark:border-rose-800/70',
    bar: 'bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600',
    text: 'text-rose-950 dark:text-rose-100',
    pill: 'bg-rose-600 text-white dark:bg-rose-500 dark:text-white',
    badgeSecondary: 'bg-rose-100 text-rose-800 dark:bg-rose-900/80 dark:text-rose-200',
    dot: 'bg-rose-500',
  },
  {
    bg: 'bg-cyan-50/90 dark:bg-cyan-950/70',
    border: 'border-cyan-200 dark:border-cyan-800/70',
    bar: 'bg-gradient-to-r from-cyan-500 via-sky-500 to-cyan-600',
    text: 'text-cyan-950 dark:text-cyan-100',
    pill: 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-white',
    badgeSecondary: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/80 dark:text-cyan-200',
    dot: 'bg-cyan-500',
  },
];

const DAY_BAR_THEMES = [
  {
    gradient: 'from-cyan-500 to-sky-400 hover:from-cyan-600 hover:to-sky-500',
    pillBg: 'bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-200 border-cyan-200/60 dark:border-cyan-800',
    label: 'J-6',
  },
  {
    gradient: 'from-blue-500 to-indigo-400 hover:from-blue-600 hover:to-indigo-500',
    pillBg: 'bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-200 border-blue-200/60 dark:border-blue-800',
    label: 'J-5',
  },
  {
    gradient: 'from-indigo-500 to-violet-400 hover:from-indigo-600 hover:to-violet-500',
    pillBg: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-200 border-indigo-200/60 dark:border-indigo-800',
    label: 'J-4',
  },
  {
    gradient: 'from-purple-500 to-fuchsia-400 hover:from-purple-600 hover:to-fuchsia-500',
    pillBg: 'bg-purple-100 dark:bg-purple-950/80 text-purple-800 dark:text-purple-200 border-purple-200/60 dark:border-purple-800',
    label: 'J-3',
  },
  {
    gradient: 'from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500',
    pillBg: 'bg-pink-100 dark:bg-pink-950/80 text-pink-800 dark:text-pink-200 border-pink-200/60 dark:border-pink-800',
    label: 'J-2',
  },
  {
    gradient: 'from-amber-500 to-orange-400 hover:from-amber-600 hover:to-orange-500',
    pillBg: 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-200 border-amber-200/60 dark:border-amber-800',
    label: 'Hier',
  },
  {
    gradient: 'from-emerald-500 to-teal-400 hover:from-emerald-600 hover:to-teal-500',
    pillBg: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-200 border-emerald-200/60 dark:border-emerald-800',
    label: 'Aujourd’hui',
    isToday: true,
  },
];

const getAvatarStyle = (name?: string | null) => {
  if (!name || name.trim() === '') return AVATAR_PALETTES[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash << 5) - hash + name.charCodeAt(i);
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
};

export const DashboardView: React.FC = () => {
  const {
    stats,
    enquetes,
    uniqueEnquetesDossiers,
    questionnaires,
    users,
    currentUser,
    authCredentials,
    setActiveTab,
    viewEnqueteDetail,
    openEditEnquete,
    deleteEnquete,
    deleteAllEnquetesForCodeUnique,
    isAdmin,
    refreshAllData,
    retryAllSync,
    isLoading,
    showToast,
  } = useApp();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [tableFilter, setTableFilter] = useState<'all' | 'synced' | 'pending'>('all');
  const [tableSearch, setTableSearch] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Deduplicated enquetes: 1 Code Unique = 1 Enquête dossier
  const deduplicatedEnquetes = useMemo(() => {
    if (uniqueEnquetesDossiers && uniqueEnquetesDossiers.length > 0) {
      return uniqueEnquetesDossiers;
    }
    const map = new Map<string, Enquete>();
    (enquetes || []).forEach((e) => {
      const key =
        (e.code_unique || '').trim().toLowerCase() ||
        (e.id_personne ? `personne_${e.id_personne}` : '') ||
        (e.cin ? `cin_${e.cin.trim()}` : '') ||
        (e.nom && e.telephone ? `${e.nom}_${e.telephone}`.toLowerCase() : '') ||
        String(e.id || e.id_enquete);
      if (!map.has(key)) {
        map.set(key, e);
      } else {
        const existing = map.get(key)!;
        const resolvedReg = existing.region && existing.region !== 'Non spécifié' ? existing.region : e.region;
        map.set(key, { ...existing, region: resolvedReg });
      }
    });
    return Array.from(map.values());
  }, [uniqueEnquetesDossiers, enquetes]);

  // Real 7-day sparklines from actual enquetes data
  const { totalSparkline, todaySparkline, syncSparkline, dupSparkline, todayDiffStr, isPositiveToday, dailyCounts } =
    useMemo(() => {
      const now = new Date();
      const dailyCounts: number[] = [];
      const dailySyncPending: number[] = [];

      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const iso = d.toISOString().slice(0, 10);
        const dayCodes = new Set<string>();
        const dayPendingCodes = new Set<string>();

        enquetes.forEach((e) => {
          if (e.date_enquete?.startsWith(iso) || e.created_at?.startsWith(iso)) {
            const key =
              e.code_unique && e.code_unique.trim() !== ''
                ? e.code_unique.trim().toLowerCase()
                : String(e.id || e.id_enquete);
            dayCodes.add(key);
            if (e.sync_status !== 'SYNCHRONISEE') {
              dayPendingCodes.add(key);
            }
          }
        });

        dailyCounts.push(dayCodes.size);
        dailySyncPending.push(dayPendingCodes.size);
      }

      let running = Math.max(0, stats.totalEnquetes - dailyCounts.reduce((a, b) => a + b, 0));
      const cumulative = dailyCounts.map((c) => {
        running += c;
        return running;
      });

      const diff =
        stats.enquetesYesterday > 0
          ? Math.round(((stats.enquetesToday - stats.enquetesYesterday) / stats.enquetesYesterday) * 100)
          : stats.enquetesToday > 0
          ? 100
          : 0;

      const dupTrend = dailyCounts.map((c) => Math.min(stats.doublonsDetectes, Math.round(c * 0.1)));

      return {
        totalSparkline: cumulative.some((v) => v > 0) ? cumulative : [0, 0, 0, 0, 0, 0, stats.totalEnquetes],
        todaySparkline: dailyCounts.some((v) => v > 0) ? dailyCounts : [0, 0, 0, 0, 0, 0, stats.enquetesToday],
        syncSparkline: dailySyncPending.some((v) => v > 0) ? dailySyncPending : [0, 0, 0, 0, 0, 0, stats.nonSynchronisees],
        dupSparkline: dupTrend.some((v) => v > 0) ? dupTrend : [0, 0, 0, 0, 0, 0, stats.doublonsDetectes],
        todayDiffStr: diff >= 0 ? `+${diff}%` : `${diff}%`,
        isPositiveToday: diff >= 0,
        dailyCounts,
      };
    }, [enquetes, stats]);

  const userName = authCredentials.prenom || currentUser?.prenom || 'Michael';
  const syncRate = stats.totalEnquetes > 0
    ? Math.round(((stats.totalEnquetes - stats.nonSynchronisees) / stats.totalEnquetes) * 100)
    : 100;
  const avgPerSurvey = stats.totalQuestionnaires > 0
    ? (stats.totalEnquetes / stats.totalQuestionnaires).toFixed(1)
    : '0';

  const enqueteursCount = useMemo(
    () => (users || []).filter((u) => (u.role || '').toUpperCase() === 'ENQUETEUR').length,
    [users]
  );
  const activeEnqueteursCount = useMemo(
    () =>
      (users || []).filter(
        (u) => (u.role || '').toUpperCase() === 'ENQUETEUR' && (u.is_active || u.statut === 'ACTIF')
      ).length,
    [users]
  );

  const surveysByQuestionnaire = useMemo(() => {
    const qMapById = new Map<string, { id: string; title: string; count: number }>();
    const normTitleToIdMap = new Map<string, string>();

    (questionnaires || []).forEach((q) => {
      const qId = String(q.id_questionnaire || q.id || q.code || q.titre);
      const title = (q.titre || q.title || `Questionnaire #${qId}`).trim();
      qMapById.set(qId, { id: qId, title, count: 0 });

      const normTitle = title.toLowerCase().replace(/\s+/g, '');
      if (normTitle) {
        normTitleToIdMap.set(normTitle, qId);
      }
    });

    const listToCount = enquetes && enquetes.length > 0 ? enquetes : deduplicatedEnquetes;

    (listToCount || []).forEach((e) => {
      const eQId = String(e.id_questionnaire || e.questionnaire_id || e.questionnaires?.id_questionnaire || '');
      const rawTitle = (e.questionnaire_titre || e.questionnaires?.titre || '').trim();
      const normTitle = rawTitle.toLowerCase().replace(/\s+/g, '');

      let matchedId: string | null = null;

      // 1. Try matching by questionnaire ID
      if (eQId && qMapById.has(eQId)) {
        matchedId = eQId;
      }
      // 2. Try matching by normalized title (ignoring spaces/case)
      else if (normTitle && normTitleToIdMap.has(normTitle)) {
        matchedId = normTitleToIdMap.get(normTitle)!;
      }
      // 3. Try fuzzy/sub-string title matching
      else if (normTitle) {
        for (const [nT, id] of normTitleToIdMap.entries()) {
          if (nT === normTitle || nT.includes(normTitle) || normTitle.includes(nT)) {
            matchedId = id;
            break;
          }
        }
      }

      if (matchedId && qMapById.has(matchedId)) {
        qMapById.get(matchedId)!.count += 1;
      } else if (rawTitle) {
        const normKey = rawTitle.toLowerCase().replace(/\s+/g, '');
        if (normTitleToIdMap.has(normKey)) {
          const existingId = normTitleToIdMap.get(normKey)!;
          qMapById.get(existingId)!.count += 1;
        } else {
          const fallbackId = `custom_${rawTitle}`;
          qMapById.set(fallbackId, { id: fallbackId, title: rawTitle, count: 1 });
          normTitleToIdMap.set(normKey, fallbackId);
        }
      } else {
        const fallbackId = Array.from(qMapById.keys())[0] || 'general';
        if (qMapById.has(fallbackId)) {
          qMapById.get(fallbackId)!.count += 1;
        }
      }
    });

    const entries = Array.from(qMapById.values())
      .map((item) => [item.title, item.count] as [string, number])
      .sort((a, b) => b[1] - a[1]);

    const max = Math.max(1, ...entries.map(([, v]) => v));
    return { entries: entries.slice(0, 5), max };
  }, [questionnaires, enquetes, deduplicatedEnquetes]);

  const recentSurveysList = useMemo(() => {
    return (deduplicatedEnquetes || []).slice(0, 3);
  }, [deduplicatedEnquetes]);

  // Operational metrics summary
  const operationalMetrics = useMemo(() => {
    const total = stats.totalEnquetes || 1;
    const synced = stats.totalEnquetes - stats.nonSynchronisees;
    const syncPercentage = Math.round((synced / total) * 100);

    const regionsCovered = new Set(
      deduplicatedEnquetes
        .map((e) => (e.region || '').trim())
        .filter((r) => r !== '' && r !== 'Non spécifié')
    ).size;

    // Active field collectors
    const surveyorStatsMap = new Map<string, number>();
    deduplicatedEnquetes.forEach((e) => {
      const name = (e.enqueteur_nom || '').trim() || 'Enquêteur terrain';
      surveyorStatsMap.set(name, (surveyorStatsMap.get(name) || 0) + 1);
    });

    const topSurveyors = Array.from(surveyorStatsMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);

    return {
      syncPercentage,
      regionsCovered,
      activeSurveyorsCount: surveyorStatsMap.size,
      topSurveyors,
    };
  }, [deduplicatedEnquetes, stats]);

  // Real dynamic recent activities
  const recentActivities = useMemo(() => {
    const list: {
      id: string;
      title: string;
      subtitle: string;
      time: string;
      type: 'success' | 'warning' | 'info';
    }[] = [];

    const formatDateFR = (d?: string) => {
      if (!d) return 'Récent';
      if (/^\d{4}-\d{2}-\d{2}/.test(d)) {
        const [y, m, day] = d.slice(0, 10).split('-');
        return `${day}/${m}/${y}`;
      }
      return d;
    };

    if (deduplicatedEnquetes.length > 0) {
      const latest = deduplicatedEnquetes[0];
      const respName = formatRespondentName(latest.nom, latest.prenom);
      const cleanRegLatest = (latest.region || '').replace(/^Autre\s*:\s*/i, '').trim();
      const regLabel = cleanRegLatest && cleanRegLatest !== 'Non spécifié' ? `Région ${cleanRegLatest}` : 'Région non spécifiée';
      list.push({
        id: 'act-latest-enq',
        title: 'Fiche terrain enregistrée',
        subtitle: `${respName !== '—' ? respName : 'Enquête'} · ${regLabel}`,
        time: formatDateFR(latest.date_enquete || latest.created_at),
        type: 'success',
      });

      if (deduplicatedEnquetes.length > 1) {
        const prev = deduplicatedEnquetes[1];
        const prevName = formatRespondentName(prev.nom, prev.prenom);
        const cleanRegPrev = (prev.region || '').replace(/^Autre\s*:\s*/i, '').trim();
        const prevReg = cleanRegPrev && cleanRegPrev !== 'Non spécifié' ? `Région ${cleanRegPrev}` : 'Région non spécifiée';
        list.push({
          id: 'act-prev-enq',
          title: 'Fiche terrain enregistrée',
          subtitle: `${prevName !== '—' ? prevName : 'Enquête'} · ${prevReg}`,
          time: formatDateFR(prev.date_enquete || prev.created_at),
          type: 'success',
        });
      }
    }

    const syncedCount = stats.totalEnquetes - stats.nonSynchronisees;
    if (stats.nonSynchronisees > 0) {
      list.push({
        id: 'act-sync-pending',
        title: 'Tampon SQLite en attente',
        subtitle: `${stats.nonSynchronisees} fiches prêtes pour la base distante`,
        time: 'En attente',
        type: 'warning',
      });
    } else {
      list.push({
        id: 'act-sync-complete',
        title: 'Synchronisation cloud intégrale',
        subtitle: `${syncedCount} fiches consolidées dans Supabase`,
        time: 'À jour',
        type: 'success',
      });
    }

    if (stats.doublonsDetectes > 0) {
      list.push({
        id: 'act-dup-found',
        title: 'Contrôle d’intégrité phonétique',
        subtitle: `${stats.doublonsDetectes} doublon(s) à examiner`,
        time: 'Arbitrage',
        type: 'warning',
      });
    } else {
      list.push({
        id: 'act-dup-clean',
        title: 'Contrôle qualité & intégrité',
        subtitle: '100% fiches uniques vérifiées',
        time: 'Conforme',
        type: 'info',
      });
    }

    return list;
  }, [deduplicatedEnquetes, stats]);

  // Filtered recent surveys table
  const filteredEnquetes = useMemo(() => {
    let list = deduplicatedEnquetes;

    if (tableFilter === 'synced') {
      list = list.filter((e) => e.sync_status === 'SYNCHRONISEE');
    } else if (tableFilter === 'pending') {
      list = list.filter((e) => e.sync_status !== 'SYNCHRONISEE');
    }

    const q = tableSearch.trim().toLowerCase();
    if (q) {
      list = list.filter((e) => {
        const code = (e.code_unique || e.id || '').toLowerCase();
        const nom = (e.nom || '').toLowerCase();
        const prenom = (e.prenom || '').toLowerCase();
        const tel = (e.telephone || '').toLowerCase();
        const reg = (e.region || '').toLowerCase();
        const com = (e.commune || '').toLowerCase();
        const enq = (e.enqueteur_nom || '').toLowerCase();
        return (
          code.includes(q) ||
          nom.includes(q) ||
          prenom.includes(q) ||
          tel.includes(q) ||
          reg.includes(q) ||
          com.includes(q) ||
          enq.includes(q)
        );
      });
    }

    return list;
  }, [deduplicatedEnquetes, tableFilter, tableSearch]);

  const paginatedEnquetes = useMemo(() => {
    return filteredEnquetes.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [filteredEnquetes, currentPage, itemsPerPage]);

  const handleGlobalRefresh = async () => {
    setIsRefreshing(true);
    try {
      await refreshAllData();
      showToast({
        type: 'success',
        title: 'Données actualisées',
        message: 'Le tableau de bord est synchronisé avec la base centrale.',
      });
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const handleTriggerSync = async () => {
    setIsSyncing(true);
    try {
      await retryAllSync();
      showToast({
        type: 'success',
        title: 'Synchronisation terminée',
        message: 'Toutes les fiches locales ont été envoyées à Supabase.',
      });
    } catch {
      showToast({
        type: 'error',
        title: 'Erreur',
        message: 'Échec lors de la synchronisation.',
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    showToast({
      type: 'info',
      title: 'Code copié',
      message: `${code} copié dans le presse-papiers.`,
      duration: 2000,
    });
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <motion.div
      variants={dashboardContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12"
    >
      {/* =======================================================================
          1. TOP WELCOME BANNER WITH PASTEL GRADIENT & MICRO-DOT PATTERN
          (Exact visual aesthetic from reference screenshot)
         ======================================================================= */}
      <motion.div
        variants={progressiveSectionVariants}
        className="relative overflow-hidden rounded-t-2xl sm:rounded-t-3xl rounded-b-none p-6 sm:p-7 border border-stone-200/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-r from-[#FEF9C3] via-[#D1FAE5] via-45%-[#E0F2FE] to-[#F3E8FF] dark:from-[#1E293B]/95 dark:via-[#132A3E]/90 dark:to-[#2B1B47]/90"
      >
        {/* Micro-dot grid texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.12) 1.2px, transparent 1.2px)',
            backgroundSize: '14px 14px',
          }}
          aria-hidden="true"
        />

        {/* Top Row: Greeting & Action Buttons */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-850 dark:text-stone-100 shrink-0 mt-0.5 shadow-2xs">
              <Home className="w-5 h-5 text-stone-800 dark:text-stone-100" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl md:text-[26px] font-extrabold text-stone-900 dark:text-white tracking-tight leading-tight">
                Bonjour, {userName}
              </h1>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-200 font-normal mt-1 leading-snug">
                Vous avez <strong className="font-bold text-stone-900 dark:text-white">{stats.totalQuestionnaires} questionnaires</strong> avec <strong className="font-bold text-stone-900 dark:text-white">{stats.totalEnquetes} enquêtes</strong> collectées à ce jour.
              </p>
            </div>
          </div>

          {/* Action Buttons matching reference design */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={handleGlobalRefresh}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-stone-800 hover:text-stone-900 dark:text-stone-100 dark:hover:text-white transition-colors cursor-pointer active:scale-95 disabled:opacity-50"
              title="Rafraîchir les données"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isLoading ? 'animate-spin text-[#1F4E79]' : 'text-stone-600 dark:text-stone-300'}`} />
              <span>Actualiser</span>
            </button>

            {stats.nonSynchronisees > 0 && (
              <button
                type="button"
                onClick={handleTriggerSync}
                disabled={isSyncing}
                className="btn-interactive inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 dark:bg-amber-950/60 text-amber-950 dark:text-amber-200 border border-amber-500/40 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                <Cloud className={`w-3.5 h-3.5 ${isSyncing ? 'animate-bounce text-amber-700 dark:text-amber-300' : 'text-amber-700 dark:text-amber-300'}`} />
                <span>Sync ({stats.nonSynchronisees})</span>
              </button>
            )}
          </div>
        </div>

        {/* Bottom Row: 5 Integrated KPI Stats with Divider Lines (Exact Reference Look) */}
        <div className="relative z-10 pt-6 mt-6 border-t border-stone-900/10 dark:border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 lg:divide-x divide-stone-900/10 dark:divide-white/10">
          {/* Stat 1: Questionnaires */}
          <div
            onClick={() => setActiveTab('questionnaires')}
            className="flex items-center gap-3 cursor-pointer group pt-2 sm:pt-0"
            title="Voir les questionnaires"
          >
            <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 group-hover:scale-105 transition-transform">
              <FileText className="w-4.5 h-4.5 text-stone-800 dark:text-stone-200" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  <AnimatedCounter value={stats.totalQuestionnaires} />
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-700 dark:text-stone-300 font-bold">
                  QUESTIONNAIRES
                </span>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 font-normal leading-tight">
                total modèles créés
              </p>
            </div>
          </div>

          {/* Stat 2: Enquêtes collectées */}
          <div
            onClick={() => setActiveTab('enquetes')}
            className="flex items-center gap-3 cursor-pointer group pt-2 sm:pt-0 lg:pl-4"
            title="Voir les fiches d'enquêtes"
          >
            <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 group-hover:scale-105 transition-transform">
              <Users className="w-4.5 h-4.5 text-stone-800 dark:text-stone-200" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  <AnimatedCounter value={stats.totalEnquetes} />
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-700 dark:text-stone-300 font-bold">
                  ENQUÊTES
                </span>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 font-normal leading-tight">
                {deduplicatedEnquetes.length} dossiers collectés
              </p>
            </div>
          </div>

          {/* Stat 3: Collectées aujourd'hui */}
          <div
            onClick={() => setActiveTab('enquetes')}
            className="flex items-center gap-3 cursor-pointer group pt-2 sm:pt-0 lg:pl-4"
            title="Enquêtes collectées aujourd'hui"
          >
            <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 group-hover:scale-105 transition-transform">
              <Zap className="w-4.5 h-4.5 text-stone-800 dark:text-stone-200" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  <AnimatedCounter value={stats.enquetesToday} />
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-700 dark:text-stone-300 font-bold">
                  AUJOURD'HUI
                </span>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 font-normal leading-tight">
                {todayDiffStr} vs hier
              </p>
            </div>
          </div>

          {/* Stat 4: Synchronisation */}
          <div
            onClick={() => setActiveTab('synchronisation')}
            className="flex items-center gap-3 cursor-pointer group pt-2 sm:pt-0 lg:pl-4"
            title="Statut de synchronisation"
          >
            <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 group-hover:scale-105 transition-transform">
              <BarChart3 className="w-4.5 h-4.5 text-stone-800 dark:text-stone-200" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  {syncRate}%
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-700 dark:text-stone-300 font-bold">
                  SYNCHRONISÉ
                </span>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 font-normal leading-tight">
                {stats.nonSynchronisees > 0 ? `${stats.nonSynchronisees} en attente` : '100% à jour'}
              </p>
            </div>
          </div>

          {/* Stat 5: Enquêteurs */}
          <div
            onClick={() => setActiveTab(isAdmin ? 'utilisateurs' : 'enquetes')}
            className="flex items-center gap-3 cursor-pointer group pt-2 sm:pt-0 lg:pl-4"
            title="Nombre d'enquêteurs"
          >
            <div className="w-9 h-9 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 group-hover:scale-105 transition-transform">
              <UserCheck className="w-4.5 h-4.5 text-stone-800 dark:text-stone-200" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  <AnimatedCounter value={enqueteursCount} />
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-700 dark:text-stone-300 font-bold">
                  {enqueteursCount > 1 ? 'ENQUÊTEURS' : 'ENQUÊTEUR'}
                </span>
              </div>
              <p className="text-[11px] text-stone-600 dark:text-stone-400 font-normal leading-tight">
                {activeEnqueteursCount} actif{activeEnqueteursCount > 1 ? 's' : ''} sur le terrain
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Urgent Announcement Alert Banner */}
      <UrgentAnnonceBanner />

      {/* =======================================================================
          2. THREE-CARD RESPONSIVE SECTION (MATCHING REFERENCE IMAGE)
             - Card 1: Responses with Pastel Gradient & Progress bars
             - Card 2: Activity with Vertical Bars chart
             - Card 3: Recent Surveys with soft status pills
         ======================================================================= */}
      <motion.div
        variants={staggeredContainer}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5"
      >
        {/* Card 1: Responses (4 cols on lg) - Pastel Gradient matching top banner */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-stone-200/70 dark:border-white/10 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] bg-gradient-to-r from-[#FEF9C3] via-[#D1FAE5] via-45%-[#E0F2FE] to-[#F3E8FF] dark:from-[#1E293B]/95 dark:via-[#132A3E]/90 dark:to-[#2B1B47]/90 flex flex-col justify-between">
          {/* Micro-dot grid texture overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-20"
            style={{
              backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.12) 1.2px, transparent 1.2px)',
              backgroundSize: '14px 14px',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <h3 className="font-bold text-stone-900 dark:text-white text-base tracking-tight">
                  Responses
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('enquetes')}
                className="p-1.5 rounded-lg bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/20 text-stone-700 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white transition-colors cursor-pointer"
                title="Voir toutes les réponses"
              >
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>

            {/* Top metrics: TOTAL and PAR QUESTIONNAIRE - Clean unboxed text */}
            <div className="flex items-baseline gap-6 pb-4">
              <div>
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  {stats.totalEnquetes}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-600 dark:text-stone-400 block font-bold">
                  TOTAL
                </span>
              </div>
              <div>
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  {avgPerSurvey}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-600 dark:text-stone-400 block font-bold">
                  PAR QUESTIONNAIRE
                </span>
              </div>
            </div>

            {/* List of questionnaires with clean unboxed text and progress bars */}
            <div className="space-y-3 pt-2">
              {surveysByQuestionnaire.entries.map(([title, count], idx) => {
                const theme = QUESTIONNAIRE_THEMES[idx % QUESTIONNAIRE_THEMES.length];
                const pct = count > 0 ? Math.max(12, Math.round((count / surveysByQuestionnaire.max) * 100)) : 0;

                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-stone-800 dark:text-stone-200 font-medium truncate max-w-[190px]">
                        {title}
                      </span>
                      <span className="font-mono font-bold text-stone-900 dark:text-white tabular-nums text-xs">
                        {count} {count > 1 ? 'réponses' : 'réponse'}
                      </span>
                    </div>
                    {/* Distinct vibrant color progress bar */}
                    <div className="h-1.5 w-full rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${theme.bar} transition-all duration-500 ease-out`}
                        style={{ width: `${count > 0 ? pct : 2}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 2: Activity (4 cols on lg) - Pastel Gradient matching top banner */}
        <div className="lg:col-span-4 relative overflow-hidden rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-stone-200/70 dark:border-white/10 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] bg-gradient-to-r from-[#FEF9C3] via-[#D1FAE5] via-45%-[#E0F2FE] to-[#F3E8FF] dark:from-[#1E293B]/95 dark:via-[#132A3E]/90 dark:to-[#2B1B47]/90 flex flex-col justify-between">
          {/* Micro-dot grid texture overlay */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-20"
            style={{
              backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.12) 1.2px, transparent 1.2px)',
              backgroundSize: '14px 14px',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <h3 className="font-bold text-stone-900 dark:text-white text-base tracking-tight">
                  Activity
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300/50">
                7 DERNIERS JOURS
              </span>
            </div>

            {/* Top metrics: AUJOURD'HUI and TOTAL - Clean unboxed text */}
            <div className="flex items-baseline gap-6 pb-4">
              <div>
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  {stats.enquetesToday}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block font-bold">
                  AUJOURD'HUI
                </span>
              </div>
              <div>
                <span className="text-2xl font-black font-mono text-stone-900 dark:text-white tabular-nums tracking-tight">
                  {stats.totalEnquetes}
                </span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block font-bold">
                  TOTAL
                </span>
              </div>
            </div>

            {/* 7 Vertical Activity Bars with distinct rainbow gradient colors */}
            <div className="h-32 pt-2 flex items-end justify-between gap-1.5 sm:gap-2 px-1">
              {dailyCounts.map((c, i) => {
                const barTheme = DAY_BAR_THEMES[i % DAY_BAR_THEMES.length];
                const max = Math.max(1, ...dailyCounts);
                const barHeight = Math.max(16, Math.round((c / max) * 100));
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                    {/* Unboxed count above bar */}
                    <span className="text-[10px] font-mono font-bold text-stone-500 dark:text-stone-400 group-hover:text-stone-900 dark:group-hover:text-white transition-colors">
                      {c}
                    </span>

                    {/* Gradient vertical bar */}
                    <div
                      className={`w-full rounded-t-md bg-gradient-to-t ${barTheme.gradient} transition-all duration-300 shadow-xs cursor-pointer group-hover:scale-105 ${
                        barTheme.isToday ? 'ring-2 ring-emerald-400/80 shadow-emerald-500/30' : ''
                      }`}
                      style={{ height: `${barHeight}%` }}
                      title={`${barTheme.label}: ${c} fiches`}
                    />

                    {/* Label below bar */}
                    <span
                      className={`text-[10px] font-mono font-bold tracking-tight truncate max-w-full ${
                        barTheme.isToday
                          ? 'text-emerald-700 dark:text-emerald-400 font-extrabold'
                          : 'text-stone-500 dark:text-stone-400'
                      }`}
                    >
                      {barTheme.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Card 3: Recent Surveys (4 cols on lg) - Clean list with soft pills */}
        <div className="lg:col-span-4 rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-stone-200/80 dark:border-stone-800 bg-white/95 dark:bg-[#18181B] shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3">
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                RECENT SURVEYS
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('enquetes')}
                className="text-xs font-semibold text-stone-600 hover:text-stone-900 dark:text-stone-300 dark:hover:text-white flex items-center gap-1 transition-colors cursor-pointer"
              >
                <span>View all</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* List of recent surveys with soft pill badges */}
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {recentSurveysList.length > 0 ? (
                recentSurveysList.map((enq, idx) => {
                  const respondent = formatRespondentName(enq.nom, enq.prenom);
                  const isSynced = enq.sync_status === 'SYNCHRONISEE';
                  return (
                    <div
                      key={enq.id_enquete || enq.id || idx}
                      onClick={() => viewEnqueteDetail(enq)}
                      className="py-3 flex items-center justify-between gap-3 group cursor-pointer hover:bg-stone-50/60 dark:hover:bg-stone-800/40 rounded-lg px-1.5 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#EA580C] truncate transition-colors">
                          {respondent !== '—' ? respondent : enq.questionnaire_titre || 'Enquête terrain'}
                        </p>
                        <p className="text-[10.5px] text-stone-500 dark:text-stone-400 truncate mt-0.5">
                          {enq.code_unique || `ID #${enq.id}`} • {enq.region || 'Terrain'}
                        </p>
                      </div>

                      {/* Clean status text without background or border */}
                      <span
                        className={`text-[11px] font-bold shrink-0 ${
                          isSynced
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-amber-700 dark:text-amber-400'
                        }`}
                      >
                        {isSynced ? 'Live' : 'Ready'}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="py-6 text-center text-xs text-stone-400">
                  Aucune enquête récente
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* =======================================================================
          3. MIDDLE SECTION: ANALYTICS + FIELD SUPERVISION
         ======================================================================= */}
      <motion.div variants={progressiveSectionVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Region Donut Chart (4 cols) */}
        <div className="lg:col-span-4 h-full">
          <RegionDonutChart />
        </div>

        {/* Evolution Line Chart (5 cols) */}
        <div className="lg:col-span-5 h-full">
          <EvolutionLineChart />
        </div>

        {/* Supervision & Real-time Field Feed (3 cols) */}
        <div className="lg:col-span-3 bg-white/95 dark:bg-[#18181B] rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-stone-200/80 dark:border-white/10 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] flex flex-col justify-between hover:shadow-md transition-all">
          <div>
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 mt-0.5 shadow-2xs">
                <Radio className="w-4.5 h-4.5 animate-pulse text-[#EA580C] dark:text-[#FB923C]" />
              </div>
              <div>
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-bold block">
                  TERRAIN EN DIRECT
                </span>
                <h3 className="font-sans font-extrabold text-stone-900 dark:text-stone-100 text-base sm:text-lg tracking-tight mt-0.5">
                  Activités récentes
                </h3>
              </div>
            </div>

            {/* List of real dynamic activities */}
            <div className="divide-y divide-stone-100 dark:divide-stone-800/60 mt-1">
              {recentActivities.map((act) => {
                const isSuccess = act.type === 'success';
                const isWarning = act.type === 'warning';
                return (
                  <div
                    key={act.id}
                    className="flex items-start gap-2.5 py-2.5 px-1 rounded-lg transition-colors hover:bg-stone-50/60 dark:hover:bg-stone-800/40"
                  >
                    <div
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                        isSuccess
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isWarning
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {isSuccess ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : isWarning ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : (
                        <TrendingUp className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">{act.title}</p>
                      <p className="text-[11px] text-stone-600 dark:text-stone-300 truncate font-normal">{act.subtitle}</p>
                      <span className="text-[10px] text-stone-400 dark:text-stone-500 font-mono font-medium">{act.time}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Top Active Surveyors list with distinctive colors */}
            {operationalMetrics.topSurveyors.length > 0 && (
              <div className="mt-4 pt-3.5 border-t border-stone-100 dark:border-stone-800">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 block mb-2 font-bold">
                  AGENTS ACTIFS ({operationalMetrics.activeSurveyorsCount})
                </span>
                <div className="space-y-1.5">
                  {operationalMetrics.topSurveyors.map((s, idx) => {
                    const agentStyle = getAvatarStyle(s.name);
                    return (
                      <div key={idx} className="flex items-center justify-between text-xs p-1 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-800/50 transition-colors">
                        <div className="flex items-center gap-2 truncate">
                          <span className={`w-6 h-6 rounded-full text-[10px] font-mono font-bold flex items-center justify-center ring-1 shadow-2xs shrink-0 ${agentStyle.bg} ${agentStyle.text} ${agentStyle.ring}`}>
                            {s.name.slice(0, 1).toUpperCase()}
                          </span>
                          <span className="text-stone-800 dark:text-stone-200 truncate text-[11px] font-semibold">
                            {s.name}
                          </span>
                        </div>
                        <span className={`text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full border tabular-nums shrink-0 ml-2 ${agentStyle.bg} ${agentStyle.text} border-current/20`}>
                          {s.count} fiche{s.count > 1 ? 's' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('synchronisation')}
              className="text-xs font-bold text-[#EA580C] hover:text-[#C2410C] dark:text-[#FB923C] dark:hover:text-orange-300 flex items-center gap-1.5 transition-colors cursor-pointer group"
            >
              <span className="link-animated">Journal de synchronisation</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* =======================================================================
          4. BOTTOM SECTION: HIGH-DENSITY SURVEY DATA REGISTRY
         ======================================================================= */}
      <motion.div
        variants={progressiveSectionVariants}
        className="w-full bg-white/95 dark:bg-[#18181B] rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-stone-200/80 dark:border-white/10 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04)] hover:shadow-md transition-all"
      >
        {/* Table Header & Search Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-stone-200 shrink-0 mt-0.5 shadow-2xs">
              <ClipboardList className="w-4.5 h-4.5 text-stone-700 dark:text-stone-200" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-bold">
                  REGISTRE TERRAIN
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700">
                  {deduplicatedEnquetes.length} dossiers
                </span>
              </div>
              <h3 className="font-sans font-extrabold text-stone-900 dark:text-stone-100 text-base sm:text-lg tracking-tight mt-0.5">
                Dernières enquêtes collectées
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 font-normal mt-0.5">
                Consultez, modifiez et contrôlez l’intégrité des réponses soumises
              </p>
            </div>
          </div>

          {/* Quick Table Controls with distinct colors */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Filter Tabs matching reference model */}
            <div className="inline-flex items-center p-1 bg-stone-100/90 dark:bg-stone-800/90 rounded-xl border border-stone-200/70 dark:border-stone-700">
              <button
                onClick={() => {
                  setTableFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'all'
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 font-medium'
                }`}
              >
                Toutes ({deduplicatedEnquetes.length})
              </button>
              <button
                onClick={() => {
                  setTableFilter('synced');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'synced'
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 font-medium'
                }`}
              >
                Synchronisées
              </button>
              <button
                onClick={() => {
                  setTableFilter('pending');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 text-xs rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'pending'
                    ? 'bg-amber-600 text-white shadow-xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200 font-medium'
                }`}
              >
                En attente ({stats.nonSynchronisees})
              </button>
            </div>

            {/* Expandable Search Input with smooth animation */}
            <ExpandableSearchInput
              value={tableSearch}
              onChange={(val) => {
                setTableSearch(val);
                setCurrentPage(1);
              }}
              placeholder="Filtrer nom, code..."
              title="Filtrer par nom, code unique, commune..."
              expandedWidth="w-48 sm:w-56"
            />

            {/* Jump to full surveys list */}
            <button
              onClick={() => setActiveTab('enquetes')}
              className="text-xs font-bold text-[#EA580C] hover:text-[#C2410C] dark:text-[#FB923C] dark:hover:text-orange-300 flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span className="link-animated">Voir registre complet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto min-h-[300px] mt-2 pb-6 table-hover-custom">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-100 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-900/50 text-stone-500 dark:text-stone-400 text-[10.5px] uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Code Unique</th>
                <th className="py-3 px-4">Répondant</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Région & Zone</th>
                <th className="py-3 px-4">Date enquête</th>
                <th className="py-3 px-4">Enquêteur</th>
                <th className="py-3 px-4">Statut sync</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <motion.tbody
              variants={staggeredContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-stone-100 dark:divide-stone-800/60 text-stone-800 dark:text-stone-200"
            >
              {paginatedEnquetes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-400 font-serif italic text-xs">
                    {tableSearch || tableFilter !== 'all' ? (
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Filter className="w-6 h-6 text-stone-300 dark:text-stone-600" />
                        <span>Aucune enquête ne correspond aux critères de filtre.</span>
                        <button
                          onClick={() => {
                            setTableSearch('');
                            setTableFilter('all');
                          }}
                          className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold underline cursor-pointer"
                        >
                          Réinitialiser les filtres
                        </button>
                      </div>
                    ) : (
                      'Aucune enquête enregistrée dans la base de données pour le moment.'
                    )}
                  </td>
                </tr>
              ) : (
                paginatedEnquetes.map((item, idx) => {
                  const displayCode = item.code_unique || item.id || `ENQ-${item.id_enquete || idx}`;
                  const respName = formatRespondentName(item.nom, item.prenom);
                  const regTheme = getRegionTheme(item.region);
                  const respAvatar = getAvatarStyle(item.nom || item.prenom || String(displayCode));
                  const surveyorAvatar = getAvatarStyle(item.enqueteur_nom);
                  const firstInitial = (item.prenom || item.nom || 'R').slice(0, 1).toUpperCase();

                  return (
                    <motion.tr
                      key={item.id_enquete ? `dash_enq_${item.id_enquete}` : `dash_${item.id}_${idx}`}
                      variants={staggeredRowItem}
                      onClick={() => viewEnqueteDetail(item)}
                      className="cursor-pointer hover:bg-stone-50/80 dark:hover:bg-stone-800/50 transition-all duration-150 group"
                    >
                      {/* Code unique */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50/80 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold shadow-2xs">
                          <span>{displayCode}</span>
                          <button
                            type="button"
                            title="Copier le code unique"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyCode(String(displayCode));
                            }}
                            className="opacity-0 group-hover:opacity-100 p-0.5 text-blue-400 hover:text-blue-700 dark:hover:text-blue-200 rounded transition-opacity"
                          >
                            {copiedCode === displayCode ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Nom & Prénom with colorful avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <span className={`w-7 h-7 rounded-full text-xs font-mono font-bold flex items-center justify-center ring-1 shadow-2xs shrink-0 ${respAvatar.bg} ${respAvatar.text} ${respAvatar.ring}`}>
                            {firstInitial}
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-stone-900 dark:text-stone-100 text-xs group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                              {respName}
                            </div>
                            {item.cin && (
                              <span className="text-[10px] text-stone-400 font-mono block">
                                CIN : {item.cin}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Téléphone */}
                      <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400 font-mono text-xs tabular-nums">
                        {item.telephone ? (
                          <span className="px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-[11px]">
                            {item.telephone}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* Région with distinctive color badge without border */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${regTheme.bg} ${regTheme.text}`}>
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: regTheme.hex }} />
                            {(item.region || 'Non spécifié').replace(/^Autre\s*:\s*/i, '').trim() || 'Non spécifié'}
                          </span>
                          {item.commune && (
                            <span className="text-[11px] text-stone-400 font-serif italic">
                              · {item.commune}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Date enquête */}
                      <td className="py-3.5 px-4 text-stone-500 dark:text-stone-400 text-xs font-mono tabular-nums">
                        {item.date_enquete ? (
                          <span className="inline-flex items-center gap-1 text-[11px]">
                            <Clock className="w-3 h-3 text-stone-400" />
                            {item.date_enquete}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* Enquêteur with colorful surveyor avatar */}
                      <td className="py-3.5 px-4 text-stone-800 dark:text-stone-200 text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full text-[10px] font-mono font-bold flex items-center justify-center ring-1 shadow-2xs shrink-0 ${surveyorAvatar.bg} ${surveyorAvatar.text} ${surveyorAvatar.ring}`}>
                            {(item.enqueteur_nom || 'E').slice(0, 1).toUpperCase()}
                          </span>
                          <span className="truncate max-w-[130px] font-medium text-xs">
                            {item.enqueteur_nom || 'Enquêteur terrain'}
                          </span>
                        </div>
                      </td>

                      {/* Statut Sync with colored pills */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border shadow-2xs ${
                            item.sync_status === 'SYNCHRONISEE'
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/70 dark:border-emerald-800'
                              : item.sync_status === 'EN_ATTENTE'
                              ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/70 dark:border-amber-800'
                              : 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200/70 dark:border-rose-800'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              item.sync_status === 'SYNCHRONISEE'
                                ? 'bg-emerald-500 animate-pulse'
                                : item.sync_status === 'EN_ATTENTE'
                                ? 'bg-amber-500'
                                : 'bg-rose-500'
                            }`}
                          />
                          {item.sync_status === 'SYNCHRONISEE'
                            ? 'Synchronisée'
                            : item.sync_status === 'EN_ATTENTE'
                            ? 'En attente'
                            : 'Échec'}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div
                          className="inline-flex items-center justify-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ActionMenu
                            id={`dashboard-enquete-menu-${item.id || item.id_enquete || idx}`}
                            items={[
                              {
                                label: 'Consulter le dossier',
                                icon: <Eye className="w-4 h-4" />,
                                onClick: () => viewEnqueteDetail(item),
                              },
                              {
                                label: 'Modifier les réponses',
                                icon: <Edit2 className="w-4 h-4" />,
                                onClick: () => openEditEnquete(item),
                              },
                              {
                                label: 'Copier le code unique',
                                icon: <Copy className="w-4 h-4" />,
                                onClick: () => handleCopyCode(String(displayCode)),
                                dividerBefore: true,
                              },
                              {
                                label: isAdmin ? 'Supprimer la fiche' : 'Supprimer (Admin)',
                                icon: <Trash2 className="w-4 h-4" />,
                                onClick: () => {
                                  if (isAdmin) setEnqueteToDelete(item);
                                },
                                variant: 'danger' as const,
                                disabled: !isAdmin,
                                dividerBefore: true,
                              },
                            ]}
                            align="right"
                            label={`Actions pour ${displayCode}`}
                          />
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </motion.tbody>
          </table>
        </div>

        {/* Pagination */}
        <AnimatedTablePagination
          currentPage={currentPage}
          totalItems={filteredEnquetes.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemsPerPageOptions={[10, 20, 50]}
          label="fiches récentes"
          threshold={10}
          className="mt-2"
        />
      </motion.div>

      {/* Delete Confirmation Modal */}
      <DeleteEnqueteModal
        isOpen={Boolean(enqueteToDelete)}
        enquete={enqueteToDelete}
        onClose={() => setEnqueteToDelete(null)}
      />
    </motion.div>
  );
};
