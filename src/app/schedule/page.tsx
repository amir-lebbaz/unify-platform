"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BookOpen,
  CalendarClock,
  Printer,
  Radio,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { L2DD_DAYS } from "@/lib/roomRadar";
import { SessionCard } from "@/components/SessionCard";
import { OfflineSnapshotBanner } from "@/components/OfflineSnapshotBanner";
import type { DayOfWeek, SessionType, TargetGroup } from "@/types/unify";

export default function SchedulePage() {
  const { profile } = useAuth();
  const { timetables, notifications, loading, isOffline, cachedAt } =
    useLiveAcademicData();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek | "ALL">("ALL");
  const [groupFilter, setGroupFilter] = useState<TargetGroup>(
    profile?.role === "student" && profile.group_number
      ? profile.group_number
      : "1"
  );
  const [typeFilter, setTypeFilter] = useState<SessionType | "ALL">("ALL");

  const filteredSessions = useMemo(() => {
    return timetables.filter((s) => {
      if (selectedDay !== "ALL" && s.day_of_week !== selectedDay) return false;
      if (typeFilter !== "ALL" && s.session_type !== typeFilter) return false;
      if (groupFilter === "ALL") return true;
      return s.group_number === "ALL" || s.group_number === groupFilter;
    });
  }, [timetables, selectedDay, groupFilter, typeFilter]);

  const stats = useMemo(() => {
    const base = timetables.filter((s) =>
      groupFilter === "ALL"
        ? true
        : s.group_number === "ALL" || s.group_number === groupFilter
    );
    const cours = base.filter((s) => s.session_type === "Cours").length;
    const td = base.filter((s) => s.session_type === "TD").length;
    const tp = base.filter((s) => s.session_type === "TP").length;
    return { total: base.length, cours, td, tp };
  }, [timetables, groupFilter]);

  const groupedByDay = useMemo(() => {
    const map = new Map<DayOfWeek, typeof filteredSessions>();
    for (const d of L2DD_DAYS) {
      const items = filteredSessions
        .filter((s) => s.day_of_week === d.key)
        .sort((a, b) => a.start_time.localeCompare(b.start_time));
      if (items.length > 0) map.set(d.key, items);
    }
    return map;
  }, [filteredSessions]);

  return (
    <div className="space-y-6">
      <OfflineSnapshotBanner isOffline={isOffline} cachedAt={cachedAt} />
      {/* Sub-Navigation & Print CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/schedule"
            className="rounded-full bg-[#2563EB] px-4 py-1.5 text-[13px] font-bold text-white"
          >
            التوقيت الأسبوعي
          </Link>
          <Link
            href="/schedule/alerts"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-4 py-1.5 text-[13px] font-semibold text-[#0F2342] transition hover:border-[#2563EB]"
          >
            <Bell className="h-3.5 w-3.5 text-[#D97706]" />
            <span className="tabular-nums">
              الإشعارات الرسمية ({notifications.length})
            </span>
          </Link>
          <Link
            href="/vault"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-4 py-1.5 text-[13px] font-semibold text-[#0F2342] transition hover:border-[#2563EB]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#2563EB]" />
            <span>خزنة المواد</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-4 py-1.5 text-[13px] font-semibold text-[#0F2342] transition hover:border-[#2563EB]"
        >
          <Printer className="h-3.5 w-3.5 text-[#2563EB]" />
          طباعة / PDF
        </button>
      </div>

      {/* Header + Stats + Group Selector */}
      <section className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[#0F2342]">
              <CalendarClock className="h-5 w-5 text-[#2563EB]" />
              الجدول الأسبوعي الرسمي — L2DD
            </h1>
            <p className="mt-1 flex items-center gap-2 text-[14px] text-[#5B6E85]">
              <Radio className="h-3.5 w-3.5 text-[#2563EB] print:hidden" />
              <span className="tabular-nums">
                {stats.total} حصة ({stats.cours} Cours · {stats.td} TD ·{" "}
                {stats.tp} TP)
              </span>
            </p>
          </div>

          {/* 4-Group + Full Audit Toggle */}
          <div className="flex flex-wrap items-center gap-1.5 print:hidden">
            {(["1", "2", "3", "4", "ALL"] as TargetGroup[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`tabular-nums rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  groupFilter === g
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85] hover:text-[#0F2342]"
                }`}
              >
                {g === "ALL" ? "الجدول الكامل (ف1–ف4)" : `فوج ${g}`}
              </button>
            ))}
          </div>
        </div>

        {/* Session Type & Day Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE6F2] pt-4 print:hidden">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedDay("ALL")}
              className={`shrink-0 rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                selectedDay === "ALL"
                  ? "border-[#D97706] bg-[#D97706] text-white"
                  : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
              }`}
            >
              كل الأسبوع
            </button>
            {L2DD_DAYS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(d.key)}
                className={`shrink-0 rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                  selectedDay === d.key
                    ? "border-[#D97706] bg-[#D97706] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="flex gap-1.5">
            {(["ALL", "Cours", "TD", "TP"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition ${
                  typeFilter === t
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
                }`}
              >
                {t === "ALL" ? "الكل" : t}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Weekly Sessions */}
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]" />
      ) : groupedByDay.size === 0 ? (
        <div className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-8 text-center text-[15px] text-[#5B6E85]">
          لا توجد حصص مطابقة للتصفية المحددة.
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(groupedByDay.entries()).map(([dayKey, sessions]) => {
            const dayLabel =
              L2DD_DAYS.find((d) => d.key === dayKey)?.label ?? dayKey;
            return (
              <section key={dayKey} className="space-y-3">
                <h2 className="border-b border-[#DCE6F2] pb-2 text-[15px] font-bold text-[#D97706]">
                  {dayLabel}
                </h2>
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {sessions.map((session) => (
                    <SessionCard key={session.id} session={session} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
