import React, { useState, useEffect } from 'react';
import {
  X,
  MapPin,
  User,
  Phone,
  Calendar,
  FileText,
  RotateCw,
  Clock,
  AlertCircle,
  Navigation,
  Edit2,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  ExternalLink,
  Shield,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';

export const EnqueteDetailModal: React.FC = () => {
  const {
    enquetes,
    selectedEnquete,
    setSelectedEnquete,
    isDetailOpen,
    setIsDetailOpen,
    openEditEnquete,
    deleteEnquete,
    forceSyncEnquete,
  } = useApp();

  const [copiedId, setCopiedId] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // Lock background body scroll when drawer is open
  useEffect(() => {
    if (isDetailOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isDetailOpen]);

  // Keyboard navigation & escape key
  useEffect(() => {
    if (!isDetailOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDetailOpen(false);
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDetailOpen, selectedEnquete, enquetes]);

  // Find index of current survey among all surveys
  const currentIndex = selectedEnquete
    ? enquetes.findIndex(e => e.id === selectedEnquete.id)
    : -1;
  const totalCount = enquetes.length;

  const handlePrev = () => {
    if (totalCount === 0) return;
    if (currentIndex > 0) {
      setSelectedEnquete(enquetes[currentIndex - 1]);
    } else if (currentIndex === 0) {
      setSelectedEnquete(enquetes[totalCount - 1]); // Loop to end
    }
  };

  const handleNext = () => {
    if (totalCount === 0) return;
    if (currentIndex < totalCount - 1) {
      setSelectedEnquete(enquetes[currentIndex + 1]);
    } else if (currentIndex === totalCount - 1) {
      setSelectedEnquete(enquetes[0]); // Loop to start
    }
  };

  const handleCopyId = () => {
    if (!selectedEnquete) return;
    navigator.clipboard.writeText(selectedEnquete.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleSync = async () => {
    if (!selectedEnquete) return;
    setIsSyncing(true);
    await forceSyncEnquete(selectedEnquete.id);
    setTimeout(() => {
      setIsSyncing(false);
    }, 600);
  };

  return (
    <AnimatePresence>
      {isDetailOpen && selectedEnquete && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop overlay with smooth fade in/out */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs cursor-pointer"
            onClick={() => setIsDetailOpen(false)}
            aria-hidden="true"
          />

          {/* Right-side slide-over drawer panel with spring physics animation */}
          <motion.div
            initial={{ x: '100%', opacity: 0.95 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0.9 }}
            transition={{
              type: 'spring',
              damping: 32,
              stiffness: 320,
              mass: 0.85
            }}
            className="fixed inset-y-0 right-0 w-full sm:w-[560px] md:w-[640px] lg:w-[720px] bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Drawer Top Header - No heavy border */}
            <div className="p-5 sm:p-6 pb-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-lg sm:text-xl tracking-tight">
                      {selectedEnquete.id}
                    </span>
                    <button
                      onClick={handleCopyId}
                      className="p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
                      title="Copier l'identifiant"
                    >
                      {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {selectedEnquete.nom} {selectedEnquete.prenom} • {selectedEnquete.region}
                  </p>
                </div>
              </div>

              {/* Navigation between surveys & Close */}
              <div className="flex items-center gap-2 shrink-0">
                {/* Prev / Next controls */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrev}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer active:scale-95"
                    title="Enquête précédente (Flèche gauche)"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[11px] font-mono font-bold text-slate-500 px-1 select-none">
                    {currentIndex + 1}/{totalCount}
                  </span>
                  <button
                    onClick={handleNext}
                    className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer active:scale-95"
                    title="Enquête suivante (Flèche droite)"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Close Drawer Button */}
                <button
                  onClick={() => setIsDetailOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer active:scale-95"
                  title="Fermer (Échap)"
                  aria-label="Fermer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Subtle separator */}
            <div className="h-px bg-slate-100 mx-6 shrink-0" />

            {/* Drawer Scrollable Content - Pure layout, NO container backgrounds, NO container borders */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <motion.div
                key={selectedEnquete.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="space-y-7"
              >
                {/* Transmission & Sync Status - Directly placed */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        selectedEnquete.sync_status === 'SYNCHRONISEE'
                          ? 'bg-emerald-500 ring-4 ring-emerald-100'
                          : selectedEnquete.sync_status === 'EN_ATTENTE'
                          ? 'bg-amber-500 ring-4 ring-amber-100'
                          : 'bg-rose-500 ring-4 ring-rose-100'
                      }`}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
                          Transmission
                        </span>
                        <span
                          className={`text-xs font-bold ${
                            selectedEnquete.sync_status === 'SYNCHRONISEE'
                              ? 'text-emerald-700'
                              : selectedEnquete.sync_status === 'EN_ATTENTE'
                              ? 'text-amber-700'
                              : 'text-rose-700'
                          }`}
                        >
                          {selectedEnquete.sync_status === 'SYNCHRONISEE'
                            ? 'Synchronisée'
                            : selectedEnquete.sync_status === 'EN_ATTENTE'
                            ? 'En attente dans le buffer'
                            : 'Échec de transmission'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {selectedEnquete.sync_status === 'SYNCHRONISEE'
                          ? 'Enquête transmise et validée sur le serveur central'
                          : selectedEnquete.sync_status === 'EN_ATTENTE'
                          ? 'Données stockées localement en attente de connexion'
                          : 'Erreur réseau survenue lors du dernier envoi'}
                      </p>
                    </div>
                  </div>

                  {selectedEnquete.sync_status !== 'SYNCHRONISEE' && (
                    <button
                      onClick={handleSync}
                      disabled={isSyncing}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 active:scale-95"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                      <span>{isSyncing ? 'En cours...' : 'Synchroniser'}</span>
                    </button>
                  )}
                </div>

                <div className="h-px bg-slate-100" />

                {/* Section 1: Identité du répondant - Directly placed */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                      <User className="w-4 h-4 text-emerald-600" />
                      <span>Identité du répondant</span>
                    </h4>
                    <span className="text-xs font-semibold text-slate-700">
                      {selectedEnquete.sexe === 'M' ? 'Homme' : 'Femme'} • {selectedEnquete.age} ans
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                        Nom & Prénom
                      </span>
                      <p className="text-base font-bold text-slate-900 mt-1">
                        {selectedEnquete.nom} {selectedEnquete.prenom}
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                        Date de naissance
                      </span>
                      <p className="text-sm font-semibold text-slate-800 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{selectedEnquete.date_naissance || 'Non renseignée'}</span>
                      </p>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                        Téléphone
                      </span>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-sm font-mono font-bold text-slate-900 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{selectedEnquete.telephone}</span>
                        </p>
                        <a
                          href={`tel:${selectedEnquete.telephone}`}
                          className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 hover:underline"
                        >
                          Appeler
                        </a>
                      </div>
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                        Adresse / Quartier
                      </span>
                      <p className="text-sm font-semibold text-slate-800 mt-1">
                        {selectedEnquete.adresse || 'Sans adresse précise'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                {/* Section 2: Localisation géographique - Directly placed */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>Localisation géographique</span>
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-y-4 gap-x-6">
                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Région</span>
                      <p className="text-sm font-bold text-slate-900 mt-1">{selectedEnquete.region}</p>
                    </div>
                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">District</span>
                      <p className="text-sm font-bold text-slate-900 mt-1">{selectedEnquete.district}</p>
                    </div>
                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Commune</span>
                      <p className="text-sm font-bold text-slate-900 mt-1">{selectedEnquete.commune}</p>
                    </div>
                    <div>
                      <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">Fokontany / Village</span>
                      <p className="text-sm font-bold text-slate-900 mt-1">{selectedEnquete.village}</p>
                    </div>
                  </div>

                  {/* GPS Coordinates - clean inline */}
                  {selectedEnquete.gps_coordinates && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-xs">
                      <div className="flex items-center gap-2">
                        <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="text-slate-500 font-medium">Coordonnées GPS :</span>
                        <span className="font-mono font-bold text-slate-900">
                          {selectedEnquete.gps_coordinates.lat.toFixed(4)}, {selectedEnquete.gps_coordinates.lng.toFixed(4)}
                        </span>
                      </div>
                      <a
                        href={`https://www.google.com/maps?q=${selectedEnquete.gps_coordinates.lat},${selectedEnquete.gps_coordinates.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-semibold hover:underline shrink-0"
                      >
                        <span>Voir sur Google Maps</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="h-px bg-slate-100" />

                {/* Section 3: Collecte & Traçabilité - Directly placed */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-600" />
                    <span>Collecte & Traçabilité</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                    <div className="flex items-start gap-3">
                      <Smartphone className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
                      <div>
                        <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                          Agent enquêteur
                        </span>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedEnquete.enqueteur_nom}</p>
                        <p className="text-xs font-mono text-slate-500 mt-0.5">ID: {selectedEnquete.enqueteur_id}</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Calendar className="w-4 h-4 text-slate-400 mt-1 shrink-0" />
                      <div>
                        <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                          Date de collecte
                        </span>
                        <p className="text-sm font-bold text-slate-900 mt-0.5 font-mono">{selectedEnquete.date_enquete}</p>
                        <p className="text-xs text-slate-500 mt-0.5">Enregistré le {selectedEnquete.created_at}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-slate-100" />

                {/* Section 4: Observations de terrain - Directly placed */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>Observations de terrain</span>
                  </h4>
                  <p className="text-sm text-slate-800 leading-relaxed font-normal pt-1">
                    {selectedEnquete.observations ? `« ${selectedEnquete.observations} »` : 'Aucune observation enregistrée.'}
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Drawer Bottom Actions Footer */}
            <div className="p-4 sm:p-5 border-t border-slate-100 flex items-center justify-between gap-2 shrink-0">
              <button
                onClick={() => {
                  if (window.confirm(`Confirmer la suppression définitive de la fiche ${selectedEnquete.id} ?`)) {
                    deleteEnquete(selectedEnquete.id);
                    setIsDetailOpen(false);
                  }
                }}
                className="px-3 py-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden sm:inline">Supprimer</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-95"
                >
                  <Printer className="w-4 h-4 text-slate-500" />
                  <span className="hidden sm:inline">Imprimer</span>
                </button>

                <button
                  onClick={() => {
                    setIsDetailOpen(false);
                    openEditEnquete(selectedEnquete);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer active:scale-95"
                >
                  <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Modifier</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
