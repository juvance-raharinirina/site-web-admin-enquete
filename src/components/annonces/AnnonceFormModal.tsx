import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Upload,
  FileText,
  FileImage,
  FileSpreadsheet,
  FileArchive,
  Trash2,
  Calendar,
  AlertTriangle,
  ShieldAlert,
  Users,
  MapPin,
  Save,
  Send,
  Loader2,
  Paperclip,
} from 'lucide-react';
import { Annonce, AnnoncePriorite, AnnonceStatut, AnnonceCibleType, AnnonceType, AnnonceFichier } from '../../types';
import { useApp, MADAGASCAR_REGIONS } from '../../context/AppContext';

interface AnnonceFormModalProps {
  annonceToEdit: Annonce | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: Partial<Annonce>,
    files?: { nom_fichier: string; type_mime: string; taille_octets: number; chemin_storage: string; data_url?: string }[],
    targetUserIds?: (string | number)[]
  ) => Promise<any>;
}

export const AnnonceFormModal: React.FC<AnnonceFormModalProps> = ({
  annonceToEdit,
  isOpen,
  onClose,
  onSave,
}) => {
  const { users, currentUser } = useApp();

  const [titre, setTitre] = useState('');
  const [contenu, setContenu] = useState('');
  const [priorite, setPriorite] = useState<AnnoncePriorite>('NORMALE');
  const [cibleType, setCibleType] = useState<AnnonceCibleType>('TOUS');
  const [cibleRegion, setCibleRegion] = useState('Analamanga');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [dateExpiration, setDateExpiration] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<
    {
      id_fichier?: string;
      nom_fichier: string;
      type_mime: string;
      taille_octets: number;
      chemin_storage: string;
      data_url?: string;
    }[]
  >([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (annonceToEdit) {
      setTitre(annonceToEdit.titre || '');
      setContenu(annonceToEdit.contenu || '');
      setPriorite(annonceToEdit.priorite || 'NORMALE');
      setCibleType(annonceToEdit.cible_type || 'TOUS');
      setCibleRegion(annonceToEdit.cible_valeur || 'Analamanga');
      setDateExpiration(
        annonceToEdit.date_expiration ? annonceToEdit.date_expiration.slice(0, 10) : ''
      );

      const existingFichiers = (annonceToEdit.fichiers || []).map((f) => ({
        id_fichier: f.id_fichier,
        nom_fichier: f.nom_fichier,
        type_mime: f.type_mime,
        taille_octets: f.taille_octets,
        chemin_storage: f.chemin_storage,
        data_url: f.data_url || f.url,
      }));
      setAttachedFiles(existingFichiers);

      const targetIds = (annonceToEdit.destinataires || []).map((d) => String(d.id_user));
      setSelectedUserIds(targetIds.length > 0 ? targetIds : users.map((u) => String(u.id_user)));
    } else {
      setTitre('');
      setContenu('');
      setPriorite('NORMALE');
      setCibleType('TOUS');
      setCibleRegion('Analamanga');
      setDateExpiration('');
      setAttachedFiles([]);
      setSelectedUserIds(users.map((u) => String(u.id_user)));
    }
    setErrorMsg('');
  }, [annonceToEdit, isOpen]);

  useEffect(() => {
    if (isOpen && users.length > 0 && selectedUserIds.length === 0 && !annonceToEdit) {
      setSelectedUserIds(users.map((u) => String(u.id_user)));
    }
  }, [users, isOpen, annonceToEdit, selectedUserIds.length]);

  if (typeof document === 'undefined') return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setAttachedFiles((prev) => [
          ...prev,
          {
            nom_fichier: file.name,
            type_mime: file.type || 'application/octet-stream',
            taille_octets: file.size,
            chemin_storage: `annonces/${file.name}`,
            data_url: dataUrl,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleUserSelection = (userIdStr: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userIdStr) ? prev.filter((id) => id !== userIdStr) : [...prev, userIdStr]
    );
  };

  const handleSubmit = async (targetStatut: AnnonceStatut) => {
    if (!titre.trim()) {
      setErrorMsg('Veuillez saisir un titre pour l’annonce.');
      return;
    }

    if (cibleType === 'INDIVIDUELS' && selectedUserIds.length === 0) {
      setErrorMsg('Veuillez sélectionner au moins un enquêteur destinataire.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMsg('');

      // Auto-compute type_annonce
      let computedType: AnnonceType = 'TEXTE';
      if (attachedFiles.length > 0 && contenu.trim().length > 0) {
        computedType = 'MIXTE';
      } else if (attachedFiles.length > 0) {
        computedType = 'FICHIER';
      }

      const payload: Partial<Annonce> = {
        titre: titre.trim().slice(0, 200),
        contenu: contenu.trim(),
        type_annonce: computedType,
        priorite,
        statut: targetStatut,
        cible_type: cibleType,
        cible_valeur: cibleType === 'REGION' ? cibleRegion : null,
        date_publication: targetStatut === 'PUBLIEE' ? new Date().toISOString() : null,
        date_expiration: dateExpiration ? new Date(dateExpiration).toISOString() : null,
      };

      let finalTargetUserIds: (string | number)[] = [];
      if (cibleType === 'INDIVIDUELS') {
        finalTargetUserIds = selectedUserIds.map((id) => (isNaN(Number(id)) ? id : Number(id)));
      } else {
        finalTargetUserIds = users.map((u) => u.id_user);
      }

      await onSave(payload, attachedFiles, finalTargetUserIds);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erreur lors de l’enregistrement de l’annonce.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (!bytes) return '0 Ko';
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
    return `${Math.round(bytes / 1024)} Ko`;
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4">
          {/* Backdrop */}
          <motion.div
            key="annonce-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs"
          />

          {/* Modal Window */}
          <motion.div
            key="annonce-modal-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900 max-h-[90dvh] flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-950/40">
            <div>
              <h2 className="text-base font-bold text-stone-900 dark:text-stone-100">
                {annonceToEdit ? 'Modifier l’annonce' : 'Nouvelle annonce & communication'}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                Diffusion aux équipes terrain et suivi dans la base <code className="font-mono text-stone-700 dark:text-stone-300">public.annonces</code>
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-stone-400 hover:bg-stone-200/60 hover:text-stone-600 dark:hover:bg-stone-800 dark:hover:text-stone-300 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form Body */}
          <div className="overflow-y-auto p-6 space-y-5 flex-1">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 dark:bg-rose-950/40 dark:border-rose-900/60 dark:text-rose-400">
                {errorMsg}
              </div>
            )}

            {/* Titre */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-stone-700 dark:text-stone-300">
                <label htmlFor="titre-input">Titre de l'annonce *</label>
                <span className="font-mono text-[11px] text-stone-400">{titre.length} / 200</span>
              </div>
              <input
                id="titre-input"
                type="text"
                maxLength={200}
                value={titre}
                onChange={(e) => setTitre(e.target.value)}
                placeholder="Ex : Consignes de sécurité pour les enquêtes dans la région Menabe"
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:border-blue-500 focus:outline-hidden dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
              />
            </div>

            {/* Priorité & Cible (Row) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Priorité */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Niveau de priorité *
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setPriorite('NORMALE')}
                    className={`py-1.5 rounded-lg transition-all ${
                      priorite === 'NORMALE'
                        ? 'bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 shadow-xs'
                        : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    Normale
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriorite('IMPORTANTE')}
                    className={`py-1.5 rounded-lg transition-all ${
                      priorite === 'IMPORTANTE'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    Importante
                  </button>
                  <button
                    type="button"
                    onClick={() => setPriorite('URGENTE')}
                    className={`py-1.5 rounded-lg transition-all ${
                      priorite === 'URGENTE'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-stone-500 hover:text-stone-900 dark:hover:text-stone-100'
                    }`}
                  >
                    Urgente
                  </button>
                </div>
              </div>

              {/* Date d'expiration optionnelle */}
              <div className="space-y-1.5">
                <label htmlFor="exp-input" className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Date d'expiration (optionnel)
                </label>
                <div className="relative">
                  <input
                    id="exp-input"
                    type="date"
                    value={dateExpiration}
                    onChange={(e) => setDateExpiration(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm text-stone-900 focus:border-blue-500 focus:outline-hidden dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
                  />
                </div>
              </div>
            </div>

            {/* Cible & Destinataires */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Destinataires cibles (cible_type) *
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setCibleType('TOUS')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    cibleType === 'TOUS'
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:border-stone-300'
                  }`}
                >
                  <div className="text-xs font-bold">Tous</div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Diffusion globale</div>
                </button>

                <button
                  type="button"
                  onClick={() => setCibleType('REGION')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    cibleType === 'REGION'
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:border-stone-300'
                  }`}
                >
                  <div className="text-xs font-bold">Région</div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Par zone géographique</div>
                </button>

                <button
                  type="button"
                  onClick={() => setCibleType('INDIVIDUELS')}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    cibleType === 'INDIVIDUELS'
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 shadow-xs'
                      : 'border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 text-stone-700 dark:text-stone-300 hover:border-stone-300'
                  }`}
                >
                  <div className="text-xs font-bold">Individuels</div>
                  <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Équipe ciblée ({selectedUserIds.length})</div>
                </button>
              </div>

              {/* Sous-choix Région */}
              {cibleType === 'REGION' && (
                <div className="mt-2 p-3 rounded-xl border border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950">
                  <label htmlFor="reg-select" className="text-xs font-medium text-stone-600 dark:text-stone-400 block mb-1">
                    Sélectionnez la région de Madagascar concernée :
                  </label>
                  <select
                    id="reg-select"
                    value={cibleRegion}
                    onChange={(e) => setCibleRegion(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                  >
                    {MADAGASCAR_REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Sous-choix Enquêteurs individuels */}
              {cibleType === 'INDIVIDUELS' && (
                <div className="mt-2 p-3 rounded-xl border border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-stone-600 dark:text-stone-400">
                      Cocher les utilisateurs destinataires :
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedUserIds(
                          selectedUserIds.length === users.length ? [] : users.map((u) => String(u.id_user))
                        )
                      }
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      {selectedUserIds.length === users.length ? 'Tout décocher' : 'Tout sélectionner'}
                    </button>
                  </div>

                  <div className="max-h-36 overflow-y-auto space-y-1.5">
                    {users.map((u) => {
                      const idStr = String(u.id_user);
                      const isChecked = selectedUserIds.includes(idStr);
                      return (
                        <label
                          key={u.id_user}
                          className="flex items-center gap-2.5 p-2 rounded-lg bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs cursor-pointer hover:bg-stone-50"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleUserSelection(idStr)}
                            className="rounded text-blue-600 focus:ring-0"
                          />
                          <span className="font-semibold text-stone-900 dark:text-stone-100">
                            {u.nom} {u.prenom}
                          </span>
                          <span className="text-[11px] text-stone-400">({u.role})</span>
                          <span className="text-[11px] text-stone-400 ml-auto">{u.email}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Corps du message */}
            <div className="space-y-1.5">
              <label htmlFor="contenu-input" className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Contenu de l'annonce
              </label>
              <textarea
                id="contenu-input"
                rows={5}
                value={contenu}
                onChange={(e) => setContenu(e.target.value)}
                placeholder="Rédigez les consignes détaillées, protocoles, consignes de sécurité ou instructions de collecte..."
                className="w-full rounded-xl border border-stone-200 p-3.5 text-sm text-stone-900 placeholder-stone-400 focus:border-blue-500 focus:outline-hidden dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
              />
            </div>

            {/* Fichiers joints */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                  Fichiers joints (PDF, Tableurs, Documents, Images)
                </label>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer">
                  <Paperclip className="h-3.5 w-3.5" />
                  <span>Joindre des fichiers</span>
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg,.zip"
                  />
                </label>
              </div>

              {attachedFiles.length > 0 ? (
                <div className="space-y-2">
                  {attachedFiles.map((f, i) => {
                    const isImg = (f.type_mime && f.type_mime.includes('image')) ||
                      /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(f.nom_fichier);
                    const isPdf = (f.type_mime && f.type_mime.includes('pdf')) ||
                      /\.pdf$/i.test(f.nom_fichier);

                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between p-2.5 rounded-xl border border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-950 text-xs gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {isImg && f.data_url ? (
                            <img
                              src={f.data_url}
                              alt={f.nom_fichier}
                              className="h-10 w-10 rounded-lg object-cover border border-stone-200 dark:border-stone-700 shrink-0"
                            />
                          ) : (
                            <div
                              className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                                isPdf
                                  ? 'bg-rose-100 text-rose-600 dark:bg-rose-950/80 dark:text-rose-400'
                                  : 'bg-blue-100 text-blue-600 dark:bg-blue-950/80 dark:text-blue-400'
                              }`}
                            >
                              <FileText className="h-4 w-4" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <span className="font-semibold text-stone-900 dark:text-stone-100 truncate block">
                              {f.nom_fichier}
                            </span>
                            <div className="flex items-center gap-1.5 text-[11px] text-stone-400">
                              <span>{formatFileSize(f.taille_octets)}</span>
                              <span>·</span>
                              <span className="font-mono uppercase font-semibold text-[10px]">
                                {isPdf ? 'PDF' : isImg ? 'Image' : 'Fichier'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveFile(i)}
                          className="text-stone-400 hover:text-rose-600 p-1.5 rounded-lg transition-colors shrink-0"
                          title="Supprimer ce fichier"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="border border-dashed border-stone-300 dark:border-stone-800 rounded-xl p-4 text-center text-xs text-stone-500 dark:text-stone-400">
                  Aucun fichier joint pour le moment. Cliquez sur "Joindre des fichiers" pour ajouter des guides PDF ou des annexes.
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="shrink-0 flex items-center justify-between px-6 py-4 border-t border-stone-200 bg-stone-50/70 dark:border-stone-800 dark:bg-stone-950/60">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800 cursor-pointer"
            >
              Annuler
            </button>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit('BROUILLON')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Enregistrer brouillon</span>
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit('PUBLIEE')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Publication...</span>
                  </>
                ) : (
                  <>
                    <Send className="h-3.5 w-3.5" />
                    <span>Publier immédiatement</span>
                  </>
                )}
              </button>
            </div>
          </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};
