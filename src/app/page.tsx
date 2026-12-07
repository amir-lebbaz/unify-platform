"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { LandingPage } from "@/components/LandingPage";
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
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const { notifications, timetables, loading, isOffline, cachedAt } =
    useLiveAcademicData();

  useEffect(() => {
    if (profile?.role === "professor") {
      router.replace("/professor/alerts");
    }
  }, [profile?.role, router]);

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
    const nowHHMM = getAlgiersHHMM();
    const activeToday = todaySessions
      .filter((s) => s.status !== "CANCELLED")
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
    const upcomingToday = activeToday.find((s) => s.end_time > nowHHMM);
    if (upcomingToday) return upcomingToday;

    // Otherwise find the next upcoming study day's first non-cancelled session
    const dayOrder: DayOfWeek[] = [
      "Saturday",
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
    ];
    const todayIdx = dayOrder.indexOf(todayDay);
    for (let offset = 1; offset <= dayOrder.length; offset++) {
      const targetDay = dayOrder[(Math.max(0, todayIdx) + offset) % dayOrder.length];
      const dayMatches = timetables
        .filter((s) => {
          if (s.status === "CANCELLED" || s.day_of_week !== targetDay) return false;
          if (!profile || profile.role === "professor" || !profile.group_number) {
            return true;
          }
          return (
            s.group_number === "ALL" || s.group_number === profile.group_number
          );
        })
        .sort((a, b) => a.start_time.localeCompare(b.start_time));
      if (dayMatches.length > 0) return dayMatches[0];
    }
    return null;
  }, [todaySessions, timetables, todayDay, profile]);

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

  if (!authLoading && !user) {
    return <LandingPage />;
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-28 pt-2 md:pb-12 md:pt-0">
      <OfflineSnapshotBanner isOffline={isOffline} cachedAt={cachedAt} />
      {/* Editorial Header + Context Mode Switcher */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 text-[13px] font-medium text-[var(--primary)]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--primary)] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--primary)]" />
            </span>
            <Radio className="h-3.5 w-3.5" />
            <span>L2DD · قسم الإعلام الآلي</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            مرحباً،{" "}
            <span dir="ltr" className="text-[var(--primary)]">
              {profile?.full_name ?? ""}
            </span>
          </h1>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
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
          <div className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-1">
            <button
              type="button"
              onClick={() => setMode("study")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${
                mode === "study"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
                  ? "bg-[var(--warning)] text-white"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              وضع المراجعة المسائية
            </button>
          </div>

          {profile?.role === "professor" && (
            <Link
              href="/professor/alerts"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-4 py-2 text-[13px] font-bold text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white"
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
            <div className="flex min-w-0 flex-col justify-between rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-6 lg:col-span-8">
              {loading ? (
                <div className="h-36 animate-pulse rounded-xl bg-[var(--primary-light)]" />
              ) : nextSession ? (
                <>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-[13px]">
                        <span className="rounded-full bg-[var(--primary-light)] px-3 py-0.5 font-semibold text-[var(--warning)]">
                          الحصة القادمة
                        </span>
                        <span className="rounded-full bg-[var(--primary-light)] px-3 py-0.5 font-semibold text-[var(--primary)]">
                          {nextSession.session_type}
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          {DAY_LABELS[nextSession.day_of_week]}
                        </span>
                      </div>

                      <div
                        dir="ltr"
                        className="tabular-nums mt-4 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
                      >
                        {nextSession.start_time} — {nextSession.end_time}
                      </div>
                    </div>

                    <Link
                      href={`/map?room=${encodeURIComponent(nextSession.room)}`}
                      aria-label="أرشدني إلى القاعة"
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary-light)] text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white"
                    >
                      <ArrowUpLeft className="h-5 w-5" />
                    </Link>
                  </div>

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--border)] pt-4">
                    <div>
                      <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                        {nextSession.subject}
                      </h2>
                      <p className="mt-1 flex items-center gap-1.5 text-[14px] text-[var(--text-secondary)]">
                        <MapPin className="h-4 w-4 text-[var(--primary)]" />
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
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--warning)] hover:text-[var(--warning)]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>خزنة المادة ↗</span>
                      </Link>
                      <Link
                        href={`/map?room=${encodeURIComponent(nextSession.room)}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
                      >
                        <span>الخريطة</span>
                        <ArrowUpLeft className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-8 text-center text-[15px] text-[var(--text-secondary)]">
                  لا توجد حصص نشطة متاحة حالياً.
                </div>
              )}
            </div>

            {/* Live Room Pulse Radar Card */}
            <div className="flex min-w-0 flex-col justify-between rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-6 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[var(--text-secondary)]">
                    نبض القاعات الحي
                  </span>
                  <span className="tabular-nums rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[13px] font-medium text-[var(--primary)]">
                    {currentSlot}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/70 p-3">
                    <div className="tabular-nums text-2xl font-bold text-[var(--primary)]">
                      {radarSummary.freedByCancellation.length +
                        radarSummary.livePulses.filter(
                          (p) => p.latestPulse?.status === "FREE"
                        ).length}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                      قاعات مؤكدة فارغة
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/70 p-3">
                    <div className="tabular-nums text-2xl font-bold text-[var(--warning)]">
                      {radarSummary.occupiedByL2.length}
                    </div>
                    <div className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                      قاعات L2 مشغولة
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
                <Link
                  href="/map/rooms"
                  className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)] hover:underline"
                >
                  <span>فتح رادار القاعات</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/vault"
                  className="text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  خزنة المواد ↗
                </Link>
              </div>
            </div>
          </section>

          {/* Single Latest Urgent Alert Banner */}
          {latestUrgent && (
            <section className="rounded-[20px] border border-[rgba(212,122,122,0.28)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]" />
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--danger)]">
                      آخر تنبيه رسمي
                    </div>
                    <h3 className="mt-0.5 text-[16px] font-bold text-[var(--text-primary)]">
                      {latestUrgent.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-[14px] text-[var(--text-secondary)]">
                      {latestUrgent.body}
                    </p>
                  </div>
                </div>
                <Link
                  href="/schedule/alerts"
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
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
              <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
                <BookOpen className="h-5 w-5 text-[var(--primary)]" />
                خزنة المواد الدراسية (L2DD)
              </h2>
              <Link
                href="/vault"
                className="text-[13px] font-semibold text-[var(--primary)] hover:underline"
              >
                عرض الكل ↗
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3 lg:grid-cols-4">
              {L2DD_MODULES.slice(0, 4).map((mod) => {
                const pct = vaultProgress[mod.code] ?? 0;
                return (
                  <Link
                    key={mod.code}
                    href={`/vault/${mod.code}`}
                    className="group min-w-0 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] active:scale-[0.985] sm:p-4"
                  >
                    <div className="flex items-center justify-between text-[12px] sm:text-[13px]">
                      <span className="font-semibold text-[var(--primary)]">
                        {mod.components.join(" · ")}
                      </span>
                      <span className="tabular-nums font-bold text-[var(--primary)]">
                        {pct}%
                      </span>
                    </div>
                    <h3 className="mt-1.5 truncate text-[15px] font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                      {mod.name}
                    </h3>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--primary-light)]">
                      <div
                        className="h-full rounded-full bg-[var(--primary)] transition-all"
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
            <div className="min-w-0 space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
                  <CalendarClock className="h-5 w-5 text-[var(--warning)]" />
                  الاختبارات والفروض القادمة
                </h2>
                <Link
                  href="/schedule/alerts"
                  className="text-[13px] font-semibold text-[var(--warning)] hover:underline"
                >
                  سجل الإشعارات ↗
                </Link>
              </div>
              {upcomingExams.length === 0 ? (
                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-6 text-center text-[14px] text-[var(--text-secondary)]">
                  لا توجد اختبارات مبرمجة حالياً.
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)] overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]">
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
            <div className="min-w-0 space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--text-primary)]">
                  <FolderKanban className="h-5 w-5 text-[var(--primary)]" />
                  مشاريع ملهمة من الدفعة
                </h2>
                <Link
                  href="/projects"
                  className="text-[13px] font-semibold text-[var(--primary)] hover:underline"
                >
                  معرض المشاريع ↗
                </Link>
              </div>
              <div className="divide-y divide-[var(--border)] overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]">
                {featuredProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    href={`/projects/${proj.id}`}
                    className="flex items-center justify-between gap-3 p-4 transition hover:bg-[var(--primary-light)]/50"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {proj.featured && (
                          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--warning)]" />
                        )}
                        <h3 className="truncate text-[15px] font-bold text-[var(--text-primary)]">
                          {proj.title}
                        </h3>
                      </div>
                      <p className="mt-0.5 truncate text-[13px] text-[var(--text-secondary)]">
                        {proj.department} · {proj.tech_stack.slice(0, 3).join(", ")}
                      </p>
                    </div>
                    <ArrowUpLeft className="h-4 w-4 shrink-0 text-[var(--primary)]" />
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
