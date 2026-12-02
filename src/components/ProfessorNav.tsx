"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const PROF_TABS = [
  { href: "/professor/alerts", label: "التنبيهات والإلغاء", icon: Bell },
  {
    href: "/professor/booking",
    label: "منسّق التعويض الذكي",
    icon: CalendarPlus,
  },
  { href: "/professor/vault", label: "رفع موارد الخزنة", icon: BookOpen },
  { href: "/professor/import", label: "استيراد CSV", icon: FileSpreadsheet },
];

export function ProfessorNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, loading } = useAuth();

  useEffect(() => {
    if (!loading && profile && profile.role !== "professor") {
      router.replace("/");
    }
  }, [loading, profile, router]);

  if (loading || !profile || profile.role !== "professor") {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-[#8F9FA3]">
        <Loader2 className="h-6 w-6 animate-spin text-[#76A87E]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[rgba(118,168,126,0.28)] bg-[#1A2428] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#76A87E] px-3 py-0.5 text-[13px] font-bold text-[#0F1714]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              أستاذ مقياس ✓
            </div>
            <h1 className="text-xl font-bold text-[#EAEFED]">
              لوحة تحكم الأستاذ —{" "}
              <span dir="ltr" className="text-[#76A87E]">
                {profile.full_name}
              </span>
            </h1>
          </div>
          <div className="tabular-nums flex items-center gap-2 rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3.5 py-2 text-[13px] text-[#EAEFED]">
            <ShieldCheck className="h-4 w-4 text-[#76A87E]" />
            <span>L2DD · S3</span>
          </div>
        </div>

        <nav className="mt-4 flex flex-wrap gap-2 border-t border-[rgba(234,239,237,0.08)] pt-4">
          {PROF_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                  active
                    ? "border-[#76A87E] bg-[#76A87E] font-bold text-[#0F1714]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#212E33] text-[#8F9FA3] hover:text-[#EAEFED]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>
      </section>
    </div>
  );
}
