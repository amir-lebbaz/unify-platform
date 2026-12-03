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
      <div className="flex min-h-[40vh] items-center justify-center text-[var(--text-secondary)]">
        <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[20px] border border-[rgba(118,168,126,0.28)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-3 py-0.5 text-[13px] font-bold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              أستاذ مقياس ✓
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              لوحة تحكم الأستاذ —{" "}
              <span dir="ltr" className="text-[var(--primary)]">
                {profile.full_name}
              </span>
            </h1>
          </div>
          <div className="tabular-nums flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-2 text-[13px] text-[var(--text-primary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
            <span>L2DD · S3</span>
          </div>
        </div>

        <nav className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border)] pt-4">
          {PROF_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary)] font-bold text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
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
