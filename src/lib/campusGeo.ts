import type { CampusLocation } from "@/types/unify";

const DEFAULT_POLE2_CENTER = {
  lat: 33.7769,
  lng: 2.8253,
};

function parseCampusCenter(): { lat: number; lng: number } {
  const raw = process.env.NEXT_PUBLIC_CAMPUS_CENTER;
  if (!raw) return DEFAULT_POLE2_CENTER;
  const parts = raw.split(",").map((part) => Number(part.trim()));
  if (
    parts.length === 2 &&
    Number.isFinite(parts[0]) &&
    Number.isFinite(parts[1]) &&
    parts[0] >= -90 &&
    parts[0] <= 90 &&
    parts[1] >= -180 &&
    parts[1] <= 180
  ) {
    return { lat: parts[0], lng: parts[1] };
  }
  return DEFAULT_POLE2_CENTER;
}

export const POLE2_CAMPUS_CENTER = parseCampusCenter();

export const CAMPUS_CENTER = POLE2_CAMPUS_CENTER;

export const SIMULATED_CAMPUS_START = {
  lat: POLE2_CAMPUS_CENTER.lat - 0.0004,
  lng: POLE2_CAMPUS_CENTER.lng - 0.0005,
};

export const POLE2_CAMPUS_POLYGON: [number, number][] = [
  [33.7810, 2.8252], // North apex
  [33.7790, 2.8278], // North-East wall
  [33.7771, 2.8303], // East apex
  [33.7746, 2.8280], // South-East main avenue
  [33.7728, 2.8258], // South apex
  [33.7752, 2.8220], // South-West wall
  [33.7769, 2.8202], // West apex
  [33.7790, 2.8226], // North-West wall
];

export interface CampusBoundsBox {
  south: number;
  west: number;
  north: number;
  east: number;
}

function parseCampusBounds(): CampusBoundsBox {
  const defaultBox: CampusBoundsBox = {
    south: 33.7716,
    west: 2.8188,
    north: 33.7822,
    east: 2.8317,
  };
  const raw = process.env.NEXT_PUBLIC_CAMPUS_BOUNDS;
  if (!raw) return defaultBox;
  const parts = raw.split(",").map((p) => Number(p.trim()));
  if (
    parts.length === 4 &&
    parts.every((n) => Number.isFinite(n)) &&
    parts[0] < parts[2] &&
    parts[1] < parts[3]
  ) {
    return {
      south: parts[0],
      west: parts[1],
      north: parts[2],
      east: parts[3],
    };
  }
  return defaultBox;
}

export const POLE2_CAMPUS_BOUNDS = parseCampusBounds();

export function isWithinPole2Bounds(lat: number, lng: number): boolean {
  return (
    lat >= POLE2_CAMPUS_BOUNDS.south &&
    lat <= POLE2_CAMPUS_BOUNDS.north &&
    lng >= POLE2_CAMPUS_BOUNDS.west &&
    lng <= POLE2_CAMPUS_BOUNDS.east
  );
}

export function haversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatWalkingEta(meters: number): string {
  // Average campus walking speed ~ 78 meters/minute
  const minutes = Math.max(1, Math.round(meters / 78));
  const minuteLabel = minutes === 1 ? "دقيقة" : minutes <= 10 ? "دقائق" : "دقيقة";
  return `~${minutes} ${minuteLabel} مشياً · ${meters} م`;
}

export function matchCampusLocation(
  roomQuery: string,
  locations: CampusLocation[]
): CampusLocation | null {
  const q = roomQuery.trim().toLowerCase();
  if (!q) return null;

  // 1. Exact room_code match
  const exact = locations.find(
    (loc) => loc.room_code && loc.room_code.toLowerCase() === q
  );
  if (exact) return exact;

  // 2. Query starts with or includes room_code (e.g. "Amphi A - قطب..." -> "Amphi A", "Labo Info 02" -> "Labo Info")
  const byRoomCode = locations.find(
    (loc) =>
      loc.room_code &&
      (q.includes(loc.room_code.toLowerCase()) ||
        loc.room_code.toLowerCase().includes(q))
  );
  if (byRoomCode) return byRoomCode;

  // 3. Partial match in name or description
  const byName = locations.find(
    (loc) =>
      loc.name.toLowerCase().includes(q) ||
      loc.description.toLowerCase().includes(q)
  );
  return byName ?? null;
}
