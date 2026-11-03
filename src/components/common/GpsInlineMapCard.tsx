import React, { useState, useMemo } from 'react';
import {
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Compass,
  Crosshair,
} from 'lucide-react';
import {
  LatLng,
  parseGpsCoordinates,
  getGoogleMapsPinUrl,
} from '../../utils/geoUtils';

interface GpsInlineMapCardProps {
  rawCoords?: unknown;
  title?: string;
  onExpand?: (coords: LatLng) => void;
  className?: string;
}

export const GpsInlineMapCard: React.FC<GpsInlineMapCardProps> = ({
  rawCoords,
  title = 'Localisation GPS',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const coords = useMemo(() => {
    return parseGpsCoordinates(rawCoords);
  }, [rawCoords]);

  if (!coords) {
    return (
      <div className={`mt-2 p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-600 ${className}`}>
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-stone-400 shrink-0" />
          <span className="font-mono">{String(rawCoords || 'Coordonnées GPS non disponibles')}</span>
        </div>
      </div>
    );
  }

  const { lat, lng, accuracy } = coords;
  const googleMapsUrl = getGoogleMapsPinUrl(coords);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className={`mt-2 rounded-xl border border-stone-200/80 bg-stone-50/70 p-3 shadow-2xs transition-all hover:bg-stone-50 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Coordinates and accuracy info */}
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-stone-200/80 font-mono text-xs text-stone-800 shadow-2xs">
            <Compass className="w-3.5 h-3.5 text-[#1F4E79] shrink-0" />
            <span>
              Lat: <strong className="text-stone-900 font-bold">{lat.toFixed(6)}</strong> • Long: <strong className="text-stone-900 font-bold">{lng.toFixed(6)}</strong>
            </span>
          </div>

          {accuracy !== undefined && (
            <div className="flex items-center gap-1 text-[11px] font-mono text-stone-600 bg-stone-100 px-2 py-1 rounded-lg border border-stone-200/60">
              <Crosshair className="w-3 h-3 text-stone-500" />
              <span>(Précision: ±{Math.round(accuracy)}m)</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="p-1 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-md transition-colors cursor-pointer"
            title="Copier les coordonnées GPS"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Direct Google Maps Button */}
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-2xs hover:shadow-xs transition-all cursor-pointer shrink-0"
          title="Ouvrir sur Google Maps"
        >
          <MapPin className="w-3.5 h-3.5 fill-white text-red-600" />
          <span>Google Maps</span>
          <ExternalLink className="w-3 h-3 opacity-90" />
        </a>
      </div>
    </div>
  );
};

