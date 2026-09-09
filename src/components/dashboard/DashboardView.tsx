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

export const DashboardView: React.FC = () => {
  const {
    stats,
    enquetes,
    setActiveTab,
    viewEnqueteDetail,
    openEditEnquete,
    deleteEnquete,
  } = useApp();

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [enqueteToDelete, setEnqueteToDelete] = useState<Enquete | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!enqueteToDelete) return;
    setIsDeleting(true);
    try {
      await deleteEnquete(enqueteToDelete.id_enquete || enqueteToDelete.id);
      setEnqueteToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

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
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-slate-50 flex items-center justify-center shadow-xs">
              <ClipboardList className="w-5 h-5 text-emerald-400" />
            </div>
            <Sparkline data={[2100, 2180, 2240, 2310, 2380, 2420, 2458]} color="#0f172a" />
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
            <Sparkline data={[42, 55, 60, 68, 72, 75, 78]} color="#10b981" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Enquêtes aujourd’hui</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.enquetesToday}</strong>
              <span className="text-emerald-700 bg-emerald-100">+12%</span>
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
            <Sparkline data={[20, 25, 45, 38, 42, 36, 34]} color="#f59e0b" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">En attente de sync</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.nonSynchronisees}</strong>
              <span className="text-amber-800 bg-amber-100">En attente</span>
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
            <Sparkline data={[8, 14, 11, 15, 10, 14, 12]} color="#ef4444" />
          </div>
          <div className="mt-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Doublons détectés</span>
            <div className="stat-row-custom mt-1">
              <strong>{stats.doublonsDetectes}</strong>
              <span className="text-rose-800 bg-rose-100">À vérifier</span>
            </div>
            <span className="text-xs text-rose-600 mt-1 block font-medium">Arbitrage requis</span>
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
              {/* Item 1 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">Synchronisation réussie</p>
                  <p className="text-[11px] text-slate-500">45 enquêtes synchronisées</p>
                  <span className="text-[10px] text-slate-400 font-mono">Il y a 10 min</span>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-800 border border-rose-200 flex items-center justify-center shrink-0 mt-0.5">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">Doublon potentiel détecté</p>
                  <p className="text-[11px] text-slate-500">Rakoto Jean (Score 98%)</p>
                  <span className="text-[10px] text-slate-400 font-mono">Il y a 25 min</span>
                </div>
              </div>

              {/* Item 3 */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 border border-slate-200 flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-900 truncate">Quota de commune atteint</p>
                  <p className="text-[11px] text-slate-500">Analamanga (100%)</p>
                  <span className="text-[10px] text-slate-400 font-mono">Il y a 1 heure</span>
                </div>
              </div>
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
                            label: 'Supprimer',
                            icon: <Trash2 className="w-4 h-4" />,
                            onClick: () => setEnqueteToDelete(item),
                            variant: 'danger' as const,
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
      {enqueteToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-stone-300 w-full max-w-md overflow-hidden p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center shrink-0 border border-rose-200">
                <Trash2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Supprimer cette enquête de Supabase ?
                </h3>
                <p className="text-xs text-stone-500 mt-1 leading-relaxed">
                  Fiche <strong className="text-stone-900 font-semibold">{enqueteToDelete.id}</strong> • Répondant:{' '}
                  <strong className="text-stone-900 font-semibold">
                    {enqueteToDelete.nom} {enqueteToDelete.prenom}
                  </strong>
                </p>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Cette action supprimera également les réponses associées dans la table REPONSE de Supabase.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setEnqueteToDelete(null)}
                className="px-4 py-2 border border-stone-300 text-stone-800 hover:bg-stone-100 rounded-xl text-xs font-serif font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-serif font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Suppression en cours...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Supprimer définitivement</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
