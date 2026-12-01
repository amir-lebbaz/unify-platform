"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  CalendarClock,
  ChevronLeft,
  Navigation,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { NotificationCard } from "@/components/NotificationCard";
import { SessionCard } from "@/components/SessionCard";
import type { DayOfWeek } from "@/types/unify";

const DAY_MAP: Record<number, DayOfWeek> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
};

const DAY_LABELS: Record<DayOfWeek, string> = {
  Sunday: "الأحد",
  Monday: "الإثنين",
  Tuesday: "الثلاثاء",
  Wednesday: "الأربعاء",
  Thursday: "الخميس",
};

export default function HomePage() {
  const { profile } = useAuth();
  const { notifications, timetables, loading } = useLiveAcademicData();

  const todayDay: DayOfWeek = DAY_MAP[new Date().getDay()] ?? "Sunday";

  const filteredNotifications = useMemo(() => {
    if (!profile || profile.role === "professor" || !profile.group_number) {
      return notifications;
    }
    return notifications.filter(
      (n) => n.target_group === "ALL" || n.target_group === profile.group_number
    );
  }, [notifications, profile]);

  const todaySessions = useMemo(() => {
    return timetables.filter((s) => {
      if (s.day_of_week !== todayDay) return false;
      if (!profile || profile.role === "professor" || !profile.group_number) {
        return true;
      }
      return (
        s.group_number === "ALL" || s.group_number === profile.group_number
      );
    });
  }, [timetables, todayDay, profile]);

  const changedSessionsCount = useMemo(
    () => timetables.filter((s) => s.status !== "ACTIVE").length,
    [timetables]
  );

  const nextSession = useMemo(() => {
    const activeToday = todaySessions.filter((s) => s.status !== "CANCELLED");
    if (activeToday.length > 0) return activeToday[0];
    const fallback = timetables.find((s) => {
      if (s.status === "CANCELLED") return false;
      if (!profile || profile.role === "professor" || !profile.group_number) {
        return true;
      }
      return s.group_number === "ALL" || s.group_number === profile.group_number;
    });
    return fallback ?? null;
  }, [todaySessions, timetables, profile]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-[#1E293B] bg-gradient-to-l from-[#111827] via-[#111827] to-[#06B6D4]/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#06B6D4]">
              <Radio className="h-3 w-3 animate-pulse" />
              تحديث مباشر • Realtime
            </div>
            <h1 className="text-xl font-bold text-[#F1F5F9] sm:text-2xl">
              مرحباً{" "}
              <span dir="ltr" className="text-[#06B6D4]">
                {profile?.full_name ?? ""}
              </span>
            </h1>
            <p className="mt-1 text-xs text-[#94A3B8] sm:text-sm">
              قسم الإعلام الآلي (L2 - Semester 3) •{" "}
              {profile?.role === "professor"
                ? "حساب أستاذ مقياس موثق"
                : profile?.group_number
                  ? `الجدول والإشعارات مخصصة لـ Groupe ${profile.group_number}`
                  : "يرجى اختيار فوجك الدراسي"}
            </p>
          </div>

          {profile?.role === "professor" ? (
            <Link
              href="/professor"
              className="inline-flex items-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-2.5 text-xs font-bold text-[#0B1120] transition hover:bg-cyan-400"
            >
              <ShieldCheck className="h-4 w-4" />
              فتح لوحة الأستاذ
            </Link>
          ) : (
            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 rounded-xl border border-[#1E293B] bg-[#0B1120] px-4 py-2.5 text-xs font-semibold text-[#F1F5F9] transition hover:border-[#06B6D4]/50"
            >
              <CalendarClock className="h-4 w-4 text-[#06B6D4]" />
              الجدول الكامل
              <ChevronLeft className="h-4 w-4" />
            </Link>
          )}
        </div>

        {/* Quick Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/80 p-3">
            <div className="text-[11px] text-[#94A3B8]">حصص اليوم ({DAY_LABELS[todayDay]})</div>
            <div className="mt-1 text-lg font-bold text-[#F1F5F9]">
              {todaySessions.length}
            </div>
          </div>
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/80 p-3">
            <div className="text-[11px] text-[#94A3B8]">تنبيهات نشطة</div>
            <div className="mt-1 text-lg font-bold text-[#06B6D4]">
              {filteredNotifications.length}
            </div>
          </div>
          <div className="rounded-xl border border-[#1E293B] bg-[#0B1120]/80 p-3">
            <div className="text-[11px] text-[#94A3B8]">تعديلات الجدول</div>
            <div className="mt-1 text-lg font-bold text-amber-400">
              {changedSessionsCount}
            </div>
          </div>
        </div>

        {/* Next Class Card with Guide to Room */}
        {nextSession && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#06B6D4]/30 bg-[#0B1120]/90 p-3.5">
            <div>
              <div className="text-[11px] font-semibold text-[#06B6D4]">
                الحصة القادمة • {nextSession.session_type}
              </div>
              <div className="mt-0.5 text-sm font-bold text-[#F1F5F9]">
                {nextSession.subject}
              </div>
              <div className="mt-0.5 text-xs text-[#94A3B8]">
                {nextSession.room} •{" "}
                <span dir="ltr">
                  {nextSession.start_time} - {nextSession.end_time}
                </span>
              </div>
            </div>
            <Link
              href={`/map?room=${encodeURIComponent(nextSession.room)}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#06B6D4] px-3.5 py-2 text-xs font-bold text-[#0B1120] transition hover:bg-cyan-400"
            >
              <Navigation className="h-3.5 w-3.5" />
              أرشدني إلى القاعة
            </Link>
          </div>
        )}
      </section>

      {/* Main Grid: Today's Schedule + Live Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Live Alerts */}
        <section className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F1F5F9]">
              <Bell className="h-4 w-4 text-[#06B6D4]" />
              آخر الإشعارات والتنبيهات
            </h2>
            <Link
              href="/schedule"
              className="text-xs font-medium text-[#06B6D4] hover:underline"
            >
              عرض الكل
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl border border-[#1E293B] bg-[#111827]"
                />
              ))}
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-8 text-center text-sm text-[#94A3B8]">
              لا توجد إشعارات حالياً.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.slice(0, 5).map((item) => (
                <NotificationCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </section>

        {/* Today's Schedule */}
        <section className="space-y-3 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#F1F5F9]">
              <Sparkles className="h-4 w-4 text-[#06B6D4]" />
              برنامج يوم {DAY_LABELS[todayDay]}
            </h2>
            <Link
              href="/schedule"
              className="text-xs font-medium text-[#06B6D4] hover:underline"
            >
              الأسبوع كامل
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl border border-[#1E293B] bg-[#111827]"
                />
              ))}
            </div>
          ) : todaySessions.length === 0 ? (
            <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-8 text-center text-sm text-[#94A3B8]">
              لا توجد حصص مبرمجة لهذا اليوم.
            </div>
          ) : (
            <div className="space-y-3">
              {todaySessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
