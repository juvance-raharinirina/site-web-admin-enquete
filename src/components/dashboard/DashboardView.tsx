import React, { useState } from 'react';
import { motion } from 'motion/react';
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
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  ShieldCheck,
  Copy,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useApp, isQuestionnaire1, isQuestionnaire2 } from '../../context/AppContext';
import { Sparkline, RegionDonutChart, EvolutionLineChart } from './Charts';
import { Enquete } from '../../types';
import { formatRespondentName } from '../../utils/formatters';
import { ActionMenu } from '../common/ActionMenu';
import { DeleteEnqueteModal } from '../enquetes/DeleteEnqueteModal';
import { AnimatedTablePagination } from '../common/AnimatedTablePagination';
import { AnimatedCounter } from '../common/AnimatedCounter';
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
  } = useApp();

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Deduplicated enquetes: 1 Code Unique = 1 Enquête dossier
  const deduplicatedEnquetes = React.useMemo(() => {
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

  const confirmDelete = async () => {
    if (!enqueteToDelete) return;
    setIsDeleting(true);
    try {
      if (enqueteToDelete.code_unique && enqueteToDelete.code_unique.trim()) {
        await deleteAllEnquetesForCodeUnique(enqueteToDelete.code_unique);
      } else {
        await deleteEnquete(enqueteToDelete.id_enquete || enqueteToDelete.id || '');
      }
      setEnqueteToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // Compute real 7-day sparklines from actual enquetes data (counting distinct respondents)
  const { totalSparkline, todaySparkline, syncSparkline, dupSparkline, todayDiffStr, isPositiveToday } =
    React.useMemo(() => {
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

      // Cumulative sparkline for total surveys
      let running = Math.max(0, stats.totalEnquetes - dailyCounts.reduce((a, b) => a + b, 0));
      const cumulative = dailyCounts.map((c) => {
        running += c;
        return running;
      });

      // Today vs Yesterday percentage
      const diff =
        stats.enquetesYesterday > 0
          ? Math.round(((stats.enquetesToday - stats.enquetesYesterday) / stats.enquetesYesterday) * 100)
          : stats.enquetesToday > 0
          ? 100
          : 0;

      // Duplicate sparkline proportional to daily submissions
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

  // Compute real dynamic recent activities from real enquetes & system state
  const recentActivities = React.useMemo(() => {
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

    // 1. Latest collected survey (strictly sourced from Qst1)
    if (deduplicatedEnquetes.length > 0) {
      const latest = deduplicatedEnquetes[0];
      const respName = formatRespondentName(latest.nom, latest.prenom);
      const regLabel = latest.region && latest.region !== 'Non spécifié' ? `Région ${latest.region}` : 'Région non spécifiée';
      list.push({
        id: 'act-latest-enq',
        title: 'Nouvelle fiche enregistrée',
        subtitle: `${respName !== '—' ? respName : 'Enquête'} • ${regLabel}`,
        time: formatDateFR(latest.date_enquete || latest.created_at),
        type: 'success',
      });

      if (deduplicatedEnquetes.length > 1) {
        const prev = deduplicatedEnquetes[1];
        const prevName = formatRespondentName(prev.nom, prev.prenom);
        const prevReg = prev.region && prev.region !== 'Non spécifié' ? `Région ${prev.region}` : 'Région non spécifiée';
        list.push({
          id: 'act-prev-enq',
          title: 'Nouvelle fiche enregistrée',
          subtitle: `${prevName !== '—' ? prevName : 'Enquête'} • ${prevReg}`,
          time: formatDateFR(prev.date_enquete || prev.created_at),
          type: 'success',
        });
      }
    }

    // 2. Synchronisation real state
    const syncedCount = stats.totalEnquetes - stats.nonSynchronisees;
    if (stats.nonSynchronisees > 0) {
      list.push({
        id: 'act-sync-pending',
        title: 'Fiches en attente de sync',
        subtitle: `${stats.nonSynchronisees} fiches prêtes pour la base centrale`,
        time: 'En cours',
        type: 'warning',
      });
    } else {
      list.push({
        id: 'act-sync-complete',
        title: 'Synchronisation intégrale',
        subtitle: `${syncedCount} fiches enregistrées en ligne`,
        time: 'Temps réel',
        type: 'success',
      });
    }

    // 3. Duplicate detection real state
    if (stats.doublonsDetectes > 0) {
      list.push({
        id: 'act-dup-found',
        title: 'Contrôle d’intégrité phonétique',
        subtitle: `${stats.doublonsDetectes} doublon(s) potentiel(s) détecté(s)`,
        time: 'Arbitrage requis',
        type: 'warning',
      });
    } else {
      list.push({
        id: 'act-dup-clean',
        title: 'Contrôle qualité & intégrité',
        subtitle: '100% fiches uniques, aucun doublon',
        time: 'Vérifié',
        type: 'info',
      });
    }

    return list;
  }, [deduplicatedEnquetes, stats]);

  // Pagination for recent surveys (automatic threshold at 10)
  const paginatedEnquetes = React.useMemo(() => {
    if (deduplicatedEnquetes.length <= 10) return deduplicatedEnquetes;
    return deduplicatedEnquetes.slice(
      (currentPage - 1) * itemsPerPage,
      currentPage * itemsPerPage
    );
  }, [deduplicatedEnquetes, currentPage, itemsPerPage]);

  return (
    <motion.div
      variants={dashboardContainerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 pb-12"
    >
      {/* Top Banner */}
      <motion.div variants={progressiveSectionVariants}>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Vue d’ensemble</h1>
        <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
          Suivi centralisé en temps réel de la collecte terrain
        </p>
      </motion.div>

      {/* 4 KPI Stat Cards */}
      <motion.div
        variants={staggeredContainer}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {/* Card 1: Total Enquêtes */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('enquetes')}
          className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] hover:border-[#1877F2]/40 shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-full bg-[#1877F2] text-white flex items-center justify-center shadow-xs">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={totalSparkline} color="#1877F2" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Total Enquêtes</span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] tracking-tight">
                <AnimatedCounter value={stats.totalEnquetes} />
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-[#E4E6EB] dark:bg-[#3A3B3C] text-[#1877F2] dark:text-sky-400 border border-[#CED0D4]/60 dark:border-[#393A3B]">Global</span>
            </div>
            <span className="text-xs font-serif italic text-slate-500 dark:text-slate-400 mt-1 block">Toutes périodes confondues</span>
          </div>
        </motion.div>

        {/* Card 2: Enquêtes aujourd'hui (Accent graphique #14B8A6) */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('enquetes')}
          className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] hover:border-[#14B8A6]/40 shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-full bg-[#14B8A6] text-white flex items-center justify-center shadow-xs">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={todaySparkline} color="#14B8A6" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Enquêtes aujourd’hui</span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] tracking-tight">
                <AnimatedCounter value={stats.enquetesToday} />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                isPositiveToday ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800' : 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}>
                {todayDiffStr}
              </span>
            </div>
            <span className="text-xs font-serif italic text-slate-500 dark:text-slate-400 mt-1 block">Activité terrain soutenue</span>
          </div>
        </motion.div>

        {/* Card 3: Non synchronisées */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('synchronisation')}
          className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] hover:border-[#F59E0B]/40 shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shadow-xs">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={syncSparkline} color="#F59E0B" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">En attente de sync</span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] tracking-tight">
                <AnimatedCounter value={stats.nonSynchronisees} />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                stats.nonSynchronisees > 0 ? 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800' : 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800'
              }`}>
                {stats.nonSynchronisees > 0 ? 'En attente' : 'À jour'}
              </span>
            </div>
            <span className="text-xs font-serif italic text-slate-500 dark:text-slate-400 mt-1 block">Buffer local SQLite</span>
          </div>
        </motion.div>

        {/* Card 4: Doublons détectés */}
        <motion.div
          variants={staggeredCardItem}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => setActiveTab('doublons')}
          className="bg-white dark:bg-[#242526] p-5 rounded-2xl border border-[#CED0D4]/70 dark:border-[#393A3B] hover:border-[#DC2626]/40 shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all duration-150 cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-full bg-[#DC2626] text-white flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={dupSparkline} color="#DC2626" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400 font-medium">Doublons détectés</span>
            <div className="flex items-baseline justify-between gap-2 mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-[#050505] dark:text-[#E4E6EB] tracking-tight">
                <AnimatedCounter value={stats.doublonsDetectes} />
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold ${
                stats.doublonsDetectes > 0 ? 'text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800' : 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800'
              }`}>
                {stats.doublonsDetectes > 0 ? 'À vérifier' : 'Conforme'}
              </span>
            </div>
            <span className="text-xs font-serif italic text-slate-500 dark:text-slate-400 mt-1 block">
              {stats.doublonsDetectes > 0 ? 'Arbitrage requis' : 'Aucune anomalie'}
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Middle Row: Donut Chart, Line Chart, Recent Activities */}
      <motion.div variants={progressiveSectionVariants} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enquêtes par région (4 cols) */}
        <div className="lg:col-span-4 h-full">
          <RegionDonutChart />
        </div>

        {/* Évolution des enquêtes (5 cols) */}
        <div className="lg:col-span-5 h-full">
          <EvolutionLineChart />
        </div>

        {/* Activités récentes (3 cols) */}
        <div className="lg:col-span-3 bg-white dark:bg-[#242526] rounded-2xl p-6 border border-[#CED0D4]/70 dark:border-[#393A3B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] flex flex-col justify-between">
          <div>
            <h3 className="font-serif font-bold text-[#050505] dark:text-[#E4E6EB] text-lg mb-4 tracking-tight">Activités récentes</h3>
            
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                      act.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                        : act.type === 'warning'
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                        : 'bg-[#E4E6EB] dark:bg-[#3A3B3C] text-[#050505] dark:text-[#E4E6EB] border-[#CED0D4]/60 dark:border-[#393A3B]'
                    }`}
                  >
                    {act.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : act.type === 'warning' ? (
                      <AlertTriangle className="w-4 h-4" />
                    ) : (
                      <TrendingUp className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-serif font-semibold text-[#050505] dark:text-[#E4E6EB] truncate">{act.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-serif italic truncate">{act.subtitle}</p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#CED0D4]/60 dark:border-[#393A3B]">
            <button
              onClick={() => setActiveTab('synchronisation')}
              className="text-xs font-serif font-semibold text-[#1877F2] hover:text-[#166FE5] dark:text-sky-400 flex items-center gap-1.5 transition-colors cursor-pointer group"
            >
              <span className="link-animated">Voir le journal de synchronisation</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Bottom Table: Dernières enquêtes - Placed Directly Without Background Border */}
      <motion.div variants={progressiveSectionVariants} className="w-full">
        <div className="pb-4 flex items-center justify-between">
          <div>
            <h3 className="font-serif font-bold text-[#050505] dark:text-[#E4E6EB] text-lg tracking-tight">Dernières enquêtes</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-serif italic mt-0.5">Registre récent des fiches collectées sur le terrain</p>
          </div>
          <button
            onClick={() => setActiveTab('enquetes')}
            className="text-xs font-serif font-semibold text-[#1877F2] hover:text-[#166FE5] dark:text-sky-400 flex items-center gap-1.5 transition-colors cursor-pointer group"
          >
            <span className="link-animated">Voir toutes les enquêtes ({stats.totalEnquetes})</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform duration-150" />
          </button>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto min-h-[300px] pb-12 table-hover-custom">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#CED0D4]/70 dark:border-[#393A3B] bg-[#E4E6EB]/60 dark:bg-[#3A3B3C]/60 text-[#050505] dark:text-[#E4E6EB] text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">Code Unique</th>
                <th className="py-3 px-4">Nom & Prénom</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Région</th>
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
              className="divide-y divide-stone-200/70 text-stone-800"
            >
              {paginatedEnquetes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-500 font-serif italic text-xs">
                    Aucune enquête enregistrée dans la base de données Supabase pour le moment.
                  </td>
                </tr>
              ) : (
                paginatedEnquetes.map((item, idx) => {
                const displayCode = item.code_unique || item.id;

                return (
                  <motion.tr
                    key={item.id_enquete ? `dash_enq_${item.id_enquete}` : `dash_${item.id}_${idx}`}
                    variants={staggeredRowItem}
                    onClick={() => viewEnqueteDetail(item)}
                    className="cursor-pointer hover:bg-stone-50/70 transition-all duration-150 group"
                  >
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-stone-700 group-hover:text-[#1F4E79] transition-colors">
                      {displayCode}
                    </td>
                    <td className="py-3.5 px-4 font-serif font-semibold text-stone-900">
                      {formatRespondentName(item.nom, item.prenom)}
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 font-mono text-xs">
                      {item.telephone}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-800 text-xs font-serif border border-stone-200">
                        {item.region}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-stone-600 text-xs font-mono">
                      {item.date_enquete}
                    </td>
                    <td className="py-3.5 px-4 text-stone-700 text-xs font-serif">
                      {item.enqueteur_nom}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                          item.sync_status === 'SYNCHRONISEE'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : item.sync_status === 'EN_ATTENTE'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {item.sync_status === 'SYNCHRONISEE' ? 'Synchronisée' : item.sync_status === 'EN_ATTENTE' ? 'En attente' : 'Échec'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div
                        className="inline-flex items-center justify-end"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ActionMenu
                          id={`dashboard-enquete-menu-${item.id}`}
                          items={[
                            {
                              label: 'Voir détail',
                              icon: <Eye className="w-4 h-4" />,
                              onClick: () => viewEnqueteDetail(item),
                            },
                            {
                              label: 'Modifier la fiche',
                              icon: <Edit2 className="w-4 h-4" />,
                              onClick: () => openEditEnquete(item),
                            },
                            {
                              label: 'Copier le code unique',
                              icon: <Copy className="w-4 h-4" />,
                              onClick: () => navigator.clipboard.writeText(String(displayCode)),
                              dividerBefore: true,
                            },
                            {
                              label: isAdmin ? 'Supprimer' : 'Supprimer (Admin requis)',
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
              }))}
            </motion.tbody>
          </table>
        </div>

        {/* Animated Pagination (Automatically displayed when > 10 rows) */}
        <AnimatedTablePagination
          currentPage={currentPage}
          totalItems={deduplicatedEnquetes.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemsPerPageOptions={[10, 20, 50]}
          label="enquêtes récentes"
          threshold={10}
          className="mt-2"
        />
      </motion.div>

      {/* Confirmation Modal for Enquête Deletion (Choice of Q1 vs Q2 vs All) */}
      <DeleteEnqueteModal
        isOpen={Boolean(enqueteToDelete)}
        enquete={enqueteToDelete}
        onClose={() => setEnqueteToDelete(null)}
      />
    </motion.div>
  );
};
