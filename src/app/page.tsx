"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  CalendarClock,
  MapPin,
  Radio,
  ShieldCheck,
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
      return (
        s.group_number === "ALL" || s.group_number === profile.group_number
      );
    });
    return fallback ?? null;
  }, [todaySessions, timetables, profile]);

  return (
    <div className="space-y-8">
      {/* Editorial Greeting Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(234,239,237,0.08)] pb-5">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#76A87E]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#76A87E] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#76A87E]" />
            </span>
            <Radio className="h-3.5 w-3.5" />
            <span>بث أكاديمي مباشر</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#EAEFED] sm:text-3xl">
            مرحباً،{" "}
            <span dir="ltr" className="text-[#76A87E]">
              {profile?.full_name ?? ""}
            </span>
          </h1>
          <p className="mt-1 text-[15px] text-[#8F9FA3]">
            قسم الإعلام الآلي (L2 - Semester 3) ·{" "}
            {profile?.role === "professor"
              ? "حساب أستاذ مقياس موثق"
              : profile?.group_number
                ? `برنامج وإشعارات Groupe ${profile.group_number}`
                : "يرجى اختيار فوجك الدراسي"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {profile?.role === "professor" ? (
            <Link
              href="/professor"
              className="inline-flex items-center gap-2 rounded-full bg-[#76A87E] px-5 py-2.5 text-[13px] font-bold text-[#0F1714] transition hover:bg-[#88B890]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>لوحة الأستاذ</span>
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/schedule"
              className="inline-flex items-center gap-2 rounded-full border border-[rgba(234,239,237,0.12)] bg-[#1A2428] px-4 py-2.5 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[rgba(234,239,237,0.24)]"
            >
              <CalendarClock className="h-4 w-4 text-[#8FB2C4]" />
              <span>البرنامج الأسبوعي</span>
              <ArrowUpLeft className="h-4 w-4 text-[#8F9FA3]" />
            </Link>
          )}
        </div>
      </header>

      {/* Asymmetric Bento Top Grid */}
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Primary Wide Focal Card: Next Class */}
        <div className="flex flex-col justify-between rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-6 lg:col-span-8">
          {nextSession ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="rounded-full bg-[#212E33] px-3 py-0.5 font-semibold text-[#D6B47E]">
                      الحصة القادمة
                    </span>
                    <span className="rounded-full bg-[#212E33] px-3 py-0.5 font-semibold text-[#8FB2C4]">
                      {nextSession.session_type}
                    </span>
                    <span className="text-[#8F9FA3]">
                      {DAY_LABELS[nextSession.day_of_week]}
                    </span>
                  </div>

                  <div
                    dir="ltr"
                    className="tabular-nums mt-4 text-3xl font-bold tracking-tight text-[#EAEFED] sm:text-4xl"
                  >
                    {nextSession.start_time} — {nextSession.end_time}
                  </div>
                </div>

                <Link
                  href={`/map?room=${encodeURIComponent(nextSession.room)}`}
                  aria-label="أرشدني إلى القاعة"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(234,239,237,0.12)] bg-[#212E33] text-[#76A87E] transition hover:bg-[#76A87E] hover:text-[#0F1714]"
                >
                  <ArrowUpLeft className="h-5 w-5" />
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[rgba(234,239,237,0.08)] pt-4">
                <div>
                  <h2 className="text-lg font-bold text-[#EAEFED] sm:text-xl">
                    {nextSession.subject}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-[14px] text-[#8F9FA3]">
                    <MapPin className="h-4 w-4 text-[#76A87E]" />
                    <span>{nextSession.room}</span>
                    <span>·</span>
                    <span>{nextSession.professor}</span>
                  </p>
                </div>

                <Link
                  href={`/map?room=${encodeURIComponent(nextSession.room)}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#76A87E] px-4 py-2 text-[13px] font-bold text-[#0F1714] transition hover:bg-[#88B890]"
                >
                  <span>أرشدني إلى القاعة</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <div className="py-8 text-center text-[15px] text-[#8F9FA3]">
              لا توجد حصص نشطة متاحة حالياً.
            </div>
          )}
        </div>

        {/* Compact Side Bento Card: Campus Snapshot & Avatar Stack */}
        <div className="flex flex-col justify-between rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-6 lg:col-span-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-[#8F9FA3]">
              نبض الدفعة اليوم
            </span>
            {/* Overlapping Initials Stack Pill */}
            <div className="flex items-center gap-2 rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] py-1 pl-3 pr-1.5">
              <div className="flex -space-x-2 space-x-reverse">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#1A2428] bg-[#76A87E] text-[11px] font-bold text-[#0F1714]">
                  AL
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#1A2428] bg-[#D6B47E] text-[11px] font-bold text-[#0F1714]">
                  KB
                </span>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#1A2428] bg-[#8FB2C4] text-[11px] font-bold text-[#0F1714]">
                  S3
                </span>
              </div>
              <span className="text-[13px] font-medium text-[#EAEFED]">
                L2 CS
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 divide-x divide-x-reverse divide-[rgba(234,239,237,0.08)]">
            <div className="pl-3">
              <div className="tabular-nums text-2xl font-bold text-[#EAEFED]">
                {todaySessions.length}
              </div>
              <div className="mt-0.5 text-[13px] text-[#8F9FA3]">
                حصص {DAY_LABELS[todayDay]}
              </div>
            </div>
            <div className="px-3">
              <div className="tabular-nums text-2xl font-bold text-[#76A87E]">
                {filteredNotifications.length}
              </div>
              <div className="mt-0.5 text-[13px] text-[#8F9FA3]">تنبيهات</div>
            </div>
            <div className="pr-3">
              <div className="tabular-nums text-2xl font-bold text-[#D6B47E]">
                {changedSessionsCount}
              </div>
              <div className="mt-0.5 text-[13px] text-[#8F9FA3]">تعديلات</div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[rgba(234,239,237,0.08)] pt-4 text-[13px]">
            <Link
              href="/projects"
              className="font-semibold text-[#8FB2C4] hover:underline"
            >
              معرض المشاريع ↗
            </Link>
            <Link
              href="/lost-found"
              className="font-semibold text-[#D6B47E] hover:underline"
            >
              المفقودات ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Horizontal Today's Schedule Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#EAEFED]">
            برنامج يوم {DAY_LABELS[todayDay]}
          </h2>
          <Link
            href="/schedule"
            className="text-[13px] font-semibold text-[#76A87E] hover:underline"
          >
            الأسبوع كامل ↗
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-3 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]"
              />
            ))}
          </div>
        ) : todaySessions.length === 0 ? (
          <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-8 text-center text-[15px] text-[#8F9FA3]">
            لا توجد حصص مبرمجة لهذا اليوم.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {todaySessions.map((session) => (
              <SessionCard key={session.id} session={session} />
            ))}
          </div>
        )}
      </section>

      {/* Editorial Latest Official Alerts (Hairline Separated) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#EAEFED]">
            آخر الإشعارات الرسمية
          </h2>
          <Link
            href="/schedule"
            className="text-[13px] font-semibold text-[#76A87E] hover:underline"
          >
            عرض السجل الكامل ↗
          </Link>
        </div>

        {loading ? (
          <div className="h-44 animate-pulse rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]" />
        ) : filteredNotifications.length === 0 ? (
          <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-8 text-center text-[15px] text-[#8F9FA3]">
            لا توجد إشعارات حالياً.
          </div>
        ) : (
          <div className="divide-y divide-[rgba(234,239,237,0.08)] rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]">
            {filteredNotifications.slice(0, 5).map((item) => (
              <NotificationCard key={item.id} item={item} variant="editorial" />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
