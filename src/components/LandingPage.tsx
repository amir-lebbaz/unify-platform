"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  Bell,
  BookOpen,
  CalendarDays,
  Compass,
  FolderGit2,
  MapPin,
  Play,
  Radio,
  Search,
  WifiOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UnexusLogo } from "@/components/UnexusLogo";
import { LOCKED_CAMPUS_LANDMARKS } from "@/data/campusLandmarks";

const LAUNCH_FILM_URL = "https://unexus-launch-film.vercel.app/";
const CAMPUS_3D_BASE_URL = (
  process.env.NEXT_PUBLIC_CAMPUS_3D_URL ||
  "https://pole2-techno-3d-campus.vercel.app"
).replace(/\/+$/, "");

type MoodKey = "hero" | "maps" | "schedules" | "vault";

const MOOD_COLORS: Record<MoodKey, string> = {
  hero: "#2563EB",
  maps: "#0D9488",
  schedules: "#D97706",
  vault: "#4F46E5",
};

const QUICK_SEARCH_PILLS = [
  "مدرج C",
  "المكتبة المركزية",
  "كلية الرياضيات",
] as const;

const TEAM_MEMBERS = [
  { name: "أمير لباز", role: "تطوير المنصة والهندسة البرمجية" },
  { name: "ياسين", role: "الخريطة ثلاثية الأبعاد 3D وجداول L2DD" },
  { name: "سراج", role: "الهوية البصرية ونظام ألوان CLARO وتثبيت المعالم" },
  { name: "الأزهري", role: "هيكلة المعلومات وإدارة المحتوى واختبار الجودة" },
  { name: "عبدو", role: "جمع وتنظيم الموارد الأكاديمية للخزنة" },
] as const;

function MapPreviewFrame({
  mode,
  onModeChange,
  campus3dHref,
}: {
  mode: "2d" | "3d";
  onModeChange: (m: "2d" | "3d") => void;
  campus3dHref: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111216] shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#16181D] px-4 py-2.5">
        <div className="inline-flex rounded-full border border-white/[0.08] bg-[#09090B] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange("2d")}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-150 ${
              mode === "2d"
                ? "bg-[#FAFAFA] text-[#09090B]"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            <span className="tabular-nums">2D GPS</span>
          </button>
          <button
            type="button"
            onClick={() => onModeChange("3d")}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors duration-150 ${
              mode === "3d"
                ? "bg-[#FAFAFA] text-[#09090B]"
                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
            }`}
          >
            <span className="tabular-nums">3D Live</span>
          </button>
        </div>

        {mode === "2d" ? (
          <Link
            href="/map"
            className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#09090B] px-3 py-1 text-[11px] font-semibold text-[#FAFAFA] transition-colors duration-150 hover:border-white/25"
          >
            <span>معاينة حية ↗</span>
          </Link>
        ) : (
          <a
            href={campus3dHref}
            className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#09090B] px-3 py-1 text-[11px] font-semibold text-[#FAFAFA] transition-colors duration-150 hover:border-white/25"
          >
            <span>معاينة حية ↗</span>
          </a>
        )}
      </div>

      <div className="relative aspect-[16/10] w-full bg-[#09090B]">
        <img
          src="/landing-previews/map-2d.webp"
          alt="خريطة القطب الجامعي الثاني 2D"
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ease-out ${
            mode === "2d" ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
        <img
          src="/landing-previews/map-3d.webp"
          alt="الجولة ثلاثية الأبعاد لقطب 2 تيكنو"
          loading="lazy"
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ease-out ${
            mode === "3d" ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
      </div>
    </div>
  );
}

export function LandingPage() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [activeStage, setActiveStage] = useState<0 | 1 | 2>(0);
  const [mapPreviewMode, setMapPreviewMode] = useState<"2d" | "3d">("2d");
  const [mood, setMood] = useState<MoodKey>("hero");
  const [filmActive, setFilmActive] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const step0Ref = useRef<HTMLDivElement | null>(null);
  const step1Ref = useRef<HTMLDivElement | null>(null);
  const step2Ref = useRef<HTMLDivElement | null>(null);

  const primaryHref = user ? "/" : "/login";
  const campus3dHref = `${CAMPUS_3D_BASE_URL}/?live=1&returnUrl=${encodeURIComponent(
    typeof window !== "undefined"
      ? window.location.href
      : "https://unify-platform-iota.vercel.app/map"
  )}`;

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOCKED_CAMPUS_LANDMARKS.slice(0, 4);
    return LOCKED_CAMPUS_LANDMARKS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    ).slice(0, 5);
  }, [query]);

  useEffect(() => {
    const entries: {
      el: HTMLElement | null;
      mood: MoodKey;
      stage?: 0 | 1 | 2;
    }[] = [
      { el: heroRef.current, mood: "hero" },
      { el: step0Ref.current, mood: "maps", stage: 0 },
      { el: step1Ref.current, mood: "schedules", stage: 1 },
      { el: step2Ref.current, mood: "vault", stage: 2 },
    ];

    const observer = new IntersectionObserver(
      (observed) => {
        for (const entry of observed) {
          if (!entry.isIntersecting) continue;
          const match = entries.find((item) => item.el === entry.target);
          if (match) {
            setMood(match.mood);
            if (match.stage !== undefined) {
              setActiveStage(match.stage);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    for (const item of entries) {
      if (item.el) observer.observe(item.el);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToFilm = () => {
    const el = document.getElementById("film");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div
      dir="rtl"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#09090B] text-[#FAFAFA] selection:bg-[#FAFAFA] selection:text-[#09090B]"
      style={
        {
          "--logo-primary": "#FAFAFA",
          "--logo-secondary": "#A1A1AA",
          "--primary": "#FAFAFA",
          "--surface": "#111216",
        } as React.CSSProperties
      }
    >
      {/* Subtle Scroll-Synced Ambient Mood Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-[520px] blur-[120px] transition-colors duration-700 ease-out"
        style={{
          opacity: 0.12,
          background: `radial-gradient(ellipse 60% 55% at 50% 0%, ${MOOD_COLORS[mood]}, transparent 75%)`,
        }}
      />

      {/* 1. Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#09090B]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/welcome"
            className="flex shrink-0 items-center gap-2 transition-transform duration-150 ease-out active:scale-[0.97]"
            aria-label="Unexus"
          >
            <UnexusLogo variant="full" size="sm" />
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-7 text-[14px] font-medium text-[#A1A1AA] md:flex"
          >
            <a
              href="#features"
              className="transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              المميزات
            </a>
            <a
              href="#film"
              className="transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              العرض التقديمي
            </a>
            <a
              href="#team"
              className="transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              فريق العمل
            </a>
          </nav>

          <Link
            href={primaryHref}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#FAFAFA] px-4 text-[13px] font-semibold text-[#09090B] transition-[background-color,transform] duration-150 ease-out hover:bg-white/90 active:scale-[0.97] sm:px-5"
          >
            <span>{user ? "دخول المنصة" : "تسجيل الدخول"}</span>
            <ArrowUpLeft className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* 2. Hero + Live Interactive Command Bar */}
        <section
          ref={heroRef}
          className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-24"
        >
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111216] px-3.5 py-1 text-[12px] font-medium text-[#A1A1AA] sm:text-[13px]">
              <span>جامعة عمار ثليجي — الأغواط • قطب 2 تيكنو</span>
            </div>

            <h1 className="text-[30px] font-bold leading-[1.15] tracking-tight text-[#FAFAFA] sm:text-[48px] lg:text-[56px]">
              كل ما يحتاجه طالب قطب 2 تيكنو، في منصة واحدة.
            </h1>

            <p className="mx-auto mt-5 max-w-[58ch] text-[15px] leading-relaxed text-[#A1A1AA] sm:text-[18px]">
              خرائط القطب الجامعي 2D و3D، الجداول الزمنية الرسمية لطلبة L2DD،
              وخزنة الموارد الأكاديمية في واجهة سريعة وموحدة.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={primaryHref}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#FAFAFA] px-7 text-[14px] font-semibold text-[#09090B] transition-[background-color,transform] duration-150 ease-out hover:bg-white/90 active:scale-[0.97] sm:w-auto"
              >
                <span>ابدأ الآن</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToFilm}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/[0.1] bg-[#111216] px-7 text-[14px] font-semibold text-[#FAFAFA] transition-[border-color,background-color,transform] duration-150 ease-out hover:border-white/25 hover:bg-[#16181D] active:scale-[0.97] sm:w-auto"
              >
                <Play className="h-3.5 w-3.5" />
                <span>شاهد العرض التقديمي</span>
              </button>
            </div>
          </div>

          {/* Real Live Spotlight Command Bar (30 Verified Landmarks) */}
          <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-white/[0.08] bg-[#111216] p-3 shadow-2xl sm:mt-12 sm:p-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 sm:px-3.5">
              <Search className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن أي مدرج، كلية، أو مرفق في القطب..."
                className="min-w-0 flex-1 bg-transparent text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none sm:text-[14px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="shrink-0 text-[12px] text-[#A1A1AA] hover:text-[#FAFAFA]"
                >
                  مسح
                </button>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5 px-1 sm:gap-2">
              <span className="text-[11px] font-medium text-[#71717A]">
                بحث سريع:
              </span>
              {QUICK_SEARCH_PILLS.map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setQuery(pill)}
                  className="rounded-full border border-white/[0.08] bg-[#16181D] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA] transition-[border-color,color,transform] duration-150 hover:border-white/20 hover:text-[#FAFAFA] active:scale-[0.97]"
                >
                  {pill}
                </button>
              ))}
            </div>

            <div className="mt-3 divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-[#09090B]/70">
              {searchResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-[13px] text-[#71717A]">
                  لا توجد نتائج مطابقة في القطب 2.
                </div>
              ) : (
                searchResults.map((loc) => (
                  <div
                    key={loc.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 transition-colors duration-150 hover:bg-[#16181D]/60 sm:px-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                        <span className="truncate text-[13px] font-semibold text-[#FAFAFA] sm:text-[14px]">
                          {loc.name}
                        </span>
                      </div>
                      <div
                        dir="ltr"
                        className="tabular-nums mt-0.5 text-right font-mono text-[11px] text-[#71717A]"
                      >
                        {loc.latitude.toFixed(4)}°N, {loc.longitude.toFixed(4)}°E
                      </div>
                    </div>
                    <Link
                      href={`/map?room=${encodeURIComponent(loc.name)}`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/[0.1] bg-[#16181D] px-3 py-1.5 text-[11px] font-semibold text-[#FAFAFA] transition-[border-color,background-color,transform] duration-150 hover:border-white/25 hover:bg-white/10 active:scale-[0.97] sm:text-[12px]"
                    >
                      <span>فتح في الخريطة ↗</span>
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* 3. Sticky Interactive Product Stage (Real Screenshots + Mobile Stack) */}
        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-24"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Right Column: Editorial Feature Steps (plus inline previews on < lg) */}
            <div className="space-y-8 lg:col-span-5 lg:space-y-24 lg:py-6">
              {/* Step 1: Maps */}
              <div className="space-y-4">
                <div
                  ref={step0Ref}
                  onClick={() => setActiveStage(0)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-[border-color,background-color,opacity] duration-300 sm:p-6 ${
                    activeStage === 0
                      ? "border-white/20 bg-[#111216] opacity-100"
                      : "border-white/[0.08] bg-[#111216]/60 lg:bg-transparent lg:opacity-65 lg:hover:opacity-95"
                  }`}
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-[#FAFAFA]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <h2 className="text-[20px] font-bold tracking-tight text-[#FAFAFA] sm:text-[22px]">
                    خرائط القطب الدقيقة (2D & 3D)
                  </h2>
                  <p className="mt-2.5 max-w-[58ch] text-[14px] leading-relaxed text-[#A1A1AA] sm:text-[15px]">
                    <span className="tabular-nums">30</span> معلماً موثقاً
                    بإحداثيات GPS حقيقية، صور حية للمباني والمدرجات، وجولة
                    تفاعلية ثلاثية الأبعاد مع تواجد مباشر.
                  </p>
                  <div className="mt-4">
                    <Link
                      href="/map"
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#FAFAFA] hover:underline"
                    >
                      <span>معاينة حية ↗</span>
                    </Link>
                  </div>
                </div>

                {/* Mobile Inline Preview 1 */}
                <div className="lg:hidden">
                  <MapPreviewFrame
                    mode={mapPreviewMode}
                    onModeChange={setMapPreviewMode}
                    campus3dHref={campus3dHref}
                  />
                </div>
              </div>

              {/* Step 2: Timetables */}
              <div className="space-y-4">
                <div
                  ref={step1Ref}
                  onClick={() => setActiveStage(1)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-[border-color,background-color,opacity] duration-300 sm:p-6 ${
                    activeStage === 1
                      ? "border-white/20 bg-[#111216] opacity-100"
                      : "border-white/[0.08] bg-[#111216]/60 lg:bg-transparent lg:opacity-65 lg:hover:opacity-95"
                  }`}
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-[#FAFAFA]">
                    <CalendarDays className="h-4 w-4" />
                  </div>
                  <h2 className="text-[20px] font-bold tracking-tight text-[#FAFAFA] sm:text-[22px]">
                    الجداول الزمنية الرسمية (L2DD)
                  </h2>
                  <p className="mt-2.5 max-w-[58ch] text-[14px] leading-relaxed text-[#A1A1AA] sm:text-[15px]">
                    جدولك الأسبوعي حسب الفوج (
                    <span className="tabular-nums">1–4</span>) مع تصفية فورية
                    للحصص وتنبيهات التغيير والتعويض الرسمية.
                  </p>
                  <div className="mt-4">
                    <Link
                      href="/schedule"
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#FAFAFA] hover:underline"
                    >
                      <span>عرض التوقيت</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Mobile Inline Preview 2 */}
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111216] shadow-xl lg:hidden">
                  <img
                    src="/landing-previews/timetables.webp"
                    alt="الجدول الأسبوعي الرسمي L2DD"
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
              </div>

              {/* Step 3: Vault */}
              <div className="space-y-4">
                <div
                  ref={step2Ref}
                  onClick={() => setActiveStage(2)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-[border-color,background-color,opacity] duration-300 sm:p-6 ${
                    activeStage === 2
                      ? "border-white/20 bg-[#111216] opacity-100"
                      : "border-white/[0.08] bg-[#111216]/60 lg:bg-transparent lg:opacity-65 lg:hover:opacity-95"
                  }`}
                >
                  <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-[#FAFAFA]">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <h2 className="text-[20px] font-bold tracking-tight text-[#FAFAFA] sm:text-[22px]">
                    خزنة الموارد الأكاديمية
                  </h2>
                  <p className="mt-2.5 max-w-[58ch] text-[14px] leading-relaxed text-[#A1A1AA] sm:text-[15px]">
                    <span className="tabular-nums">7</span> مقاييس جامعية منظمة
                    (Cours / TD / TP) مع ملفات الأساتذة المعتمدة وتتبع الإنجاز
                    الشخصي.
                  </p>
                  <div className="mt-4">
                    <Link
                      href="/vault"
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#FAFAFA] hover:underline"
                    >
                      <span>فتح الخزنة</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Mobile Inline Preview 3 */}
                <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111216] shadow-xl lg:hidden">
                  <img
                    src="/landing-previews/vault.webp"
                    alt="خزنة الموارد الأكاديمية"
                    loading="lazy"
                    decoding="async"
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Left Column (Desktop lg+): Sticky Realistic App Window */}
            <div className="hidden lg:sticky lg:top-24 lg:col-span-7 lg:block">
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111216] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)]">
                {/* Browser Window Chrome */}
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#16181D] px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  </div>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-[#71717A]"
                  >
                    {activeStage === 0
                      ? mapPreviewMode === "2d"
                        ? "unexus.app/map"
                        : "pole2-techno-3d-campus"
                      : activeStage === 1
                        ? "unexus.app/schedule"
                        : "unexus.app/vault"}
                  </span>
                  <div className="flex items-center gap-2">
                    {activeStage === 0 && (
                      <div className="inline-flex rounded-full border border-white/[0.08] bg-[#09090B] p-0.5">
                        <button
                          type="button"
                          onClick={() => setMapPreviewMode("2d")}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors duration-150 ${
                            mapPreviewMode === "2d"
                              ? "bg-[#FAFAFA] text-[#09090B]"
                              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                          }`}
                        >
                          2D
                        </button>
                        <button
                          type="button"
                          onClick={() => setMapPreviewMode("3d")}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors duration-150 ${
                            mapPreviewMode === "3d"
                              ? "bg-[#FAFAFA] text-[#09090B]"
                              : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                          }`}
                        >
                          3D
                        </button>
                      </div>
                    )}
                    <Link
                      href={
                        activeStage === 0
                          ? "/map"
                          : activeStage === 1
                            ? "/schedule"
                            : "/vault"
                      }
                      className="rounded-full border border-white/[0.1] bg-[#09090B] px-2.5 py-0.5 text-[11px] font-semibold text-[#FAFAFA] transition-colors duration-150 hover:border-white/25"
                    >
                      معاينة حية ↗
                    </Link>
                  </div>
                </div>

                {/* Crossfading Real Screenshots Stage */}
                <div className="relative aspect-[16/10] w-full bg-[#09090B]">
                  <img
                    src="/landing-previews/map-2d.webp"
                    alt="خريطة القطب الجامعي الثاني 2D"
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ease-out ${
                      activeStage === 0 && mapPreviewMode === "2d"
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  />
                  <img
                    src="/landing-previews/map-3d.webp"
                    alt="الجولة ثلاثية الأبعاد لقطب 2 تيكنو"
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-300 ease-out ${
                      activeStage === 0 && mapPreviewMode === "3d"
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  />
                  <img
                    src="/landing-previews/timetables.webp"
                    alt="الجدول الأسبوعي الرسمي L2DD"
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ease-out ${
                      activeStage === 1
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  />
                  <img
                    src="/landing-previews/vault.webp"
                    alt="خزنة الموارد الأكاديمية"
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ease-out ${
                      activeStage === 2
                        ? "opacity-100"
                        : "pointer-events-none opacity-0"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Minimal Horizontal Strip for Remaining Capabilities */}
          <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <Link
              href="/map/rooms"
              className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111216] px-4 py-3.5 transition-[border-color,background-color] duration-150 hover:border-white/20 hover:bg-[#16181D]"
            >
              <div className="flex items-center gap-2.5">
                <Radio className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#FAFAFA]" />
                <span className="text-[13px] font-semibold text-[#FAFAFA]">
                  رادار القاعات
                </span>
              </div>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#71717A] group-hover:text-[#FAFAFA]" />
            </Link>

            <Link
              href="/projects"
              className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111216] px-4 py-3.5 transition-[border-color,background-color] duration-150 hover:border-white/20 hover:bg-[#16181D]"
            >
              <div className="flex items-center gap-2.5">
                <FolderGit2 className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#FAFAFA]" />
                <span className="text-[13px] font-semibold text-[#FAFAFA]">
                  المشاريع
                </span>
              </div>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#71717A] group-hover:text-[#FAFAFA]" />
            </Link>

            <Link
              href="/lost-found"
              className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111216] px-4 py-3.5 transition-[border-color,background-color] duration-150 hover:border-white/20 hover:bg-[#16181D]"
            >
              <div className="flex items-center gap-2.5">
                <Search className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#FAFAFA]" />
                <span className="text-[13px] font-semibold text-[#FAFAFA]">
                  المفقودات
                </span>
              </div>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#71717A] group-hover:text-[#FAFAFA]" />
            </Link>

            <Link
              href="/schedule/alerts"
              className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111216] px-4 py-3.5 transition-[border-color,background-color] duration-150 hover:border-white/20 hover:bg-[#16181D]"
            >
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#FAFAFA]" />
                <span className="text-[13px] font-semibold text-[#FAFAFA]">
                  التنبيهات
                </span>
              </div>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#71717A] group-hover:text-[#FAFAFA]" />
            </Link>

            <Link
              href={primaryHref}
              className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#111216] px-4 py-3.5 transition-[border-color,background-color] duration-150 hover:border-white/20 hover:bg-[#16181D]"
            >
              <div className="flex items-center gap-2.5">
                <WifiOff className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#FAFAFA]" />
                <span className="text-[13px] font-semibold text-[#FAFAFA]">
                  يعمل بدون إنترنت PWA
                </span>
              </div>
              <ArrowUpLeft className="h-3.5 w-3.5 text-[#71717A] group-hover:text-[#FAFAFA]" />
            </Link>
          </div>
        </section>

        {/* 4. Launch Film Theater */}
        <section
          id="film"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-24"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[24px] font-bold tracking-tight text-[#FAFAFA] sm:text-[30px]">
              العرض التقديمي للمنصة
            </h2>

            <a
              href={LAUNCH_FILM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-[#111216] px-4 py-2 text-[13px] font-semibold text-[#FAFAFA] transition-[border-color,background-color,transform] duration-150 hover:border-white/25 hover:bg-[#16181D] active:scale-[0.97]"
            >
              <span>فتح في شاشة كاملة ↗</span>
            </a>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/[0.1] bg-[#111216] shadow-2xl">
            {filmActive ? (
              <iframe
                src={LAUNCH_FILM_URL}
                title="Unexus Launch Film"
                loading="lazy"
                allowFullScreen
                allow="autoplay; fullscreen"
                className="h-full w-full border-0"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-[#111216] p-6 text-center">
                <button
                  type="button"
                  onClick={() => setFilmActive(true)}
                  aria-label="تشغيل العرض التقديمي"
                  className="flex h-16 w-16 items-center justify-center rounded-full border border-white/15 bg-[#FAFAFA] text-[#09090B] transition-transform duration-150 ease-out hover:scale-105 active:scale-95"
                >
                  <Play className="h-6 w-6 translate-x-[-1px] fill-current" />
                </button>
                <p className="text-[16px] font-semibold text-[#FAFAFA] sm:text-[18px]">
                  فيلم الإطلاق التفاعلي — Unexus
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 5. Understated Team Credits */}
        <section
          id="team"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6 sm:pb-24"
        >
          <h2 className="mb-8 text-[24px] font-bold tracking-tight text-[#FAFAFA] sm:text-[30px]">
            فريق Unexus
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-white/[0.08] bg-[#111216] p-5"
              >
                <h3 className="text-[16px] font-bold text-[#FAFAFA]">
                  {member.name}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#A1A1AA]">
                  {member.role}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 6. Minimalist Dark RTL Footer */}
      <footer className="border-t border-white/[0.08] bg-[#09090B]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-right">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
            <UnexusLogo variant="full" size="sm" />
            <span className="text-[13px] text-[#71717A]">
              قطب 2 تيكنو — جامعة عمار ثليجي، الأغواط
            </span>
          </div>

          <div className="flex items-center gap-5 text-[13px] font-medium text-[#A1A1AA]">
            <Link
              href="/login"
              className="transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-[#FAFAFA]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>خريطة القطب</span>
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
