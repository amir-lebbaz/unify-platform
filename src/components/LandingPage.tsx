"use client";

import React, { useEffect, useRef, useState } from "react";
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
import { CampusInteractiveCanvas } from "@/components/CampusInteractiveCanvas";

const LAUNCH_FILM_URL = "https://unexus-launch-film.vercel.app/";
const CAMPUS_3D_BASE_URL = (
  process.env.NEXT_PUBLIC_CAMPUS_3D_URL ||
  "https://pole2-techno-3d-campus.vercel.app"
).replace(/\/+$/, "");

interface TeamMember {
  name: string;
  initial: string;
  role: string;
  tag: string;
}

const TEAM_MEMBERS: readonly TeamMember[] = [
  {
    name: "أمير لباز",
    initial: "أ",
    role: "تطوير المنصة والهندسة البرمجية",
    tag: "Core & Architecture",
  },
  {
    name: "ياسين",
    initial: "ي",
    role: "الخريطة ثلاثية الأبعاد 3D وجداول L2DD",
    tag: "3D & Timetables",
  },
  {
    name: "سراج",
    initial: "س",
    role: "الهوية البصرية ونظام ألوان CLARO وتثبيت المعالم",
    tag: "Design & GPS",
  },
  {
    name: "الأزهري",
    initial: "ل",
    role: "هيكلة المعلومات وإدارة المحتوى واختبار الجودة",
    tag: "QA & Content",
  },
  {
    name: "عبدو",
    initial: "ع",
    role: "جمع وتنظيم الموارد الأكاديمية للخزنة",
    tag: "Study Vault",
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

function SpotlightBentoCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y / rect.height - 0.5) * -4).toFixed(2);
    const ry = ((x / rect.width - 0.5) * 4).toFixed(2);
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform =
      "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`group relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0B132B]/75 backdrop-blur-xl transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-cyan-400/45 ${className}`}
      style={
        {
          "--mx": "50%",
          "--my": "50%",
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx) var(--my), rgba(34,211,238,0.14), rgba(37,99,235,0.06) 45%, transparent 75%)",
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

export function LandingPage() {
  const { user } = useAuth();
  const [filmActive, setFilmActive] = useState(false);
  const [teamVisible, setTeamVisible] = useState(false);

  const heroArtifactRef = useRef<HTMLDivElement | null>(null);
  const filmFrameRef = useRef<HTMLDivElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const teamSectionRef = useRef<HTMLElement | null>(null);

  const primaryHref = user ? "/" : "/login";
  const campus3dHref = `${CAMPUS_3D_BASE_URL}/?live=1&returnUrl=${encodeURIComponent(
    typeof window !== "undefined"
      ? window.location.href
      : "https://unify-platform-iota.vercel.app/map"
  )}`;

  const scrollToFilm = () => {
    const el = document.getElementById("film");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Scroll choreography: progress rail, aura tint, and 3D film flatten
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    const updateScrollFx = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleY(${progress})`;
      }

      if (auraRef.current && !reduced) {
        const hueShift = Math.round(progress * 28);
        auraRef.current.style.filter = `hue-rotate(${hueShift}deg)`;
      }

      if (filmFrameRef.current && !reduced) {
        const rect = filmFrameRef.current.getBoundingClientRect();
        const centerOffset = Math.abs(
          rect.top + rect.height * 0.5 - window.innerHeight * 0.5
        );
        const norm = Math.min(1, centerOffset / (window.innerHeight * 0.75));
        const rotX = (norm * 12).toFixed(2);
        const scale = (1 - norm * 0.08).toFixed(3);
        filmFrameRef.current.style.transform = `perspective(1200px) rotateX(${rotX}deg) scale(${scale})`;
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateScrollFx);
    };

    updateScrollFx();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Staggered Team Showcase observer
  useEffect(() => {
    const el = teamSectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTeamVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = heroArtifactRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(1100px) rotateX(${(-ny * 14).toFixed(
      2
    )}deg) rotateY(${(nx * 14).toFixed(2)}deg)`;
  };

  const handleHeroPointerLeave = () => {
    const el = heroArtifactRef.current;
    if (!el) return;
    el.style.transform = "perspective(1100px) rotateX(6deg) rotateY(-8deg)";
  };

  return (
    <div
      dir="rtl"
      className="relative min-h-screen w-full overflow-x-hidden bg-[#050914] text-[#F8FAFC] selection:bg-[#22D3EE] selection:text-[#050914]"
      style={
        {
          "--logo-primary": "#F8FAFC",
          "--logo-secondary": "#38BDF8",
          "--primary": "#2563EB",
          "--surface": "#0B132B",
        } as React.CSSProperties
      }
    >
      {/* Scoped GPU-only keyframes */}
      <style>{`
        @keyframes unexus-radar-sweep {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes unexus-cube-spin {
          0% { transform: rotateX(-18deg) rotateY(0deg); }
          100% { transform: rotateX(-18deg) rotateY(360deg); }
        }
        @keyframes unexus-timeline-scan {
          0%, 100% { transform: translateY(0px); opacity: 0.9; }
          50% { transform: translateY(34px); opacity: 1; }
        }
        @keyframes unexus-float-slow {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        .animate-radar-sweep { animation: unexus-radar-sweep 4.5s linear infinite; }
        .animate-cube-spin { animation: unexus-cube-spin 12s linear infinite; transform-style: preserve-3d; }
        .animate-timeline-scan { animation: unexus-timeline-scan 3.6s cubic-bezier(0.22,1,0.36,1) infinite; }
        .animate-float-slow { animation: unexus-float-slow 5s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .animate-radar-sweep, .animate-cube-spin, .animate-timeline-scan, .animate-float-slow {
            animation: none !important;
          }
        }
      `}</style>

      {/* Fixed 60fps Interactive Telemetry Canvas */}
      <CampusInteractiveCanvas />

      {/* Subtle Atmospheric Radial Glow & Film Grain */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 transition-[filter] duration-500"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 78% 12%, rgba(37,99,235,0.22), transparent 70%), radial-gradient(ellipse 45% 40% at 15% 75%, rgba(34,211,238,0.12), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(248,250,252,0.8) 0.75px, transparent 0.75px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Live Scroll-Progress Telemetry Rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-3 top-1/2 z-50 hidden h-36 w-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-white/10 lg:block"
      >
        <div
          ref={scrollBarRef}
          className="h-full w-full origin-top rounded-full bg-gradient-to-b from-[#22D3EE] via-[#2563EB] to-[#F59E0B]"
          style={{ transform: "scaleY(0)" }}
        />
      </div>

      {/* 1. Sticky Dark-Glass Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#050914]/75 backdrop-blur-xl">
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
            className="hidden items-center gap-7 text-[14px] font-semibold text-slate-300 md:flex"
          >
            <a
              href="#features"
              className="transition-colors duration-150 hover:text-[#22D3EE]"
            >
              المميزات
            </a>
            <a
              href="#film"
              className="transition-colors duration-150 hover:text-[#22D3EE]"
            >
              العرض التقديمي
            </a>
            <a
              href="#team"
              className="transition-colors duration-150 hover:text-[#22D3EE]"
            >
              فريق العمل
            </a>
          </nav>

          <Link
            href={primaryHref}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#2563EB] px-4 text-[13px] font-bold text-white shadow-[0_0_24px_rgba(37,99,235,0.45)] transition-[background-color,transform] duration-150 ease-out hover:bg-[#1D4ED8] active:scale-[0.97] sm:px-5 sm:text-[14px]"
          >
            <span>{user ? "دخول المنصة" : "تسجيل الدخول"}</span>
            <ArrowUpLeft className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <main className="relative z-10">
        {/* 2. Depth-Layered Asymmetric Interactive Hero */}
        <section
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={handleHeroPointerLeave}
          className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20"
        >
          {/* Right Column (7 cols): Editorial Copy & Magnetic CTAs */}
          <div className="lg:col-span-7">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#0B132B]/85 px-4 py-1.5 text-[12px] font-semibold text-cyan-300 backdrop-blur-md sm:text-[13px]">
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#F59E0B] shadow-[0_0_10px_#F59E0B]" />
              <span>جامعة عمار ثليجي — الأغواط • قطب 2 تيكنو</span>
            </div>

            <h1 className="text-[34px] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#F8FAFC] sm:text-[50px] lg:text-[58px]">
              كل ما يحتاجه طالب قطب 2 تيكنو، في منصة واحدة.
            </h1>

            <p className="mt-5 max-w-[58ch] text-[16px] leading-relaxed text-slate-300 sm:text-[18px]">
              خرائط القطب الجامعي بدقة 2D و3D، الجداول الزمنية الرسمية لدفعة
              L2DD، وخزنة الموارد الأكاديمية المنظمة في تجربة موحدة عالية السرعة.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Link
                href={primaryHref}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#2563EB] px-7 text-[15px] font-bold text-white shadow-[0_0_32px_rgba(37,99,235,0.5)] transition-[background-color,transform] duration-150 ease-out hover:bg-[#1D4ED8] active:scale-[0.97]"
              >
                <span>ابدأ الآن</span>
                <ArrowUpLeft className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={scrollToFilm}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#0B132B]/80 px-7 text-[15px] font-bold text-[#F8FAFC] backdrop-blur-md transition-[border-color,background-color,transform] duration-150 ease-out hover:border-cyan-400/50 hover:bg-[#0B132B] active:scale-[0.97]"
              >
                <Play className="h-4 w-4 text-[#22D3EE]" />
                <span>شاهد العرض التقديمي</span>
              </button>
            </div>
          </div>

          {/* Left Column (5 cols): Interactive 3D-Tilting Isometric Campus Prism */}
          <div className="flex items-center justify-center lg:col-span-5">
            <div
              ref={heroArtifactRef}
              className="relative flex h-[320px] w-full max-w-[380px] items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[360px]"
              style={{
                transform: "perspective(1100px) rotateX(6deg) rotateY(-8deg)",
                transformStyle: "preserve-3d",
              }}
            >
              {/* Glowing Backplate */}
              <div
                aria-hidden="true"
                className="absolute h-64 w-64 rounded-full bg-[#2563EB]/25 blur-3xl"
              />

              {/* Glass Architectural Prism Frame */}
              <div className="relative flex h-64 w-64 items-center justify-center rounded-[28px] border border-cyan-400/30 bg-[#0B132B]/80 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl">
                <svg
                  viewBox="0 0 220 220"
                  className="h-48 w-48"
                  fill="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="110,20 190,65 190,155 110,200 30,155 30,65"
                    stroke="#22D3EE"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                    fill="rgba(37,99,235,0.12)"
                  />
                  <polygon
                    points="110,44 168,78 168,142 110,176 52,142 52,78"
                    stroke="#2563EB"
                    strokeOpacity="0.65"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <line
                    x1="110"
                    y1="20"
                    x2="110"
                    y2="200"
                    stroke="#22D3EE"
                    strokeOpacity="0.2"
                  />
                  <line
                    x1="30"
                    y1="65"
                    x2="190"
                    y2="155"
                    stroke="#22D3EE"
                    strokeOpacity="0.2"
                  />
                  <line
                    x1="190"
                    y1="65"
                    x2="30"
                    y2="155"
                    stroke="#22D3EE"
                    strokeOpacity="0.2"
                  />
                  <circle cx="110" cy="110" r="10" fill="#22D3EE" />
                  <circle
                    cx="110"
                    cy="110"
                    r="22"
                    stroke="#22D3EE"
                    strokeOpacity="0.4"
                  />
                  <circle cx="152" cy="88" r="4" fill="#F59E0B" />
                  <circle cx="68" cy="134" r="4" fill="#F59E0B" />
                </svg>

                <span
                  dir="ltr"
                  className="tabular-nums absolute bottom-3 font-mono text-[11px] font-semibold text-cyan-300/90"
                >
                  33.7769°N · 2.8253°E
                </span>
              </div>

              {/* Floating Parallax HUD Pills */}
              <div
                className="animate-float-slow absolute -right-2 top-5 rounded-full border border-cyan-400/35 bg-[#0B132B]/90 px-3.5 py-1.5 text-[12px] font-bold text-cyan-300 shadow-lg backdrop-blur-md"
                style={{ transform: "translateZ(36px)" }}
              >
                <span className="tabular-nums">30 معلماً موثقاً GPS</span>
              </div>
              <div
                className="animate-float-slow absolute -left-2 bottom-10 rounded-full border border-amber-400/35 bg-[#0B132B]/90 px-3.5 py-1.5 text-[12px] font-bold text-amber-300 shadow-lg backdrop-blur-md"
                style={{
                  transform: "translateZ(42px)",
                  animationDelay: "1.2s",
                }}
              >
                3D Live • L2DD
              </div>
            </div>
          </div>
        </section>

        {/* 3. Scroll-Linked 3D Perspective Launch Film Theater */}
        <section
          id="film"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-[24px] font-bold tracking-[-0.015em] text-[#F8FAFC] sm:text-[32px]">
              العرض التقديمي للمنصة
            </h2>

            <a
              href={LAUNCH_FILM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B132B]/80 px-4 py-2 text-[13px] font-bold text-[#F8FAFC] backdrop-blur-md transition-[border-color,transform] duration-150 ease-out hover:border-cyan-400/50 active:scale-[0.97]"
            >
              <span>فتح في شاشة كاملة ↗</span>
            </a>
          </div>

          <div
            ref={filmFrameRef}
            className="relative aspect-video w-full overflow-hidden rounded-[24px] border border-cyan-400/25 bg-[#071024] shadow-[0_32px_90px_-18px_rgba(37,99,235,0.45)] transition-transform duration-150 ease-out"
            style={{
              transform: "perspective(1200px) rotateX(10deg) scale(0.93)",
            }}
          >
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
              <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 bg-gradient-to-br from-[#060E24] via-[#0B1B42] to-[#1D4ED8]/45 p-6 text-center text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 1px 1px, rgba(34,211,238,0.5) 1px, transparent 0)",
                    backgroundSize: "24px 24px",
                  }}
                />
                <div className="relative z-10 flex flex-col items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFilmActive(true)}
                    aria-label="تشغيل العرض التقديمي"
                    className="flex h-20 w-20 items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/15 backdrop-blur-md transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-105 hover:bg-cyan-400/25 active:scale-95"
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

        {/* 4. Cursor-Spotlight Bento Grid & Capabilities Rail */}
        <section
          id="features"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <div className="mb-8 max-w-2xl">
            <h2 className="text-[24px] font-bold tracking-[-0.015em] text-[#F8FAFC] sm:text-[34px]">
              منظومة متكاملة لطلبة قطب 2 تيكنو
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Card 1 (7 cols): 2D Map with Live Sweeping Radar Visual */}
            <SpotlightBentoCard className="md:col-span-7">
              <Link
                href="/map"
                className="flex h-full flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cyan-400/15 text-[#22D3EE]">
                      <MapPin className="h-5 w-5" />
                    </span>
                    <span className="tabular-nums rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-[12px] font-bold text-cyan-300">
                      30 معلماً موثقاً
                    </span>
                  </div>
                  <h3 className="text-[20px] font-bold text-[#F8FAFC]">
                    خريطة القطب التفاعلية (2D)
                  </h3>
                  <p className="mt-2 max-w-[55ch] text-[14px] leading-relaxed text-slate-300 sm:text-[15px]">
                    30 معلماً موثقاً بإحداثيات GPS حقيقية وصور حية للمباني
                    والمدرجات، مع حساب مسافة المشي والوصول السريع.
                  </p>

                  {/* Animated Radar Visual */}
                  <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#050914]/70 p-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-cyan-400/35 bg-[#07142C]">
                      <div
                        className="animate-radar-sweep absolute inset-0 origin-center"
                        style={{
                          background:
                            "conic-gradient(from 0deg, rgba(34,211,238,0.45), transparent 65deg)",
                        }}
                      />
                      <span className="absolute left-3 top-4 h-2 w-2 rounded-full bg-[#F59E0B] shadow-[0_0_8px_#F59E0B]" />
                      <span className="absolute bottom-4 right-4 h-2 w-2 rounded-full bg-[#22D3EE]" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div
                        dir="ltr"
                        className="tabular-nums font-mono text-[12px] font-semibold text-cyan-300"
                      >
                        33.7769°N, 2.8253°E
                      </div>
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-300">
                        <span className="rounded-full bg-white/10 px-2 py-0.5">
                          المكتبة المركزية
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5">
                          مدرج C
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5">
                          كلية الإعلام الآلي
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#22D3EE]">
                  <span>استكشف الخريطة</span>
                  <ArrowUpLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </SpotlightBentoCard>

            {/* Card 2 (5 cols): 3D Walkthrough with Rotating Wireframe Cube */}
            <SpotlightBentoCard className="md:col-span-5">
              <a
                href={campus3dHref}
                className="flex h-full flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-500/20 text-[#60A5FA]">
                      <Box className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[12px] font-bold text-emerald-300">
                      تواجد مباشر Live
                    </span>
                  </div>
                  <h3 className="text-[20px] font-bold text-[#F8FAFC]">
                    جولة ثلاثية الأبعاد (3D)
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-300 sm:text-[15px]">
                    استكشاف تفاعلي حي لمجسم قطب 2 تيكنو مع دعم التواجد المباشر
                    والتنقل بين المدرجات.
                  </p>

                  {/* Rotating Wireframe Cube */}
                  <div className="mt-5 flex h-24 items-center justify-center rounded-2xl border border-white/10 bg-[#050914]/70">
                    <div
                      className="animate-cube-spin relative h-12 w-12"
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      <span
                        className="absolute inset-0 border border-cyan-400/60 bg-cyan-400/10"
                        style={{ transform: "translateZ(24px)" }}
                      />
                      <span
                        className="absolute inset-0 border border-cyan-400/60 bg-cyan-400/10"
                        style={{ transform: "rotateY(180deg) translateZ(24px)" }}
                      />
                      <span
                        className="absolute inset-0 border border-blue-400/60 bg-blue-500/10"
                        style={{ transform: "rotateY(90deg) translateZ(24px)" }}
                      />
                      <span
                        className="absolute inset-0 border border-blue-400/60 bg-blue-500/10"
                        style={{ transform: "rotateY(-90deg) translateZ(24px)" }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#22D3EE]">
                  <span>دخول الجولة 3D</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </div>
              </a>
            </SpotlightBentoCard>

            {/* Card 3 (5 cols): Official Timetables with Live Timeline Highlight */}
            <SpotlightBentoCard className="md:col-span-5">
              <Link
                href="/schedule"
                className="flex h-full flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-400/15 text-[#F59E0B]">
                      <CalendarDays className="h-5 w-5" />
                    </span>
                    <span className="tabular-nums rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[12px] font-bold text-amber-300">
                      أفواج 1 – 4
                    </span>
                  </div>
                  <h3 className="text-[20px] font-bold text-[#F8FAFC]">
                    الجداول الزمنية الرسمية
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-slate-300 sm:text-[15px]">
                    جداول الحصص والأفواج لطلبة L2DD بواجهة واضحة وسريعة مع تصفية
                    فورية.
                  </p>

                  {/* Animated Live Timeline Preview */}
                  <div className="relative mt-5 space-y-2 overflow-hidden rounded-2xl border border-white/10 bg-[#050914]/70 p-3 text-[12px]">
                    <div
                      aria-hidden="true"
                      className="animate-timeline-scan pointer-events-none absolute inset-x-2 top-3 h-7 rounded-xl border border-amber-400/45 bg-amber-400/10"
                    />
                    <div className="relative flex items-center justify-between px-2 py-1">
                      <span className="font-bold text-[#F8FAFC]">
                        Algorithmique & SDD 3
                      </span>
                      <span className="tabular-nums text-amber-300">
                        08:00 – 09:25
                      </span>
                    </div>
                    <div className="relative flex items-center justify-between px-2 py-1 text-slate-400">
                      <span>POO (Java) — المدرج B</span>
                      <span className="tabular-nums">09:35 – 11:00</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#22D3EE]">
                  <span>عرض التوقيت</span>
                  <ArrowUpLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </SpotlightBentoCard>

            {/* Card 4 (7 cols): Study Vault with Fanning Glass Document Cards */}
            <SpotlightBentoCard className="md:col-span-7">
              <Link
                href="/vault"
                className="flex h-full flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-500/20 text-[#60A5FA]">
                      <BookOpen className="h-5 w-5" />
                    </span>
                    <span className="tabular-nums rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12px] font-bold text-slate-200">
                      7 مقاييس جامعية
                    </span>
                  </div>
                  <h3 className="text-[20px] font-bold text-[#F8FAFC]">
                    خزنة الموارد الأكاديمية
                  </h3>
                  <p className="mt-2 max-w-[55ch] text-[14px] leading-relaxed text-slate-300 sm:text-[15px]">
                    دروس، أعمال موجهة وتطبيقية منظمة عبر 7 مقاييس جامعية
                    (Cours / TD / TP) مع تتبع الإنجاز الشخصي ومصادر الأساتذة.
                  </p>

                  {/* Layered Fanning Document Stack + Module Pills */}
                  <div className="mt-5 flex flex-wrap items-center gap-1.5">
                    {VAULT_MODULES_PREVIEW.map((mod, i) => (
                      <span
                        key={mod}
                        className="rounded-full border border-white/10 bg-[#050914]/80 px-3 py-1 text-[11px] font-semibold text-slate-200 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5"
                        style={{ transitionDelay: `${i * 25}ms` }}
                      >
                        {mod}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 inline-flex items-center gap-1.5 text-[13px] font-bold text-[#22D3EE]">
                  <span>فتح الخزنة</span>
                  <ArrowUpLeft className="h-4 w-4 transition-transform duration-150 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </SpotlightBentoCard>

            {/* Capabilities Rail (5 interactive glowing pills) */}
            <div className="grid grid-cols-1 gap-3 md:col-span-12 sm:grid-cols-2 lg:grid-cols-5">
              <Link
                href="/map/rooms"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B132B]/75 px-4 py-3.5 backdrop-blur-md transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-cyan-400/50 active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5">
                  <Radio className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                  <span className="text-[13px] font-bold text-[#F8FAFC]">
                    رادار القاعات الحي
                  </span>
                </div>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#22D3EE]" />
              </Link>

              <Link
                href="/projects"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B132B]/75 px-4 py-3.5 backdrop-blur-md transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-cyan-400/50 active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5">
                  <FolderGit2 className="h-4 w-4 shrink-0 text-[#60A5FA]" />
                  <span className="text-[13px] font-bold text-[#F8FAFC]">
                    معرض مشاريع الطلبة
                  </span>
                </div>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#22D3EE]" />
              </Link>

              <Link
                href="/lost-found"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B132B]/75 px-4 py-3.5 backdrop-blur-md transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-amber-400/50 active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5">
                  <Search className="h-4 w-4 shrink-0 text-[#F59E0B]" />
                  <span className="text-[13px] font-bold text-[#F8FAFC]">
                    المفقودات والموجودات
                  </span>
                </div>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#F59E0B]" />
              </Link>

              <Link
                href="/schedule/alerts"
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B132B]/75 px-4 py-3.5 backdrop-blur-md transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-cyan-400/50 active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5">
                  <Bell className="h-4 w-4 shrink-0 text-[#22D3EE]" />
                  <span className="text-[13px] font-bold text-[#F8FAFC]">
                    التنبيهات والتعويض
                  </span>
                </div>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-[#22D3EE]" />
              </Link>

              <Link
                href={primaryHref}
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B132B]/75 px-4 py-3.5 backdrop-blur-md transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-emerald-400/50 active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5">
                  <WifiOff className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span className="text-[13px] font-bold text-[#F8FAFC]">
                    يعمل بدون إنترنت PWA
                  </span>
                </div>
                <ArrowUpLeft className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-emerald-400" />
              </Link>
            </div>
          </div>
        </section>

        {/* 5. Interactive Team Showcase */}
        <section
          ref={teamSectionRef}
          id="team"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-24 sm:px-6"
        >
          <div className="mb-8 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2.5 text-[24px] font-bold tracking-[-0.015em] text-[#F8FAFC] sm:text-[32px]">
              <Users className="h-6 w-6 shrink-0 text-[#22D3EE]" />
              <span>فريق Unexus</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TEAM_MEMBERS.map((member, idx) => (
              <SpotlightBentoCard
                key={member.name}
                className={`p-5 transition-opacity duration-500 ${
                  teamVisible ? "opacity-100" : "opacity-0"
                }`}
              >
                <div
                  style={{ transitionDelay: `${idx * 70}ms` }}
                  className="flex h-full flex-col justify-between"
                >
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cyan-400/35 bg-cyan-400/15 text-[15px] font-extrabold text-[#22D3EE] shadow-[0_0_16px_rgba(34,211,238,0.25)]">
                      {member.initial}
                    </div>
                    <span
                      dir="ltr"
                      className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                    >
                      {member.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-[#F8FAFC]">
                      {member.name}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                      {member.role}
                    </p>
                  </div>
                </div>
              </SpotlightBentoCard>
            ))}
          </div>
        </section>
      </main>

      {/* 6. Minimalist Dark RTL Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#050914]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-right">
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-4">
            <UnexusLogo variant="full" size="sm" />
            <span className="text-[13px] text-slate-400">
              قطب 2 تيكنو — جامعة عمار ثليجي، الأغواط
            </span>
          </div>

          <div className="flex items-center gap-5 text-[13px] font-semibold text-slate-300">
            <Link
              href="/login"
              className="transition-colors duration-150 hover:text-[#22D3EE]"
            >
              تسجيل الدخول
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-1 transition-colors duration-150 hover:text-[#22D3EE]"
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
