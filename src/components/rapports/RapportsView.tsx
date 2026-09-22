import React from 'react';
import {
  FileBarChart,
  Download,
  Printer,
  PieChart,
  Users,
  Award,
  TrendingUp,
  MapPin,
  Calendar,
  Phone,
  Mail,
  Copy,
} from 'lucide-react';
import { useApp, isQuestionnaire1, isQuestionnaire2 } from '../../context/AppContext';
import { regionStatsData } from '../../data/initialData';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

export const RapportsView: React.FC = () => {
  const { enquetes, uniqueEnquetesDossiers, users, stats, setActiveTab, setSelectedRegionFilter } = useApp();

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(enquetes, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `rapport_enquetes_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Deduplicated enquetes: 1 Code Unique = 1 Enquête respondent (derived strictly from Q1 personal info)
  const deduplicatedEnquetes = React.useMemo(() => {
    const list = uniqueEnquetesDossiers && uniqueEnquetesDossiers.length > 0 ? uniqueEnquetesDossiers : enquetes;
    return (list || []).filter((e) => isQuestionnaire1(e) && !isQuestionnaire2(e));
  }, [uniqueEnquetesDossiers, enquetes]);

  // Real territorial coverage
  const { distinctRegions, distinctDistricts } = React.useMemo(() => {
    const regions = new Set<string>();
    const districts = new Set<string>();
    deduplicatedEnquetes.forEach((e) => {
      if (e.region?.trim() && e.region !== 'Non spécifié') regions.add(e.region.trim());
      if (e.district?.trim()) districts.add(e.district.trim());
      if (e.commune?.trim()) districts.add(e.commune.trim());
    });
    return {
      distinctRegions: Array.from(regions),
      distinctDistricts: Array.from(districts),
    };
  }, [deduplicatedEnquetes]);

  // Real age distribution
  const ageStats = React.useMemo(() => {
    const validAges = deduplicatedEnquetes
      .map((e) => Number(e.age))
      .filter((a) => !isNaN(a) && a >= 1 && a <= 120);
    if (validAges.length === 0) return { avg: null, min: null, max: null };
    const avg = Math.round(validAges.reduce((sum, a) => sum + a, 0) / validAges.length);
    return {
      avg,
      min: Math.min(...validAges),
      max: Math.max(...validAges),
    };
  }, [deduplicatedEnquetes]);

  // Real gender distribution (strictly from Questionnaire 1)
  const genderStats = React.useMemo(() => {
    let f = 0;
    let m = 0;
    deduplicatedEnquetes.forEach((e) => {
      if (isQuestionnaire2(e)) return;
      const s = (e.sexe || '').trim().toUpperCase();
      if (s.startsWith('F')) f++;
      else if (s.startsWith('M') || s.startsWith('H')) m++;
    });
    const total = f + m;
    if (total === 0) return { fPct: 0, mPct: 0, f: 0, m: 0 };
    const fPct = Math.round((f / total) * 100);
    return {
      fPct,
      mPct: 100 - fPct,
      f,
      m,
    };
  }, [deduplicatedEnquetes]);

  // Real data integrity rate
  const integrityRate = React.useMemo(() => {
    if (deduplicatedEnquetes.length === 0) return '100.0%';
    const rate = Math.max(0, ((deduplicatedEnquetes.length - stats.doublonsDetectes) / deduplicatedEnquetes.length) * 100);
    return `${rate.toFixed(1)}%`;
  }, [deduplicatedEnquetes.length, stats.doublonsDetectes]);

  // Real regional breakdown
  const regionalBreakdown = React.useMemo(() => {
    const regionColors: Record<string, string> = {
      'Analamanga': '#10b981',
      'Atsimo-Andrefana': '#0ea5e9',
      'Atsinanana': '#6366f1',
      'Vakinankaratra': '#f59e0b',
      'Boeny': '#ec4899',
      'Menabe': '#8b5cf6',
      'Diana': '#14b8a6',
      'Sava': '#f43f5e',
      'Itasy': '#84cc16',
      'Haute Matsiatra': '#06b6d4',
      'Non spécifié': '#94a3b8',
    };
    const defaultColors = ['#10b981', '#0ea5e9', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e', '#84cc16'];

    if (deduplicatedEnquetes.length === 0) {
      return [];
    }

    const counts: Record<string, number> = {};
    deduplicatedEnquetes.forEach((e) => {
      const reg = (e.region || '').trim() || 'Non spécifié';
      counts[reg] = (counts[reg] || 0) + 1;
    });

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const total = deduplicatedEnquetes.length;
    return entries.map(([name, count], idx) => ({
      name,
      count,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      color: regionColors[name] || defaultColors[idx % defaultColors.length],
    }));
  }, [deduplicatedEnquetes]);

  // Real surveyor productivity calculation from actual enquetes & users (1 unique respondent code = 1 survey)
  const rankedSurveyors = React.useMemo(() => {
    const enqueteurs = users.filter((u) => u.role === 'ENQUETEUR');
    return enqueteurs
      .map((usr) => {
        const userEnquetes = enquetes.filter((e) => {
          const idMatch =
            (e.id_enqueteur && String(e.id_enqueteur) === String(usr.id_user || usr.id)) ||
            (e.enqueteur_id && String(e.enqueteur_id) === String(usr.id_user || usr.id));
          const nameMatch =
            e.enqueteur_nom &&
            (e.enqueteur_nom.toLowerCase().includes(usr.nom.toLowerCase()) ||
              usr.nom.toLowerCase().includes(e.enqueteur_nom.toLowerCase()));
          return idMatch || nameMatch;
        });

        // Count unique respondent dossiers for this surveyor
        const surveyorCodes = new Set<string>();
        userEnquetes.forEach((e) => {
          const codeKey = (e.code_unique || '').trim().toLowerCase() || String(e.id_enquete || e.id);
          surveyorCodes.add(codeKey);
        });

        const fiches = surveyorCodes.size || usr.enquetes_count || 0;
        const synced = userEnquetes.filter((e) => e.sync_status === 'SYNCHRONISEE').length;
        const syncRate = userEnquetes.length > 0 ? Math.round((synced / userEnquetes.length) * 100) : 100;

        return {
          usr,
          fiches,
          syncRate,
        };
      })
      .sort((a, b) => b.fiches - a.fiches);
  }, [users, enquetes]);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Rapports & Statistiques</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Synthèse globale, répartition démographique et performance des équipes de collecte
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <div className="relative group">
            <button
              onClick={() => window.print()}
              title="Imprimer la synthèse"
              aria-label="Imprimer la synthèse"
              className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer flex items-center justify-center active:scale-95"
            >
              <Printer className="w-5 h-5" />
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:flex items-center px-2 py-1 bg-stone-900 text-white text-[11px] font-serif rounded shadow-md whitespace-nowrap z-30 pointer-events-none">
              Imprimer la synthèse
            </div>
          </div>

          <div className="relative group">
            <button
              onClick={handleExportJSON}
              title="Exporter données (JSON)"
              aria-label="Exporter données (JSON)"
              className="p-2 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer flex items-center justify-center active:scale-95"
            >
              <Download className="w-5 h-5" />
            </button>
            <div className="absolute right-0 top-full mt-1 hidden group-hover:flex items-center px-2 py-1 bg-stone-900 text-white text-[11px] font-serif rounded shadow-md whitespace-nowrap z-30 pointer-events-none">
              Exporter données (JSON)
            </div>
          </div>
        </div>
      </div>

      {/* Overview Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Couverture territoriale</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight">
            {distinctRegions.length > 0 ? `${distinctRegions.length} Région${distinctRegions.length > 1 ? 's' : ''}` : '0 Région'}
          </p>
          <span className="text-xs font-serif italic text-stone-600 mt-1 inline-block">
            {distinctDistricts.length > 0 ? `${distinctDistricts.length} zone(s) couverte(s)` : 'En attente de relevé'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Âge moyen répondants</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight font-mono">
            {ageStats.avg ? `${ageStats.avg} ans` : 'N/D'}
          </p>
          <span className="text-xs font-serif italic text-stone-600 mt-1 inline-block">
            {ageStats.min && ageStats.max ? `Tranche ${ageStats.min} - ${ageStats.max} ans` : 'Données d’âge en attente'}
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Répartition par genre</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight font-mono">
            {genderStats.fPct}% F / {genderStats.mPct}% M
          </p>
          <span className="text-xs font-serif italic text-stone-600 mt-1 inline-block">
            {genderStats.f} femmes • {genderStats.m} hommes
          </span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Taux d’intégrité fiches</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight font-mono">
            {integrityRate}
          </p>
          <span className={`text-xs font-serif italic mt-1 inline-block ${stats.doublonsDetectes > 0 ? 'text-amber-800' : 'text-emerald-800'}`}>
            {stats.doublonsDetectes > 0 ? `${stats.doublonsDetectes} doublon(s) sous surveillance` : 'Doublons filtrés avec succès'}
          </span>
        </div>
      </div>

      {/* Grid: Region breakdown & Surveyor Leaderboard - Placed Directly Without Background Border */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-2">
        {/* Region Breakdown Table */}
        <div className="w-full">
          <h3 className="font-serif font-bold text-stone-900 text-base mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-stone-700" />
            Répartition par Région & Taux d’achèvement
          </h3>

          <div className="space-y-2.5">
            {regionalBreakdown.map((r) => (
              <div
                key={r.name}
                onClick={() => {
                  if (setSelectedRegionFilter) setSelectedRegionFilter(r.name);
                  setActiveTab('enquetes');
                }}
                className="group p-2 rounded-lg hover:bg-stone-50 transition-all cursor-pointer border border-transparent hover:border-stone-200"
                title={`Voir les enquêtes pour la région ${r.name}`}
              >
                <div className="flex justify-between text-xs font-serif text-stone-800 mb-1.5">
                  <span className="font-semibold group-hover:text-[#1F4E79] transition-colors">{r.name}</span>
                  <span className="font-mono text-stone-600 font-medium">{r.count} enquêtes ({r.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.max(r.percentage, r.count > 0 ? 4 : 0)}%`,
                      backgroundColor: r.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Surveyor Productivity Leaderboard Table */}
        <div className="w-full">
          <h3 className="font-serif font-bold text-stone-900 text-base mb-4 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-700" />
            Classement Productivité des Enquêteurs
          </h3>

          <div className="overflow-x-auto min-h-[320px] pb-12">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3 w-12 text-center">Rang</th>
                  <th className="py-2.5 px-3">Enquêteur</th>
                  <th className="py-2.5 px-3 text-right">Fiches</th>
                  <th className="py-2.5 px-3 text-center">Sync</th>
                  <th className="py-2.5 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200/60 text-stone-800">
                {rankedSurveyors.map(({ usr, fiches, syncRate }, rank) => {
                  const surveyorActions: ActionMenuItem[] = [
                    {
                      label: 'Copier le téléphone',
                      icon: <Phone className="w-4 h-4" />,
                      onClick: () => navigator.clipboard.writeText(usr.telephone),
                    },
                    {
                      label: 'Copier l’adresse email',
                      icon: <Mail className="w-4 h-4" />,
                      onClick: () => navigator.clipboard.writeText(usr.email),
                    },
                    {
                      label: 'Copier l’identifiant',
                      icon: <Copy className="w-4 h-4" />,
                      onClick: () => navigator.clipboard.writeText(usr.id),
                      dividerBefore: true,
                    },
                  ];

                  return (
                    <tr key={usr.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`w-6 h-6 mx-auto rounded-md flex items-center justify-center font-mono font-bold text-xs ${
                            rank === 0
                              ? 'bg-amber-100 text-amber-900'
                              : rank === 1
                              ? 'bg-stone-200 text-stone-800'
                              : rank === 2
                              ? 'bg-stone-100 text-stone-700'
                              : 'bg-stone-50 text-stone-500'
                          }`}
                        >
                          {rank + 1}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-xs font-serif font-semibold text-stone-900">
                          {usr.prenom} {usr.nom}
                        </p>
                        <span className="text-[11px] text-stone-500 font-mono">
                          {usr.telephone}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-bold text-stone-900">
                        {fiches}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="text-[10px] text-emerald-800 font-mono font-semibold px-2 py-0.5 bg-emerald-50 rounded border border-emerald-200">
                          {syncRate}%
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <div
                          className="inline-flex items-center justify-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ActionMenu
                            id={`surveyor-action-menu-${usr.id}`}
                            items={surveyorActions}
                            align="right"
                            label={`Actions pour ${usr.prenom} ${usr.nom}`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
