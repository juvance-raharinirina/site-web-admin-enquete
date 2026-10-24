import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  FileText,
  FileCode,
  FileSpreadsheet,
  FileImage,
  FileArchive,
  Download,
  ExternalLink,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldAlert,
  Users,
  MapPin,
  Calendar,
  Eye,
  Check,
  CheckCheck,
  File,
  Sparkles,
} from 'lucide-react';
import { Annonce, AnnonceFichier, AnnonceDestinataire } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/formatters';
import { FilePreviewModal } from './FilePreviewModal';
import { InlineFileCadre } from './InlineFileCadre';

interface AnnonceDetailModalProps {
  annonce: Annonce | null;
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead?: (id_annonce: string) => Promise<boolean>;
  onEdit?: (annonce: Annonce) => void;
  onDelete?: (annonce: Annonce) => void;
}

export const AnnonceDetailModal: React.FC<AnnonceDetailModalProps> = ({
  annonce,
  isOpen,
  onClose,
  onMarkAsRead,
  onEdit,
  onDelete,
}) => {
  const { isAdmin, currentUser, authCredentials, sidebarCollapsed } = useApp();
  const [recipientFilter, setRecipientFilter] = useState<'all' | 'read' | 'unread'>('all');
  const [markingRead, setMarkingRead] = useState(false);
  const [previewFichier, setPreviewFichier] = useState<AnnonceFichier | null>(null);

  if (!isOpen || !annonce) return null;

  const currentUserId = currentUser?.id_user || authCredentials?.id_user || 1;
  const destinataires = annonce.destinataires || [];
  const fichiers = annonce.fichiers || [];

  const totalDest = destinataires.length;
  const totalLus = destinataires.filter((d) => d.statut_lecture === 'LU').length;
  const totalNonLus = totalDest - totalLus;
  const tauxLecture = totalDest > 0 ? Math.round((totalLus / totalDest) * 100) : 0;

  const userRecipient = destinataires.find((d) => String(d.id_user) === String(currentUserId));
  const hasUserRead = Boolean(annonce.est_lu || userRecipient?.statut_lecture === 'LU');

  const filteredDestinataires = destinataires.filter((d) => {
    if (recipientFilter === 'read') return d.statut_lecture === 'LU';
    if (recipientFilter === 'unread') return d.statut_lecture === 'NON_LU';
    return true;
  });

  const handleConfirmRead = async () => {
    if (!onMarkAsRead) return;
    try {
      setMarkingRead(true);
      await onMarkAsRead(annonce.id_annonce);
    } finally {
      setMarkingRead(false);
    }
  };

  const getFileCategory = (mime: string, name: string) => {
    const ext = name.split('.').pop()?.toLowerCase() || '';
    if (mime.includes('pdf') || ext === 'pdf') {
      return {
        label: 'PDF',
        icon: <FileText className="h-5 w-5 text-rose-500" />,
        badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
        isImage: false,
      };
    }
    if (mime.includes('image') || ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext)) {
      return {
        label: 'Image',
        icon: <FileImage className="h-5 w-5 text-purple-500" />,
        badge: 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300',
        isImage: true,
      };
    }
    if (
      mime.includes('sheet') ||
      mime.includes('excel') ||
      mime.includes('csv') ||
      ['xls', 'xlsx', 'csv', 'ods'].includes(ext)
    ) {
      return {
        label: ext === 'csv' ? 'CSV' : 'Tableur',
        icon: <FileSpreadsheet className="h-5 w-5 text-emerald-500" />,
        badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
        isImage: false,
      };
    }
    if (mime.includes('zip') || mime.includes('rar') || ['zip', 'tar', 'gz', '7z'].includes(ext)) {
      return {
        label: 'Archive',
        icon: <FileArchive className="h-5 w-5 text-amber-500" />,
        badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
        isImage: false,
      };
    }
    return {
      label: ['doc', 'docx'].includes(ext) ? 'Word' : 'Document',
      icon: <File className="h-5 w-5 text-blue-500" />,
      badge: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
      isImage: false,
    };
  };

  const getFileIcon = (mime: string, name: string) => {
    return getFileCategory(mime, name).icon;
  };

  const formatFileSize = (bytes: number): string => {
    if (!bytes || bytes === 0) return '0 Ko';
    if (bytes >= 1024 * 1024) {
      return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
    }
    return `${Math.round(bytes / 1024)} Ko`;
  };

  const handleDownloadFile = (f: AnnonceFichier) => {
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

    if (fileSource.startsWith('data:') || fileSource.startsWith('blob:') || fileSource.startsWith('http')) {
      const link = document.createElement('a');
      link.href = fileSource;
      link.download = f.nom_fichier || 'fichier_joint';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      window.open(fileSource, '_blank');
    }
  };

  return (
    <AnimatePresence>
      <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto transition-all duration-300 ${sidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'}`}>
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900 my-auto max-h-[90vh] flex flex-col"
        >
          {/* Header Banner */}
          <div
            className={`px-6 py-5 border-b border-stone-200 dark:border-stone-800 ${
              annonce.priorite === 'URGENTE'
                ? 'bg-rose-50/80 dark:bg-rose-950/30'
                : annonce.priorite === 'IMPORTANTE'
                ? 'bg-amber-50/80 dark:bg-amber-950/30'
                : 'bg-stone-50 dark:bg-stone-950/50'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  {/* Priority Tag */}
                  {annonce.priorite === 'URGENTE' && (
                    <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-bold tracking-wide uppercase">
                      <ShieldAlert className="h-4 w-4" />
                      <span>Urgente</span>
                    </span>
                  )}
                  {annonce.priorite === 'IMPORTANTE' && (
                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-bold tracking-wide uppercase">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Importante</span>
                    </span>
                  )}
                  {annonce.priorite === 'NORMALE' && (
                    <span className="text-stone-600 dark:text-stone-400 font-medium tracking-wide uppercase">
                      Normale
                    </span>
                  )}

                  <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">·</span>

                  {/* Type */}
                  <span className="text-stone-600 dark:text-stone-400 font-mono">
                    {annonce.type_annonce === 'MIXTE' ? 'Texte & Fichiers' : annonce.type_annonce === 'FICHIER' ? 'Document joint' : 'Texte informatif'}
                  </span>

                  <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">·</span>

                  {/* Target */}
                  <span className="text-stone-600 dark:text-stone-400">
                    Cible : {annonce.cible_type === 'TOUS' ? 'Tous les enquêteurs' : annonce.cible_type === 'REGION' ? `Région ${annonce.cible_valeur || ''}` : 'Équipe sélectionnée'}
                  </span>

                  <span aria-hidden="true" className="text-stone-300 dark:text-stone-700">·</span>

                  {/* Status */}
                  <span
                    className={`font-semibold ${
                      annonce.statut === 'PUBLIEE'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : annonce.statut === 'BROUILLON'
                        ? 'text-stone-500'
                        : 'text-stone-400'
                    }`}
                  >
                    {annonce.statut === 'PUBLIEE' ? 'Publiée' : annonce.statut === 'BROUILLON' ? 'Brouillon' : 'Archivée'}
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 leading-snug">
                  {annonce.titre}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500 dark:text-stone-400 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>
                      {annonce.date_publication
                        ? `Publiée le ${new Date(annonce.date_publication).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}`
                        : `Créée le ${new Date(annonce.created_at).toLocaleDateString('fr-FR')}`}
                    </span>
                  </div>

                  {annonce.date_expiration && (
                    <>
                      <span aria-hidden="true">·</span>
                      <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Expire le {new Date(annonce.date_expiration).toLocaleDateString('fr-FR')}</span>
                      </div>
                    </>
                  )}

                  {annonce.author_name && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Par {annonce.author_name} ({annonce.author_role || 'ADMIN'})</span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl p-2 text-stone-400 hover:bg-stone-200/60 hover:text-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-300 transition-colors shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Body Content (Scrollable) */}
          <div className="overflow-y-auto p-6 space-y-6 flex-1 text-stone-800 dark:text-stone-200">
            {/* Contenu principal */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                Message & Consignes
              </h3>
              <div className="rounded-xl border border-stone-200 bg-stone-50/50 p-4 text-sm leading-relaxed whitespace-pre-wrap dark:border-stone-800 dark:bg-stone-950/40 text-stone-900 dark:text-stone-100 font-sans">
                {annonce.contenu || <span className="italic text-stone-400">Aucun corps de texte rédigé. Veuillez consulter les fichiers joints ci-dessous.</span>}
              </div>
            </div>

            {/* Fichiers joints directement dans le cadre */}
            {fichiers.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                    Fichiers & Documents joints ({fichiers.length})
                  </h3>
                  <span className="text-xs text-stone-400">
                    Aperçu direct dans le cadre
                  </span>
                </div>

                <div className="space-y-4">
                  {fichiers.map((fichier, fIdx) => (
                    <InlineFileCadre
                      key={`detail-fichier-${fichier.id_fichier || fichier.nom_fichier || fIdx}-${fIdx}`}
                      fichier={fichier}
                      mode="detail"
                      onPreview={setPreviewFichier}
                      onDownload={handleDownloadFile}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Suivi des destinataires & Accusés de lecture (For Admin or detailed view) */}
            {isAdmin && destinataires.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-stone-200 dark:border-stone-800">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h3 className="text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                      Suivi d'accusé de lecture en temps réel (public.annonce_destinataires)
                    </h3>
                    <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                      <span className="font-bold text-stone-900 dark:text-stone-100">{totalLus}</span> sur <span className="font-bold text-stone-900 dark:text-stone-100">{totalDest}</span> enquêteurs ont confirmé la lecture ({tauxLecture}%).
                    </p>
                  </div>

                  {/* Filter tabs */}
                  <div className="inline-flex rounded-lg border border-stone-200 p-0.5 dark:border-stone-800 bg-stone-100 dark:bg-stone-950 text-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => setRecipientFilter('all')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        recipientFilter === 'all'
                          ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                      }`}
                    >
                      Tous ({totalDest})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipientFilter('read')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        recipientFilter === 'read'
                          ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                      }`}
                    >
                      Lus ({totalLus})
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipientFilter('unread')}
                      className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                        recipientFilter === 'unread'
                          ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                          : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                      }`}
                    >
                      Non lus ({totalNonLus})
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-stone-200 dark:bg-stone-800 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${tauxLecture}%` }}
                  />
                </div>

                {/* List of recipients */}
                <div className="max-h-48 overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/60 rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950">
                  {filteredDestinataires.length === 0 ? (
                    <div className="p-4 text-center text-xs text-stone-400">
                      Aucun destinataire dans cette catégorie.
                    </div>
                  ) : (
                    filteredDestinataires.map((d, index) => {
                      const isRead = d.statut_lecture === 'LU';
                      return (
                        <div key={`${d.id_annonce}-${d.id_user}-${index}`} className="flex items-center justify-between p-3 text-xs">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-2 h-2 rounded-full ${isRead ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-600'}`} />
                            <div>
                              <p className="font-semibold text-stone-900 dark:text-stone-100">
                                {d.user_nom ? `${d.user_nom} ${d.user_prenom || ''}` : `Utilisateur #${d.id_user}`}
                              </p>
                              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                                {d.user_email || d.user_role || 'Enquêteur terrain'}
                              </p>
                            </div>
                          </div>

                          <div className="text-right">
                            {isRead ? (
                              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                                <CheckCheck className="h-3.5 w-3.5" />
                                <span>Lu le {d.date_lecture ? new Date(d.date_lecture).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'Oui'}</span>
                              </div>
                            ) : (
                              <span className="text-stone-400 font-medium">Non lu pour le moment</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950/80">
            {/* User Read Status Confirmation */}
            <div className="w-full sm:w-auto">
              {hasUserRead ? (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>
                    Accusé de réception validé
                    {userRecipient?.date_lecture && ` (${formatRelativeTime(userRecipient.date_lecture)})`}
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={markingRead}
                  onClick={handleConfirmRead}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 active:scale-95 transition-all cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  <span>{markingRead ? 'Enregistrement...' : 'Confirmer la lecture de l’annonce'}</span>
                </button>
              )}
            </div>

            {/* Admin or Close buttons */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {isAdmin && onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(annonce);
                  }}
                  className="rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800 cursor-pointer"
                >
                  Modifier
                </button>
              )}

              {isAdmin && onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete(annonce);
                  }}
                  className="rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:border-rose-900/40 dark:text-rose-400 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  Supprimer
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-900 dark:hover:bg-white active:scale-95 transition-all cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* File Preview Fullscreen Modal */}
      <FilePreviewModal
        fichier={previewFichier}
        isOpen={Boolean(previewFichier)}
        onClose={() => setPreviewFichier(null)}
      />
    </AnimatePresence>
  );
};
