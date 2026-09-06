import React, { useState } from 'react';
import {
  Copy,
  GitMerge,
  CheckCircle2,
  Trash2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Search,
  Filter,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DuplicateReport } from '../../types';
import { MergeDuplicatesModal } from './MergeDuplicatesModal';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

export const DoublonsView: React.FC = () => {
  const {
    duplicates,
    enquetes,
    markDuplicateValid,
    deleteDuplicateReport,
    setSelectedDuplicate,
    setIsMergeModalOpen,
    viewEnqueteDetail,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<string>('TOUS');

  const filteredDuplicates = duplicates.filter(dup => {
    if (statusFilter === 'TOUS') return true;
    return dup.status === statusFilter;
  });

  const pendingCount = duplicates.filter(d => d.status === 'PENDING').length;
  const resolvedCount = duplicates.filter(d => d.status === 'RESOLVED' || d.status === 'VALID').length;

  const handleOpenMerge = (dup: DuplicateReport) => {
    setSelectedDuplicate(dup);
    setIsMergeModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Gestion des Doublons</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Algorithme de détection des fiches redondantes, fusions de données et contrôle d’intégrité
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-amber-700 text-white flex items-center justify-center shadow-xs shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">À vérifier</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{pendingCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-emerald-800 text-white flex items-center justify-center shadow-xs shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Résolus ou validés</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight">{resolvedCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-stone-900 text-stone-50 flex items-center justify-center shadow-xs shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-medium">Taux de précision</span>
            <p className="text-3xl font-serif font-bold text-stone-900 mt-0.5 tracking-tight font-mono">94.8%</p>
          </div>
        </div>
      </div>

      {/* Main Table - Placed Directly Without Background Border */}
      <div className="w-full">
        {/* Table Filter Header */}
        <div className="pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-serif font-bold text-stone-900 text-sm tracking-tight">Rapports de duplications suspectes</h3>
            <span className="text-xs font-mono text-stone-500">({filteredDuplicates.length})</span>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-stone-400" />
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-stone-300 rounded-md px-2.5 py-1.5 font-medium text-stone-800 focus:outline-hidden cursor-pointer"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="PENDING">À vérifier uniquement</option>
              <option value="VALID">Validés comme distincts</option>
              <option value="RESOLVED">Fusionnés / Résolus</option>
            </select>
          </div>
        </div>

        {/* Table Rows */}
        <div className="overflow-x-auto min-h-[360px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4">ID Rapport</th>
                <th className="py-3 px-4">Fiche 1</th>
                <th className="py-3 px-4">Fiche 2</th>
                <th className="py-3 px-4">Raison de détection</th>
                <th className="py-3 px-3 text-center">Score</th>
                <th className="py-3 px-4">Statut</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {filteredDuplicates.length > 0 ? (
                filteredDuplicates.map(item => {
                  const fiche1 = enquetes.find(e => e.id === item.enquete_id_1);
                  const fiche2 = enquetes.find(e => e.id === item.enquete_id_2);

                  return (
                    <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-6 font-mono text-xs font-bold text-stone-900">
                        {item.id}
                      </td>

                      {/* Fiche 1 */}
                      <td className="py-3.5 px-4">
                        {fiche1 ? (
                          <div
                            onClick={() => viewEnqueteDetail(fiche1)}
                            className="cursor-pointer group"
                          >
                            <span className="font-mono text-xs font-semibold text-stone-900 group-hover:underline block">
                              {fiche1.id}
                            </span>
                            <span className="text-xs font-serif font-semibold text-stone-900">
                              {fiche1.nom} {fiche1.prenom}
                            </span>
                            <span className="text-[11px] text-stone-500 block font-mono">
                              {fiche1.telephone}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400 font-mono">
                            {item.enquete_id_1} (archivée)
                          </span>
                        )}
                      </td>

                      {/* Fiche 2 */}
                      <td className="py-3.5 px-4">
                        {fiche2 ? (
                          <div
                            onClick={() => viewEnqueteDetail(fiche2)}
                            className="cursor-pointer group"
                          >
                            <span className="font-mono text-xs font-semibold text-stone-900 group-hover:underline block">
                              {fiche2.id}
                            </span>
                            <span className="text-xs font-serif font-semibold text-stone-900">
                              {fiche2.nom} {fiche2.prenom}
                            </span>
                            <span className="text-[11px] text-stone-500 block font-mono">
                              {fiche2.telephone}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400 font-mono">
                            {item.enquete_id_2} (archivée)
                          </span>
                        )}
                      </td>

                      {/* Raison */}
                      <td className="py-3.5 px-4 text-xs text-stone-700 max-w-xs">
                        <p className="line-clamp-2">{item.reason}</p>
                        <span className="text-[10px] text-stone-500 block mt-0.5 font-mono">
                          Détecté le {item.detected_at}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="py-3.5 px-3 text-center">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border ${
                            item.confidence_score >= 80
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : item.confidence_score >= 60
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-stone-100 text-stone-700 border-stone-200'
                          }`}
                        >
                          {item.confidence_score}%
                        </span>
                      </td>

                      {/* Statut */}
                      <td className="py-3.5 px-4">
                        {item.status === 'PENDING' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            À vérifier
                          </span>
                        ) : item.status === 'VALID' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Validé (distinct)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-mono font-medium bg-stone-100 text-stone-800 border border-stone-300">
                            Fusionné
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div
                          className="inline-flex items-center justify-end"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ActionMenu
                            id={`doublon-action-menu-${item.id}`}
                            items={[
                              ...(item.status === 'PENDING' && fiche1 && fiche2
                                ? [
                                    {
                                      label: 'Fusionner les fiches',
                                      icon: <GitMerge className="w-4 h-4" />,
                                      onClick: () => handleOpenMerge(item),
                                      variant: 'success' as const,
                                    },
                                    {
                                      label: 'Valider (deux personnes distinctes)',
                                      icon: <CheckCircle2 className="w-4 h-4" />,
                                      onClick: () => markDuplicateValid(item.id),
                                    },
                                  ]
                                : []),
                              ...(fiche1
                                ? [
                                    {
                                      label: `Consulter Fiche 1 (${fiche1.nom} ${fiche1.prenom})`,
                                      icon: <Eye className="w-4 h-4" />,
                                      onClick: () => viewEnqueteDetail(fiche1),
                                      dividerBefore: item.status === 'PENDING',
                                    },
                                  ]
                                : []),
                              ...(fiche2
                                ? [
                                    {
                                      label: `Consulter Fiche 2 (${fiche2.nom} ${fiche2.prenom})`,
                                      icon: <Eye className="w-4 h-4" />,
                                      onClick: () => viewEnqueteDetail(fiche2),
                                    },
                                  ]
                                : []),
                              {
                                label: 'Copier l’identifiant du rapport',
                                icon: <Copy className="w-4 h-4" />,
                                onClick: () => navigator.clipboard.writeText(item.id),
                                dividerBefore: true,
                              },
                              {
                                label: 'Supprimer ce rapport',
                                icon: <Trash2 className="w-4 h-4" />,
                                onClick: () => {
                                  if (window.confirm('Supprimer ce rapport de doublon ?')) {
                                    deleteDuplicateReport(item.id);
                                  }
                                },
                                variant: 'danger' as const,
                                dividerBefore: true,
                              },
                            ]}
                            align="right"
                            label={`Actions pour le doublon ${item.id}`}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-sm text-stone-400 font-serif italic">
                    Aucun doublon trouvé pour ce statut.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <MergeDuplicatesModal />
    </div>
  );
};
