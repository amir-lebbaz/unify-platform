"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpLeft,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { parseUniversityEmail } from "@/lib/universityAuth";
import { UnexusLogo } from "@/components/UnexusLogo";

const DEMO_PASSWORD = "UnifyDemo2026!";
const DEMO_ADMIN_EMAIL = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "";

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

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--background)] px-4 py-10"
      
    >
      {/* Subtle oversized UNEXUS watermark with overflow guard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden"
      >
        <UnexusLogo variant="watermark" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div
            onClick={() => setLogoTapCount((c) => c + 1)}
            className="mb-3 rounded-[20px] border border-[var(--border)] bg-[var(--surface)] px-5 py-3 shadow-[var(--card-shadow)]"
          >
            <UnexusLogo size="lg" />
          </div>
          {logoTapCount >= 5 && DEMO_ADMIN_EMAIL && (
            <button
              type="button"
              onClick={() => fillDemo(DEMO_ADMIN_EMAIL)}
              className="mb-2 rounded-full border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-1 text-[12px] font-bold text-[var(--danger)]"
            >
              دخول سريع: وضع الإدارة
            </button>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            بوابة Unexus الجامعية
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--text-secondary)]">
            القطب الجامعي الثاني — قسم الإعلام الآلي بالأغواط (L2 · S3)
          </p>
        </div>

        {/* Crisp Light Academic Login Card */}
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.08)]">
          {/* Mode Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-[var(--border)] bg-[var(--primary-light)] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setFormError(null);
                setInfoMsg(null);
              }}
              className={`rounded-full py-2 text-[13px] font-bold transition ${
                mode === "signin"
                  ? "bg-[var(--primary)] text-white shadow-sm"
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
              className={`rounded-full py-2 text-[13px] font-bold transition ${
                mode === "signup"
                  ? "bg-[var(--primary)] text-white shadow-sm"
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
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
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
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] py-2.5 pl-4 pr-10 text-left text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>

              {/* Live Domain & Identity Preview */}
              {parsedPreview && parsedPreview.valid && (
                <div className="mt-2 flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[13px]">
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
                        : "bg-[var(--primary-light)] text-[var(--primary)]"
                    }`}
                  >
                    {parsedPreview.role === "professor"
                      ? "أستاذ مقياس ✓"
                      : "طالب جامعي"}
                  </span>
                </div>
              )}

              {mode === "signup" && parsedPreview && !parsedPreview.valid && (
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{parsedPreview.error}</span>
                </div>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="university-password"
                className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]"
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
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] py-2.5 pl-4 pr-10 text-left text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:border-[var(--primary)] focus:bg-[var(--surface)] focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3.5 py-2.5 text-[13px] text-[var(--danger)]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-3.5 py-2.5 text-[13px] text-[var(--warning)]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-[15px] font-bold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التحقق...
                </>
              ) : (
                <>
                  <span>
                    {mode === "signin" ? "دخول إلى المنصة" : "إنشاء الحساب الجامعي"}
                  </span>
                  <ArrowUpLeft className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Allowed Domains & Quick-Fill Demo */}
          <div className="mt-6 space-y-4 border-t border-[var(--border)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
                <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                النطاقات المعتمدة
              </span>
              <div className="flex flex-wrap gap-1.5" dir="ltr">
                <span className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--primary)]">
                  @etu.lagh-univ.dz
                </span>
                <span className="rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[12px] font-semibold text-[var(--success)]">
                  @lagh-univ.dz
                </span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-medium text-[var(--text-secondary)]">
                حسابات العرض التجريبية (Demo)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("amir.lebbaz@etu.lagh-univ.dz")}
                  className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-right transition hover:border-[var(--primary)]/40 hover:bg-[var(--primary-light)]"
                >
                  <div className="text-[13px] font-bold text-[var(--text-primary)]">
                    حساب طالب (فوج 2)
                  </div>
                  <div dir="ltr" className="truncate text-[12px] text-[var(--primary)]">
                    amir.lebbaz@etu...
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("k.benali@lagh-univ.dz")}
                  className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-right transition hover:border-[var(--success)] hover:bg-[var(--success-soft)]"
                >
                  <div className="text-[13px] font-bold text-[var(--text-primary)]">
                    حساب أستاذ مقياس ✓
                  </div>
                  <div dir="ltr" className="truncate text-[12px] text-[var(--success)]">
                    k.benali@lagh-univ.dz
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
