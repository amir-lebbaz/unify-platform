"use client";

import React, { useMemo, useState } from "react";
import { Bell, CalendarClock, Filter, Radio } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { NotificationCard } from "@/components/NotificationCard";
import { SessionCard } from "@/components/SessionCard";
import type { DayOfWeek, TargetGroup } from "@/types/unify";

const DAYS: { key: DayOfWeek; label: string }[] = [
  { key: "Sunday", label: "الأحد" },
  { key: "Monday", label: "الإثنين" },
  { key: "Tuesday", label: "الثلاثاء" },
  { key: "Wednesday", label: "الأربعاء" },
  { key: "Thursday", label: "الخميس" },
];

export default function SchedulePage() {
  const { profile } = useAuth();
  const { notifications, timetables, loading } = useLiveAcademicData();

  const [selectedDay, setSelectedDay] = useState<DayOfWeek | "ALL">("ALL");
  const [groupFilter, setGroupFilter] = useState<TargetGroup | "MY">(
    profile?.role === "student" && profile.group_number ? "MY" : "ALL"
  );

  const effectiveGroup = useMemo(() => {
    if (groupFilter === "MY" && profile?.group_number) {
      return profile.group_number;
    }
    return groupFilter === "MY" ? "ALL" : groupFilter;
  }, [groupFilter, profile]);

  const filteredSessions = useMemo(() => {
    return timetables.filter((s) => {
      if (selectedDay !== "ALL" && s.day_of_week !== selectedDay) return false;
      if (effectiveGroup === "ALL") return true;
      return s.group_number === "ALL" || s.group_number === effectiveGroup;
    });
  }, [timetables, selectedDay, effectiveGroup]);

  const filteredNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (effectiveGroup === "ALL") return true;
      return n.target_group === "ALL" || n.target_group === effectiveGroup;
    });
  }, [notifications, effectiveGroup]);

  const groupedByDay = useMemo(() => {
    const map = new Map<DayOfWeek, typeof filteredSessions>();
    for (const d of DAYS) {
      const items = filteredSessions.filter((s) => s.day_of_week === d.key);
      if (items.length > 0) map.set(d.key, items);
    }
    return map;
  }, [filteredSessions]);

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#1E293B] bg-[#111827] p-4">
        <div>
          <h1 className="flex items-center gap-2 text-lg font-bold text-[#F1F5F9]">
            <CalendarClock className="h-5 w-5 text-[#06B6D4]" />
            التوقيت الأسبوعي والإشعارات المباشرة
          </h1>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#94A3B8]">
            <Radio className="h-3 w-3 text-emerald-400" />
            يتم تحديث الحصص الملغاة والمعدلة فورياً من لوحة الأساتذة
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-[#94A3B8]" />
          {(["MY", "ALL", "1", "2"] as const).map((g) => {
            if (g === "MY" && !profile?.group_number) return null;
            const label =
              g === "MY"
                ? `فوجي (${profile?.group_number})`
                : g === "ALL"
                  ? "الكل"
                  : `Groupe ${g}`;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  groupFilter === g
                    ? "border-[#06B6D4] bg-[#06B6D4]/15 text-[#06B6D4]"
                    : "border-[#1E293B] bg-[#0B1120] text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Day Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedDay("ALL")}
          className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            selectedDay === "ALL"
              ? "border-[#06B6D4] bg-[#06B6D4] text-[#0B1120]"
              : "border-[#1E293B] bg-[#111827] text-[#94A3B8]"
          }`}
        >
          كل الأسبوع
        </button>
        {DAYS.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setSelectedDay(d.key)}
            className={`shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              selectedDay === d.key
                ? "border-[#06B6D4] bg-[#06B6D4] text-[#0B1120]"
                : "border-[#1E293B] bg-[#111827] text-[#94A3B8]"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Timetable */}
        <section className="space-y-5 lg:col-span-7">
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl border border-[#1E293B] bg-[#111827]" />
          ) : groupedByDay.size === 0 ? (
            <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-8 text-center text-sm text-[#94A3B8]">
              لا توجد حصص مطابقة للتصفية المحددة.
            </div>
          ) : (
            Array.from(groupedByDay.entries()).map(([dayKey, sessions]) => {
              const dayLabel =
                DAYS.find((d) => d.key === dayKey)?.label ?? dayKey;
              return (
                <div key={dayKey} className="space-y-2.5">
                  <h2 className="text-sm font-bold text-[#06B6D4]">
                    {dayLabel}
                  </h2>
                  <div className="space-y-2.5">
                    {sessions.map((session) => (
                      <SessionCard key={session.id} session={session} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Live Notifications Feed */}
        <section className="space-y-3 lg:col-span-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[#F1F5F9]">
            <Bell className="h-4 w-4 text-[#06B6D4]" />
            سجل الإشعارات ({filteredNotifications.length})
          </h2>
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl border border-[#1E293B] bg-[#111827]" />
          ) : filteredNotifications.length === 0 ? (
            <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-8 text-center text-sm text-[#94A3B8]">
              لا توجد إشعارات مطابقة.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((item) => (
                <NotificationCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
