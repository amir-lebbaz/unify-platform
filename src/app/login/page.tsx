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
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#F3F7FB] px-4 py-10"
      style={{
        backgroundImage:
          "linear-gradient(180deg, #F3F7FB 0%, #EBF1F8 60%, #DBEAFE 100%)",
      }}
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
          <div className="mb-3 rounded-2xl border border-[#DCE6F2] bg-white px-5 py-3 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]">
            <UnexusLogo size="lg" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F2342]">
            بوابة Unexus الجامعية
          </h1>
          <p className="mt-1.5 text-[14px] text-[#5B6E85]">
            القطب الجامعي الثاني — قسم الإعلام الآلي بالأغواط (L2 · S3)
          </p>
        </div>

        {/* Crisp Light Academic Login Card */}
        <div className="rounded-2xl border border-[#DCE6F2] bg-white p-6 shadow-[0_4px_20px_-4px_rgba(15,35,66,0.08)]">
          {/* Mode Switcher */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] p-1">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setFormError(null);
                setInfoMsg(null);
              }}
              className={`rounded-full py-2 text-[13px] font-bold transition ${
                mode === "signin"
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#5B6E85] hover:text-[#0F2342]"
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
                  ? "bg-[#2563EB] text-white shadow-sm"
                  : "text-[#5B6E85] hover:text-[#0F2342]"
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
                className="mb-1.5 block text-[13px] font-medium text-[#5B6E85]"
              >
                البريد الإلكتروني الجامعي الرسمي
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[#5B6E85]" />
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
                  className="w-full rounded-xl border border-[#DCE6F2] bg-[#EBF1F8] py-2.5 pl-4 pr-10 text-left text-[15px] text-[#0F2342] placeholder:text-[#7A8999] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Live Domain & Identity Preview */}
              {parsedPreview && parsedPreview.valid && (
                <div className="mt-2 flex items-center justify-between rounded-xl border border-[#BFDBFE] bg-[#DBEAFE]/50 px-3 py-2 text-[13px]">
                  <div className="flex items-center gap-2 text-[#2563EB]">
                    <UserCheck className="h-4 w-4 shrink-0" />
                    <span dir="ltr" className="font-semibold text-[#0F2342]">
                      {parsedPreview.fullName}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[12px] font-semibold ${
                      parsedPreview.role === "professor"
                        ? "bg-[#DCFCE7] text-[#16A34A]"
                        : "bg-[#DBEAFE] text-[#2563EB]"
                    }`}
                  >
                    {parsedPreview.role === "professor"
                      ? "أستاذ مقياس ✓"
                      : "طالب جامعي"}
                  </span>
                </div>
              )}

              {parsedPreview && !parsedPreview.valid && (
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] px-3 py-2 text-[13px] text-[#DC2626]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{parsedPreview.error}</span>
                </div>
              )}
            </div>

            {/* Password Input */}
            <div>
              <label
                htmlFor="university-password"
                className="mb-1.5 block text-[13px] font-medium text-[#5B6E85]"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-3.5 h-4 w-4 text-[#5B6E85]" />
                <input
                  id="university-password"
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#DCE6F2] bg-[#EBF1F8] py-2.5 pl-4 pr-10 text-left text-[15px] text-[#0F2342] placeholder:text-[#7A8999] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {formError && (
              <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] bg-[#FEE2E2] px-3.5 py-2.5 text-[13px] text-[#DC2626]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {infoMsg && (
              <div className="flex items-start gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-3.5 py-2.5 text-[13px] text-[#D97706]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{infoMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-3 text-[15px] font-bold text-white transition hover:bg-[#1D4ED8] disabled:opacity-60"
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
          <div className="mt-6 space-y-4 border-t border-[#DCE6F2] pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#5B6E85]">
              <span className="flex items-center gap-1.5 font-medium text-[#0F2342]">
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                النطاقات المعتمدة
              </span>
              <div className="flex flex-wrap gap-1.5" dir="ltr">
                <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[12px] font-semibold text-[#2563EB]">
                  @etu.lagh-univ.dz
                </span>
                <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[12px] font-semibold text-[#16A34A]">
                  @lagh-univ.dz
                </span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-[13px] font-medium text-[#5B6E85]">
                حسابات العرض التجريبية (Demo)
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo("amir.lebbaz@etu.lagh-univ.dz")}
                  className="rounded-xl border border-[#DCE6F2] bg-[#EBF1F8] px-3 py-2.5 text-right transition hover:border-[#2563EB]/40 hover:bg-[#DBEAFE]/40"
                >
                  <div className="text-[13px] font-bold text-[#0F2342]">
                    حساب طالب (فوج 2)
                  </div>
                  <div dir="ltr" className="truncate text-[12px] text-[#2563EB]">
                    amir.lebbaz@etu...
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo("k.benali@lagh-univ.dz")}
                  className="rounded-xl border border-[#DCE6F2] bg-[#EBF1F8] px-3 py-2.5 text-right transition hover:border-[#16A34A]/40 hover:bg-[#DCFCE7]/40"
                >
                  <div className="text-[13px] font-bold text-[#0F2342]">
                    حساب أستاذ مقياس ✓
                  </div>
                  <div dir="ltr" className="truncate text-[12px] text-[#16A34A]">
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
