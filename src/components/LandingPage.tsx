"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  Bell,
  BookOpen,
  Box,
  CalendarDays,
  Compass,
  ExternalLink,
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

const TIMETABLE_PREVIEW = [
  {
    time: "08:00 – 09:25",
    subject: "Algorithmique et SDD 3",
    type: "Cours",
    room: "المدرج B",
    group: "الجميع",
  },
  {
    time: "09:35 – 11:00",
    subject: "Programmation Orientée Objet",
    type: "Cours",
    room: "المدرج B",
    group: "الجميع",
  },
  {
    time: "11:10 – 12:35",
    subject: "Architecture des ordinateurs",
    type: "TD",
    room: "قاعة 12",
    group: "فوج 2",
  },
  {
    time: "14:10 – 15:40",
    subject: "Système d'information",
    type: "TP",
    room: "مخبر TP3",
    group: "فوج 2",
  },
] as const;

const VAULT_PREVIEW = [
  { name: "Algorithmique & SDD 3", files: 14, progress: 80 },
  { name: "Programmation Orientée Objet", files: 11, progress: 65 },
  { name: "Architecture 8086", files: 12, progress: 70 },
  { name: "Système d'information", files: 9, progress: 55 },
  { name: "Probabilités & Statistique", files: 8, progress: 50 },
  { name: "Méthodes Numériques", files: 7, progress: 45 },
  { name: "Gestion de projets", files: 6, progress: 40 },
] as const;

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
    const entries: { el: HTMLElement | null; mood: MoodKey; stage?: 0 | 1 | 2 }[] = [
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
          className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pb-28 sm:pt-24"
        >
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111216] px-3.5 py-1 text-[12px] font-medium text-[#A1A1AA] sm:text-[13px]">
              <span>جامعة عمار ثليجي — الأغواط • قطب 2 تيكنو</span>
            </div>

            <h1 className="text-[34px] font-bold leading-[1.18] tracking-[-0.025em] text-[#FAFAFA] sm:text-[52px] lg:text-[58px]">
              كل ما يحتاجه طالب قطب 2 تيكنو، في منصة واحدة.
            </h1>

            <p className="mx-auto mt-5 max-w-[58ch] text-[16px] leading-relaxed text-[#A1A1AA] sm:text-[18px]">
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
          <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-white/[0.08] bg-[#111216] p-3 shadow-2xl sm:p-4">
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#09090B] px-3.5 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث عن أي مدرج، كلية، أو مرفق في القطب..."
                className="w-full bg-transparent text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:outline-none"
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

            {/* Quick Suggestion Pills */}
            <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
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

            {/* Instant Real Landmark Results */}
            <div className="mt-3 divide-y divide-white/[0.06] rounded-xl border border-white/[0.06] bg-[#09090B]/70">
              {searchResults.length === 0 ? (
                <div className="px-4 py-5 text-center text-[13px] text-[#71717A]">
                  لا توجد نتائج مطابقة في القطب 2.
                </div>
              ) : (
                searchResults.map((loc) => (
                  <div
                    key={loc.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 hover:bg-[#16181D]/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A1A1AA]" />
                        <span className="truncate text-[14px] font-semibold text-[#FAFAFA]">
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
                      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/[0.1] bg-[#16181D] px-3 py-1.5 text-[12px] font-semibold text-[#FAFAFA] transition-[border-color,background-color,transform] duration-150 hover:border-white/25 hover:bg-white/10 active:scale-[0.97]"
                    >
                      <span>فتح في الخريطة ↗</span>
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* 3. Sticky Interactive Product Stage (Scroll-Telling + 2D/3D Switcher) */}
        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Right Column: Scrolling Editorial Steps */}
            <div className="space-y-8 lg:col-span-5 lg:space-y-24 lg:py-8">
              <div
                ref={step0Ref}
                onClick={() => setActiveStage(0)}
                className={`cursor-pointer rounded-2xl border p-6 transition-[border-color,background-color,opacity] duration-300 ${
                  activeStage === 0
                    ? "border-white/20 bg-[#111216] opacity-100"
                    : "border-white/[0.06] bg-transparent opacity-65 hover:opacity-95"
                }`}
              >
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-[#FAFAFA]">
                  <MapPin className="h-4 w-4" />
                </div>
                <h2 className="text-[22px] font-bold tracking-[-0.015em] text-[#FAFAFA]">
                  خرائط القطب الدقيقة (2D & 3D)
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#A1A1AA]">
                  30 معلماً موثقاً بإحداثيات GPS حقيقية، صور حية للمباني
                  والمدرجات، وجولة تفاعلية ثلاثية الأبعاد مع تواجد مباشر.
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Link
                    href="/map"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#FAFAFA] hover:underline"
                  >
                    <span>فتح الخريطة 2D</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              <div
                ref={step1Ref}
                onClick={() => setActiveStage(1)}
                className={`cursor-pointer rounded-2xl border p-6 transition-[border-color,background-color,opacity] duration-300 ${
                  activeStage === 1
                    ? "border-white/20 bg-[#111216] opacity-100"
                    : "border-white/[0.06] bg-transparent opacity-65 hover:opacity-95"
                }`}
              >
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-[#FAFAFA]">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <h2 className="text-[22px] font-bold tracking-[-0.015em] text-[#FAFAFA]">
                  الجداول الزمنية الرسمية (L2DD)
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#A1A1AA]">
                  جدولك الأسبوعي حسب الفوج (1–4) مع تصفية فورية للحصص وتنبيهات
                  التغيير والتعويض الرسمية.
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

              <div
                ref={step2Ref}
                onClick={() => setActiveStage(2)}
                className={`cursor-pointer rounded-2xl border p-6 transition-[border-color,background-color,opacity] duration-300 ${
                  activeStage === 2
                    ? "border-white/20 bg-[#111216] opacity-100"
                    : "border-white/[0.06] bg-transparent opacity-65 hover:opacity-95"
                }`}
              >
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.08] bg-[#16181D] text-[#FAFAFA]">
                  <BookOpen className="h-4 w-4" />
                </div>
                <h2 className="text-[22px] font-bold tracking-[-0.015em] text-[#FAFAFA]">
                  خزنة الموارد الأكاديمية
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#A1A1AA]">
                  7 مقاييس جامعية منظمة (Cours / TD / TP) مع ملفات الأساتذة
                  المعتمدة وتتبع الإنجاز الشخصي.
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
            </div>

            {/* Left Column: Sticky Realistic Product Window */}
            <div className="lg:sticky lg:top-24 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111216] shadow-2xl">
                {/* Window Chrome */}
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
                      ? "unexus.app/map"
                      : activeStage === 1
                        ? "unexus.app/schedule"
                        : "unexus.app/vault"}
                  </span>
                  <div className="flex items-center gap-1">
                    {([0, 1, 2] as const).map((idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setActiveStage(idx)}
                        aria-label={`عرض ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                          activeStage === idx
                            ? "w-5 bg-[#FAFAFA]"
                            : "w-1.5 bg-white/20 hover:bg-white/40"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Window Body */}
                <div className="min-h-[380px] p-5 sm:p-6">
                  {activeStage === 0 && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-[15px] font-bold text-[#FAFAFA]">
                            القطب الجامعي الثاني — تيكنو
                          </p>
                          <p
                            dir="ltr"
                            className="tabular-nums text-right font-mono text-[11px] text-[#71717A]"
                          >
                            33.7769° N, 2.8253° E
                          </p>
                        </div>

                        {/* Working 2D <-> 3D Segmented Toggle */}
                        <div className="inline-flex rounded-full border border-white/[0.08] bg-[#09090B] p-1">
                          <button
                            type="button"
                            onClick={() => setMapPreviewMode("2d")}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors duration-150 ${
                              mapPreviewMode === "2d"
                                ? "bg-[#FAFAFA] text-[#09090B]"
                                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                            }`}
                          >
                            2D GPS
                          </button>
                          <button
                            type="button"
                            onClick={() => setMapPreviewMode("3d")}
                            className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors duration-150 ${
                              mapPreviewMode === "3d"
                                ? "bg-[#FAFAFA] text-[#09090B]"
                                : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                            }`}
                          >
                            3D Live
                          </button>
                        </div>
                      </div>

                      {mapPreviewMode === "2d" ? (
                        <div className="space-y-3">
                          <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-4">
                            <div className="mb-3 flex items-center justify-between">
                              <span className="text-[13px] font-bold text-[#FAFAFA]">
                                المكتبة المركزية — القطب 2
                              </span>
                              <span className="rounded-full border border-white/[0.08] bg-[#16181D] px-2.5 py-0.5 text-[11px] text-[#A1A1AA]">
                                إحداثيات موثقة
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[12px] text-[#A1A1AA]">
                              <div className="rounded-lg border border-white/[0.06] bg-[#111216] px-3 py-2">
                                <span className="block text-[10px] text-[#71717A]">
                                  الإحداثيات
                                </span>
                                <span
                                  dir="ltr"
                                  className="tabular-nums font-mono text-[#FAFAFA]"
                                >
                                  33.7754, 2.8260
                                </span>
                              </div>
                              <div className="rounded-lg border border-white/[0.06] bg-[#111216] px-3 py-2">
                                <span className="block text-[10px] text-[#71717A]">
                                  المسافة سيراً
                                </span>
                                <span className="tabular-nums text-[#FAFAFA]">
                                  3 دقائق (210 م)
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            {LOCKED_CAMPUS_LANDMARKS.slice(18, 21).map((l) => (
                              <Link
                                key={l.id}
                                href={`/map?room=${encodeURIComponent(l.name)}`}
                                className="rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-right transition-colors duration-150 hover:border-white/25"
                              >
                                <div className="truncate text-[12px] font-semibold text-[#FAFAFA]">
                                  {l.name}
                                </div>
                                <div className="mt-0.5 text-[10px] text-[#71717A]">
                                  معلم موثق
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex min-h-[250px] flex-col justify-between rounded-xl border border-white/[0.08] bg-[#09090B] p-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Box className="h-4 w-4 text-[#FAFAFA]" />
                              <span className="text-[14px] font-bold text-[#FAFAFA]">
                                جولة قطب 2 تيكنو ثلاثية الأبعاد
                              </span>
                            </div>
                            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                              Live Multiplayer
                            </span>
                          </div>
                          <p className="my-4 text-[13px] leading-relaxed text-[#A1A1AA]">
                            تجول داخل المجسم ثلاثي الأبعاد للقطب الجامعي الثاني
                            مع خريطة مصغرة وتنقل سريع نحو المدرجات والمخابر.
                          </p>
                          <a
                            href={campus3dHref}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#FAFAFA] px-5 text-[13px] font-semibold text-[#09090B] transition-[background-color,transform] duration-150 hover:bg-white/90 active:scale-[0.97]"
                          >
                            <span>فتح الجولة ثلاثية الأبعاد</span>
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      )}
                    </div>
                  )}

                  {activeStage === 1 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[15px] font-bold text-[#FAFAFA]">
                          الجدول الأسبوعي الرسمي — L2DD
                        </p>
                        <span className="tabular-nums rounded-full border border-white/[0.08] bg-[#09090B] px-3 py-1 text-[11px] font-medium text-[#A1A1AA]">
                          فوج 2 · السبت
                        </span>
                      </div>
                      <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.08] bg-[#09090B]">
                        {TIMETABLE_PREVIEW.map((slot) => (
                          <div
                            key={`${slot.time}-${slot.subject}`}
                            className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                          >
                            <div>
                              <div className="text-[13px] font-semibold text-[#FAFAFA]">
                                {slot.subject}
                              </div>
                              <div className="mt-0.5 text-[11px] text-[#71717A]">
                                {slot.type} • {slot.room} • {slot.group}
                              </div>
                            </div>
                            <span
                              dir="ltr"
                              className="tabular-nums font-mono text-[12px] font-medium text-[#A1A1AA]"
                            >
                              {slot.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeStage === 2 && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[15px] font-bold text-[#FAFAFA]">
                          خزنة المواد الدراسية — السداسي الثالث
                        </p>
                        <span className="tabular-nums rounded-full border border-white/[0.08] bg-[#09090B] px-3 py-1 text-[11px] font-medium text-[#A1A1AA]">
                          7 مقاييس
                        </span>
                      </div>
                      <div className="space-y-2">
                        {VAULT_PREVIEW.map((mod) => (
                          <div
                            key={mod.name}
                            className="rounded-xl border border-white/[0.08] bg-[#09090B] px-4 py-2.5"
                          >
                            <div className="flex items-center justify-between text-[13px]">
                              <span className="font-semibold text-[#FAFAFA]">
                                {mod.name}
                              </span>
                              <span className="tabular-nums text-[11px] text-[#71717A]">
                                {mod.files} ملفات · {mod.progress}%
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                              <div
                                className="h-full rounded-full bg-[#FAFAFA]/80"
                                style={{ width: `${mod.progress}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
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
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[24px] font-bold tracking-[-0.015em] text-[#FAFAFA] sm:text-[30px]">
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
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <h2 className="mb-8 text-[24px] font-bold tracking-[-0.015em] text-[#FAFAFA] sm:text-[30px]">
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
