"use client";

import React, { useState } from "react";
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
  Users,
  WifiOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UnexusLogo } from "@/components/UnexusLogo";

const LAUNCH_FILM_URL = "https://unexus-launch-film.vercel.app/";
const CAMPUS_3D_BASE_URL = (
  process.env.NEXT_PUBLIC_CAMPUS_3D_URL ||
  "https://pole2-techno-3d-campus.vercel.app"
).replace(/\/+$/, "");

interface TeamMember {
  name: string;
  initial: string;
  role: string;
}

const TEAM_MEMBERS: readonly TeamMember[] = [
  {
    name: "أمير لباز",
    initial: "أ",
    role: "تطوير المنصة والهندسة البرمجية",
  },
  {
    name: "ياسين",
    initial: "ي",
    role: "الخريطة ثلاثية الأبعاد 3D وجداول L2DD",
  },
  {
    name: "سراج",
    initial: "س",
    role: "الهوية البصرية ونظام ألوان CLARO وتثبيت المعالم",
  },
  {
    name: "الأزهري",
    initial: "ل",
    role: "هيكلة المعلومات وإدارة المحتوى واختبار الجودة",
  },
  {
    name: "عبدو",
    initial: "ع",
    role: "جمع وتنظيم الموارد الأكاديمية للخزنة",
  },
];

const VAULT_MODULES_PREVIEW = [
  "Algorithmique & SDD 3",
  "POO (Java)",
  "Architecture 8086",
  "Système d'info",
  "Proba & Stat",
  "Méthodes Num",
  "Gestion de projets",
] as const;

export function LandingPage() {
  const { user } = useAuth();
  const [filmActive, setFilmActive] = useState(false);

  const primaryHref = user ? "/" : "/login";
  const campus3dHref = `${CAMPUS_3D_BASE_URL}/?live=1&returnUrl=${encodeURIComponent(
    typeof window !== "undefined"
      ? window.location.href
      : "https://unify-platform-iota.vercel.app/map"
  )}`;

  const scrollToFilm = () => {
    const el = document.getElementById("film");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full overflow-x-hidden bg-[var(--background)] text-[var(--text-primary)] selection:bg-[var(--primary)] selection:text-white"
    >
      {/* 1. Sticky Minimal Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/welcome"
            className="flex shrink-0 items-center gap-2 transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2"
            aria-label="Unexus"
          >
            <UnexusLogo variant="full" size="sm" />
          </Link>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden items-center gap-7 text-[14px] font-semibold text-[var(--text-secondary)] md:flex"
          >
            <a
              href="#features"
              className="transition-colors duration-150 hover:text-[var(--primary)]"
            >
              المميزات
            </a>
            <a
              href="#film"
              className="transition-colors duration-150 hover:text-[var(--primary)]"
            >
              العرض التقديمي
            </a>
            <a
              href="#team"
              className="transition-colors duration-150 hover:text-[var(--primary)]"
            >
              فريق العمل
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={primaryHref}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--button-radius)] bg-[var(--primary)] px-4 text-[13px] font-bold text-white shadow-sm transition-[background-color,transform] duration-150 ease-out hover:bg-[var(--primary-hover)] active:scale-[0.97] sm:px-5 sm:text-[14px]"
            >
              <span>{user ? "دخول المنصة" : "تسجيل الدخول"}</span>
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Editorial Hero Section */}
        <section className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl flex-col justify-center px-4 py-14 sm:px-6 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] opacity-60"
            style={{
              background:
                "radial-gradient(ellipse 65% 55% at 50% 0%, var(--primary-light), transparent 75%)",
            }}
          />

          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[12px] font-semibold text-[var(--text-secondary)] shadow-[var(--card-shadow)] sm:text-[13px]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--primary)]" />
              <span>جامعة عمار ثليجي — الأغواط • قطب 2 تيكنو</span>
            </div>

            <h1 className="text-[32px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[var(--text-primary)] sm:text-[48px] lg:text-[54px]">
              كل ما يحتاجه طالب قطب 2 تيكنو، في منصة واحدة.
            </h1>

            <p className="mx-auto mt-5 max-w-[60ch] text-[16px] leading-relaxed text-[var(--text-secondary)] sm:text-[18px]">
              خرائط القطب الجامعي بدقة 2D و3D، الجداول الزمنية الرسمية لدفعة
              L2DD، وخزنة الموارد الأكاديمية المنظمة في تجربة موحدة وسريعة.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={primaryHref}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--button-radius)] bg-[var(--primary)] px-7 text-[15px] font-bold text-white shadow-sm transition-[background-color,transform] duration-150 ease-out hover:bg-[var(--primary-hover)] active:scale-[0.97] sm:w-auto"
              >
                <span>ابدأ الآن</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToFilm}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--button-radius)] border border-[var(--border)] bg-[var(--surface)] px-7 text-[15px] font-bold text-[var(--text-primary)] shadow-[var(--card-shadow)] transition-[border-color,color,transform] duration-150 ease-out hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-[0.97] sm:w-auto"
              >
                <Play className="h-4 w-4 text-[var(--primary)]" />
                <span>شاهد العرض التقديمي</span>
              </button>
            </div>
          </div>
        </section>

        {/* 3. Interactive Launch Film Theater */}
        <section
          id="film"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6"
        >
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-[24px] font-bold tracking-[-0.015em] text-[var(--text-primary)] sm:text-[30px]">
              العرض التقديمي للمنصة
            </h2>

            <a
              href={LAUNCH_FILM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[var(--button-radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[13px] font-bold text-[var(--text-primary)] shadow-[var(--card-shadow)] transition-[border-color,color,transform] duration-150 ease-out hover:border-[var(--primary)] hover:text-[var(--primary)] active:scale-[0.97]"
            >
              <span>فتح في شاشة كاملة ↗</span>
            </a>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-[24px] border border-[var(--border)] bg-[#071836] shadow-[var(--glass-shadow)]">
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
              <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 bg-gradient-to-br from-[#07245F] via-[#0B2D6E] to-[#0864E8] p-6 text-center text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)",
                    backgroundSize: "24px 24px",
                  }}
                />
                <div className="relative z-10 flex flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFilmActive(true)}
                    aria-label="تشغيل العرض التقديمي"
                    className="flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-md transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:bg-white/25 active:scale-95"
                  >
                    <Play className="h-8 w-8 translate-x-[-1px] fill-white text-white" />
                  </button>
                  <p className="text-[18px] font-bold sm:text-[22px]">
                    فيلم الإطلاق التفاعلي — Unexus
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 4. Asymmetric Bento Grid — Real Platform Modules */}
        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6"
        >
          <div className="mb-8 max-w-2xl">
            <h2 className="text-[24px] font-bold tracking-[-0.015em] text-[var(--text-primary)] sm:text-[32px]">
              منظومة متكاملة لطلبة قطب 2 تيكنو
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Row 1, Left (7 cols): 2D Map with Real Coordinate Preview */}
            <Link
              href="/map"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--primary)] active:scale-[0.99] md:col-span-7 sm:p-7"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span className="tabular-nums rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    30 معلماً موثقاً
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  خريطة القطب التفاعلية (2D)
                </h3>
                <p className="mt-2 max-w-[55ch] text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  30 معلماً موثقاً بإحداثيات GPS حقيقية وصور حية للمباني
                  والمدرجات، مع حساب مسافة المشي والوصول السريع.
                </p>

                {/* Live Mini-UI Preview */}
                <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 text-[12px]">
                  <span
                    dir="ltr"
                    className="tabular-nums font-mono font-semibold text-[var(--primary)]"
                  >
                    33.7769°N, 2.8253°E
                  </span>
                  <span className="text-[var(--text-secondary)]">•</span>
                  <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 font-semibold text-[var(--text-primary)]">
                    المكتبة المركزية
                  </span>
                  <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 font-semibold text-[var(--text-primary)]">
                    مدرج C
                  </span>
                  <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 font-semibold text-[var(--text-primary)]">
                    كلية الإعلام الآلي
                  </span>
                </div>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>استكشف الخريطة</span>
                <ArrowUpLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Row 1, Right (5 cols): 3D Walkthrough */}
            <a
              href={campus3dHref}
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--primary)] active:scale-[0.99] md:col-span-5 sm:p-7"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <Box className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[12px] font-bold text-[var(--success)]">
                    تواجد مباشر Live
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  جولة ثلاثية الأبعاد (3D)
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  استكشاف تفاعلي حي لمجسم قطب 2 تيكنو مع دعم التواجد المباشر
                  والتنقل بين المدرجات والمرافق.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>دخول الجولة 3D</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>

            {/* Row 2, Left (5 cols): Official Timetables with Live Session Preview */}
            <Link
              href="/schedule"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--primary)] active:scale-[0.99] md:col-span-5 sm:p-7"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <CalendarDays className="h-5 w-5" />
                  </span>
                  <span className="tabular-nums rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    أفواج 1 – 4
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  الجداول الزمنية الرسمية
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  جداول الحصص والأفواج لطلبة L2DD بواجهة واضحة وسريعة مع تصفية
                  فورية حسب اليوم ونوع الحصة.
                </p>
                <div className="mt-4 flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--background)] px-3.5 py-2 text-[12px]">
                  <span className="font-bold text-[var(--text-primary)]">
                    Algorithmique & SDD 3
                  </span>
                  <span className="tabular-nums font-semibold text-[var(--primary)]">
                    08:00 – 09:25
                  </span>
                </div>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>عرض التوقيت</span>
                <ArrowUpLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Row 2, Right (7 cols): Study Vault with 7 Modules Strip */}
            <Link
              href="/vault"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--primary)] active:scale-[0.99] md:col-span-7 sm:p-7"
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <span className="tabular-nums rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    7 مقاييس جامعية
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  خزنة الموارد الأكاديمية
                </h3>
                <p className="mt-2 max-w-[55ch] text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  دروس، أعمال موجهة وتطبيقية منظمة عبر 7 مقاييس جامعية
                  (Cours / TD / TP) مع تتبع الإنجاز الشخصي ومصادر الأساتذة.
                </p>

                <div className="mt-5 flex flex-wrap gap-1.5">
                  {VAULT_MODULES_PREVIEW.map((mod) => (
                    <span
                      key={mod}
                      className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-secondary)]"
                    >
                      {mod}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>فتح الخزنة</span>
                <ArrowUpLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Row 3 (12 cols): Unified Capabilities Strip for Remaining Real Modules */}
            <div className="grid grid-cols-1 divide-y divide-[var(--border)] rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] md:col-span-12 md:grid-cols-5 md:divide-x md:divide-x-reverse md:divide-y-0">
              <Link
                href="/map/rooms"
                className="group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-[var(--background)]"
              >
                <div>
                  <Radio className="mb-3 h-5 w-5 text-[var(--primary)]" />
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                    رادار القاعات الحي
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    القاعات الشاغرة والمشغولة لحظياً بنبض الطلبة وإلغاء الحصص.
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--primary)]">
                  فحص القاعات <ArrowUpLeft className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href="/projects"
                className="group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-[var(--background)]"
              >
                <div>
                  <FolderGit2 className="mb-3 h-5 w-5 text-[var(--primary)]" />
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                    معرض مشاريع الطلبة
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    ابتكارات قسم الإعلام الآلي مع المعاينات الحية والتصويت.
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--primary)]">
                  تصفح المشاريع <ArrowUpLeft className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href="/lost-found"
                className="group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-[var(--background)]"
              >
                <div>
                  <Search className="mb-3 h-5 w-5 text-[var(--primary)]" />
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                    المفقودات والموجودات
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    بلاغات مصنفة مع مطابقة جغرافية ونصية ذكية في القطب.
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--primary)]">
                  تصفح البلاغات <ArrowUpLeft className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href="/schedule/alerts"
                className="group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-[var(--background)]"
              >
                <div>
                  <Bell className="mb-3 h-5 w-5 text-[var(--primary)]" />
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                    الإشعارات والتعويض
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    تنبيهات الامتحانات، منسّق التعويض، والبث الفوري لتليغرام.
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--primary)]">
                  سجل الإشعارات <ArrowUpLeft className="h-3.5 w-3.5" />
                </span>
              </Link>

              <Link
                href={primaryHref}
                className="group flex flex-col justify-between p-5 transition-colors duration-150 hover:bg-[var(--background)]"
              >
                <div>
                  <WifiOff className="mb-3 h-5 w-5 text-[var(--primary)]" />
                  <h3 className="text-[15px] font-bold text-[var(--text-primary)]">
                    العمل دون إنترنت
                  </h3>
                  <p className="mt-1 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    تطبيق PWA يحفظ الجداول والإشعارات للعمل داخل المدرجات.
                  </p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[var(--primary)]">
                  ابدأ الآن <ArrowUpLeft className="h-3.5 w-3.5" />
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Refined Team Credits Section */}
        <section
          id="team"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6"
        >
          <div className="mb-8 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-[24px] font-bold tracking-[-0.015em] text-[var(--text-primary)] sm:text-[32px]">
              <Users className="h-6 w-6 shrink-0 text-[var(--primary)]" />
              <span>فريق Unexus</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)] transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-[var(--primary)]"
              >
                <div className="mb-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--primary-light)] text-[15px] font-extrabold text-[var(--primary)]">
                  {member.initial}
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                    {member.name}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 6. Minimalist Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/75">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-right">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
            <UnexusLogo variant="full" size="sm" />
            <span className="text-[13px] text-[var(--text-secondary)]">
              قطب 2 تيكنو — جامعة عمار ثليجي، الأغواط
            </span>
          </div>

          <div className="flex items-center gap-5 text-[13px] font-semibold text-[var(--text-secondary)]">
            <Link
              href="/login"
              className="transition-colors duration-150 hover:text-[var(--primary)]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-[var(--primary)]"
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
