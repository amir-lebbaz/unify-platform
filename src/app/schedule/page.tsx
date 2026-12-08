"use client";

import React, { useEffect, useMemo, useState } from "react";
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

  const isProfessor = profile?.role === "professor";

  const [selectedDay, setSelectedDay] = useState<DayOfWeek | "ALL">("ALL");
  const [groupFilter, setGroupFilter] = useState<TargetGroup>("1");
  const [profViewMode, setProfViewMode] = useState<"mine" | "all">("mine");
  const [selectedProfessor, setSelectedProfessor] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<SessionType | "ALL">("ALL");

  const distinctProfessors = useMemo(
    () =>
      Array.from(
        new Set(timetables.map((t) => t.professor).filter(Boolean))
      ).sort(),
    [timetables]
  );

  useEffect(() => {
    if (profile?.role === "student" && profile.group_number) {
      setGroupFilter(profile.group_number);
    }
  }, [profile?.role, profile?.group_number]);

  useEffect(() => {
    if (!isProfessor || distinctProfessors.length === 0 || selectedProfessor) {
      return;
    }
    const nameLower = (profile?.full_name ?? "").toLowerCase().trim();
    const lastToken = nameLower.split(/[\s.]+/).filter(Boolean).pop() ?? "";
    const matched =
      distinctProfessors.find((p) => p.toLowerCase() === nameLower) ??
      (lastToken
        ? distinctProfessors.find((p) => p.toLowerCase().includes(lastToken))
        : undefined) ??
      distinctProfessors[0];
    setSelectedProfessor(matched);
  }, [isProfessor, distinctProfessors, selectedProfessor, profile?.full_name]);

  const filteredSessions = useMemo(() => {
    return timetables.filter((s) => {
      if (selectedDay !== "ALL" && s.day_of_week !== selectedDay) return false;
      if (typeFilter !== "ALL" && s.session_type !== typeFilter) return false;
      if (isProfessor) {
        if (profViewMode === "mine" && selectedProfessor) {
          return s.professor === selectedProfessor;
        }
        return true;
      }
      if (groupFilter === "ALL") return true;
      return s.group_number === "ALL" || s.group_number === groupFilter;
    });
  }, [
    timetables,
    selectedDay,
    groupFilter,
    typeFilter,
    isProfessor,
    profViewMode,
    selectedProfessor,
  ]);

  const stats = useMemo(() => {
    const base = timetables.filter((s) => {
      if (isProfessor) {
        if (profViewMode === "mine" && selectedProfessor) {
          return s.professor === selectedProfessor;
        }
        return true;
      }
      return groupFilter === "ALL"
        ? true
        : s.group_number === "ALL" || s.group_number === groupFilter;
    });
    const cours = base.filter((s) => s.session_type === "Cours").length;
    const td = base.filter((s) => s.session_type === "TD").length;
    const tp = base.filter((s) => s.session_type === "TP").length;
    return { total: base.length, cours, td, tp };
  }, [timetables, groupFilter, isProfessor, profViewMode, selectedProfessor]);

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
            className="rounded-full bg-[var(--primary)] px-4 py-1.5 text-[13px] font-bold text-white"
          >
            التوقيت الأسبوعي
          </Link>
          <Link
            href="/schedule/alerts"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-4 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
          >
            <Bell className="h-3.5 w-3.5 text-[var(--warning)]" />
            <span className="tabular-nums">
              الإشعارات الرسمية ({notifications.length})
            </span>
          </Link>
          <Link
            href="/vault"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-4 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>خزنة المواد</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-4 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
        >
          <Printer className="h-3.5 w-3.5 text-[var(--primary)]" />
          طباعة / PDF
        </button>
      </div>

      {/* Header + Stats + Group Selector */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
              <CalendarClock className="h-5 w-5 text-[var(--primary)]" />
              الجدول الأسبوعي الرسمي — L2DD
            </h1>
            <p className="mt-1 flex items-center gap-2 text-[14px] text-[var(--text-secondary)]">
              <Radio className="h-3.5 w-3.5 text-[var(--primary)] print:hidden" />
              <span className="tabular-nums">
                {stats.total} حصة ({stats.cours} Cours · {stats.td} TD ·{" "}
                {stats.tp} TP)
              </span>
            </p>
          </div>

          {/* Professor Teaching Filter vs Student 4-Group Toggle */}
          {isProfessor ? (
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => setProfViewMode("mine")}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  profViewMode === "mine"
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                جدولي التدريسي (حصصي فقط)
              </button>
              <button
                type="button"
                onClick={() => setProfViewMode("all")}
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  profViewMode === "all"
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                الجدول الكامل (ف1–ف4)
              </button>
              {profViewMode === "mine" && distinctProfessors.length > 0 && (
                <select
                  value={selectedProfessor}
                  onChange={(e) => setSelectedProfessor(e.target.value)}
                  className="rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
                >
                  {distinctProfessors.map((prof) => (
                    <option key={prof} value={prof}>
                      أ. {prof}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <div className="no-scrollbar flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:w-auto print:hidden">
              {(["1", "2", "3", "4", "ALL"] as TargetGroup[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGroupFilter(g)}
                  className={`tabular-nums shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                    groupFilter === g
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {g === "ALL" ? "الجدول الكامل (ف1–ف4)" : `فوج ${g}`}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Session Type & Day Filters */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 print:hidden">
          <div className="no-scrollbar flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setSelectedDay("ALL")}
              className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                selectedDay === "ALL"
                  ? "border-[var(--warning)] bg-[var(--warning)] text-white"
                  : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)]"
              }`}
            >
              كل الأسبوع
            </button>
            {L2DD_DAYS.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() => setSelectedDay(d.key)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                  selectedDay === d.key
                    ? "border-[var(--warning)] bg-[var(--warning)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto">
            {(["ALL", "Cours", "TD", "TP"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-full border px-3 py-1 text-[13px] font-semibold transition ${
                  typeFilter === t
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)]"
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
        <div className="h-48 animate-pulse rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]" />
      ) : groupedByDay.size === 0 ? (
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-8 text-center text-[15px] text-[var(--text-secondary)]">
          لا توجد حصص مطابقة للتصفية المحددة.
        </div>
      ) : (
        <div className="space-y-6">
          {Array.from(groupedByDay.entries()).map(([dayKey, sessions]) => {
            const dayLabel =
              L2DD_DAYS.find((d) => d.key === dayKey)?.label ?? dayKey;
            return (
              <section key={dayKey} className="space-y-3">
                <h2 className="border-b border-[var(--border)] pb-2 text-[15px] font-bold text-[var(--warning)]">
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
