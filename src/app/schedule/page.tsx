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
      {/* Header & Group Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-[#EAEFED]">
            <CalendarClock className="h-5 w-5 text-[#76A87E]" />
            التوقيت الأسبوعي والإشعارات المباشرة
          </h1>
          <p className="mt-1 flex items-center gap-2 text-[14px] text-[#8F9FA3]">
            <Radio className="h-3.5 w-3.5 text-[#76A87E]" />
            <span>يتم تحديث الحصص الملغاة والمعدلة فورياً من لوحة الأساتذة</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="h-4 w-4 text-[#8F9FA3]" />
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
                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition ${
                  groupFilter === g
                    ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] hover:text-[#EAEFED]"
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
          className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
            selectedDay === "ALL"
              ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
              : "border-[rgba(234,239,237,0.08)] bg-[#1A2428] text-[#8F9FA3] hover:text-[#EAEFED]"
          }`}
        >
          كل الأسبوع
        </button>
        {DAYS.map((d) => (
          <button
            key={d.key}
            type="button"
            onClick={() => setSelectedDay(d.key)}
            className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
              selectedDay === d.key
                ? "border-[#76A87E] bg-[#76A87E] text-[#0F1714]"
                : "border-[rgba(234,239,237,0.08)] bg-[#1A2428] text-[#8F9FA3] hover:text-[#EAEFED]"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Timetable */}
        <section className="space-y-6 lg:col-span-7">
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]" />
          ) : groupedByDay.size === 0 ? (
            <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-8 text-center text-[15px] text-[#8F9FA3]">
              لا توجد حصص مطابقة للتصفية المحددة.
            </div>
          ) : (
            Array.from(groupedByDay.entries()).map(([dayKey, sessions]) => {
              const dayLabel =
                DAYS.find((d) => d.key === dayKey)?.label ?? dayKey;
              return (
                <div key={dayKey} className="space-y-3">
                  <h2 className="border-b border-[rgba(234,239,237,0.08)] pb-2 text-[15px] font-bold text-[#D6B47E]">
                    {dayLabel}
                  </h2>
                  <div className="space-y-3">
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
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#EAEFED]">
            <Bell className="h-4 w-4 text-[#76A87E]" />
            <span className="tabular-nums">
              سجل الإشعارات ({filteredNotifications.length})
            </span>
          </h2>
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]" />
          ) : filteredNotifications.length === 0 ? (
            <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-8 text-center text-[15px] text-[#8F9FA3]">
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
