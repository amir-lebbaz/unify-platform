import type { CampusLocation } from "@/types/unify";

export const CAMPUS_CENTER = {
  lat: 33.7968,
  lng: 2.8515,
};

export const SIMULATED_CAMPUS_START = {
  lat: 33.79595,
  lng: 2.85055,
};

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
