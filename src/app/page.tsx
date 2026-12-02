"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpLeft,
  BookOpen,
  CalendarClock,
  FolderKanban,
  MapPin,
  Moon,
  Radio,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { supabase } from "@/lib/supabase";
import { inferModuleCode, L2DD_MODULES } from "@/lib/l2ddModules";
import {
  analyzeRoomRadar,
  getAlgiersHHMM,
  getDayKeyFromDate,
  getSlotStartForTime,
} from "@/lib/roomRadar";
import { NotificationCard } from "@/components/NotificationCard";
import { OfflineSnapshotBanner } from "@/components/OfflineSnapshotBanner";
import type {
  CampusLocation,
  DayOfWeek,
  RoomPulse,
  UnifyProject,
} from "@/types/unify";

const DAY_LABELS: Record<DayOfWeek, string> = {
  Saturday: "السبت",
  Sunday: "الأحد",
  Monday: "الإثنين",
  Tuesday: "الثلاثاء",
  Wednesday: "الأربعاء",
  Thursday: "الخميس",
};

function isStudyHoursInLaghouat(): boolean {
  const day = getDayKeyFromDate();
  if (day === "Thursday") return false;
  // Also check Friday via Intl
  try {
    const wd = new Intl.DateTimeFormat("en-US", {
      timeZone: "Africa/Algiers",
      weekday: "long",
    }).format(new Date());
    if (wd === "Friday" || wd === "Thursday") return false;
  } catch {}
  const hhmm = getAlgiersHHMM();
  const [h, m] = hhmm.split(":").map(Number);
  const mins = (h || 0) * 60 + (m || 0);
  return mins >= 7 * 60 + 30 && mins <= 16 * 60;
}

export default function HomePage() {
  const { profile } = useAuth();
  const { notifications, timetables, loading, isOffline, cachedAt } =
    useLiveAcademicData();

  const [mode, setMode] = useState<"study" | "evening">("study");
  const [locations, setLocations] = useState<CampusLocation[]>([]);
  const [pulses, setPulses] = useState<RoomPulse[]>([]);
  const [featuredProjects, setFeaturedProjects] = useState<UnifyProject[]>([]);
  const [vaultProgress, setVaultProgress] = useState<Record<string, number>>(
    {}
  );

  // Hydration-safe time initialization & localStorage vault progress read
  useEffect(() => {
    setMode(isStudyHoursInLaghouat() ? "study" : "evening");

    const progressMap: Record<string, number> = {};
    for (const mod of L2DD_MODULES) {
      const totalChapters = mod.components.reduce(
        (acc, comp) => acc + mod.chapters[comp].length,
        0
      );
      if (totalChapters === 0) {
        progressMap[mod.code] = 0;
        continue;
      }
      let checked = 0;
      for (const comp of mod.components) {
        try {
          const raw = localStorage.getItem(
            `unify_vault_check_${mod.code}_${comp}`
          );
          if (raw) {
            const arr = JSON.parse(raw) as string[];
            checked += arr.length;
          }
        } catch {}
      }
      progressMap[mod.code] = Math.round((checked / totalChapters) * 100);
    }
    setVaultProgress(progressMap);
  }, []);

  useEffect(() => {
    const fetchExtras = async () => {
      const [locRes, pulseRes, projRes] = await Promise.all([
        supabase.from("campus_locations").select("*"),
        supabase
          .from("room_pulses")
          .select("*")
          .gt("expires_at", new Date().toISOString()),
        supabase
          .from("projects")
          .select("*")
          .order("featured", { ascending: false })
          .order("upvotes_count", { ascending: false })
          .limit(3),
      ]);
      if (!locRes.error && locRes.data)
        setLocations(locRes.data as CampusLocation[]);
      if (!pulseRes.error && pulseRes.data)
        setPulses(pulseRes.data as RoomPulse[]);
      if (!projRes.error && projRes.data)
        setFeaturedProjects(projRes.data as UnifyProject[]);
    };
    fetchExtras();
  }, []);

  const todayDay = getDayKeyFromDate();
  const currentSlot = getSlotStartForTime(getAlgiersHHMM());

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

  const radarSummary = useMemo(
    () =>
      analyzeRoomRadar({
        locations,
        sessions: timetables,
        pulses,
        day: todayDay === "Thursday" ? "Saturday" : todayDay,
        slotStart: currentSlot,
      }),
    [locations, timetables, pulses, todayDay, currentSlot]
  );

  const latestUrgent = useMemo(
    () =>
      filteredNotifications.find((n) => n.category === "URGENT") ??
      filteredNotifications[0] ??
      null,
    [filteredNotifications]
  );

  const upcomingExams = useMemo(
    () => filteredNotifications.filter((n) => n.category === "EXAM").slice(0, 3),
    [filteredNotifications]
  );

  const nextModuleCode = nextSession
    ? inferModuleCode(nextSession.module_code, nextSession.subject)
    : "algo";

  return (
    <div className="space-y-6">
      <OfflineSnapshotBanner isOffline={isOffline} cachedAt={cachedAt} />
      {/* Editorial Header + Context Mode Switcher */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[rgba(234,239,237,0.08)] pb-5">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-[13px] font-medium text-[#76A87E]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#76A87E] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#76A87E]" />
            </span>
            <Radio className="h-3.5 w-3.5" />
            <span>L2DD · قسم الإعلام الآلي</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#EAEFED] sm:text-3xl">
            مرحباً،{" "}
            <span dir="ltr" className="text-[#76A87E]">
              {profile?.full_name ?? ""}
            </span>
          </h1>
          <p className="mt-1 text-[14px] text-[#8F9FA3]">
            {profile?.role === "professor"
              ? "حساب أستاذ مقياس موثق"
              : profile?.group_number
                ? `فوج ${profile.group_number} (Groupe ${profile.group_number})`
                : "اختر فوجك الدراسي"}
            {" · "}
            {DAY_LABELS[todayDay]}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Manual Preview Mode Switcher */}
          <div className="flex items-center gap-1 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#1A2428] p-1">
            <button
              type="button"
              onClick={() => setMode("study")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${
                mode === "study"
                  ? "bg-[#76A87E] text-[#0F1714]"
                  : "text-[#8F9FA3] hover:text-[#EAEFED]"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              وضع الدوام
            </button>
            <button
              type="button"
              onClick={() => setMode("evening")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${
                mode === "evening"
                  ? "bg-[#D6B47E] text-[#0F1714]"
                  : "text-[#8F9FA3] hover:text-[#EAEFED]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              وضع المراجعة المسائية
            </button>
          </div>

          {profile?.role === "professor" && (
            <Link
              href="/professor/alerts"
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(118,168,126,0.35)] bg-[#212E33] px-4 py-2 text-[13px] font-bold text-[#76A87E] transition hover:bg-[#76A87E] hover:text-[#0F1714]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>لوحة الأستاذ</span>
            </Link>
          )}
        </div>
      </header>

      {mode === "study" ? (
        <>
          {/* STUDY HOURS MODE */}
          <section className="grid gap-4 lg:grid-cols-12">
            {/* Next Class Focal Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-6 lg:col-span-8">
              {loading ? (
                <div className="h-36 animate-pulse rounded-xl bg-[#212E33]" />
              ) : nextSession ? (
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

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/vault/${nextModuleCode}?tab=${encodeURIComponent(
                          nextSession.session_type === "Rattrapage"
                            ? "Cours"
                            : nextSession.session_type
                        )}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.12)] bg-[#212E33] px-4 py-2 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[#D6B47E] hover:text-[#D6B47E]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>خزنة المادة ↗</span>
                      </Link>
                      <Link
                        href={`/map?room=${encodeURIComponent(nextSession.room)}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#76A87E] px-4 py-2 text-[13px] font-bold text-[#0F1714] transition hover:bg-[#88B890]"
                      >
                        <span>الخريطة</span>
                        <ArrowUpLeft className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-8 text-center text-[15px] text-[#8F9FA3]">
                  لا توجد حصص نشطة متاحة حالياً.
                </div>
              )}
            </div>

            {/* Live Room Pulse Radar Card */}
            <div className="flex flex-col justify-between rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-6 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#8F9FA3]">
                    نبض القاعات الحي
                  </span>
                  <span className="tabular-nums rounded-full bg-[#212E33] px-2.5 py-0.5 text-[13px] font-medium text-[#8FB2C4]">
                    {currentSlot}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33]/60 p-3">
                    <div className="tabular-nums text-2xl font-bold text-[#76A87E]">
                      {radarSummary.freedByCancellation.length +
                        radarSummary.livePulses.filter(
                          (p) => p.latestPulse?.status === "FREE"
                        ).length}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[#8F9FA3]">
                      قاعات مؤكدة فارغة
                    </div>
                  </div>
                  <div className="rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33]/60 p-3">
                    <div className="tabular-nums text-2xl font-bold text-[#D6B47E]">
                      {radarSummary.occupiedByL2.length}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[#8F9FA3]">
                      قاعات L2 مشغولة
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[rgba(234,239,237,0.08)] pt-4">
                <Link
                  href="/map/rooms"
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#76A87E] hover:underline"
                >
                  <span>فتح رادار القاعات</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/vault"
                  className="text-[13px] font-semibold text-[#8FB2C4] hover:underline"
                >
                  خزنة المواد ↗
                </Link>
              </div>
            </div>
          </section>

          {/* Single Latest Urgent Alert Banner */}
          {latestUrgent && (
            <section className="rounded-2xl border border-[rgba(212,122,122,0.28)] bg-[#1A2428] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D47A7A]" />
                  <div>
                    <div className="text-[13px] font-semibold text-[#D47A7A]">
                      آخر تنبيه رسمي
                    </div>
                    <h3 className="mt-0.5 text-[16px] font-bold text-[#EAEFED]">
                      {latestUrgent.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-[14px] text-[#8F9FA3]">
                      {latestUrgent.body}
                    </p>
                  </div>
                </div>
                <Link
                  href="/schedule/alerts"
                  className="inline-flex items-center gap-1 rounded-full border border-[rgba(234,239,237,0.12)] bg-[#212E33] px-4 py-2 text-[13px] font-semibold text-[#EAEFED] transition hover:border-[#76A87E]"
                >
                  <span>كل التنبيهات</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
            </section>
          )}
        </>
      ) : (
        <>
          {/* EVENING / WEEKEND STUDY MODE */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#EAEFED]">
                <BookOpen className="h-5 w-5 text-[#76A87E]" />
                خزنة المواد الدراسية (L2DD)
              </h2>
              <Link
                href="/vault"
                className="text-[13px] font-semibold text-[#76A87E] hover:underline"
              >
                عرض الكل ↗
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {L2DD_MODULES.slice(0, 4).map((mod) => {
                const pct = vaultProgress[mod.code] ?? 0;
                return (
                  <Link
                    key={mod.code}
                    href={`/vault/${mod.code}`}
                    className="group rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-4 transition hover:border-[#76A87E]"
                  >
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-semibold text-[#8FB2C4]">
                        {mod.components.join(" · ")}
                      </span>
                      <span className="tabular-nums font-bold text-[#76A87E]">
                        {pct}%
                      </span>
                    </div>
                    <h3 className="mt-2 text-[15px] font-bold text-[#EAEFED] group-hover:text-[#76A87E]">
                      {mod.name}
                    </h3>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#212E33]">
                      <div
                        className="h-full rounded-full bg-[#76A87E] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-12">
            {/* Upcoming Exams */}
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#EAEFED]">
                  <CalendarClock className="h-5 w-5 text-[#D6B47E]" />
                  الاختبارات والفروض القادمة
                </h2>
                <Link
                  href="/schedule/alerts"
                  className="text-[13px] font-semibold text-[#D6B47E] hover:underline"
                >
                  سجل الإشعارات ↗
                </Link>
              </div>
              {upcomingExams.length === 0 ? (
                <div className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-6 text-center text-[14px] text-[#8F9FA3]">
                  لا توجد اختبارات مبرمجة حالياً.
                </div>
              ) : (
                <div className="divide-y divide-[rgba(234,239,237,0.08)] rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]">
                  {upcomingExams.map((item) => (
                    <NotificationCard
                      key={item.id}
                      item={item}
                      variant="editorial"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Featured Student Projects */}
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#EAEFED]">
                  <FolderKanban className="h-5 w-5 text-[#8FB2C4]" />
                  مشاريع ملهمة من الدفعة
                </h2>
                <Link
                  href="/projects"
                  className="text-[13px] font-semibold text-[#8FB2C4] hover:underline"
                >
                  معرض المشاريع ↗
                </Link>
              </div>
              <div className="divide-y divide-[rgba(234,239,237,0.08)] rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428]">
                {featuredProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.id}`}
                    className="flex items-center justify-between gap-3 p-4 transition hover:bg-[#212E33]/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {proj.featured && (
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#D6B47E]" />
                        )}
                        <h3 className="truncate text-[15px] font-bold text-[#EAEFED]">
                          {proj.title}
                        </h3>
                      </div>
                      <p className="mt-0.5 truncate text-[13px] text-[#8F9FA3]">
                        {proj.department} · {proj.tech_stack.slice(0, 3).join(", ")}
                      </p>
                    </div>
                    <ArrowUpLeft className="h-4 w-4 shrink-0 text-[#76A87E]" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
