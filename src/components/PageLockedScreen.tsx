"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpLeft, Lock } from "lucide-react";

export function PageLockedScreen() {
  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-7 text-center shadow-[var(--card-shadow)]">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--primary-light)] text-[var(--primary)]">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="text-[20px] font-bold text-[var(--text-primary)]">
          القسم قيد التحضير للإطلاق
        </h1>
        <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--text-secondary)]">
          هذا القسم محجوز للإطلاق الرسمي يوم العرض — يمكنك حالياً استخدام استوديو
          المشاريع
        </p>
        <Link
          href="/projects"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-[24px] bg-[var(--primary)] px-6 text-[14px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
        >
          <span>الانتقال إلى استوديو المشاريع</span>
          <ArrowUpLeft className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
