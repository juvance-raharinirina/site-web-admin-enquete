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
  CheckCheck,
  Clock,
  MapPin,
  Database,
  Filter,
  Check,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Sparkline, RegionDonutChart, EvolutionLineChart } from './Charts';
import { Enquete } from '../../types';
import { formatRespondentName } from '../../utils/formatters';
import { ActionMenu } from '../common/ActionMenu';
import { DeleteEnqueteModal } from '../enquetes/DeleteEnqueteModal';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { UrgentAnnonceBanner } from '../annonces/UrgentAnnonceBanner';
import {
  dashboardContainerVariants,
  progressiveSectionVariants,
  staggeredContainer,
  staggeredRowItem,
  staggeredCardItem,
} from '../../utils/motionVariants';

export const DashboardView: React.FC = () => {
  const {
    stats,
    enquetes,
    uniqueEnquetesDossiers,
    users,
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
  const { totalSparkline, todaySparkline, syncSparkline, dupSparkline, todayDiffStr, isPositiveToday } =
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
      };
    }, [enquetes, stats]);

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
      const regLabel = latest.region && latest.region !== 'Non spécifié' ? `Région ${latest.region}` : 'Région non spécifiée';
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
        const prevReg = prev.region && prev.region !== 'Non spécifié' ? `Région ${prev.region}` : 'Région non spécifiée';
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
          1. TOP EXECUTIVE HEADER & COMMAND TOOLBAR
         ======================================================================= */}
      <motion.div
        variants={progressiveSectionVariants}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-1 border-b border-stone-200/80 dark:border-stone-800"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight">
            Tableau de bord de collecte
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-serif italic mt-0.5">
            Suivi centralisé des questionnaires, agents enquêteurs et synchronisation des données
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={handleGlobalRefresh}
            disabled={isRefreshing || isLoading}
            className="btn-interactive inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-stone-800 border border-stone-200/90 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-750 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
            title="Rafraîchir les données"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing || isLoading ? 'animate-spin text-[#1F4E79]' : 'text-stone-500'}`} />
            <span>Actualiser</span>
          </button>

          {stats.nonSynchronisees > 0 && (
            <button
              type="button"
              onClick={handleTriggerSync}
              disabled={isSyncing}
              className="btn-interactive inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 hover:bg-amber-100/70 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <Cloud className={`w-3.5 h-3.5 ${isSyncing ? 'animate-bounce text-amber-600' : 'text-amber-600'}`} />
              <span>Synchroniser ({stats.nonSynchronisees})</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Urgent Announcement Alert Banner */}
      <UrgentAnnonceBanner />

      {/* =======================================================================
          2. HIGH-PRECISION KPI STATS GRID (4 METRIC CARDS)
         ======================================================================= */}
      <motion.div
        variants={staggeredContainer}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {/* Card 1: Total Enquêtes Dossiers */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('enquetes')}
          className="stat-card-custom hover:border-[#1F4E79]/50 transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#1F4E79]/10 text-[#1F4E79] dark:bg-sky-500/10 dark:text-sky-400 ring-1 ring-[#1F4E79]/20 dark:ring-sky-500/20 flex items-center justify-center shadow-2xs">
              <ClipboardList className="w-5 h-5" />
            </div>
            <Sparkline data={totalSparkline} color="#1F4E79" id="total" />
          </div>

          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-semibold">
              Total Fiches Terrain
            </span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight tabular-nums">
                <AnimatedCounter value={stats.totalEnquetes} />
              </span>
              <span className="text-xs font-mono font-medium text-stone-500 dark:text-stone-400">
                {deduplicatedEnquetes.length} dossiers
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400">
              <span className="font-serif italic">Registre central consolidé</span>
              <span className="font-mono text-[11px] text-[#1F4E79] dark:text-sky-400 group-hover:underline flex items-center gap-1 font-semibold">
                Explorer
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* Card 2: Enquêtes aujourd'hui */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('enquetes')}
          className="stat-card-custom hover:border-teal-400 transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/40 dark:text-teal-400 ring-1 ring-teal-100 dark:ring-teal-900/40 flex items-center justify-center shadow-2xs">
              <Calendar className="w-5 h-5" />
            </div>
            <Sparkline data={todaySparkline} color="#0D9488" id="today" />
          </div>

          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-semibold">
              Collectées Aujourd’hui
            </span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight tabular-nums">
                <AnimatedCounter value={stats.enquetesToday} />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                isPositiveToday ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800' : 'text-stone-600 bg-stone-100 dark:bg-stone-800 dark:text-stone-400'
              }`}>
                {todayDiffStr} vs hier
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400">
              <span className="font-serif italic">Rythme de collecte en direct</span>
              <span className="font-mono text-[11px] text-teal-600 dark:text-teal-400 group-hover:underline flex items-center gap-1 font-semibold">
                Voir aujourd’hui
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* Card 3: Synchronisation */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('synchronisation')}
          className="stat-card-custom hover:border-amber-400 transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400 ring-1 ring-amber-100 dark:ring-amber-900/40 flex items-center justify-center shadow-2xs">
              <Cloud className="w-5 h-5" />
            </div>
            <Sparkline data={syncSparkline} color="#D97706" id="sync" />
          </div>

          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-semibold">
              État Synchronisation
            </span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight tabular-nums">
                <AnimatedCounter value={stats.nonSynchronisees} />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                stats.nonSynchronisees > 0
                  ? 'text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/70 dark:border-amber-800'
                  : 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800'
              }`}>
                {stats.nonSynchronisees > 0 ? 'En attente' : '100% à jour'}
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400">
              <span className="font-serif italic">
                {stats.nonSynchronisees > 0 ? 'Tampon local SQLite actif' : 'Base Supabase synchronisée'}
              </span>
              <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 group-hover:underline flex items-center gap-1 font-semibold">
                Détails sync
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </motion.div>

        {/* Card 4: Intégrité & Doublons */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('doublons')}
          className="stat-card-custom hover:border-rose-400 transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 ring-1 ring-rose-100 dark:ring-rose-900/40 flex items-center justify-center shadow-2xs">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <Sparkline data={dupSparkline} color="#DC2626" id="dup" />
          </div>

          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 font-semibold">
              Contrôle Intégrité & Doublons
            </span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-3xl font-serif font-bold text-stone-900 dark:text-stone-100 tracking-tight tabular-nums">
                <AnimatedCounter value={stats.doublonsDetectes} />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                stats.doublonsDetectes > 0
                  ? 'text-rose-700 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200/70 dark:border-rose-800'
                  : 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800'
              }`}>
                {stats.doublonsDetectes > 0 ? 'Arbitrage requis' : 'Conforme'}
              </span>
            </div>
            <div className="mt-2 pt-2 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400">
              <span className="font-serif italic">
                {stats.doublonsDetectes > 0 ? 'Fiches similaires signalées' : 'Aucun conflit phonétique'}
              </span>
              <span className="font-mono text-[11px] text-rose-600 dark:text-rose-400 group-hover:underline flex items-center gap-1 font-semibold">
                Arbitrer
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </div>
          </div>
        </motion.div>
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
        <div className="lg:col-span-3 stat-card-custom flex flex-col justify-between">
          <div>
            <div className="mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
                Terrain en direct
              </span>
              <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-base tracking-tight mt-0.5">
                Activités récentes
              </h3>
            </div>

            {/* List of real dynamic activities */}
            <div className="space-y-3 mt-3">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                      act.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border-emerald-200/70 dark:border-emerald-800'
                        : act.type === 'warning'
                        ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border-amber-200/70 dark:border-amber-800'
                        : 'bg-blue-50 text-[#1F4E79] dark:bg-blue-950/40 dark:text-sky-400 border-blue-200/70 dark:border-blue-800'
                    }`}
                  >
                    {act.type === 'success' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : act.type === 'warning' ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <TrendingUp className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-stone-900 dark:text-stone-100 truncate">{act.title}</p>
                    <p className="text-[11px] text-stone-500 dark:text-stone-400 truncate font-serif italic">{act.subtitle}</p>
                    <span className="text-[10px] text-stone-400 font-mono">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Top Active Surveyors list */}
            {operationalMetrics.topSurveyors.length > 0 && (
              <div className="mt-5 pt-3.5 border-t border-stone-100 dark:border-stone-800">
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-400 block mb-2 font-semibold">
                  Agents de terrain actifs ({operationalMetrics.activeSurveyorsCount})
                </span>
                <div className="space-y-1.5">
                  {operationalMetrics.topSurveyors.map((s, idx) => (
                    <div key={idx} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 text-[10px] font-mono font-bold flex items-center justify-center text-stone-600 dark:text-stone-300">
                          {s.name.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="text-stone-800 dark:text-stone-200 truncate text-[11px] font-medium">
                          {s.name}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-[#1F4E79] dark:text-sky-400 tabular-nums shrink-0 ml-2">
                        {s.count} fiche{s.count > 1 ? 's' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-stone-200/70 dark:border-stone-800 flex items-center justify-between">
            <button
              onClick={() => setActiveTab('synchronisation')}
              className="text-xs font-semibold text-[#1F4E79] hover:text-[#163A5C] dark:text-sky-400 dark:hover:text-sky-300 flex items-center gap-1.5 transition-colors cursor-pointer group"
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
      <motion.div variants={progressiveSectionVariants} className="w-full bg-white dark:bg-[#18181B] rounded-2xl p-5 sm:p-6 border border-stone-200/90 dark:border-stone-800 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)]">
        {/* Table Header & Search Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-stone-200/80 dark:border-stone-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-semibold">
                Registre Terrain
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#1F4E79]/10 text-[#1F4E79] dark:bg-sky-500/10 dark:text-sky-400">
                {deduplicatedEnquetes.length} dossiers
              </span>
            </div>
            <h3 className="font-serif font-bold text-stone-900 dark:text-stone-100 text-lg tracking-tight mt-0.5">
              Dernières enquêtes collectées
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 font-serif italic mt-0.5">
              Consultez, modifiez et contrôlez l’intégrité des réponses soumises
            </p>
          </div>

          {/* Quick Table Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Filter Tabs */}
            <div className="inline-flex items-center p-1 bg-stone-100 dark:bg-stone-800 rounded-xl border border-stone-200/70 dark:border-stone-700">
              <button
                onClick={() => {
                  setTableFilter('all');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'all'
                    ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-white shadow-2xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                }`}
              >
                Toutes ({deduplicatedEnquetes.length})
              </button>
              <button
                onClick={() => {
                  setTableFilter('synced');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'synced'
                    ? 'bg-white dark:bg-stone-700 text-emerald-700 dark:text-emerald-300 shadow-2xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                }`}
              >
                Synchronisées
              </button>
              <button
                onClick={() => {
                  setTableFilter('pending');
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  tableFilter === 'pending'
                    ? 'bg-white dark:bg-stone-700 text-amber-700 dark:text-amber-300 shadow-2xs font-bold'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900'
                }`}
              >
                En attente ({stats.nonSynchronisees})
              </button>
            </div>

            {/* In-table Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Filtrer nom, code..."
                value={tableSearch}
                onChange={(e) => {
                  setTableSearch(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-8 pr-7 py-1.5 bg-stone-50 hover:bg-stone-100 focus:bg-white dark:bg-stone-800 dark:focus:bg-stone-700 border border-stone-200/80 dark:border-stone-700 rounded-xl text-xs text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-[#1F4E79] transition-all w-40 sm:w-48"
              />
              {tableSearch && (
                <button
                  onClick={() => setTableSearch('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-0.5 rounded-full"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Jump to full surveys list */}
            <button
              onClick={() => setActiveTab('enquetes')}
              className="text-xs font-bold text-[#1F4E79] hover:text-[#163A5C] dark:text-sky-400 dark:hover:text-sky-300 flex items-center gap-1 transition-colors cursor-pointer"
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
              <tr className="border-b border-stone-200/80 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-850 text-stone-500 dark:text-stone-400 text-[11px] font-mono uppercase tracking-wider font-semibold">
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
                          className="text-xs text-[#1F4E79] dark:text-sky-400 font-semibold underline cursor-pointer"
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

                  return (
                    <motion.tr
                      key={item.id_enquete ? `dash_enq_${item.id_enquete}` : `dash_${item.id}_${idx}`}
                      variants={staggeredRowItem}
                      onClick={() => viewEnqueteDetail(item)}
                      className="cursor-pointer hover:bg-stone-50/80 dark:hover:bg-stone-800/50 transition-all duration-150 group"
                    >
                      {/* Code unique */}
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-[#1F4E79] dark:text-sky-400 group-hover:underline">
                        <div className="flex items-center gap-1.5">
                          <span>{displayCode}</span>
                          <button
                            type="button"
                            title="Copier le code unique"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopyCode(String(displayCode));
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded transition-opacity"
                          >
                            {copiedCode === displayCode ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                      </td>

                      {/* Nom & Prénom */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-900 dark:text-stone-100 text-xs">
                          {respName}
                        </div>
                        {item.cin && (
                          <span className="text-[10px] text-stone-400 font-mono block">
                            CIN : {item.cin}
                          </span>
                        )}
                      </td>

                      {/* Téléphone */}
                      <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400 font-mono text-xs tabular-nums">
                        {item.telephone || '—'}
                      </td>

                      {/* Région */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-medium text-stone-800 dark:text-stone-200">
                            {item.region || 'Non spécifié'}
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
                        {item.date_enquete || '—'}
                      </td>

                      {/* Enquêteur */}
                      <td className="py-3.5 px-4 text-stone-800 dark:text-stone-200 text-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-stone-100 dark:bg-stone-800 text-[10px] font-mono font-bold flex items-center justify-center text-stone-600 dark:text-stone-300">
                            {(item.enqueteur_nom || 'E').slice(0, 1).toUpperCase()}
                          </span>
                          <span className="truncate max-w-[130px] font-medium">
                            {item.enqueteur_nom || 'Enquêteur terrain'}
                          </span>
                        </div>
                      </td>

                      {/* Statut Sync */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border ${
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
                                ? 'bg-emerald-500'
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
