import React, { useState } from 'react';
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
import { useApp } from '../../context/AppContext';
import { Sparkline, RegionDonutChart, EvolutionLineChart } from './Charts';
import { Enquete } from '../../types';
import { ActionMenu } from '../common/ActionMenu';
import { ConfirmDeleteModal } from '../common/ConfirmDeleteModal';

export const DashboardView: React.FC = () => {
  const {
    stats,
    enquetes,
    users,
    setActiveTab,
    viewEnqueteDetail,
    openEditEnquete,
    deleteEnquete,
    isAdmin,
  } = useApp();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!enqueteToDelete) return;
    setIsDeleting(true);
    try {
      await deleteEnquete(enqueteToDelete.id_enquete || enqueteToDelete.id || '');
      setEnqueteToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // Compute real 7-day sparklines from actual enquetes data
  const { totalSparkline, todaySparkline, syncSparkline, dupSparkline, todayDiffStr, isPositiveToday } =
    React.useMemo(() => {
      const now = new Date();
      const dailyCounts: number[] = [];
      const dailySyncPending: number[] = [];

      for (let i = 6; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const iso = d.toISOString().slice(0, 10);
        const dayEnqs = enquetes.filter(
          (e) => e.date_enquete?.startsWith(iso) || e.created_at?.startsWith(iso)
        );
        dailyCounts.push(dayEnqs.length);
        dailySyncPending.push(dayEnqs.filter((e) => e.sync_status !== 'SYNCHRONISEE').length);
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

    // 1. Latest collected survey
    if (enquetes.length > 0) {
      const latest = enquetes[0];
      list.push({
        id: 'act-latest-enq',
        title: 'Nouvelle fiche enregistrée',
        subtitle: `${latest.nom || 'Enquête'} ${latest.prenom || ''} • Région ${latest.region || 'Terrain'}`,
        time: latest.date_enquete || 'Récent',
        type: 'success',
      });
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
  }, [enquetes, stats]);

  // Pagination for recent surveys
  const totalPages = Math.ceil(enquetes.length / itemsPerPage) || 1;
  const paginatedEnquetes = enquetes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Vue d’ensemble</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Suivi centralisé en temps réel de la collecte terrain
        </p>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1: Total Enquêtes */}
        <div
          onClick={() => setActiveTab('enquetes')}
          className="stat-card-custom cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#1F4E79] text-white flex items-center justify-center shadow-xs">
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={totalSparkline} color="#1F4E79" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Total Enquêtes</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.totalEnquetes.toLocaleString('fr-FR')}</strong>
              <span>Global</span>
            </div>
            <span className="text-xs text-slate-500 mt-1 block">Toutes périodes confondues</span>
          </div>
        </div>

        {/* Card 2: Enquêtes aujourd'hui */}
        <div
          onClick={() => setActiveTab('enquetes')}
          className="stat-card-custom cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-sm">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={todaySparkline} color="#10b981" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Enquêtes aujourd’hui</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.enquetesToday}</strong>
              <span className={isPositiveToday ? 'text-emerald-700 bg-emerald-100' : 'text-slate-700 bg-slate-100'}>
                {todayDiffStr}
              </span>
            </div>
            <span className="text-xs text-emerald-600 mt-1 block font-medium">Activité terrain soutenue</span>
          </div>
        </div>

        {/* Card 3: Non synchronisées */}
        <div
          onClick={() => setActiveTab('synchronisation')}
          className="stat-card-custom cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
              <Cloud className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={syncSparkline} color="#f59e0b" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">En attente de sync</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.nonSynchronisees}</strong>
              <span className={stats.nonSynchronisees > 0 ? 'text-amber-800 bg-amber-100' : 'text-emerald-800 bg-emerald-100'}>
                {stats.nonSynchronisees > 0 ? 'En attente' : 'À jour'}
              </span>
            </div>
            <span className="text-xs text-amber-600 mt-1 block font-medium">Buffer SQLite hors-ligne</span>
          </div>
        </div>

        {/* Card 4: Doublons détectés */}
        <div
          onClick={() => setActiveTab('doublons')}
          className="stat-card-custom cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-start justify-between">
            <div className="w-10 h-10 rounded-xl bg-rose-600 text-white flex items-center justify-center shadow-sm">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <Sparkline data={dupSparkline} color="#ef4444" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Doublons détectés</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.doublonsDetectes}</strong>
              <span className={stats.doublonsDetectes > 0 ? 'text-rose-800 bg-rose-100' : 'text-emerald-800 bg-emerald-100'}>
                {stats.doublonsDetectes > 0 ? 'À vérifier' : 'Conforme'}
              </span>
            </div>
            <span className="text-xs text-rose-600 mt-1 block font-medium">
              {stats.doublonsDetectes > 0 ? 'Arbitrage requis' : 'Aucune anomalie'}
            </span>
          </div>
        </div>
      </div>

      {/* Middle Row: Donut Chart, Line Chart, Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Enquêtes par région (4 cols) */}
        <div className="lg:col-span-4 h-full">
          <RegionDonutChart />
        </div>

        {/* Évolution des enquêtes (5 cols) */}
        <div className="lg:col-span-5 h-full">
          <EvolutionLineChart />
        </div>

        {/* Activités récentes (3 cols) */}
        <div className="lg:col-span-3 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-lg mb-4 tracking-tight">Activités récentes</h3>
            
            <div className="space-y-4">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                      act.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : act.type === 'warning'
                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                        : 'bg-slate-100 text-slate-800 border-slate-200'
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
                    <p className="text-xs font-semibold text-slate-900 truncate">{act.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{act.subtitle}</p>
                    <span className="text-[10px] text-slate-400 font-mono">{act.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200">
            <button
              onClick={() => setActiveTab('synchronisation')}
              className="text-xs font-semibold text-slate-900 hover:text-emerald-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Voir le journal de synchronisation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Table: Dernières enquêtes - Placed Directly Without Background Border */}
      <div className="w-full">
        <div className="pb-4 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-lg tracking-tight">Dernières enquêtes</h3>
            <p className="text-xs text-slate-500 mt-0.5">Registre récent des fiches collectées sur le terrain</p>
          </div>
          <button
            onClick={() => setActiveTab('enquetes')}
            className="text-xs font-semibold text-slate-900 hover:text-emerald-700 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Voir toutes les enquêtes ({enquetes.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto min-h-[300px] pb-12 table-hover-custom">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Nom & Prénom</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Région</th>
                <th className="py-3 px-4">Date enquête</th>
                <th className="py-3 px-4">Enquêteur</th>
                <th className="py-3 px-4">Statut sync</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {paginatedEnquetes.map(item => (
                <tr
                  key={item.id}
                  onClick={() => viewEnqueteDetail(item)}
                  className="cursor-pointer hover:bg-slate-50 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-600">
                    {item.id}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {item.nom} {item.prenom}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                    {item.telephone}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-800 text-xs font-semibold border border-slate-200">
                      {item.region}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 text-xs font-mono">
                    {item.date_enquete}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 text-xs font-medium">
                    {item.enqueteur_nom}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`badge-status ${
                        item.sync_status === 'SYNCHRONISEE'
                          ? 'success'
                          : item.sync_status === 'EN_ATTENTE'
                          ? 'pending'
                          : 'failed'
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
                            label: 'Copier l’identifiant',
                            icon: <Copy className="w-4 h-4" />,
                            onClick: () => navigator.clipboard.writeText(item.id),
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
                        label={`Actions pour ${item.id}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="pt-4 flex items-center justify-between text-xs text-slate-500">
          <div>
            Page <span className="font-semibold text-slate-900">{currentPage}</span> sur <span className="font-semibold text-slate-900">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for Enquête Deletion */}
      <ConfirmDeleteModal
        isOpen={Boolean(enqueteToDelete)}
        title="Supprimer l'enquête de Supabase"
        itemName={enqueteToDelete ? `${enqueteToDelete.id} • ${enqueteToDelete.nom} ${enqueteToDelete.prenom}` : undefined}
        description="Cette action est irréversible et supprimera également toutes les réponses associées dans la base de données PostgreSQL Supabase."
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onClose={() => setEnqueteToDelete(null)}
      />
    </div>
  );
};
