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
            className="rounded-full bg-[#76A87E] px-4 py-1.5 text-[13px] font-bold text-[#0F1714]"
          >
            التوقيت الأسبوعي
          </Link>
          <Link
            href="/schedule/alerts"
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428] px-4 py-1.5 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[#76A87E]"
          >
            <Bell className="h-3.5 w-3.5 text-[#D6B47E]" />
            <span className="tabular-nums">
              الإشعارات الرسمية ({notifications.length})
            </span>
          </Link>
          <Link
            href="/vault"
            className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428] px-4 py-1.5 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[#8FB2C4]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#8FB2C4]" />
            <span>خزنة المواد</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.12)] bg-[#1A2428] px-4 py-1.5 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[#76A87E]"
        >
          <Printer className="h-3.5 w-3.5 text-[#76A87E]" />
          طباعة / PDF
        </button>
      </div>

      {/* Header + Stats + Group Selector */}
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[#EAEFED]">
              <CalendarClock className="h-5 w-5 text-[#76A87E]" />
              الجدول الأسبوعي الرسمي — L2DD
            </h1>
            <p className="mt-1 flex items-center gap-2 text-[14px] text-[#8F9FA3]">
              <Radio className="h-3.5 w-3.5 text-[#76A87E] print:hidden" />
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
                    ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] hover:text-[#EAEFED]"
                }`}
              >
                {g === "ALL" ? "الجدول الكامل (ف1–ف4)" : `فوج ${g}`}
              </button>
            ))}
          </div>
        </div>

        {/* Session Type & Day Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(234,239,237,0.08)] pt-4 print:hidden">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedDay("ALL")}
              className={`shrink-0 rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                selectedDay === "ALL"
                  ? "border-[#D6B47E] bg-[#D6B47E] text-[#0F1714]"
                  : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3]"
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
                    ? "border-[#D6B47E] bg-[#D6B47E] text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3]"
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
                    ? "border-[#8FB2C4] bg-[#8FB2C4] text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3]"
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
        <div className="h-48 animate-pulse rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]" />
      ) : groupedByDay.size === 0 ? (
        <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-8 text-center text-[15px] text-[#8F9FA3]">
          لا توجد حصص مطابقة للتصفية المحددة.
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(groupedByDay.entries()).map(([dayKey, sessions]) => {
            const dayLabel =
              L2DD_DAYS.find((d) => d.key === dayKey)?.label ?? dayKey;
            return (
              <section key={dayKey} className="space-y-3">
                <h2 className="border-b border-[rgba(234,239,237,0.08)] pb-2 text-[15px] font-bold text-[#D6B47E]">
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
