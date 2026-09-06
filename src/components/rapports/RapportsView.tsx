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
import { useApp } from '../../context/AppContext';
import { regionStatsData } from '../../data/initialData';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

export const RapportsView: React.FC = () => {
  const { enquetes, users, stats } = useApp();

  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(enquetes, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `rapport_enquetes_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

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
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-lg text-xs font-medium flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-stone-600" />
            <span>Imprimer la synthèse</span>
          </button>
          <button
            onClick={handleExportJSON}
            className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-50 rounded-lg text-xs font-medium flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4 text-stone-300" />
            <span>Exporter données (JSON)</span>
          </button>
        </div>
      </div>

      {/* Overview Analytics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Couverture territoriale</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight">22 Régions</p>
          <span className="text-xs font-serif italic text-stone-600 mt-1 inline-block">119 Districts couverts</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Âge moyen répondants</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight font-mono">35.4 ans</p>
          <span className="text-xs font-serif italic text-stone-600 mt-1 inline-block">Tranche 18 - 72 ans</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Répartition par genre</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight font-mono">52% F / 48% M</p>
          <span className="text-xs font-serif italic text-stone-600 mt-1 inline-block">Équilibre démographique</span>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs">
          <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Taux d’intégrité fiches</span>
          <p className="text-3xl font-serif font-bold text-stone-900 mt-1 tracking-tight font-mono">99.5%</p>
          <span className="text-xs font-serif italic text-emerald-800 mt-1 inline-block">Doublons filtrés avec succès</span>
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

          <div className="space-y-3.5">
            {regionStatsData.map(r => (
              <div key={r.name} className="space-y-1">
                <div className="flex justify-between text-xs font-serif text-stone-800">
                  <span className="font-semibold">{r.name}</span>
                  <span className="font-mono text-stone-600">{r.count} enquêtes ({r.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${r.percentage}%`,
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
                {users
                  .filter((u) => u.role === 'ENQUETEUR')
                  .map((usr, rank) => {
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
                          {usr.enquetes_count || 0}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="text-[10px] text-emerald-800 font-mono font-semibold px-2 py-0.5 bg-emerald-50 rounded border border-emerald-200">
                            99%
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
