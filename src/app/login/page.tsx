"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpLeft,
  Compass,
  Layers,
  Loader2,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
  WifiOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { parseUniversityEmail } from "@/lib/universityAuth";
import { UnexusLogo } from "@/components/UnexusLogo";

const DEMO_PASSWORD = "UnifyDemo2026!";
const DEMO_ADMIN_EMAIL = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "";
const THEME_STORAGE_KEY = "unexus_theme";

function OrbitalAstrolabe({
  compact = false,
  tilt = { x: 0, y: 0 },
}: {
  compact?: boolean;
  tilt?: { x: number; y: number };
}) {
  const sizeClass = compact ? "h-[110px] w-[110px]" : "h-[300px] w-[300px]";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative flex select-none items-center justify-center ${sizeClass}`}
      style={{
        transform: compact
          ? undefined
          : `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Outer counter-rotating orbital arc (70s) */}
      <svg
        viewBox="0 0 320 320"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-orbit-ccw-70 absolute inset-0 h-full w-full"
      >
        <circle
          cx="160"
          cy="160"
          r="150"
          stroke="var(--border)"
          strokeWidth="1.2"
        />
        <circle
          cx="160"
          cy="160"
          r="142"
          stroke="var(--primary)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="18 10 4 10"
        />
        {!compact &&
          Array.from({ length: 24 }).map((_, i) => {
            const angle = (i * 15 * Math.PI) / 180;
            const r1 = i % 6 === 0 ? 132 : 136;
            const r2 = 148;
            return (
              <line
                key={i}
                x1={(160 + Math.cos(angle) * r1).toFixed(2)}
                y1={(160 + Math.sin(angle) * r1).toFixed(2)}
                x2={(160 + Math.cos(angle) * r2).toFixed(2)}
                y2={(160 + Math.sin(angle) * r2).toFixed(2)}
                stroke="var(--text-secondary)"
                strokeOpacity={i % 6 === 0 ? "0.55" : "0.25"}
                strokeWidth={i % 6 === 0 ? "1.6" : "1"}
              />
            );
          })}
      </svg>

      {/* Inner clockwise orbital arc (45s) */}
      <svg
        viewBox="0 0 240 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="animate-orbit-cw-45 absolute h-[74%] w-[74%]"
      >
        <circle
          cx="120"
          cy="120"
          r="108"
          stroke="var(--text-secondary)"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
        <circle
          cx="120"
          cy="12"
          r="4"
          fill="var(--primary)"
        />
        <circle
          cx="120"
          cy="228"
          r="3"
          fill="var(--text-secondary)"
          fillOpacity="0.6"
        />
      </svg>

      {/* Core glass medallion */}
      <div
        className={`glass-card-elevated relative z-10 flex items-center justify-center rounded-full border border-[var(--border)] backdrop-blur-xl ${
          compact ? "h-16 w-16" : "h-28 w-28"
        }`}
      >
        <UnexusLogo variant="icon" size={compact ? "sm" : "lg"} />
      </div>
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { user, profile, loading, signIn, signUp } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [logoTapCount, setLogoTapCount] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const next = saved === "dark" ? "dark" : "light";
      setTheme(next);
      document.documentElement.dataset.theme = next;
    } catch {
      document.documentElement.dataset.theme = "light";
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

  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(profile.role === "professor" ? "/professor/alerts" : "/");
    }
  }, [loading, user, profile, router]);

  const parsedPreview = useMemo(() => {
    if (!email.includes("@")) return null;
    return parseUniversityEmail(email);
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    const parsed = parseUniversityEmail(trimmedEmail);
    if (mode === "signup" && !parsed.valid) {
      setFormError(parsed.error);
      return;
    }
    if (mode === "signin" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError("يرجى إدخال بريد إلكتروني صالح.");
      return;
    }

    setSubmitting(true);
    const res =
      mode === "signin"
        ? await signIn(trimmedEmail, password)
        : await signUp(trimmedEmail, password);

    setSubmitting(false);

    if (res.needsConfirmation) {
      setInfoMsg(res.error ?? null);
      return;
    }

    if (res.error) {
      setFormError(res.error);
      return;
    }

    if (parsed.valid && parsed.role === "professor") {
      router.replace("/professor/alerts");
    } else {
      router.replace("/");
    }
  };

  const fillDemo = (demoEmail: string) => {
    setMode("signin");
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setFormError(null);
    setInfoMsg(null);
  };

  const handleStageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-ny * 12).toFixed(2)),
      y: Number((nx * 12).toFixed(2)),
    });
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] lg:px-10 lg:py-8">
      {/* Subtle Oversized UNEXUS Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex select-none items-center justify-center overflow-hidden"
      >
        <UnexusLogo variant="watermark" />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        {/* Mobile Compact Sculpted Hero (< 1024px) */}
        <div className="relative flex flex-col items-center text-center lg:hidden">
          <Link
            href="/welcome"
            className="glass-surface absolute right-0 top-0 inline-flex h-10 items-center justify-center rounded-full border border-[var(--border)] px-3 text-[12px] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
          >
            الرئيسية
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
            className="glass-surface absolute left-0 top-0 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-[var(--text-primary)] transition active:scale-[0.96]"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[var(--warning)]" />
            ) : (
              <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
            )}
          </button>

          <OrbitalAstrolabe compact />

          <div
            onClick={() => setLogoTapCount((c) => c + 1)}
            className="mt-3 inline-flex cursor-pointer items-center justify-center"
          >
            <UnexusLogo size="md" />
          </div>
          <p className="mt-1 text-[13px] font-medium text-[var(--text-secondary)]">
            القطب الجامعي الثاني · الأغواط
          </p>
        </div>

        {/* Desktop Brand Showcase Stage (>= 1024px) */}
        <section
          onMouseMove={handleStageMouseMove}
          onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          className="hidden flex-col items-center justify-center text-center lg:flex"
        >
          <OrbitalAstrolabe tilt={tilt} />

          <h1 className="mt-8 max-w-lg text-3xl font-bold leading-snug tracking-tight text-[var(--text-primary)]">
            بوابة القطب الجامعي الثاني — مصممة بدقة لطلبة L2DD
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--text-secondary)]">
            جداول التوقيت الحية، خريطة القطب التفاعلية، خزنة الموارد الدراسية، وبلاغات الحرم في تجربة أكاديمية موحدة.
          </p>

          {/* 3 Frosted Telemetry Pills */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <span className="glass-surface inline-flex items-center gap-2 rounded-[24px] border border-[var(--border)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)] backdrop-blur-md">
              <Layers className="h-4 w-4 text-[var(--primary)]" />
              <span className="tabular-nums">4 أفواج منظّمة</span>
            </span>
            <span className="glass-surface inline-flex items-center gap-2 rounded-[24px] border border-[var(--border)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)] backdrop-blur-md">
              <Compass className="h-4 w-4 text-[var(--primary)]" />
              <span>خريطة القطب 2D + 3D</span>
            </span>
            <span className="glass-surface inline-flex items-center gap-2 rounded-[24px] border border-[var(--border)] px-4 py-2 text-[13px] font-semibold text-[var(--text-primary)] backdrop-blur-md">
              <WifiOff className="h-4 w-4 text-[var(--success)]" />
              <span>تعمل بدون إنترنت</span>
            </span>
          </div>
        </section>

        {/* Floating Glass Auth Card */}
        <div className="mx-auto w-full max-w-[440px]">
          <div className="glass-card-elevated animate-fade-up rounded-[28px] border border-[var(--border)] p-5 backdrop-blur-2xl sm:p-7">
            {/* Top Bar inside Card */}
            <div className="mb-5 flex items-center justify-between gap-2">
              <div
                onClick={() => setLogoTapCount((c) => c + 1)}
                className="cursor-pointer"
              >
                <UnexusLogo size="md" />
              </div>

              <div className="hidden items-center gap-2 lg:flex">
                <Link
                  href="/welcome"
                  className="inline-flex h-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3 text-[12px] font-semibold text-[var(--text-secondary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
                >
                  الصفحة التعريفية
                </Link>
                <button
                  type="button"
                  onClick={toggleTheme}
                  title={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
                  aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)] transition hover:border-[var(--primary)] active:scale-[0.96]"
                >
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4 text-[var(--warning)]" />
                  ) : (
                    <Moon className="h-4 w-4 text-[var(--text-secondary)]" />
                  )}
                </button>
              </div>
            </div>

            {logoTapCount >= 5 && DEMO_ADMIN_EMAIL && (
              <button
                type="button"
                onClick={() => fillDemo(DEMO_ADMIN_EMAIL)}
                className="mb-4 w-full rounded-[24px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-1.5 text-[12px] font-bold text-[var(--danger)]"
              >
                دخول سريع: وضع الإدارة
              </button>
            )}

            {/* Animated Segmented Auth Mode Switcher */}
            <div className="relative mb-6 grid grid-cols-2 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] p-1">
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-y-1 right-1 w-[calc(50%-4px)] rounded-[24px] bg-[var(--primary)] shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mode === "signin" ? "translate-x-0" : "-translate-x-full"
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  setMode("signin");
                  setFormError(null);
                  setInfoMsg(null);
                }}
                className={`relative z-10 rounded-[24px] py-2.5 text-[13px] font-bold transition-colors ${
                  mode === "signin"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                تسجيل الدخول
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setFormError(null);
                  setInfoMsg(null);
                }}
                className={`relative z-10 rounded-[24px] py-2.5 text-[13px] font-bold transition-colors ${
                  mode === "signup"
                    ? "text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                حساب جديد
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
              <div>
                <label
                  htmlFor="university-email"
                  className="mb-1.5 block text-[13px] font-semibold text-[var(--text-secondary)]"
                >
                  البريد الإلكتروني الجامعي الرسمي
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[var(--text-secondary)]" />
                  <input
                    id="university-email"
                    type="email"
                    dir="ltr"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="amir.lebbaz@etu.lagh-univ.dz"
                    className="h-[48px] w-full rounded-[16px] border border-[var(--border)] bg-[var(--primary-light)]/70 pl-4 pr-10 text-left text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-4 focus:ring-[var(--primary)]/15"
                  />
                </div>

                {/* Live Domain & Identity Preview */}
                {parsedPreview && parsedPreview.valid && (
                  <div className="mt-2 flex items-center justify-between rounded-[14px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[13px]">
                    <div className="flex items-center gap-2 text-[var(--primary)]">
                      <UserCheck className="h-4 w-4 shrink-0" />
                      <span dir="ltr" className="font-semibold text-[var(--text-primary)]">
                        {parsedPreview.fullName}
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                        parsedPreview.role === "professor"
                          ? "bg-[var(--success-soft)] text-[var(--success)]"
                          : "bg-[var(--surface)] text-[var(--primary)]"
                      }`}
                    >
                      {parsedPreview.role === "professor"
                        ? "أستاذ مقياس ✓"
                        : "طالب جامعي"}
                    </span>
                  </div>
                )}

                {mode === "signup" && parsedPreview && !parsedPreview.valid && (
                  <div className="mt-2 flex items-start gap-2 rounded-[14px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{parsedPreview.error}</span>
                  </div>
                )}
              </div>

              {/* Password Input */}
              <div>
                <label
                  htmlFor="university-password"
                  className="mb-1.5 block text-[13px] font-semibold text-[var(--text-secondary)]"
                >
                  كلمة المرور
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[var(--text-secondary)]" />
                  <input
                    id="university-password"
                    type="password"
                    dir="ltr"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-[48px] w-full rounded-[16px] border border-[var(--border)] bg-[var(--primary-light)]/70 pl-4 pr-10 text-left text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/60 transition focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none focus:ring-4 focus:ring-[var(--primary)]/15"
                  />
                </div>
              </div>

              {formError && (
                <div className="flex items-start gap-2 rounded-[14px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3.5 py-2.5 text-[13px] text-[var(--danger)]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {infoMsg && (
                <div className="flex items-start gap-2 rounded-[14px] border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-3.5 py-2.5 text-[13px] text-[var(--warning)]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{infoMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="cta-sheen flex h-[50px] w-full items-center justify-center gap-2 rounded-[24px] bg-[var(--primary)] px-5 text-[15px] font-bold text-white shadow-sm transition hover:bg-[var(--primary-hover)] active:scale-[0.985] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    جاري التحقق...
                  </>
                ) : (
                  <>
                    <span>
                      {mode === "signin"
                        ? "دخول إلى المنصة"
                        : "إنشاء الحساب الجامعي"}
                    </span>
                    <ArrowUpLeft className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Allowed Domains & Quick-Fill Demo */}
            <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-secondary)]">
                <span className="flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                  النطاقات المعتمدة
                </span>
                <div className="flex flex-wrap gap-1.5" dir="ltr">
                  <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 font-semibold text-[var(--primary)]">
                    @etu.lagh-univ.dz
                  </span>
                  <span className="rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 font-semibold text-[var(--success)]">
                    @lagh-univ.dz
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[12px] font-semibold text-[var(--text-secondary)]">
                  حسابات العرض التجريبية (Demo)
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => fillDemo("amir.lebbaz@etu.lagh-univ.dz")}
                    className="rounded-[16px] border border-[var(--border)] bg-[var(--primary-light)]/75 px-3 py-2.5 text-right transition hover:border-[var(--primary)] active:scale-[0.985]"
                  >
                    <div className="text-[12px] font-bold text-[var(--text-primary)]">
                      حساب طالب (فوج 2)
                    </div>
                    <div
                      dir="ltr"
                      className="truncate text-[11px] text-[var(--primary)]"
                    >
                      amir.lebbaz@etu...
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo("k.benali@lagh-univ.dz")}
                    className="rounded-[16px] border border-[var(--border)] bg-[var(--primary-light)]/75 px-3 py-2.5 text-right transition hover:border-[var(--success)] active:scale-[0.985]"
                  >
                    <div className="text-[12px] font-bold text-[var(--text-primary)]">
                      حساب أستاذ مقياس ✓
                    </div>
                    <div
                      dir="ltr"
                      className="truncate text-[11px] text-[var(--success)]"
                    >
                      k.benali@lagh-univ.dz
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
