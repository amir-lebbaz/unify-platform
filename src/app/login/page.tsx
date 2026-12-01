"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  Mail,
  Lock,
  ShieldCheck,
  AlertCircle,
  Loader2,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { parseUniversityEmail } from "@/lib/universityAuth";

const DEMO_PASSWORD = "UnifyDemo2026!";

export default function LoginPage() {
  const router = useRouter();
  const { user, profile, loading, signIn, signUp } = useAuth();

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user && profile) {
      router.replace(profile.role === "professor" ? "/professor" : "/");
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

    const parsed = parseUniversityEmail(email);
    if (!parsed.valid) {
      setFormError(parsed.error);
      return;
    }

    setSubmitting(true);
    const res =
      mode === "signin"
        ? await signIn(email, password)
        : await signUp(email, password);

    setSubmitting(false);

    if (res.needsConfirmation) {
      setInfoMsg(res.error ?? null);
      return;
    }

    if (res.error) {
      setFormError(res.error);
      return;
    }

    router.replace(parsed.role === "professor" ? "/professor" : "/");
  };

  const fillDemo = (demoEmail: string) => {
    setMode("signin");
    setEmail(demoEmail);
    setPassword(DEMO_PASSWORD);
    setFormError(null);
    setInfoMsg(null);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1120] px-4 py-10">
      <div className="w-full max-w-md">
        {/* Brand Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 text-[#06B6D4] shadow-[0_0_30px_rgba(6,182,212,0.18)]">
            <GraduationCap className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F1F5F9]">
            بوابة Unify الجامعية
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            قسم الإعلام الآلي — جامعة عمار ثليجي بالأغواط (L2 - S3)
          </p>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-[#1E293B] bg-[#111827] p-6 shadow-2xl">
          {/* Mode Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl border border-[#1E293B] bg-[#0B1120] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setFormError(null);
                setInfoMsg(null);
              }}
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === "signin"
                  ? "bg-[#06B6D4] text-[#0B1120]"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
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
              className={`rounded-lg py-2 text-sm font-semibold transition ${
                mode === "signup"
                  ? "bg-[#06B6D4] text-[#0B1120]"
                  : "text-[#94A3B8] hover:text-[#F1F5F9]"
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
                className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
              >
                البريد الإلكتروني الجامعي الرسمي
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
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
                  className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] py-2.5 pl-4 pr-10 text-left text-sm text-[#F1F5F9] placeholder:text-slate-600 focus:border-[#06B6D4] focus:outline-none"
                />
              </div>

              {/* Live Domain & Identity Preview */}
              {parsedPreview && parsedPreview.valid && (
                <div className="mt-2 flex items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs">
                  <div className="flex items-center gap-2 text-emerald-300">
                    <UserCheck className="h-4 w-4 shrink-0" />
                    <span dir="ltr" className="font-semibold">
                      {parsedPreview.fullName}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-semibold ${
                      parsedPreview.role === "professor"
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-[#06B6D4]/20 text-[#06B6D4]"
                    }`}
                  >
                    {parsedPreview.role === "professor"
                      ? "أستاذ مقياس ✓"
                      : "طالب جامعي"}
                  </span>
                </div>
              )}

              {parsedPreview && !parsedPreview.valid && (
                <div className="mt-2 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{parsedPreview.error}</span>
                </div>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="university-password"
                className="mb-1.5 block text-xs font-medium text-[#94A3B8]"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[#94A3B8]" />
                <input
                  id="university-password"
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#1E293B] bg-[#0B1120] py-2.5 pl-4 pr-10 text-left text-sm text-[#F1F5F9] placeholder:text-slate-600 focus:border-[#06B6D4] focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>{formError}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-3 text-sm font-bold text-[#0B1120] transition hover:bg-cyan-400 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التحقق...
                </>
              ) : mode === "signin" ? (
                "دخول إلى المنصة"
              ) : (
                "إنشاء الحساب الجامعي"
              )}
            </button>
          </form>

          {/* Allowed Domains Note */}
          <div className="mt-5 rounded-xl border border-[#1E293B] bg-[#0B1120]/70 p-3 text-xs text-[#94A3B8]">
            <p className="mb-1.5 flex items-center gap-1.5 font-semibold text-[#F1F5F9]">
              <ShieldCheck className="h-4 w-4 text-[#06B6D4]" />
              النطاقات الجامعية المعتمدة
            </p>
            <div className="flex flex-wrap gap-2" dir="ltr">
              <span className="rounded-md border border-[#1E293B] bg-[#111827] px-2 py-0.5 text-[11px] text-[#06B6D4]">
                @etu.lagh-univ.dz (طالب)
              </span>
              <span className="rounded-md border border-[#1E293B] bg-[#111827] px-2 py-0.5 text-[11px] text-emerald-400">
                @lagh-univ.dz (أستاذ)
              </span>
            </div>
          </div>

          {/* Quick-fill Demo Accounts */}
          <div className="mt-4 border-t border-[#1E293B] pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
              <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" />
              حسابات العرض التجريبية السريعة (Demo)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo("amir.lebbaz@etu.lagh-univ.dz")}
                className="rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-right transition hover:border-[#06B6D4]/50"
              >
                <div className="text-xs font-bold text-[#F1F5F9]">
                  حساب طالب (فوج 2)
                </div>
                <div dir="ltr" className="truncate text-[10px] text-[#06B6D4]">
                  amir.lebbaz@etu...
                </div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo("k.benali@lagh-univ.dz")}
                className="rounded-xl border border-[#1E293B] bg-[#0B1120] px-3 py-2 text-right transition hover:border-emerald-500/50"
              >
                <div className="text-xs font-bold text-[#F1F5F9]">
                  حساب أستاذ مقياس ✓
                </div>
                <div dir="ltr" className="truncate text-[10px] text-emerald-400">
                  k.benali@lagh-univ.dz
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
