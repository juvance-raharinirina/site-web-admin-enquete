import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Megaphone,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  FileText,
  Paperclip,
  Eye,
  Edit2,
  Trash2,
  Check,
  CheckCheck,
  Layers,
  LayoutGrid,
  List,
  Calendar,
  Users,
  MapPin,
  ExternalLink,
  ChevronRight,
  Sparkles,
  X,
  Loader2,
  FileImage,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Annonce, AnnonceFichier, AnnoncePriorite, AnnonceStatut } from '../../types';
import { AnnonceDetailModal } from './AnnonceDetailModal';
import { AnnonceFormModal } from './AnnonceFormModal';
import { AnnonceDeleteModal } from './AnnonceDeleteModal';
import { UrgentAnnonceBanner } from './UrgentAnnonceBanner';
import { InlineFileCadre } from './InlineFileCadre';
import { FilePreviewModal } from './FilePreviewModal';
import { formatRelativeTime } from '../../utils/formatters';

export const AnnoncesView: React.FC = () => {
  const {
    annonces,
    annoncesLoading,
    refreshAnnonces,
    createAnnonce,
    updateAnnonce,
    deleteAnnonce,
    clearAllAnnonces,
    markAnnonceAsRead,
    isAdmin,
    currentUser,
    authCredentials,
    stats,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTabFilter, setActiveTabFilter] = useState<'all' | 'unread' | 'urgent' | 'drafts' | 'archived'>('all');
  const [selectedPriorite, setSelectedPriorite] = useState<string>('all');
  const [selectedCible, setSelectedCible] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const [selectedAnnonce, setSelectedAnnonce] = useState<Annonce | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [annonceToEdit, setAnnonceToEdit] = useState<Annonce | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [annonceToDelete, setAnnonceToDelete] = useState<Annonce | null>(null);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [isClearingAll, setIsClearingAll] = useState(false);
  const [cardPreviewFichier, setCardPreviewFichier] = useState<AnnonceFichier | null>(null);

  const handleDownloadFichier = (f: AnnonceFichier) => {
    const fileSource = f.data_url || f.url || f.chemin_storage;
    if (!fileSource) return;

    if (fileSource.startsWith('/api/')) {
      const link = document.createElement('a');
      link.href = `${fileSource}?download=1`;
      link.download = f.nom_fichier || 'fichier_joint';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const link = document.createElement('a');
    link.href = fileSource;
    link.download = f.nom_fichier || 'fichier_joint';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentUserId = currentUser?.id_user || authCredentials?.id_user || 1;

  // Filtered Annonces
  const filteredAnnonces = useMemo(() => {
    return annonces.filter((a) => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inTitle = (a.titre || '').toLowerCase().includes(q);
        const inContent = (a.contenu || '').toLowerCase().includes(q);
        const inAuthor = (a.author_name || '').toLowerCase().includes(q);
        const inRegion = (a.cible_valeur || '').toLowerCase().includes(q);
        const inFiles = (a.fichiers || []).some((f) => f.nom_fichier.toLowerCase().includes(q));
        if (!inTitle && !inContent && !inAuthor && !inRegion && !inFiles) {
          return false;
        }
      }

      // Tab filter
      if (activeTabFilter === 'unread') {
        if (a.statut !== 'PUBLIEE') return false;
        if (a.est_lu) return false;
      } else if (activeTabFilter === 'urgent') {
        if (a.priorite !== 'URGENTE') return false;
      } else if (activeTabFilter === 'drafts') {
        if (a.statut !== 'BROUILLON') return false;
      } else if (activeTabFilter === 'archived') {
        if (a.statut !== 'ARCHIVEE') return false;
      } else {
        // 'all' tab shows published & drafts for admin, published for surveyors
        if (!isAdmin && a.statut !== 'PUBLIEE') return false;
      }

      // Priority dropdown filter
      if (selectedPriorite !== 'all' && a.priorite !== selectedPriorite) {
        return false;
      }

      // Cible dropdown filter
      if (selectedCible !== 'all' && a.cible_type !== selectedCible) {
        return false;
      }

      return true;
    });
  }, [annonces, searchQuery, activeTabFilter, selectedPriorite, selectedCible, isAdmin]);

  const handleOpenDetail = (annonce: Annonce) => {
    setSelectedAnnonce(annonce);
    setIsDetailOpen(true);
  };

  const handleOpenCreate = () => {
    setAnnonceToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (annonce: Annonce) => {
    setAnnonceToEdit(annonce);
    setIsFormOpen(true);
  };

  const handleOpenDelete = (annonce: Annonce) => {
    setAnnonceToDelete(annonce);
    setIsDeleteOpen(true);
  };

  const handleSaveAnnonce = async (data: Partial<Annonce>, files?: any[], targetUserIds?: any[]) => {
    if (annonceToEdit) {
      await updateAnnonce(annonceToEdit.id_annonce, data, files);
    } else {
      await createAnnonce(data, files, targetUserIds);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Emergency alert banner if urgent announcement unread */}
      <UrgentAnnonceBanner onSelectAnnonce={handleOpenDetail} />

      {/* Signature Dashboard-Style Banner Header */}
      <div className="relative overflow-hidden rounded-t-2xl sm:rounded-t-3xl rounded-b-none p-6 sm:p-7 border border-stone-200/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] bg-gradient-to-r from-[#FEF3C7] via-[#FEE2E2] via-40%-[#E0F2FE] to-[#D1FAE5] dark:from-[#2E2018]/95 dark:via-[#2D1B22]/90 dark:to-[#1A2A38]/90">
        {/* Micro-dot grid texture overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-60 dark:opacity-20"
          style={{
            backgroundImage: 'radial-gradient(rgba(0, 0, 0, 0.12) 1.2px, transparent 1.2px)',
            backgroundSize: '14px 14px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-850 dark:text-stone-100 shrink-0 mt-0.5 shadow-2xs">
              <Megaphone className="w-5 h-5 text-stone-800 dark:text-stone-100" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                Annonces & Communications
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-stone-700 dark:text-stone-200 font-normal leading-snug">
                Diffusion des consignes prioritaires, protocoles d'enquêtes et directives opérationnelles à l'équipe.
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2.5 text-xs font-semibold text-stone-800 dark:text-stone-200">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  {stats.totalAnnonces} communications
                </span>
                {stats.unreadAnnonces > 0 && (
                  <>
                    <span className="text-stone-400 dark:text-stone-600">•</span>
                    <span className="inline-flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
                      {stats.unreadAnnonces} non lue(s)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && annonces.length > 0 && (
              <button
                type="button"
                onClick={() => setIsClearAllModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 bg-white/80 dark:bg-stone-800/80 rounded-xl border border-rose-200/80 dark:border-rose-900/60 transition-colors cursor-pointer shadow-2xs active:scale-95"
                title="Supprimer toutes les annonces existantes"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Vider</span>
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="px-4 py-2.5 bg-stone-900 text-white dark:bg-white dark:text-stone-900 rounded-xl transition-all duration-200 cursor-pointer flex items-center gap-2 shadow-2xs text-xs font-semibold active:scale-95"
                title="Nouvelle annonce"
                aria-label="Nouvelle annonce"
              >
                <Plus className="w-4 h-4" />
                <span>Nouvelle annonce</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 shadow-xs">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">Total annonces</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
              {stats.totalAnnonces}
            </span>
            <span className="text-xs text-stone-400">Enregistrées</span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 shadow-xs">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">Non lues pour vous</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className={`text-2xl font-bold tracking-tight ${stats.unreadAnnonces > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-stone-900 dark:text-stone-100'}`}>
              {stats.unreadAnnonces}
            </span>
            <span className="text-xs text-stone-400">À consulter</span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 shadow-xs">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">Communications urgentes</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className={`text-2xl font-bold tracking-tight ${stats.urgentAnnonces > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-stone-900 dark:text-stone-100'}`}>
              {stats.urgentAnnonces}
            </span>
            <span className="text-xs text-stone-400">Prioritaires</span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 shadow-xs">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">Fichiers & Guides joints</div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
              {annonces.reduce((acc, a) => acc + (a.fichiers?.length || 0), 0)}
            </span>
            <span className="text-xs text-stone-400">PDF / Docs</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Segmented Filter Buttons */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveTabFilter('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeTabFilter === 'all'
                  ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              Toutes ({annonces.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTabFilter('unread')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeTabFilter === 'unread'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              <span>Non lues</span>
              {stats.unreadAnnonces > 0 && (
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  activeTabFilter === 'unread' ? 'bg-amber-700 text-white' : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {stats.unreadAnnonces}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTabFilter('urgent')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                activeTabFilter === 'urgent'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800'
              }`}
            >
              Urgentes ({annonces.filter((a) => a.priorite === 'URGENTE').length})
            </button>

            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTabFilter('drafts')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    activeTabFilter === 'drafts'
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  Brouillons ({annonces.filter((a) => a.statut === 'BROUILLON').length})
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTabFilter('archived')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                    activeTabFilter === 'archived'
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 dark:text-stone-400 dark:hover:text-stone-200 dark:hover:bg-stone-800'
                  }`}
                >
                  Archivées ({annonces.filter((a) => a.statut === 'ARCHIVEE').length})
                </button>
              </>
            )}
          </div>

          {/* View mode toggle */}
          <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
            <div className="inline-flex rounded-xl border border-stone-200 p-0.5 dark:border-stone-800 bg-stone-100 dark:bg-stone-950">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white text-stone-900 dark:bg-stone-800 dark:text-stone-100 shadow-xs'
                    : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-300'
                }`}
                title="Affichage en cartes"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-stone-900 dark:bg-stone-800 dark:text-stone-100 shadow-xs'
                    : 'text-stone-400 hover:text-stone-600 dark:hover:text-stone-300'
                }`}
                title="Affichage en liste tabulaire"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Search input & Select Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par titre, contenu, auteur, région ou nom de fichier..."
              className="w-full rounded-xl border border-stone-200 bg-white pl-9.5 pr-4 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-blue-500 focus:outline-hidden dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedPriorite}
              onChange={(e) => setSelectedPriorite(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
            >
              <option value="all">Toutes les priorités</option>
              <option value="NORMALE">Normale</option>
              <option value="IMPORTANTE">Importante</option>
              <option value="URGENTE">Urgente</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedCible}
              onChange={(e) => setSelectedCible(e.target.value)}
              className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-medium text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
            >
              <option value="all">Toutes les cibles</option>
              <option value="TOUS">Tous les enquêteurs</option>
              <option value="REGION">Par région</option>
              <option value="INDIVIDUELS">Individuels</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content Rendering: Empty State or Cards / Table */}
      {filteredAnnonces.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center dark:border-stone-800 dark:bg-stone-900">
          <Megaphone className="mx-auto h-10 w-10 text-stone-300 dark:text-stone-600" />
          <h3 className="mt-3 text-sm font-bold text-stone-900 dark:text-stone-100">
            Aucune annonce trouvée
          </h3>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400 max-w-sm mx-auto">
            {searchQuery
              ? `Aucun résultat ne correspond à la recherche "${searchQuery}".`
              : 'Aucune communication n’est actuellement répertoriée dans cette catégorie.'}
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={handleOpenCreate}
              className="mt-4 px-4 py-2 bg-stone-100 hover:bg-stone-200/90 text-stone-900 dark:bg-stone-800 dark:hover:bg-stone-700 dark:text-stone-100 rounded-full transition-all duration-200 cursor-pointer inline-flex items-center gap-2 border border-stone-200/90 dark:border-stone-700 hover:border-stone-300 shadow-2xs text-xs font-semibold"
              title="Nouvelle annonce"
              aria-label="Nouvelle annonce"
            >
              <Plus className="w-4 h-4 text-stone-700 dark:text-stone-300" />
              <span>Créer une annonce</span>
            </button>
          )}
        </div>
      ) : viewMode === 'cards' ? (
        /* CARDS GRID VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredAnnonces.map((annonce, aIdx) => {
            const hasRead = Boolean(annonce.est_lu);
            const isUrgent = annonce.priorite === 'URGENTE';
            const isImportant = annonce.priorite === 'IMPORTANTE';
            const fichiersCount = annonce.fichiers?.length || 0;

            return (
              <motion.div
                key={`annonce-card-${annonce.id_annonce || annonce.id || aIdx}-${aIdx}`}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md dark:bg-stone-900 ${
                  isUrgent
                    ? 'border-rose-300/80 hover:border-rose-400 dark:border-rose-900/60'
                    : isImportant
                    ? 'border-amber-300/80 hover:border-amber-400 dark:border-amber-900/60'
                    : 'border-stone-200 hover:border-blue-300 dark:border-stone-800 dark:hover:border-stone-700'
                }`}
              >
                {/* Priority accent strip on top */}
                <div
                  className={`absolute top-0 left-6 right-6 h-1 rounded-b-full ${
                    isUrgent ? 'bg-rose-500' : isImportant ? 'bg-amber-500' : 'bg-transparent'
                  }`}
                />

                <div>
                  {/* Metadata line without static pills */}
                  <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 pt-1">
                    <div className="flex items-center gap-1.5">
                      {isUrgent ? (
                        <span className="font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          <span>Urgente</span>
                        </span>
                      ) : isImportant ? (
                        <span className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>Importante</span>
                        </span>
                      ) : (
                        <span className="font-medium text-stone-500">Normale</span>
                      )}

                      <span aria-hidden="true">·</span>

                      <span>
                        {annonce.cible_type === 'TOUS'
                          ? 'Tous'
                          : annonce.cible_type === 'REGION'
                          ? `Région ${annonce.cible_valeur || ''}`
                          : 'Ciblée'}
                      </span>
                    </div>

                    {/* Read receipt / Unread dot */}
                    {hasRead ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>Lu</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                        <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                        <span>Non lu</span>
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3
                    onClick={() => handleOpenDetail(annonce)}
                    className="mt-3 text-base font-bold text-stone-900 group-hover:text-blue-600 dark:text-stone-100 transition-colors line-clamp-2 cursor-pointer"
                  >
                    {annonce.titre}
                  </h3>

                  {/* Snippet */}
                  <p className="mt-2 text-xs leading-relaxed text-stone-600 dark:text-stone-400 line-clamp-3">
                    {annonce.contenu || 'Document d’information et instructions techniques jointes.'}
                  </p>

                  {/* Fichiers joints directement affichés dans le cadre (Images, PDF, Tableurs, Documents) */}
                  {fichiersCount > 0 && (
                    <div className="mt-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                        <span className="flex items-center gap-1.5">
                          <Paperclip className="h-3.5 w-3.5 text-blue-500" />
                          <span>Fichiers joints ({fichiersCount})</span>
                        </span>
                        <span className="text-[10px] text-stone-400">
                          Aperçu direct dans le cadre
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {annonce.fichiers?.map((f, fIdx) => (
                          <div
                            key={`card-file-${annonce.id_annonce || aIdx}-${f.id_fichier || f.nom_fichier || fIdx}-${fIdx}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <InlineFileCadre
                              fichier={f}
                              mode="card"
                              onPreview={(file) => setCardPreviewFichier(file)}
                              onDownload={handleDownloadFichier}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div className="mt-5 pt-3.5 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs">
                  <div className="text-[11px] text-stone-400">
                    {annonce.date_publication
                      ? formatRelativeTime(annonce.date_publication)
                      : 'Brouillon'}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Fast mark as read button for field surveyor */}
                    {!hasRead && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAnnonceAsRead(annonce.id_annonce);
                        }}
                        className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
                        title="Confirmer la lecture"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    )}

                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(annonce);
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 dark:hover:text-stone-200 transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDelete(annonce);
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenDetail(annonce)}
                      className="inline-flex items-center gap-1 rounded-lg bg-stone-100 hover:bg-stone-200 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700 transition-colors cursor-pointer"
                    >
                      <span>Ouvrir</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* TABLE LIST VIEW */
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs dark:border-stone-800 dark:bg-stone-900">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D7E4F0] dark:border-stone-800 bg-[#F0F5FA] dark:bg-[#1E293B] text-[#1F4E79] dark:text-sky-300 uppercase tracking-wider font-bold">
                <tr>
                  <th className="py-3 px-4">Priorité & Titre</th>
                  <th className="py-3 px-4">Cible</th>
                  <th className="py-3 px-4">Fichiers joints</th>
                  <th className="py-3 px-4">Statut & Date</th>
                  <th className="py-3 px-4">Accusé de lecture</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60">
                {filteredAnnonces.map((annonce, aIdx) => {
                  const hasRead = Boolean(annonce.est_lu);
                  const isUrgent = annonce.priorite === 'URGENTE';
                  const isImportant = annonce.priorite === 'IMPORTANTE';

                  return (
                    <tr
                      key={`annonce-row-${annonce.id_annonce || annonce.id || aIdx}-${aIdx}`}
                      onClick={() => handleOpenDetail(annonce)}
                      className="hover:bg-stone-50/80 dark:hover:bg-stone-800/40 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5">
                            {isUrgent ? (
                              <ShieldAlert className="h-4 w-4 text-rose-600" />
                            ) : isImportant ? (
                              <AlertTriangle className="h-4 w-4 text-amber-500" />
                            ) : (
                              <Megaphone className="h-4 w-4 text-stone-400" />
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-stone-900 dark:text-stone-100">
                              {annonce.titre}
                            </div>
                            <div className="text-[11px] text-stone-500 line-clamp-1 mt-0.5">
                              {annonce.contenu || 'Instructions de terrain'}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-stone-700 dark:text-stone-300">
                        {annonce.cible_type === 'TOUS' ? (
                          <span>Tous les enquêteurs</span>
                        ) : annonce.cible_type === 'REGION' ? (
                          <span className="font-semibold text-blue-600 dark:text-blue-400">
                            Région {annonce.cible_valeur}
                          </span>
                        ) : (
                          <span>{annonce.destinataires?.length || 0} sélectionné(s)</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400">
                        {annonce.fichiers && annonce.fichiers.length > 0 ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-stone-800 dark:text-stone-200">
                            <Paperclip className="h-3.5 w-3.5" />
                            <span>{annonce.fichiers.length} fichier(s)</span>
                          </span>
                        ) : (
                          <span className="text-stone-400">Aucun</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-stone-900 dark:text-stone-100">
                          {annonce.statut === 'PUBLIEE' ? 'Publiée' : annonce.statut === 'BROUILLON' ? 'Brouillon' : 'Archivée'}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {annonce.date_publication ? formatRelativeTime(annonce.date_publication) : 'Non publiée'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {hasRead ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                            <CheckCheck className="h-3.5 w-3.5" />
                            <span>Lu</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                            <span>Non lu</span>
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(annonce)}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800"
                            title="Consulter"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(annonce)}
                                className="p-1.5 rounded-lg text-stone-500 hover:text-stone-900 hover:bg-stone-100 dark:hover:bg-stone-800"
                                title="Modifier"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleOpenDelete(annonce)}
                                className="p-1.5 rounded-lg text-stone-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                title="Supprimer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <AnnonceDetailModal
        annonce={selectedAnnonce}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onMarkAsRead={markAnnonceAsRead}
        onEdit={handleOpenEdit}
        onDelete={handleOpenDelete}
      />

      {/* Form Modal */}
      <AnnonceFormModal
        annonceToEdit={annonceToEdit}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSave={handleSaveAnnonce}
      />

      {/* Clear All Confirmation Modal */}
      <AnimatePresence>
        {isClearAllModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isClearingAll && setIsClearAllModalOpen(false)}
              className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-stone-200 bg-white p-6 shadow-2xl dark:border-stone-800 dark:bg-stone-900"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <button
                  type="button"
                  onClick={() => !isClearingAll && setIsClearAllModalOpen(false)}
                  className="rounded-lg p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                  Supprimer toutes les annonces ?
                </h3>
                <p className="mt-2 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                  Cette action supprimera définitivement toutes les annonces répertoriées ainsi que les données par défaut. Cette opération est irréversible.
                </p>
                <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
                  (Suppression complète de la base de données locale et distante)
                </p>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsClearAllModalOpen(false)}
                  disabled={isClearingAll}
                  className="rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-50 dark:border-stone-800 dark:text-stone-300 dark:hover:bg-stone-800 cursor-pointer disabled:opacity-50"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setIsClearingAll(true);
                      await clearAllAnnonces();
                      setIsClearAllModalOpen(false);
                    } finally {
                      setIsClearingAll(false);
                    }
                  }}
                  disabled={isClearingAll}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-rose-700 cursor-pointer disabled:opacity-50"
                >
                  {isClearingAll ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Suppression...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Oui, tout supprimer</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnnonceDeleteModal
        annonce={annonceToDelete}
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={deleteAnnonce}
      />

      {/* File Preview Fullscreen Modal */}
      <FilePreviewModal
        fichier={cardPreviewFichier}
        isOpen={Boolean(cardPreviewFichier)}
        onClose={() => setCardPreviewFichier(null)}
      />
    </div>
  );
};
