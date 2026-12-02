import type {
  CampusLocation,
  DayOfWeek,
  RoomPulse,
  TargetGroup,
  TimetableSession,
} from "@/types/unify";

export const L2DD_DAYS: { key: DayOfWeek; label: string }[] = [
  { key: "Saturday", label: "السبت" },
  { key: "Sunday", label: "الأحد" },
  { key: "Monday", label: "الإثنين" },
  { key: "Tuesday", label: "الثلاثاء" },
  { key: "Wednesday", label: "الأربعاء" },
  { key: "Thursday", label: "الخميس" },
];

export const L2DD_SLOTS: { start: string; end: string; label: string }[] = [
  { start: "08:00", end: "09:25", label: "08:00 — 09:25" },
  { start: "09:35", end: "11:00", label: "09:35 — 11:00" },
  { start: "11:10", end: "12:35", label: "11:10 — 12:35" },
  { start: "12:45", end: "14:10", label: "12:45 — 14:10" },
  { start: "14:20", end: "15:55", label: "14:20 — 15:55" },
];

export const L2DD_ROOM_CODES = [
  "المدرج B",
  "المدرج C",
  "R2",
  "R3",
  "R4",
  "R6",
  "R7",
  "R8",
  "R13",
  "TP2",
  "TP3",
  "TP4",
  "TP5",
];

const JS_DAY_TO_KEY: Record<number, DayOfWeek> = {
  6: "Saturday",
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
};

export function getDayKeyFromDate(date: Date = new Date()): DayOfWeek {
  // Use Africa/Algiers local weekday
  try {
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Algiers",
      weekday: "long",
    }).format(date) as DayOfWeek;
    if (L2DD_DAYS.some((d) => d.key === weekday)) return weekday;
  } catch {
    // fallback below
  }
  return JS_DAY_TO_KEY[date.getDay()] ?? "Saturday";
}

export function getSlotStartForTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const mins = (h || 0) * 60 + (m || 0);
  if (mins < 9 * 60 + 30) return "08:00";
  if (mins < 11 * 60 + 5) return "09:35";
  if (mins < 12 * 60 + 40) return "11:10";
  if (mins < 14 * 60 + 15) return "12:45";
  return "14:20";
}

export function getAlgiersHHMM(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Algiers",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return "08:00";
  }
}

export interface RoomPulseSummary {
  roomCode: string;
  location: CampusLocation | null;
  latestPulse: RoomPulse | null;
  pulseAgeMinutes: number | null;
  activeSession: TimetableSession | null;
  cancelledSession: TimetableSession | null;
  nextSessionStart: string | null;
}

export interface RoomRadarReport {
  freedByCancellation: RoomPulseSummary[];
  livePulses: RoomPulseSummary[];
  occupiedByL2: RoomPulseSummary[];
  unmarkedRooms: RoomPulseSummary[];
}

export function analyzeRoomRadar({
  locations,
  sessions,
  pulses,
  day,
  slotStart,
  now = new Date(),
}: {
  locations: CampusLocation[];
  sessions: TimetableSession[];
  pulses: RoomPulse[];
  day: DayOfWeek;
  slotStart: string;
  now?: Date;
}): RoomRadarReport {
  const nowMs = now.getTime();

  // Gather all known room codes from L2DD list + campus_locations + sessions
  const roomSet = new Set<string>(L2DD_ROOM_CODES);
  for (const loc of locations) {
    if (loc.room_code) roomSet.add(loc.room_code);
  }

  // Active non-expired pulses, latest per room_code
  const latestPulseMap = new Map<string, RoomPulse>();
  for (const p of pulses) {
    const exp = new Date(p.expires_at).getTime();
    if (Number.isNaN(exp) || exp <= nowMs) continue;
    const prev = latestPulseMap.get(p.room_code);
    if (
      !prev ||
      new Date(p.created_at).getTime() > new Date(prev.created_at).getTime()
    ) {
      latestPulseMap.set(p.room_code, p);
    }
  }

  const freedByCancellation: RoomPulseSummary[] = [];
  const livePulses: RoomPulseSummary[] = [];
  const occupiedByL2: RoomPulseSummary[] = [];
  const unmarkedRooms: RoomPulseSummary[] = [];

  for (const roomCode of roomSet) {
    const location =
      locations.find((l) => l.room_code === roomCode) ?? null;

    const daySessions = sessions.filter(
      (s) => s.day_of_week === day && s.room === roomCode
    );
    const slotSessions = daySessions.filter((s) => s.start_time === slotStart);

    const activeSession =
      slotSessions.find((s) => s.status !== "CANCELLED") ?? null;
    const cancelledSession =
      !activeSession
        ? (slotSessions.find((s) => s.status === "CANCELLED") ?? null)
        : null;

    const laterSessions = daySessions
      .filter((s) => s.status !== "CANCELLED" && s.start_time > slotStart)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
    const nextSessionStart = laterSessions[0]?.start_time ?? null;

    const latestPulse = latestPulseMap.get(roomCode) ?? null;
    const pulseAgeMinutes = latestPulse
      ? Math.max(
          0,
          Math.floor(
            (nowMs - new Date(latestPulse.created_at).getTime()) / 60_000
          )
        )
      : null;

    const summary: RoomPulseSummary = {
      roomCode,
      location,
      latestPulse,
      pulseAgeMinutes,
      activeSession,
      cancelledSession,
      nextSessionStart,
    };

    if (cancelledSession) {
      freedByCancellation.push(summary);
    } else if (latestPulse) {
      livePulses.push(summary);
    } else if (activeSession) {
      occupiedByL2.push(summary);
    } else {
      unmarkedRooms.push(summary);
    }
  }

  return {
    freedByCancellation,
    livePulses,
    occupiedByL2,
    unmarkedRooms,
  };
}

export interface FreeGroupSlot {
  day: DayOfWeek;
  dayLabel: string;
  start: string;
  end: string;
  isThursday: boolean;
}

/**
 * Pure conflict-free slot finder for L2DD groups 1-4 or ALL.
 * When targetGroup === 'ALL', returns only slots where ALL 4 groups are simultaneously free.
 */
export function findGroupFreeSlots({
  sessions,
  targetGroup,
}: {
  sessions: TimetableSession[];
  targetGroup: TargetGroup;
}): FreeGroupSlot[] {
  const freeSlots: FreeGroupSlot[] = [];

  for (const dayObj of L2DD_DAYS) {
    for (const slot of L2DD_SLOTS) {
      const overlapping = sessions.filter(
        (s) =>
          s.day_of_week === dayObj.key &&
          s.start_time === slot.start &&
          s.status !== "CANCELLED"
      );

      let hasConflict = false;
      if (targetGroup === "ALL") {
        hasConflict = overlapping.length > 0;
      } else {
        hasConflict = overlapping.some(
          (s) => s.group_number === "ALL" || s.group_number === targetGroup
        );
      }

      if (!hasConflict) {
        freeSlots.push({
          day: dayObj.key,
          dayLabel: dayObj.label,
          start: slot.start,
          end: slot.end,
          isThursday: dayObj.key === "Thursday",
        });
      }
    }
  }

  return freeSlots;
}
