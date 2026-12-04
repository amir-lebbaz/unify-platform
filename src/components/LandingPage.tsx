"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  BellRing,
  BookOpen,
  Box,
  CalendarClock,
  CheckCircle2,
  Compass,
  FolderKanban,
  MapPin,
  Moon,
  Radio,
  Search,
  Send,
  ShieldCheck,
  Sun,
  WifiOff,
} from "lucide-react";
import { UnexusLogo } from "@/components/UnexusLogo";
import { useAuth } from "@/context/AuthContext";

const THEME_STORAGE_KEY = "unexus_theme";
const CAMPUS_3D_BASE_URL = (
  process.env.NEXT_PUBLIC_CAMPUS_3D_URL ||
  "https://pole2-techno-3d-campus.vercel.app"
).replace(/\/+$/, "");

type PreviewTab = "schedule" | "radar" | "offline";

const PROOF_METRICS = [
  { value: "43", label: "حصة أسبوعية رسمية" },
  { value: "4", label: "أفواج L2DD" },
  { value: "7", label: "مقاييس أكاديمية" },
  { value: "46", label: "معلماً في خريطة 3D" },
  { value: "100%", label: "يعمل دون إنترنت داخل المدرجات" },
];

const HERO_SCHEDULE_SAMPLE = [
  {
    time: "08:00 – 09:30",
    type: "Cours",
    subject: "Algorithmique & Structures de Données 3",
    room: "Amphi 1",
    prof: "د. بن يمينة",
    status: "الآن",
  },
  {
    time: "09:40 – 11:10",
    type: "TD",
    subject: "Architecture des Ordinateurs 2",
    room: "Salle TD 04",
    prof: "أ. قاسمي",
    status: "التالي",
  },
  {
    time: "11:20 – 12:50",
    type: "TP",
    subject: "Systèmes d'Information",
    room: "Labo Info 02",
    prof: "أ. بوزيدي",
    status: "مجدول",
  },
];

const RADAR_SAMPLE = [
  { room: "Amphi 1", zone: "المدرجات", state: "مشغول · محاضرة Algo 3", free: false },
  { room: "Salle TD 06", zone: "جناح TD", state: "شاغرة الآن حتى 14:00", free: true },
  { room: "Labo Info 03", zone: "المخابر", state: "شاغرة · حصة ملغاة", free: true },
  { room: "Salle TD 02", zone: "جناح TD", state: "مشغول · فوج 2", free: false },
];

export function LandingPage() {
  const { user, profile } = useAuth();
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeTab, setActiveTab] = useState<PreviewTab>("schedule");
  const [campus3dHref, setCampus3dHref] = useState(CAMPUS_3D_BASE_URL);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const next = saved === "dark" ? "dark" : "light";
      setTheme(next);
      document.documentElement.dataset.theme = next;
    } catch {
      document.documentElement.dataset.theme = "light";
    }
    if (typeof window !== "undefined") {
      setCampus3dHref(
        `${CAMPUS_3D_BASE_URL}/?returnUrl=${encodeURIComponent(
          `${window.location.origin}/map`
        )}`
      );
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {}
  };

  const primaryHref = user
    ? profile?.role === "professor"
      ? "/professor/alerts"
      : "/"
    : "/login";
  const primaryLabel = user ? "الذهاب إلى لوحتي" : "دخول المنصة";

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      {/* 1. Sticky Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--background)]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          <Link href="/welcome" className="flex shrink-0 items-center gap-2.5">
            <UnexusLogo variant="full" size="sm" />
            <span className="tabular-nums hidden rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--text-secondary)] sm:inline-flex">
              L2DD · القطب 2
            </span>
          </Link>

          <nav
            aria-label="التنقل السريع"
            className="hidden items-center gap-7 text-[14px] font-medium text-[var(--text-secondary)] md:flex"
          >
            <a
              href="#features"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              المميزات
            </a>
            <a
              href="#spatial"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              الخريطة 3D
            </a>
            <a
              href="#ecosystem"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              المقاييس
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] transition hover:border-[var(--primary)]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--warning)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
              )}
            </button>

            <Link
              href={primaryHref}
              className="cta-sheen inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--primary)] px-4 text-[14px] font-semibold text-white transition hover:bg-[var(--primary-hover)] active:scale-[0.98] sm:px-5"
            >
              <span>{primaryLabel}</span>
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Above-the-Fold Hero */}
        <section className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:px-10 lg:pb-20 lg:pt-16">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
            {/* Editorial Copy Column */}
            <div className="animate-fade-up space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--text-secondary)]">
                <span className="h-2 w-2 rounded-full bg-[var(--primary)]" />
                <span>القطب الجامعي الثاني تيكنو — جامعة عمار ثليجي بالأغواط</span>
              </div>

              <h1 className="text-[36px] font-bold leading-[1.14] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[48px] lg:text-[56px]">
                يومك الجامعي في{" "}
                <span className="text-[var(--primary)]">L2DD</span>
                <br />
                واضح، متصل، وموثوق.
              </h1>

              <p className="max-w-xl text-[16px] leading-[1.7] text-[var(--text-secondary)] sm:text-[18px]">
                منصة <strong className="font-semibold text-[var(--text-primary)]">Unexus</strong> تجمع
                جدول التوقيت الرسمي للأفواج الأربعة، رادار القاعات الشاغرة، خريطة القطب 2
                التفاعلية مع الجولة ثلاثية الأبعاد، ومخزن الدروس — حتى داخل المدرجات دون اتصال.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Link
                  href={primaryHref}
                  className="cta-sheen inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-7 text-[15px] font-bold text-white transition hover:bg-[var(--primary-hover)] active:scale-[0.98]"
                >
                  <span>{user ? "فتح لوحة الطالب" : "ابدأ الآن — دخول المنصة"}</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Link>

                <a
                  href={campus3dHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 text-[15px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
                >
                  <Box className="h-4 w-4 text-[var(--primary)]" />
                  <span>جولة القطب 3D</span>
                </a>
              </div>
            </div>

            {/* Interactive Live Product Preview Showcase */}
            <div className="animate-fade-up rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6">
              {/* Top Window Bar & Interactive Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[var(--success)]" />
                  <span className="text-[13px] font-bold text-[var(--text-primary)]">
                    معاينة مباشرة للمنصة
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="معاينة مكونات Unexus"
                  className="flex items-center gap-1 rounded-full bg-[var(--background)] p-1"
                >
                  {(
                    [
                      { id: "schedule", label: "جدول L2DD" },
                      { id: "radar", label: "رادار القاعات" },
                      { id: "offline", label: "وضع الأوفلاين" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`rounded-full px-3 py-1 text-[12px] font-semibold transition ${
                        activeTab === tab.id
                          ? "bg-[var(--primary)] text-white"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Body — Flat typographic rows (no nested cards) */}
              <div className="mt-4 min-h-[270px]">
                {activeTab === "schedule" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[13px] text-[var(--text-secondary)]">
                      <span className="font-semibold text-[var(--text-primary)]">
                        فوج 1 · الأحد · القطب 2 تيكنو
                      </span>
                      <span className="tabular-nums rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[12px] font-bold text-[var(--primary)]">
                        43 حصة أسبوعية
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                      {HERO_SCHEDULE_SAMPLE.map((row) => (
                        <div
                          key={row.time}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-[var(--primary-light)] px-2 py-0.5 text-[11px] font-bold text-[var(--primary)]">
                                {row.type}
                              </span>
                              <span className="tabular-nums text-[12px] font-semibold text-[var(--text-secondary)]">
                                {row.time}
                              </span>
                            </div>
                            <p
                              dir="ltr"
                              className="mt-1 truncate text-right text-[14px] font-bold text-[var(--text-primary)]"
                            >
                              {row.subject}
                            </p>
                            <p className="text-[12px] text-[var(--text-secondary)]">
                              {row.prof} ·{" "}
                              <span dir="ltr" className="tabular-nums font-semibold">
                                {row.room}
                              </span>
                            </p>
                          </div>

                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              row.status === "الآن"
                                ? "bg-[var(--success-soft)] text-[var(--success)]"
                                : "bg-[var(--background)] text-[var(--text-secondary)]"
                            }`}
                          >
                            {row.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "radar" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                        <Radio className="h-4 w-4 text-[var(--success)]" />
                        <span>حالة القاعات المباشرة — الآن</span>
                      </span>
                      <span className="tabular-nums text-[12px] text-[var(--text-secondary)]">
                        تحديث لحظي
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
                      {RADAR_SAMPLE.map((r) => (
                        <div
                          key={r.room}
                          className="flex items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p
                              dir="ltr"
                              className="tabular-nums text-right text-[14px] font-bold text-[var(--text-primary)]"
                            >
                              {r.room}
                            </p>
                            <p className="text-[12px] text-[var(--text-secondary)]">
                              {r.zone} · {r.state}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              r.free
                                ? "bg-[var(--success-soft)] text-[var(--success)]"
                                : "bg-[var(--warning-soft)] text-[var(--warning)]"
                            }`}
                          >
                            {r.free ? "شاغرة" : "مشغولة"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === "offline" && (
                  <div className="flex flex-col justify-between space-y-5 py-2">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)]">
                        <WifiOff className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                          ذاكرة محلية فورية داخل المدرجات
                        </h3>
                        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                          يتم حفظ جدول الأفواج الأربعة وآخر إشعارات الأساتذة محلياً على
                          جهازك تلقائياً، لتتصفح توقيتك وقاعاتك حتى عند انقطاع الشبكة.
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-[var(--border)] border-y border-[var(--border)] text-[14px]">
                      <div className="flex items-center justify-between py-2.5">
                        <span className="text-[var(--text-secondary)]">توقيت L2DD المخزن</span>
                        <span className="inline-flex items-center gap-1 font-bold text-[var(--success)]">
                          <CheckCircle2 className="h-4 w-4" />
                          <span>43 حصة جاهزة</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <span className="text-[var(--text-secondary)]">مقاييس الخزنة</span>
                        <span className="tabular-nums font-bold text-[var(--text-primary)]">
                          7 مقاييس + تقدمك المحلي
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2.5">
                        <span className="text-[var(--text-secondary)]">زمن الاستجابة</span>
                        <span className="tabular-nums font-bold text-[var(--primary)]">
                          &lt; 20 ms
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Concrete Problem -> Solution Proof Strip */}
        <section
          aria-label="أرقام المنصة"
          className="border-y border-[var(--border)] bg-[var(--surface)]"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-y divide-[var(--border)] px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:divide-x lg:divide-y-0 lg:divide-x-reverse lg:px-10">
            {PROOF_METRICS.map((m) => (
              <div key={m.label} className="px-3 py-6 text-center lg:py-7">
                <div className="tabular-nums text-[28px] font-bold tracking-tight text-[var(--primary)] sm:text-[32px]">
                  {m.value}
                </div>
                <div className="mt-1 text-[13px] font-medium text-[var(--text-secondary)]">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Spatial Intelligence Spotlight (2D Satellite + 3D Campus Integration) */}
        <section id="spatial" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 text-[13px] font-bold text-[var(--primary)]">
                <Compass className="h-4 w-4" />
                <span>الذكاء المكاني للقطب 2 تيكنو</span>
              </div>

              <h2 className="text-[28px] font-bold leading-snug text-[var(--text-primary)] sm:text-[36px]">
                من الخريطة الفضائية 2D إلى جولة ثلاثية الأبعاد 3D في نقرة واحدة
              </h2>

              <p className="text-[16px] leading-relaxed text-[var(--text-secondary)]">
                اعثر على المدرجات، قاعات TD، المخابر والمكتبة بدقة إحداثيات القطب
                الجامعي الثاني بالأغواط، مع رادار القاعات الشاغرة وروابط انتقال مباشرة
                إلى مجسم القطب ثلاثي الأبعاد.
              </p>

              <ul className="space-y-2.5 border-t border-[var(--border)] pt-4 text-[15px] text-[var(--text-primary)]">
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>خريطة 2D مقيدة بحدود القطب 2 مع توجيه فوري للمعالم</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Radio className="h-4 w-4 shrink-0 text-[var(--success)]" />
                  <span>رادار القاعات الشاغرة حسب التوقيت الفعلي للأفواج</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Box className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                  <span>جولة 3D تفاعلية تضم 46 معلماً و62 مساراً داخل الحرم</span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/map"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-6 text-[14px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
                >
                  <span>فتح خريطة 2D</span>
                  <ArrowUpLeft className="h-4 w-4" />
                </Link>
                <Link
                  href="/map/rooms"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-[14px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
                >
                  <span>رادار القاعات</span>
                </Link>
                <a
                  href={campus3dHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 text-[14px] font-semibold text-[var(--primary)] transition hover:border-[var(--primary)]"
                >
                  <Box className="h-4 w-4" />
                  <span>دخول الجولة 3D</span>
                </a>
              </div>
            </div>

            {/* Clean Geometric Campus Schematic Visual (no stock photos) */}
            <div className="rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 text-[13px]">
                <span className="font-bold text-[var(--text-primary)]">
                  مخطط القطب 2 تيكنو · 33.79°N 2.85°E
                </span>
                <span className="tabular-nums rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--primary)]">
                  46 معلماً
                </span>
              </div>

              <svg
                viewBox="0 0 480 280"
                className="mt-4 w-full"
                role="img"
                aria-label="مخطط تفاعلي لمعالم القطب الجامعي الثاني"
              >
                <rect
                  x="1"
                  y="1"
                  width="478"
                  height="278"
                  rx="16"
                  fill="var(--background)"
                  stroke="var(--border)"
                />
                {/* Campus Pathways */}
                <path
                  d="M 60 220 L 180 150 L 310 150 L 410 80 M 180 150 L 140 70 M 310 150 L 350 220"
                  stroke="var(--border)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  fill="none"
                />
                <path
                  d="M 180 150 L 310 150 L 410 80"
                  stroke="var(--primary)"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  fill="none"
                />
                {/* Landmarks */}
                <g>
                  <circle cx="140" cy="70" r="10" fill="var(--primary)" />
                  <text
                    x="140"
                    y="48"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="700"
                  >
                    Amphi 1–4
                  </text>
                </g>
                <g>
                  <circle cx="180" cy="150" r="9" fill="var(--success)" />
                  <text
                    x="180"
                    y="178"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="600"
                  >
                    جناح TD
                  </text>
                </g>
                <g>
                  <circle cx="310" cy="150" r="9" fill="var(--primary)" />
                  <text
                    x="310"
                    y="178"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="600"
                  >
                    مخابر الإعلام الآلي
                  </text>
                </g>
                <g>
                  <circle cx="410" cy="80" r="10" fill="var(--warning)" />
                  <text
                    x="410"
                    y="58"
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="700"
                  >
                    المكتبة المركزية
                  </text>
                </g>
                <g>
                  <circle cx="350" cy="220" r="8" fill="var(--text-secondary)" />
                  <text
                    x="350"
                    y="246"
                    textAnchor="middle"
                    fill="var(--text-secondary)"
                    fontSize="12"
                    fontWeight="600"
                  >
                    الإدارة والخدمات
                  </text>
                </g>
              </svg>
            </div>
          </div>
        </section>

        {/* 5. Asymmetric Ecosystem Bento Showcase */}
        <section
          id="ecosystem"
          className="border-t border-[var(--border)] bg-[var(--surface)]/50 py-16 lg:py-24"
        >
          <div id="features" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
            <div className="mb-10 max-w-2xl space-y-3">
              <span className="text-[13px] font-bold text-[var(--primary)]">
                منظومة متكاملة لطلبة وأساتذة L2DD
              </span>
              <h2 className="text-[28px] font-bold leading-snug text-[var(--text-primary)] sm:text-[36px]">
                كل أداة جامعية في مكانها الصحيح
              </h2>
              <p className="text-[16px] text-[var(--text-secondary)]">
                صُممت كل صفحة لخدمة مسار فعلي داخل القطب الجامعي الثاني، دون تعقيد أو تشتيت.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-12">
              {/* Wide Feature 1: Schedule + Offline */}
              <Link
                href="/schedule"
                className="group flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--primary)] md:col-span-7"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)]">
                      <CalendarClock className="h-5 w-5" />
                    </div>
                    <ArrowUpLeft className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--primary)]" />
                  </div>
                  <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                    الجدول الزمني الرسمي L2DD + الكاش الأوفلاين
                  </h3>
                  <p className="text-[15px] text-[var(--text-secondary)]">
                    43 حصة أسبوعية موزعة على الأفواج 1–4، مع تمييز فوري للحصص الملغاة
                    والمؤجلة وتنبيهات الأساتذة، متاحة دون اتصال بالإنترنت.
                  </p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4 text-[12px] font-semibold text-[var(--text-secondary)]">
                  <span className="tabular-nums rounded-full bg-[var(--background)] px-3 py-1">
                    43 حصة
                  </span>
                  <span className="rounded-full bg-[var(--background)] px-3 py-1">
                    Cours · TD · TP
                  </span>
                  <span className="rounded-full bg-[var(--background)] px-3 py-1">
                    دون إنترنت
                  </span>
                </div>
              </Link>

              {/* Feature 2: 7-Module Vault */}
              <Link
                href="/vault"
                className="group flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--primary)] md:col-span-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)]">
                      <BookOpen className="h-5 w-5" />
                    </div>
                    <ArrowUpLeft className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--primary)]" />
                  </div>
                  <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                    خزنة المقاييس السبعة (Study Vault)
                  </h3>
                  <p className="text-[15px] text-[var(--text-secondary)]">
                    دروس Cours، سلاسل TD، أعمال TP ومؤشر تقدم شخصي لكل مقياس في السداسي الثالث.
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4 text-[13px] font-semibold text-[var(--primary)]">
                  <span>تصفح 7 مقاييس</span>
                  <span className="tabular-nums">Algo · Archi · SI · MN · Logique · Théorie · English</span>
                </div>
              </Link>

              {/* Feature 3: Smart Lost & Found */}
              <Link
                href="/lost-found"
                className="group flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--primary)] md:col-span-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--warning-soft)] text-[var(--warning)]">
                      <Search className="h-5 w-5" />
                    </div>
                    <ArrowUpLeft className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--primary)]" />
                  </div>
                  <h3 className="text-[19px] font-bold text-[var(--text-primary)]">
                    المفقودات الذكية
                  </h3>
                  <p className="text-[15px] text-[var(--text-secondary)]">
                    مطابقة تلقائية ذكية بالعربية والقرب الجغرافي داخل القطب لاسترجاع
                    البطاقات والمفاتيح والحواسيب.
                  </p>
                </div>
              </Link>

              {/* Feature 4: Student Projects Hub */}
              <Link
                href="/projects"
                className="group flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--primary)] md:col-span-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--success-soft)] text-[var(--success)]">
                      <FolderKanban className="h-5 w-5" />
                    </div>
                    <ArrowUpLeft className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--primary)]" />
                  </div>
                  <h3 className="text-[19px] font-bold text-[var(--text-primary)]">
                    معرض مشاريع الطلبة
                  </h3>
                  <p className="text-[15px] text-[var(--text-secondary)]">
                    استعراض مشاريع L2–M2 مع التصويت الأكاديمي، التقنيات المستخدمة، وروابط
                    GitHub والعروض.
                  </p>
                </div>
              </Link>

              {/* Feature 5: Professor Space + Telegram */}
              <Link
                href="/professor/alerts"
                className="group flex flex-col justify-between rounded-[22px] border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--primary)] md:col-span-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)]">
                      <Send className="h-5 w-5" />
                    </div>
                    <ArrowUpLeft className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--primary)]" />
                  </div>
                  <h3 className="text-[19px] font-bold text-[var(--text-primary)]">
                    فضاء الأستاذ + بث Telegram
                  </h3>
                  <p className="text-[15px] text-[var(--text-secondary)]">
                    إرسال إعلانات فورية للأفواج، حجز القاعات، استيراد الجداول CSV، وبث
                    مباشر نحو قناة تيليغرام.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* 6. Final Conversion Band */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 text-[13px] font-bold text-[var(--primary)]">
                <ShieldCheck className="h-4 w-4" />
                <span>بريد جامعي موثق (@lagh-univ.dz)</span>
              </div>
              <h2 className="text-[26px] font-bold text-[var(--text-primary)] sm:text-[32px]">
                جاهز لتنظيم يومك الدراسي في القطب الثاني؟
              </h2>
              <p className="text-[16px] text-[var(--text-secondary)]">
                سجل الدخول ببريدك الجامعي أو استكشف جولة القطب ثلاثية الأبعاد مباشرة.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href={primaryHref}
                className="cta-sheen inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-7 text-[15px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
              >
                <span>{user ? "الانتقال إلى المنصة" : "دخول المنصة الآن"}</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Link>
              <a
                href={campus3dHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--background)] px-6 text-[15px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)]"
              >
                <Box className="h-4 w-4 text-[var(--primary)]" />
                <span>جولة 3D</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-10">
          <div className="space-y-1">
            <UnexusLogo variant="full" size="sm" />
            <p className="text-[13px] text-[var(--text-secondary)]">
              جامعة عمار ثليجي بالأغواط · قسم الإعلام الآلي L2DD · القطب الجامعي الثاني تيكنو
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-[14px] font-medium text-[var(--text-secondary)]">
            <Link href="/login" className="hover:text-[var(--primary)]">
              دخول المنصة
            </Link>
            <Link href="/welcome" className="hover:text-[var(--primary)]">
              الصفحة التعريفية
            </Link>
            <a href="/showcase.html" className="hover:text-[var(--primary)]">
              عرض المشروع وPERT
            </a>
            <a
              href={campus3dHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--primary)]"
            >
              الخريطة 3D
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
