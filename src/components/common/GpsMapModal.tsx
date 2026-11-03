import React, { useState } from 'react';
import {
  X,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Navigation,
  Compass,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LatLng, formatCoordinatesDisplay, getGoogleMapsPinUrl } from '../../utils/geoUtils';

interface GpsMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  coords: LatLng | null;
  title?: string;
  subtitle?: string;
  respondentName?: string;
  codeUnique?: string;
  locationDetails?: string;
}

export const GpsMapModal: React.FC<GpsMapModalProps> = ({
  isOpen,
  onClose,
  coords,
  title = 'Localisation GPS',
  subtitle,
  respondentName,
  codeUnique,
  locationDetails,
}) => {
  const [copied, setCopied] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(16);
  const [mapType, setMapType] = useState<'standard' | 'satellite'>('standard');

  if (!isOpen || !coords) return null;

  const lat = coords.lat;
  const lng = coords.lng;
  const accuracy = coords.accuracy;
  const coordsFormatted = formatCoordinatesDisplay(coords, true);
  const googleMapsUrl = getGoogleMapsPinUrl(coords);

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(coordsFormatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  // Calculate bbox for OpenStreetMap based on zoom level
  const delta = zoomLevel === 18 ? 0.002 : zoomLevel === 17 ? 0.004 : zoomLevel === 16 ? 0.008 : 0.016;
  const minLng = (lng - delta).toFixed(6);
  const minLat = (lat - delta).toFixed(6);
  const maxLng = (lng + delta).toFixed(6);
  const maxLat = (lat + delta).toFixed(6);

  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}&layer=mapnik&marker=${lat}%2C${lng}`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-stone-900/75 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative bg-white rounded-2xl shadow-2xl border border-stone-200 max-w-3xl w-full overflow-hidden z-10 flex flex-col max-h-[92vh]"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-stone-900 via-[#1F4E79] to-stone-900 text-white flex items-center justify-between border-b border-stone-800">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-400/40 text-red-400 flex items-center justify-center shrink-0 shadow-inner">
                <MapPin className="w-5 h-5 text-red-500 fill-red-500 animate-bounce" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                    {title}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-red-500 text-white shadow-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                    Repère GPS
                  </span>
                </div>
                <p className="text-xs text-stone-300 truncate">
                  {subtitle || respondentName || locationDetails || 'Position géographique exacte'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-stone-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
              title="Fermer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Map Viewer Viewport */}
          <div className="relative w-full h-80 sm:h-96 bg-stone-100 overflow-hidden border-b border-stone-200">
            {/* Embedded interactive map */}
            <iframe
              title="Carte interactive GPS"
              src={osmUrl}
              className="w-full h-full border-0"
              loading="lazy"
            />

            {/* Prominent Overlay RED PIN (repère rouge animé) */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="relative -mt-6 flex flex-col items-center">
                {/* Accuracy radius ring */}
                {accuracy !== undefined && (
                  <div
                    className="absolute -bottom-1 rounded-full bg-red-500/20 border border-red-500/40 animate-pulse pointer-events-none"
                    style={{
                      width: `${Math.min(240, Math.max(50, Math.round(accuracy / 2.5)))}px`,
                      height: `${Math.min(240, Math.max(50, Math.round(accuracy / 2.5)))}px`,
                    }}
                  />
                )}
                {/* Radar pulse rings */}
                <div className="absolute -bottom-1 w-10 h-10 rounded-full bg-red-500/30 animate-ping" />
                <div className="absolute -bottom-1 w-6 h-6 rounded-full bg-red-600/40 animate-pulse" />
                <div className="absolute -bottom-1 w-3 h-3 rounded-full bg-stone-900/50 blur-[1px]" />

                {/* Big Red Pin Icon */}
                <div className="relative z-10 flex flex-col items-center filter drop-shadow-[0_4px_8px_rgba(220,38,38,0.5)]">
                  <div className="bg-red-600 text-white p-2 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
                    <MapPin className="w-5 h-5 fill-white text-red-600" />
                  </div>
                  <div className="w-1 h-3 bg-red-600 rounded-b" />
                </div>

                {/* Floating tooltip badge */}
                <div className="mt-1 px-2.5 py-1 bg-stone-900/90 backdrop-blur-xs text-white rounded-md text-[10px] font-mono font-bold shadow-lg border border-red-500/50 flex items-center gap-1.5 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span>Coordonnées : {coordsFormatted}</span>
                </div>
              </div>
            </div>

            {/* Quick map control buttons on top of iframe */}
            <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.min(18, z + 1))}
                className="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-stone-700 shadow-md border border-stone-200 flex items-center justify-center transition-colors cursor-pointer"
                title="Zoomer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomLevel((z) => Math.max(14, z - 1))}
                className="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-stone-700 shadow-md border border-stone-200 flex items-center justify-center transition-colors cursor-pointer"
                title="Dézoomer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
            </div>

            {/* Coords overlay badge */}
            <div className="absolute bottom-3 left-3 z-10 bg-white/90 backdrop-blur-xs border border-stone-200 px-3 py-1.5 rounded-lg shadow-sm font-mono text-[11px] text-stone-800 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" />
              <span className="font-bold">GPS:</span>
              <span>{coordsFormatted}</span>
            </div>
          </div>

          {/* Details & Actions Footer */}
          <div className="p-4 sm:p-5 bg-stone-50 space-y-4">
            {/* Meta Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {respondentName && (
                <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">Répondant / Ménage</span>
                  <span className="font-bold text-stone-800 truncate block mt-0.5">{respondentName}</span>
                </div>
              )}
              {codeUnique && (
                <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">Code Unique</span>
                  <span className="font-mono font-bold text-[#1F4E79] truncate block mt-0.5">{codeUnique}</span>
                </div>
              )}
              <div className="bg-white p-2.5 rounded-xl border border-stone-200 sm:col-span-1">
                <span className="text-[10px] uppercase font-bold text-stone-400 block">Coordonnées Précises</span>
                <span className="font-mono font-bold text-red-600 truncate block mt-0.5">{coordsFormatted}</span>
              </div>
              {accuracy !== undefined && (
                <div className="bg-white p-2.5 rounded-xl border border-stone-200">
                  <span className="text-[10px] uppercase font-bold text-stone-400 block">Précision Satellite</span>
                  <span className="font-mono font-bold text-amber-600 truncate block mt-0.5">±{Math.round(accuracy)} mètres</span>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-stone-200">
              <button
                type="button"
                onClick={handleCopyCoords}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copié dans le presse-papier !' : 'Copier les coordonnées'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-white border border-stone-300 hover:bg-stone-100 text-stone-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                >
                  Fermer
                </button>

                {/* Primary Google Maps Button with Guaranteed Red Marker */}
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors shadow-sm cursor-pointer"
                  title="Ouvrir directement sur Google Maps"
                >
                  <MapPin className="w-4 h-4 fill-white text-red-600" />
                  <span>Ouvrir sur Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
