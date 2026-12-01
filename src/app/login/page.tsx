"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowUpLeft,
  GraduationCap,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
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
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#131B1E] px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(180deg, #131B1E 0%, #172327 55%, rgba(143,178,196,0.09) 100%)",
      }}
    >
      {/* Safeguard 2: Oversized sculptural UNIFY background wordmark with overflow guard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden"
      >
        <span
          dir="ltr"
          className="text-[22vw] font-bold leading-none tracking-[0.12em] text-[#EAEFED]/[0.03]"
        >
          UNIFY
        </span>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Editorial Brand Header */}
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full border border-[rgba(234,239,237,0.12)] bg-[#1A2428] text-[#76A87E]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#EAEFED]">
            بوابة Unify الجامعية
          </h1>
          <p className="mt-1.5 text-[14px] text-[#8F9FA3]">
            قسم الإعلام الآلي — جامعة عمار ثليجي بالأغواط (L2 · S3)
          </p>
        </div>

        {/* Frosted-Matte Login Card */}
        <div className="rounded-2xl border border-[rgba(234,239,237,0.1)] bg-[#1A2428]/90 p-6 backdrop-blur-md">
          {/* Mode Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-[rgba(234,239,237,0.08)] bg-[#131B1E] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setFormError(null);
                setInfoMsg(null);
              }}
              className={`rounded-full py-2 text-[13px] font-bold transition ${
                mode === "signin"
                  ? "bg-[#76A87E] text-[#0F1714]"
                  : "text-[#8F9FA3] hover:text-[#EAEFED]"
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
                  ? "bg-[#76A87E] text-[#0F1714]"
                  : "text-[#8F9FA3] hover:text-[#EAEFED]"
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
                className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]"
              >
                البريد الإلكتروني الجامعي الرسمي
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[#8F9FA3]" />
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
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] py-2.5 pl-4 pr-10 text-left text-[15px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50 focus:border-[#76A87E] focus:outline-none"
                />
              </div>

              {/* Live Domain & Identity Preview */}
              {parsedPreview && parsedPreview.valid && (
                <div className="mt-2 flex items-center justify-between rounded-xl border border-[rgba(118,168,126,0.25)] bg-[#212E33] px-3 py-2 text-[13px]">
                  <div className="flex items-center gap-2 text-[#76A87E]">
                    <UserCheck className="h-4 w-4 shrink-0" />
                    <span dir="ltr" className="font-semibold text-[#EAEFED]">
                      {parsedPreview.fullName}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${
                      parsedPreview.role === "professor"
                        ? "bg-[#76A87E] text-[#0F1714]"
                        : "bg-[#8FB2C4]/20 text-[#8FB2C4]"
                    }`}
                  >
                    {parsedPreview.role === "professor"
                      ? "أستاذ مقياس ✓"
                      : "طالب جامعي"}
                  </span>
                </div>
              )}

              {parsedPreview && !parsedPreview.valid && (
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-[rgba(212,122,122,0.3)] bg-[#D47A7A]/10 px-3 py-2 text-[13px] text-[#D47A7A]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{parsedPreview.error}</span>
                </div>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="university-password"
                className="mb-1.5 block text-[13px] font-medium text-[#8F9FA3]"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[#8F9FA3]" />
                <input
                  id="university-password"
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] py-2.5 pl-4 pr-10 text-left text-[15px] text-[#EAEFED] placeholder:text-[#8F9FA3]/50 focus:border-[#76A87E] focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-[rgba(212,122,122,0.3)] bg-[#D47A7A]/10 px-3.5 py-2.5 text-[13px] text-[#D47A7A]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[rgba(214,180,126,0.3)] bg-[#D6B47E]/10 px-3.5 py-2.5 text-[13px] text-[#D6B47E]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#76A87E] px-5 py-3 text-[15px] font-bold text-[#0F1714] transition hover:bg-[#88B890] disabled:opacity-60"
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
          <div className="mt-6 space-y-4 border-t border-[rgba(234,239,237,0.08)] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#8F9FA3]">
              <span className="flex items-center gap-1.5 font-medium text-[#EAEFED]">
                <ShieldCheck className="h-4 w-4 text-[#76A87E]" />
                النطاقات المعتمدة
              </span>
              <div className="flex flex-wrap gap-1.5" dir="ltr">
                <span className="rounded-full bg-[#212E33] px-2.5 py-0.5 text-[13px] text-[#8FB2C4]">
                  @etu.lagh-univ.dz
                </span>
                <span className="rounded-full bg-[#212E33] px-2.5 py-0.5 text-[13px] text-[#76A87E]">
                  @lagh-univ.dz
                </span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-medium text-[#8F9FA3]">
                حسابات العرض التجريبية (Demo)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("amir.lebbaz@etu.lagh-univ.dz")}
                  className="rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-right transition hover:border-[rgba(234,239,237,0.16)]"
                >
                  <div className="text-[13px] font-bold text-[#EAEFED]">
                    حساب طالب (فوج 2)
                  </div>
                  <div dir="ltr" className="truncate text-[13px] text-[#8FB2C4]">
                    amir.lebbaz@etu...
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("k.benali@lagh-univ.dz")}
                  className="rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3 py-2.5 text-right transition hover:border-[rgba(118,168,126,0.35)]"
                >
                  <div className="text-[13px] font-bold text-[#EAEFED]">
                    حساب أستاذ مقياس ✓
                  </div>
                  <div dir="ltr" className="truncate text-[13px] text-[#76A87E]">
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
