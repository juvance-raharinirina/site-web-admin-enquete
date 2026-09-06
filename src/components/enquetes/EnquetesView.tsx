import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Download,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CheckSquare,
  Square,
  FileSpreadsheet,
  X,
  Copy,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Enquete, SyncStatus } from '../../types';
import { ActionMenu, ActionMenuItem } from '../common/ActionMenu';

export const EnquetesView: React.FC = () => {
  const {
    enquetes,
    viewEnqueteDetail,
    openEditEnquete,
    deleteEnquete,
    openCreateEnquete,
    forceSyncEnquete,
  } = useApp();

  // Filters state
  const [localSearch, setLocalSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('TOUS');
  const [selectedSync, setSelectedSync] = useState<string>('TOUS');
  const [selectedDateRange, setSelectedDateRange] = useState<string>('TOUS');

  // Multi selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Region options dynamically extracted from dataset
  const dynamicRegions = useMemo(() => {
    const list = Array.from(new Set(enquetes.map(e => e.region).filter(Boolean)));
    return ['TOUS', ...list.sort()];
  }, [enquetes]);

  // Dynamic counts for filters
  const regionCounts = useMemo(() => {
    const map: Record<string, number> = {};
    enquetes.forEach(e => {
      if (e.region) {
        map[e.region] = (map[e.region] || 0) + 1;
      }
    });
    return map;
  }, [enquetes]);

  const syncCounts = useMemo(() => {
    return {
      SYNCHRONISEE: enquetes.filter(e => e.sync_status === 'SYNCHRONISEE').length,
      EN_ATTENTE: enquetes.filter(e => e.sync_status === 'EN_ATTENTE').length,
      ECHEC: enquetes.filter(e => e.sync_status === 'ECHEC').length,
    };
  }, [enquetes]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (localSearch.trim()) count++;
    if (selectedRegion !== 'TOUS') count++;
    if (selectedSync !== 'TOUS') count++;
    if (selectedDateRange !== 'TOUS') count++;
    return count;
  }, [localSearch, selectedRegion, selectedSync, selectedDateRange]);

  // Filtered dataset
  const filteredEnquetes = useMemo(() => {
    return enquetes.filter(item => {
      // Search match
      const query = localSearch.toLowerCase().trim();
      const matchSearch =
        query === '' ||
        `${item.nom} ${item.prenom}`.toLowerCase().includes(query) ||
        item.telephone.includes(query) ||
        item.id.toLowerCase().includes(query) ||
        item.commune.toLowerCase().includes(query);

      // Region match
      const matchRegion = selectedRegion === 'TOUS' || item.region === selectedRegion;

      // Sync status match
      const matchSync = selectedSync === 'TOUS' || item.sync_status === selectedSync;

      // Date range match
      let matchDate = true;
      if (selectedDateRange === 'TODAY') {
        const todayStr = new Date().toISOString().slice(0, 10);
        matchDate = item.date_enquete.startsWith(todayStr) || item.date_enquete.startsWith('2025-05-13');
      } else if (selectedDateRange === '7D') {
        matchDate = true;
      }

      return matchSearch && matchRegion && matchSync && matchDate;
    });
  }, [enquetes, localSearch, selectedRegion, selectedSync, selectedDateRange]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredEnquetes.length / itemsPerPage) || 1;
  const paginatedList = filteredEnquetes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Selection toggle
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedList.map(e => e.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Batch actions
  const handleBatchSync = async () => {
    for (const id of selectedIds) {
      await forceSyncEnquete(id);
    }
    setSelectedIds([]);
  };

  const handleBatchDelete = () => {
    if (window.confirm(`Supprimer définitivement ${selectedIds.length} enquête(s) ?`)) {
      selectedIds.forEach(id => deleteEnquete(id));
      setSelectedIds([]);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['ID', 'Nom', 'Prenom', 'Sexe', 'Age', 'Telephone', 'Region', 'District', 'Commune', 'DateEnquete', 'SyncStatus', 'Enqueteur'];
    const rows = filteredEnquetes.map(e => [
      e.id,
      `"${e.nom}"`,
      `"${e.prenom}"`,
      e.sexe,
      e.age,
      `"${e.telephone}"`,
      `"${e.region}"`,
      `"${e.district}"`,
      `"${e.commune}"`,
      `"${e.date_enquete}"`,
      e.sync_status,
      `"${e.enqueteur_nom}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `enquetes_terrain_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">Registre des Enquêtes</h1>
          <p className="text-xs sm:text-sm text-stone-500 font-serif italic mt-0.5">
            Base centrale des données collectées sur le terrain par les enquêteurs
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
            title="Exporter en CSV"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Exporter CSV</span>
          </button>
          <button
            onClick={openCreateEnquete}
            className="custom-btn-primary flex items-center gap-2 text-xs"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Nouvelle enquête</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar - Directly Placed Without Background Border */}
      <div className="w-full space-y-2.5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
          {/* Search field */}
          <div className="relative flex-1 min-w-0">
            <input
              type="text"
              value={localSearch}
              onChange={e => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Rechercher par nom, téléphone, ID ou commune..."
              className="w-full pl-9 pr-8 py-2 bg-stone-50 hover:bg-stone-100/80 focus:bg-white border border-stone-300 rounded-lg text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-1 focus:ring-stone-500 focus:border-stone-500 transition-colors"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {localSearch && (
              <button
                onClick={() => {
                  setLocalSearch('');
                  setCurrentPage(1);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-0.5 rounded cursor-pointer"
                title="Effacer la recherche"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Select filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Region */}
            <div className="relative">
              <select
                value={selectedRegion}
                onChange={e => {
                  setSelectedRegion(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedRegion !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Toutes régions ({enquetes.length})
                </option>
                {dynamicRegions
                  .filter(r => r !== 'TOUS')
                  .map(r => (
                    <option key={r} value={r} className="bg-white text-stone-900">
                      {r} ({regionCounts[r] || 0})
                    </option>
                  ))}
              </select>
            </div>

            {/* Sync status */}
            <div className="relative">
              <select
                value={selectedSync}
                onChange={e => {
                  setSelectedSync(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedSync !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Tous statuts sync ({enquetes.length})
                </option>
                <option value="SYNCHRONISEE" className="bg-white text-stone-900">
                  🟢 Synchronisée ({syncCounts.SYNCHRONISEE})
                </option>
                <option value="EN_ATTENTE" className="bg-white text-stone-900">
                  🟡 En attente ({syncCounts.EN_ATTENTE})
                </option>
                <option value="ECHEC" className="bg-white text-stone-900">
                  🔴 Échec ({syncCounts.ECHEC})
                </option>
              </select>
            </div>

            {/* Date filter */}
            <div className="relative">
              <select
                value={selectedDateRange}
                onChange={e => {
                  setSelectedDateRange(e.target.value);
                  setCurrentPage(1);
                }}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer focus:outline-hidden ${
                  selectedDateRange !== 'TOUS'
                    ? 'bg-stone-900 text-stone-50 border-stone-900 font-semibold shadow-xs'
                    : 'bg-stone-50 hover:bg-stone-100/80 text-stone-800 border-stone-300'
                }`}
              >
                <option value="TOUS" className="bg-white text-stone-900">
                  Toutes les dates
                </option>
                <option value="TODAY" className="bg-white text-stone-900">
                  Aujourd’hui
                </option>
                <option value="7D" className="bg-white text-stone-900">
                  7 derniers jours
                </option>
              </select>
            </div>

            {/* Reset button if any filter active */}
            {activeFiltersCount > 0 && (
              <button
                onClick={() => {
                  setSelectedRegion('TOUS');
                  setSelectedSync('TOUS');
                  setSelectedDateRange('TOUS');
                  setLocalSearch('');
                  setCurrentPage(1);
                }}
                className="px-2.5 py-2 text-xs text-rose-700 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-colors font-medium flex items-center gap-1 cursor-pointer"
                title="Réinitialiser tous les filtres"
              >
                <X className="w-3.5 h-3.5" />
                <span>Réinitialiser ({activeFiltersCount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Dynamic active filter chips & live count summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 py-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-stone-700 font-medium text-[11px] sm:text-xs">
              {filteredEnquetes.length} {filteredEnquetes.length <= 1 ? 'enquête' : 'enquêtes'}{' '}
              {filteredEnquetes.length !== enquetes.length ? `sur ${enquetes.length}` : 'au total'}
            </span>

            {localSearch.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Recherche: "{localSearch}"
                <button
                  onClick={() => {
                    setLocalSearch('');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedRegion !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Région: {selectedRegion}
                <button
                  onClick={() => {
                    setSelectedRegion('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedSync !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Statut:{' '}
                {selectedSync === 'SYNCHRONISEE'
                  ? 'Synchronisée'
                  : selectedSync === 'EN_ATTENTE'
                  ? 'En attente'
                  : 'Échec'}
                <button
                  onClick={() => {
                    setSelectedSync('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedDateRange !== 'TOUS' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-stone-200/80 text-stone-800 rounded-md font-mono text-[11px]">
                Date: {selectedDateRange === 'TODAY' ? 'Aujourd’hui' : '7 derniers jours'}
                <button
                  onClick={() => {
                    setSelectedDateRange('TOUS');
                    setCurrentPage(1);
                  }}
                  className="hover:text-rose-700 cursor-pointer ml-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        </div>

        {/* Batch action bar if items selected */}
        {selectedIds.length > 0 && (
          <div className="p-2.5 bg-stone-100 rounded-lg border border-stone-300 flex items-center justify-between text-xs text-stone-900 animate-in fade-in duration-100">
            <span className="font-serif font-semibold">
              {selectedIds.length} enquête(s) sélectionnée(s)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBatchSync}
                className="px-3 py-1 bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 font-medium rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-stone-700" />
                <span>Forcer la synchronisation</span>
              </button>
              <button
                onClick={handleBatchDelete}
                className="px-3 py-1 bg-rose-800 hover:bg-rose-900 text-white font-medium rounded-md shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Surveys Table - Directly Placed */}
      <div className="w-full">
        <div className="overflow-x-auto min-h-[380px] pb-16">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 text-[11px] font-serif uppercase tracking-wider font-semibold">
                <th className="py-3 px-4 w-10 text-center">
                  <button onClick={toggleSelectAll} className="cursor-pointer text-stone-400 hover:text-stone-700">
                    {selectedIds.length === paginatedList.length && paginatedList.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-stone-900" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-3">ID</th>
                <th className="py-3 px-4">Nom & Prénom</th>
                <th className="py-3 px-3">Âge</th>
                <th className="py-3 px-3">Sexe</th>
                <th className="py-3 px-4">Téléphone</th>
                <th className="py-3 px-4">Région</th>
                <th className="py-3 px-4">Date enquête</th>
                <th className="py-3 px-4">Sync Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/60 text-stone-800">
              {paginatedList.length > 0 ? (
                paginatedList.map(item => {
                  const isChecked = selectedIds.includes(item.id);
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-stone-50/70 transition-colors ${isChecked ? 'bg-stone-50' : ''}`}
                    >
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={() => toggleSelectOne(item.id)}
                          className="cursor-pointer text-stone-400 hover:text-stone-700"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-stone-900" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td
                        onClick={() => viewEnqueteDetail(item)}
                        className="py-3.5 px-3 font-mono text-xs font-bold text-stone-600 cursor-pointer hover:text-emerald-700"
                      >
                        {item.id}
                      </td>
                      <td
                        onClick={() => viewEnqueteDetail(item)}
                        className="py-3.5 px-4 cursor-pointer"
                      >
                        <span className="font-serif font-bold text-stone-900 block hover:text-emerald-700 transition-colors">
                          {item.nom} {item.prenom}
                        </span>
                        <span className="text-xs text-stone-500 font-serif italic">
                          {item.commune}, {item.district}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-xs font-semibold text-stone-700 font-mono">
                        {item.age} ans
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-mono font-bold ${
                            item.sexe === 'M' ? 'bg-slate-100 text-slate-800' : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          {item.sexe}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-700 font-mono text-xs font-medium">
                        {item.telephone}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-800 text-xs font-medium">
                          {item.region}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-600 text-xs font-mono">
                        {item.date_enquete}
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
                            id={`enquete-action-menu-${item.id}`}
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
                              ...(item.sync_status !== 'SYNCHRONISEE'
                                ? [
                                    {
                                      label: 'Forcer la synchronisation',
                                      icon: <RotateCw className="w-4 h-4" />,
                                      onClick: () => forceSyncEnquete(item.id),
                                      variant: 'success' as const,
                                    },
                                  ]
                                : []),
                              {
                                label: 'Copier l’identifiant',
                                icon: <Copy className="w-4 h-4" />,
                                onClick: () => navigator.clipboard.writeText(item.id),
                                dividerBefore: true,
                              },
                              {
                                label: 'Supprimer',
                                icon: <Trash2 className="w-4 h-4" />,
                                onClick: () => {
                                  if (
                                    window.confirm(
                                      `Confirmer la suppression de l'enquête ${item.id} (${item.nom} ${item.prenom}) ?`
                                    )
                                  ) {
                                    deleteEnquete(item.id);
                                  }
                                },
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
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-sm text-stone-400 font-serif italic">
                    Aucune enquête ne correspond aux critères de recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500 font-mono">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-md border border-stone-200 text-stone-700 disabled:opacity-40 hover:bg-stone-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
              <button
                key={num}
                onClick={() => setCurrentPage(num)}
                className={`w-7 h-7 rounded-md font-mono transition-colors ${
                  currentPage === num
                    ? 'bg-stone-900 text-white font-bold'
                    : 'text-stone-700 hover:bg-stone-100'
                }`}
              >
                {num}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-md border border-stone-200 text-stone-700 disabled:opacity-40 hover:bg-stone-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span>Afficher</span>
              <select
                value={itemsPerPage}
                onChange={e => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-stone-200 rounded-md px-2 py-1 bg-white text-stone-800 font-mono cursor-pointer"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
              <span>par page</span>
            </div>
            <span>•</span>
            <span>Total : <strong className="text-stone-900">{filteredEnquetes.length}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
