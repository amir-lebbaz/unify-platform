"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowUpLeft,
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Radio,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { OfflineSnapshotBanner } from "@/components/OfflineSnapshotBanner";
import { loadOfflineSnapshot, saveOfflineSnapshot } from "@/lib/offlineCache";
import { supabase } from "@/lib/supabase";
import {
  analyzeRoomRadar,
  getAlgiersHHMM,
  getDayKeyFromDate,
  getSlotStartForTime,
  L2DD_DAYS,
  L2DD_SLOTS,
  type RoomPulseSummary,
} from "@/lib/roomRadar";
import type { CampusLocation, DayOfWeek, RoomPulse } from "@/types/unify";

export default function RoomPulseRadarPage() {
  const { user, profile } = useAuth();
  const { timetables, isOffline, cachedAt } = useLiveAcademicData();

  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [pulses, setPulses] = useState<RoomPulse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingRoom, setSubmittingRoom] = useState<string | null>(null);

  const [selectedDay, setSelectedDay] = useState<DayOfWeek>("Saturday");
  const [selectedSlot, setSelectedSlot] = useState<string>("08:00");

  useEffect(() => {
    const d = getDayKeyFromDate();
    setSelectedDay(d === "Thursday" ? "Saturday" : d);
    setSelectedSlot(getSlotStartForTime(getAlgiersHHMM()));
  }, []);

  const fetchRadarData = useCallback(async () => {
    const [locRes, pulseRes] = await Promise.all([
      supabase.from("campus_locations").select("*"),
      supabase
        .from("room_pulses")
        .select("*")
        .gt("expires_at", new Date().toISOString())
        .order("created_at", { ascending: false }),
    ]);
    if (!locRes.error && locRes.data) {
      const list = locRes.data as CampusLocation[];
      setLocations(list);
      saveOfflineSnapshot("campus_locations", list);
    } else {
      const cached = loadOfflineSnapshot<CampusLocation[]>("campus_locations");
      if (cached?.data) setLocations(cached.data);
    }
    if (!pulseRes.error && pulseRes.data)
      setPulses(pulseRes.data as RoomPulse[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchRadarData();

    const ch = supabase
      .channel("unify-room-pulses")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "room_pulses" },
        (payload) => {
          const created = payload.new as RoomPulse;
          setPulses((prev) => [created, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(ch);
    };
  }, [fetchRadarData]);

  const report = useMemo(
    () =>
      analyzeRoomRadar({
        locations,
        sessions: timetables,
        pulses,
        day: selectedDay,
        slotStart: selectedSlot,
      }),
    [locations, timetables, pulses, selectedDay, selectedSlot]
  );

  const handleSendPulse = async (
    roomCode: string,
    status: "FREE" | "OCCUPIED"
  ) => {
    if (!user) return;
    setSubmittingRoom(roomCode);
    const { data, error } = await supabase
      .from("room_pulses")
      .insert({
        room_code: roomCode,
        status,
        reporter_id: user.id,
        reporter_name: profile?.full_name ?? "طالب",
      })
      .select("*")
      .single();

    setSubmittingRoom(null);
    if (!error && data) {
      setPulses((prev) => [data as RoomPulse, ...prev]);
    }
  };

  const renderRoomCard = (
    item: RoomPulseSummary,
    badge: React.ReactNode,
    subtitle: string
  ) => (
    <div
      key={item.roomCode}
      className="flex flex-col justify-between rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-4"
    >
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[16px] font-bold text-[#0F2342]">
            {item.roomCode}
          </span>
          {badge}
        </div>
        <p className="text-[13px] text-[#5B6E85]">{subtitle}</p>
        {item.nextSessionStart && (
          <p className="tabular-nums mt-1 text-[13px] text-[#2563EB]">
            الحصة القادمة لـ L2: {item.nextSessionStart}
          </p>
        )}
      </div>

      <div className="mt-4 space-y-2 border-t border-[#DCE6F2] pt-3">
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={submittingRoom === item.roomCode}
            onClick={() => handleSendPulse(item.roomCode, "FREE")}
            className="flex-1 rounded-full border border-[#BFDBFE] bg-[#EBF1F8] px-2.5 py-1.5 text-[13px] font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white disabled:opacity-50"
          >
            تأكيد: فارغة الآن
          </button>
          <button
            type="button"
            disabled={submittingRoom === item.roomCode}
            onClick={() => handleSendPulse(item.roomCode, "OCCUPIED")}
            className="rounded-full border border-[#FECACA] bg-[#EBF1F8] px-3 py-1.5 text-[13px] font-semibold text-[#DC2626] transition hover:bg-[#DC2626] hover:text-white disabled:opacity-50"
          >
            مشغولة
          </button>
        </div>
        {locations.some(
          (l) =>
            l.room_code?.toLowerCase() === item.roomCode.toLowerCase() &&
            l.verified_gps &&
            l.latitude != null &&
            l.longitude != null
        ) ? (
          <Link
            href={`/map?room=${encodeURIComponent(item.roomCode)}`}
            className="inline-flex w-full items-center justify-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
          >
            <span>أرشدني على الخريطة</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <span className="inline-flex w-full items-center justify-center text-[12px] text-[#5B6E85]">
            غير مثبت على الخريطة بعد
          </span>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <OfflineSnapshotBanner isOffline={isOffline} cachedAt={cachedAt} />
      {/* View Toggle: Map vs Room Pulse Radar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-1">
          <Link
            href="/map"
            className="rounded-full px-4 py-1.5 text-[13px] font-semibold text-[#5B6E85] hover:text-[#0F2342]"
          >
            خريطة القمر الصناعي
          </Link>
          <Link
            href="/map/rooms"
            className="rounded-full bg-[#2563EB] px-4 py-1.5 text-[13px] font-bold text-white"
          >
            نبض القاعات الحي
          </Link>
        </div>
      </div>

      {/* Header & Time Slot Selector */}
      <section className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5">
        <h1 className="flex items-center gap-2 text-xl font-bold text-[#0F2342]">
          <Radio className="h-5 w-5 text-[#2563EB]" />
          نبض القاعات الحي (Waze-Style)
        </h1>
        <p className="mt-1 text-[14px] text-[#5B6E85]">
          يعرض القاعات الملغاة من الأساتذة، وتأكيدات الطلبة المباشرة (صالحة لـ
          90 دقيقة)، وحالة حصص L2DD.
        </p>

        <div className="mt-4 flex flex-wrap gap-3 border-t border-[#DCE6F2] pt-4">
          <div className="flex flex-wrap gap-1.5">
            {L2DD_DAYS.slice(0, 5).map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(d.key)}
                className={`rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                  selectedDay === d.key
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {L2DD_SLOTS.map((sl) => (
              <button
                key={sl.start}
                type="button"
                onClick={() => setSelectedSlot(sl.start)}
                className={`tabular-nums rounded-full border px-3 py-1 text-[13px] font-semibold transition ${
                  selectedSlot === sl.start
                    ? "border-[#D97706] bg-[#D97706] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
                }`}
              >
                {sl.start}
              </button>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]" />
      ) : (
        <div className="space-y-8">
          {/* Layer 1: Cancelled by Professor */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#0F2342]">
              <AlertOctagon className="h-4 w-4 text-[#2563EB]" />
              أُفرغت للتو — إلغاء مؤكد ({report.freedByCancellation.length})
            </h2>
            {report.freedByCancellation.length === 0 ? (
              <p className="rounded-xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-4 text-[13px] text-[#5B6E85]">
                لا توجد حصص ملغاة في هذه الفترة الزمنية.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {report.freedByCancellation.map((item) =>
                  renderRoomCard(
                    item,
                    <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[12px] font-bold text-white">
                      إلغاء أستاذ ✓
                    </span>,
                    `أُلغيت حصة ${item.cancelledSession?.subject ?? ""}`
                  )
                )}
              </div>
            )}
          </section>

          {/* Layer 2: Live Crowdsourced Pulses */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#0F2342]">
              <Users className="h-4 w-4 text-[#D97706]" />
              نبض الطلبة الحي ({report.livePulses.length})
            </h2>
            {report.livePulses.length === 0 ? (
              <p className="rounded-xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-4 text-[13px] text-[#5B6E85]">
                لا توجد تأكيدات حية حالياً — كن أول من يؤكد حالة قاعة بالأسفل!
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {report.livePulses.map((item) => {
                  const isFree = item.latestPulse?.status === "FREE";
                  const age = item.pulseAgeMinutes ?? 0;
                  return renderRoomCard(
                    item,
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-bold ${
                        isFree
                          ? "bg-[#2563EB] text-white"
                          : "bg-[#DC2626] text-white"
                      }`}
                    >
                      {isFree ? "شاغرة الآن" : "مشغولة"}
                    </span>,
                    `أكّد ${item.latestPulse?.reporter_name || "طالب"} أنها ${
                      isFree ? "فارغة" : "مشغولة"
                    } منذ ${age} دقيقة`
                  );
                })}
              </div>
            )}
          </section>

          {/* Layer 3: Occupied by L2DD */}
          <section className="space-y-3">
            <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#0F2342]">
              <Clock className="h-4 w-4 text-[#2563EB]" />
              حصص L2 الجارية حالياً ({report.occupiedByL2.length})
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {report.occupiedByL2.map((item) =>
                renderRoomCard(
                  item,
                  <span className="rounded-full bg-[#EBF1F8] px-2.5 py-0.5 text-[12px] font-semibold text-[#D97706]">
                    حصة L2
                  </span>,
                  `${item.activeSession?.subject} (${item.activeSession?.session_type} · ${
                    item.activeSession?.group_number === "ALL"
                      ? "الجميع"
                      : `فوج ${item.activeSession?.group_number}`
                  })`
                )
              )}
            </div>
          </section>

          {/* Honest Unmarked Rooms */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#0F2342]">
                <MapPin className="h-4 w-4 text-[#5B6E85]" />
                قاعات بدون حصة L2 حالياً ({report.unmarkedRooms.length})
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[#5B6E85]">
                <Info className="h-3.5 w-3.5 text-[#D97706]" />
                قد تستخدم دفعات أخرى هذه القاعات ما لم يُؤكّد فراغها بنبض حي
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {report.unmarkedRooms.map((item) =>
                renderRoomCard(
                  item,
                  <span className="rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-2.5 py-0.5 text-[12px] text-[#5B6E85]">
                    غير مؤكدة
                  </span>,
                  "لا توجد حصة L2 مبرمجة في هذه الفترة"
                )
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
