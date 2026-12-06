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
  Sparkles,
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

export function LandingPage() {
  const { user } = useAuth();
  const [filmActive, setFilmActive] = useState(false);

  const primaryHref = user ? "/" : "/login";
  const campus3dHref = `${CAMPUS_3D_BASE_URL}/?live=1&returnUrl=${encodeURIComponent(
    typeof window !== "undefined" ? window.location.href : "https://unify-platform-iota.vercel.app/map"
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
      className="min-h-screen w-full overflow-x-hidden bg-[var(--background)] text-[var(--text-primary)]"
    >
      {/* 1. Sleek Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/welcome"
            className="flex shrink-0 items-center gap-2 focus:outline-none"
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
              className="transition hover:text-[var(--primary)]"
            >
              المميزات
            </a>
            <a
              href="#film"
              className="transition hover:text-[var(--primary)]"
            >
              العرض التقديمي
            </a>
            <a
              href="#team"
              className="transition hover:text-[var(--primary)]"
            >
              فريق العمل
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href={primaryHref}
              className="inline-flex h-10 items-center gap-1.5 rounded-[var(--button-radius)] bg-[var(--primary)] px-4 text-[13px] font-bold text-white shadow-sm transition hover:bg-[var(--primary-hover)] sm:px-5 sm:text-[14px]"
            >
              <span>{user ? "دخول المنصة" : "تسجيل الدخول"}</span>
              <ArrowUpLeft className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 2. High-Impact Hero Section */}
        <section className="relative mx-auto max-w-6xl px-4 pb-14 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[12px] font-semibold text-[var(--text-secondary)] shadow-[var(--card-shadow)] sm:text-[13px]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>جامعة عمار ثليجي — الأغواط • قطب 2 تيكنو</span>
            </div>

            <h1 className="text-[32px] font-extrabold leading-[1.2] tracking-tight text-[var(--text-primary)] sm:text-[48px] lg:text-[54px]">
              كل ما يحتاجه طالب قطب 2 تيكنو، في منصة واحدة.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-[var(--text-secondary)] sm:text-[18px]">
              خرائط القطب الجامعي بدقة 2D و3D، الجداول الزمنية الرسمية لدفعة L2DD،
              وخزنة الموارد الأكاديمية المنظمة في تجربة موحدة وسريعة.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={primaryHref}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--button-radius)] bg-[var(--primary)] px-7 text-[15px] font-bold text-white shadow-sm transition hover:bg-[var(--primary-hover)] sm:w-auto"
              >
                <span>ابدأ الآن</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToFilm}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[var(--button-radius)] border border-[var(--border)] bg-[var(--surface)] px-7 text-[15px] font-bold text-[var(--text-primary)] shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] hover:text-[var(--primary)] sm:w-auto"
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
            <div>
              <span className="text-[12px] font-bold tracking-wide text-[var(--primary)]">
                العرض التقديمي
              </span>
              <h2 className="mt-1 text-[22px] font-bold text-[var(--text-primary)] sm:text-[28px]">
                نظرة سينمائية على منصة Unexus
              </h2>
            </div>

            <a
              href={LAUNCH_FILM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[var(--button-radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-[13px] font-bold text-[var(--text-primary)] shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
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
                    className="group flex h-20 w-20 items-center justify-center rounded-full border border-white/25 bg-white/15 backdrop-blur-md transition duration-300 hover:scale-105 hover:bg-white/25"
                  >
                    <Play className="h-8 w-8 translate-x-[-1px] fill-white text-white" />
                  </button>
                  <div>
                    <p className="text-[18px] font-bold sm:text-[22px]">
                      فيلم الإطلاق التفاعلي — Unexus
                    </p>
                    <p className="mt-1 text-[13px] text-white/80 sm:text-[14px]">
                      اضغط لتشغيل العرض التفاعلي مباشرة داخل الصفحة
                    </p>
                  </div>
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
            <span className="text-[12px] font-bold tracking-wide text-[var(--primary)]">
              المميزات والوحدات الأساسية
            </span>
            <h2 className="mt-1 text-[24px] font-bold text-[var(--text-primary)] sm:text-[32px]">
              بنية رقمية مصممة لطلبة القطب 2 تيكنو
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Large Bento Card 1: 2D Map */}
            <Link
              href="/map"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-7 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    30 معلماً موثقاً
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  خريطة القطب التفاعلية (2D)
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  30 معلماً موثقاً بإحداثيات GPS حقيقية وصور حية للمباني
                  والمدرجات، مع حساب مسافة المشي والوصول السريع.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>استكشف الخريطة</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Compact Bento Card 2: 3D Walkthrough */}
            <a
              href={campus3dHref}
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-5 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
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

            {/* Compact Bento Card 3: Official Timetables */}
            <Link
              href="/schedule"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-5 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <CalendarDays className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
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
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>عرض التوقيت</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Large Bento Card 4: Study Vault */}
            <Link
              href="/vault"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-7 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <BookOpen className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    7 مقاييس جامعية
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  خزنة الموارد الأكاديمية
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  دروس، أعمال موجهة وتطبيقية منظمة عبر 7 مقاييس جامعية
                  (Cours / TD / TP) مع تتبع الإنجاز الشخصي ومصادر الأساتذة.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>فتح الخزنة</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Bento Card 5: Live Room Radar */}
            <Link
              href="/map/rooms"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-4 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <Radio className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[12px] font-bold text-[var(--success)]">
                    تحديث حي 90 دقيقة
                  </span>
                </div>
                <h3 className="text-[19px] font-bold text-[var(--text-primary)]">
                  رادار القاعات الحي
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  اعرف القاعات الشاغرة والمشغولة لحظياً بنبض الطلبة والحصص الملغاة.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>فحص القاعات</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Bento Card 6: Student Projects Gallery */}
            <Link
              href="/projects"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-4 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <FolderGit2 className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    معرض القسم
                  </span>
                </div>
                <h3 className="text-[19px] font-bold text-[var(--text-primary)]">
                  معرض مشاريع الطلبة
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  استعرض مشاريع طلبة الإعلام الآلي، جرّب المعاينات الحية، وصوّت لأفضل الأعمال.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>تصفح المشاريع</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Bento Card 7: Lost & Found */}
            <Link
              href="/lost-found"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-4 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <Search className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--warning-soft)] px-3 py-1 text-[12px] font-bold text-[var(--warning)]">
                    مطابقة ذكية
                  </span>
                </div>
                <h3 className="text-[19px] font-bold text-[var(--text-primary)]">
                  المفقودات والموجودات
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  بلاغات مصنفة مع مطابقة جغرافية ونصية ذكية لتسريع استرجاع الأغراض المفقودة.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>تصفح البلاغات</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Bento Card 8: Professor Alerts & Telegram Bridge */}
            <Link
              href="/schedule/alerts"
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-6 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <Bell className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]">
                    فضاء الأستاذ + تليغرام
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  الإشعارات الرسمية ومنسّق التعويض
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  تنبيهات الامتحانات وإلغاء الحصص مع أرشيف منظم للطلبة، وأدوات الأساتذة لحجز التعويض والبث لقناة تليغرام.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>سجل الإشعارات</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {/* Bento Card 9: Offline-First PWA */}
            <Link
              href={primaryHref}
              className="group flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)] transition hover:border-[var(--primary)] md:col-span-6 sm:p-7"
            >
              <div>
                <div className="mb-5 flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
                    <WifiOff className="h-5 w-5" />
                  </span>
                  <span className="rounded-full bg-[var(--success-soft)] px-3 py-1 text-[12px] font-bold text-[var(--success)]">
                    Offline-First PWA
                  </span>
                </div>
                <h3 className="text-[20px] font-bold text-[var(--text-primary)]">
                  يعمل داخل المدرجات بدون إنترنت
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                  تطبيق ويب تقدمي قابل للتثبيت على الهاتف يحفظ الجداول والإشعارات وقاعات القطب محلياً للوصول الفوري دون شبكة.
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-[13px] font-bold text-[var(--primary)]">
                <span>ابدأ الاستخدام</span>
                <ArrowUpLeft className="h-4 w-4 transition group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>
          </div>
        </section>

        {/* 5. Clean Team Credits Section */}
        <section
          id="team"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-20 sm:px-6"
        >
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-bold tracking-wide text-[var(--primary)]">
                <Users className="h-3.5 w-3.5" />
                فريق Unexus
              </span>
              <h2 className="mt-1 text-[24px] font-bold text-[var(--text-primary)] sm:text-[32px]">
                بُني بأيدي طلبة قسم الإعلام الآلي
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="flex flex-col justify-between rounded-[var(--card-radius)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--primary-light)] text-[15px] font-extrabold text-[var(--primary)]">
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
              className="transition hover:text-[var(--primary)]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-1 transition hover:text-[var(--primary)]"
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
