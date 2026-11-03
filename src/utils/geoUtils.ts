/**
 * Utility functions for parsing GPS coordinates and generating Google Maps links
 * that automatically drop a prominent red pin / marker.
 */

export interface LatLng {
  lat: number;
  lng: number;
  accuracy?: number;
}

/**
 * Robustly parses latitude, longitude, and optional accuracy from any coordinate format:
 * - JSON: '{"latitude": -23.3397, "longitude": 43.6895, "accuracy": 400}'
 * - Partial JSON: 'latitude": -23.3397, "longitude": 43.6895, "accuracy": 400,'
 * - Key-value: 'latitude: -23.3397, longitude: 43.6895, accuracy: 400'
 * - "Lat: -18.879200, Long: 47.507900 (±5m)"
 * - "-18.879200, 47.507900"
 * - "-18.879200, 47.507900, 400"
 * - "-18.8792 47.5079 400"
 * - "POINT(47.5079 -18.8792)"
 * - Object with { lat, lng } or { latitude, longitude, accuracy }
 */
export function parseGpsCoordinates(raw?: unknown): LatLng | null {
  if (!raw) return null;

  // 1. If already an object
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>;
    const lat = Number(obj.lat ?? obj.latitude);
    const lng = Number(obj.lng ?? obj.longitude ?? obj.lon);
    const acc = Number(obj.accuracy ?? obj.precision ?? obj.acc);
    if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        lat,
        lng,
        ...(Number.isFinite(acc) && acc >= 0 ? { accuracy: acc } : {}),
      };
    }
  }

  const str = String(raw).trim();
  if (!str) return null;

  // 2. Try JSON parse directly or by wrapping partial JSON snippet with braces
  try {
    let jsonCandidate = str;
    // Check if it's a JSON fragment like `latitude": -23.3397, "longitude": 43.6895, "accuracy": 400,`
    if (!jsonCandidate.startsWith('{') && (jsonCandidate.includes('latitude') || jsonCandidate.includes('"lat"'))) {
      let normalized = jsonCandidate.replace(/^\s*([a-zA-Z0-9_]+)":/g, '"$1":');
      normalized = normalized.replace(/,\s*$/, '');
      jsonCandidate = `{${normalized}}`;
    }

    if (jsonCandidate.startsWith('{') && jsonCandidate.endsWith('}')) {
      const parsed = JSON.parse(jsonCandidate);
      if (parsed && typeof parsed === 'object') {
        const lat = Number(parsed.lat ?? parsed.latitude);
        const lng = Number(parsed.lng ?? parsed.longitude ?? parsed.lon);
        const acc = Number(parsed.accuracy ?? parsed.precision ?? parsed.acc);
        if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
          return {
            lat,
            lng,
            ...(Number.isFinite(acc) && acc >= 0 ? { accuracy: acc } : {}),
          };
        }
      }
    }
  } catch {
    // Continue with regex parsing
  }

  // 3. Extract accuracy if explicitly mentioned (e.g. "accuracy": 400, accuracy: 400, ±400m, (400m))
  let extractedAccuracy: number | undefined;
  const accMatch =
    str.match(/(?:["']?(?:accuracy|acc|precision|précision)["']?\s*[:=]\s*([+-]?\d+(?:\.\d+)?))/i) ||
    str.match(/\(?[±+-]?\s*(\d+(?:\.\d+)?)\s*m\)?/i);

  if (accMatch) {
    const parsedAcc = parseFloat(accMatch[1]);
    if (!isNaN(parsedAcc) && parsedAcc >= 0) {
      extractedAccuracy = parsedAcc;
    }
  }

  // 4. Regex matching labeled key-values (with or without quotes, colons, or equals):
  // Handles: `latitude": -23.3397`, `"latitude": -23.3397`, `latitude: -23.3397`, `lat=-23.3397`
  const latMatch = str.match(/(?:["']?lat(?:itude)?["']?\s*[:=]\s*([+-]?\d+(?:\.\d+)?))/i);
  const lngMatch = str.match(/(?:["']?(?:lon(?:g|gitude)?|lng)["']?\s*[:=]\s*([+-]?\d+(?:\.\d+)?))/i);

  if (latMatch && lngMatch) {
    const lat = parseFloat(latMatch[1]);
    const lng = parseFloat(lngMatch[1]);
    if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        lat,
        lng,
        ...(extractedAccuracy !== undefined ? { accuracy: extractedAccuracy } : {}),
      };
    }
  }

  // 5. Check for labeled pattern: "Lat: -18.879200, Long: 47.507900"
  const labeled = str.match(
    /lat(?:itude)?\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)[,\s;]+lon(?:g|gitude)?\s*[:=]?\s*([+-]?\d+(?:\.\d+)?)/i
  );
  if (labeled) {
    const lat = parseFloat(labeled[1]);
    const lng = parseFloat(labeled[2]);
    if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        lat,
        lng,
        ...(extractedAccuracy !== undefined ? { accuracy: extractedAccuracy } : {}),
      };
    }
  }

  // 6. Clean accuracy info so trailing digits aren't confused with coordinates
  const cleaned = str
    .replace(/\(?[±+-]?\s*\d+(?:\.\d+)?\s*m\)?/gi, '')
    .replace(/(?:["']?(?:accuracy|acc|precision|précision)["']?\s*[:=]\s*[+-]?\d+(?:\.\d+)?)/gi, '')
    .replace(/["'{}]/g, ' ')
    .trim();

  // 7. Check for standard numeric pair or triplet (lat, lng, [accuracy]) separated by comma, semicolon, slash, or space
  const pairMatch = cleaned.match(
    /([+-]?\d{1,2}(?:\.\d+)?)\s*[,;/|\s]\s*([+-]?\d{1,3}(?:\.\d+)?)(?:\s*[,;/|\s]\s*(\d+(?:\.\d+)?))?/
  );
  if (pairMatch) {
    const lat = parseFloat(pairMatch[1]);
    const lng = parseFloat(pairMatch[2]);
    const tripletAcc = pairMatch[3] ? parseFloat(pairMatch[3]) : undefined;
    const finalAcc = extractedAccuracy ?? tripletAcc;

    if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        lat,
        lng,
        ...(finalAcc !== undefined && !isNaN(finalAcc) && finalAcc >= 0 ? { accuracy: finalAcc } : {}),
      };
    }
  }

  // 8. Check for WKT POINT (lng lat)
  const wktMatch = str.match(/POINT\s*\(\s*([+-]?\d+(?:\.\d+)?)\s+([+-]?\d+(?:\.\d+)?)\s*\)/i);
  if (wktMatch) {
    // WKT is longitude then latitude
    const lng = parseFloat(wktMatch[1]);
    const lat = parseFloat(wktMatch[2]);
    if (!isNaN(lat) && !isNaN(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return {
        lat,
        lng,
        ...(extractedAccuracy !== undefined ? { accuracy: extractedAccuracy } : {}),
      };
    }
  }

  return null;
}

/**
 * Formats a clean Google Maps URL that GUARANTEES an automatic red marker pin ("point mena" / "temboka mena").
 *
 * Uses the official Google Maps Universal URLs API:
 * `https://www.google.com/maps/search/?api=1&query={lat},{lng}`
 *
 * When opened, Google Maps renders an explicit red dropped pin at that exact point.
 */
export function getGoogleMapsPinUrl(
  input?: unknown,
  fallbackPlace?: string
): string {
  const coords = parseGpsCoordinates(input);
  if (coords) {
    const latStr = coords.lat.toFixed(6);
    const lngStr = coords.lng.toFixed(6);
    return `https://www.google.com/maps/search/?api=1&query=${latStr}%2C${lngStr}`;
  }

  if (fallbackPlace && fallbackPlace.trim()) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      fallbackPlace.trim()
    )}`;
  }

  return 'https://www.google.com/maps';
}

/**
 * Formats coordinates for clean readable display (e.g. "-23.339700, 43.689500" or with accuracy)
 */
export function formatCoordinatesDisplay(coords?: LatLng | null, includeAccuracy = false): string {
  if (!coords) return '';
  const base = `${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`;
  if (includeAccuracy && coords.accuracy !== undefined) {
    return `${base} (±${Math.round(coords.accuracy)}m)`;
  }
  return base;
}
