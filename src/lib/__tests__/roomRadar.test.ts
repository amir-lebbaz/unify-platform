import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { analyzeRoomRadar, findGroupFreeSlots } from "../roomRadar.ts";
import type { RoomPulse, TimetableSession } from "../../types/unify.ts";

const mockSessions: TimetableSession[] = [
  {
    id: "1",
    module_code: "algo",
    subject: "Algorithmique et SDD 3",
    session_type: "Cours",
    group_number: "ALL",
    day_of_week: "Saturday",
    start_time: "08:00",
    end_time: "09:25",
    room: "المدرج B",
    professor: "الياس عامر",
    status: "ACTIVE",
    status_note: null,
    updated_at: null,
  },
  {
    id: "2",
    module_code: "si",
    subject: "Système d'information",
    session_type: "TD",
    group_number: "1",
    day_of_week: "Sunday",
    start_time: "08:00",
    end_time: "09:25",
    room: "R2",
    professor: "كشنة",
    status: "CANCELLED",
    status_note: "إلغاء",
    updated_at: null,
  },
  {
    id: "3",
    module_code: "methodes",
    subject: "Méthodes Numérique",
    session_type: "TD",
    group_number: "2",
    day_of_week: "Sunday",
    start_time: "08:00",
    end_time: "09:25",
    room: "R3",
    professor: "سماعيل",
    status: "ACTIVE",
    status_note: null,
    updated_at: null,
  },
];

describe("analyzeRoomRadar", () => {
  it("separates cancelled rooms, active non-expired pulses, and occupied L2 rooms", () => {
    const now = new Date("2026-12-06T08:15:00Z");
    const pulses: RoomPulse[] = [
      {
        id: "p1",
        room_code: "R4",
        status: "FREE",
        reporter_id: "u1",
        reporter_name: "Amir",
        created_at: new Date(now.getTime() - 6 * 60_000).toISOString(),
        expires_at: new Date(now.getTime() + 84 * 60_000).toISOString(),
      },
      {
        id: "p2-expired",
        room_code: "R6",
        status: "FREE",
        reporter_id: "u1",
        reporter_name: "Amir",
        created_at: new Date(now.getTime() - 120 * 60_000).toISOString(),
        expires_at: new Date(now.getTime() - 30 * 60_000).toISOString(),
      },
    ];

    const report = analyzeRoomRadar({
      locations: [],
      sessions: mockSessions,
      pulses,
      day: "Sunday",
      slotStart: "08:00",
      now,
    });

    assert.equal(report.freedByCancellation.length, 1);
    assert.equal(report.freedByCancellation[0].roomCode, "R2");

    assert.equal(report.livePulses.length, 1);
    assert.equal(report.livePulses[0].roomCode, "R4");
    assert.equal(report.livePulses[0].pulseAgeMinutes, 6);

    assert.equal(report.occupiedByL2.length, 1);
    assert.equal(report.occupiedByL2[0].roomCode, "R3");

    // R6 expired pulse should fall back to unmarkedRooms
    assert.ok(report.unmarkedRooms.some((r) => r.roomCode === "R6"));
  });
});

describe("findGroupFreeSlots", () => {
  it("respects ALL-group conflicts and cancelled sessions", () => {
    // Saturday 08:00 is ALL (conflict for everyone)
    // Sunday 08:00 has Group 1 CANCELLED (free for Group 1) and Group 2 ACTIVE (busy for Group 2 and ALL)
    const g1Free = findGroupFreeSlots({
      sessions: mockSessions,
      targetGroup: "1",
    });
    assert.ok(!g1Free.some((s) => s.day === "Saturday" && s.start === "08:00"));
    assert.ok(g1Free.some((s) => s.day === "Sunday" && s.start === "08:00"));

    const allFree = findGroupFreeSlots({
      sessions: mockSessions,
      targetGroup: "ALL",
    });
    assert.ok(!allFree.some((s) => s.day === "Sunday" && s.start === "08:00"));
    assert.ok(allFree.some((s) => s.day === "Thursday" && s.start === "08:00"));
  });
});
