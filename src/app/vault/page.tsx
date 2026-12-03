"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, BookOpen } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { inferModuleCode, L2DD_MODULES } from "@/lib/l2ddModules";

export default function VaultIndexPage() {
  const { profile } = useAuth();
  const { timetables } = useLiveAcademicData();
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});

  // Safeguard 2: read localStorage strictly inside useEffect
  useEffect(() => {
    const next: Record<string, number> = {};
    for (const mod of L2DD_MODULES) {
      const total = mod.components.reduce(
        (sum, c) => sum + mod.chapters[c].length,
        0
      );
      if (total === 0) {
        next[mod.code] = 0;
        continue;
      }
      let checked = 0;
      for (const comp of mod.components) {
        try {
          const raw = localStorage.getItem(
            `unify_vault_check_${mod.code}_${comp}`
          );
          if (raw) {
            const arr = JSON.parse(raw) as string[];
            checked += arr.length;
          }
        } catch {}
      }
      next[mod.code] = Math.round((checked / total) * 100);
    }
    setProgressMap(next);
  }, []);

  const sessionCounts = useMemo(() => {
    const grp = profile?.group_number ?? "1";
    const counts: Record<string, number> = {};
    for (const s of timetables) {
      if (s.group_number === "ALL" || s.group_number === grp) {
        const code = inferModuleCode(s.module_code, s.subject);
        counts[code] = (counts[code] ?? 0) + 1;
      }
    }
    return counts;
  }, [timetables, profile?.group_number]);

  return (
    <div className="space-y-6">
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <span className="mb-2 inline-block rounded-full bg-[var(--primary-light)] px-3 py-0.5 text-[13px] font-semibold text-[var(--warning)]">
          L2DD · السداسي الثالث
        </span>
        <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
          <BookOpen className="h-5 w-5 text-[var(--primary)]" />
          خزنة المواد الدراسية (Study Vault)
        </h1>
        <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
          تتبع تقدمك في كل مقياس، تصفح موارد الأساتذة الرسمية، واحفظ ملاحظاتك
          الشخصية لـ Cours و TD و TP.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {L2DD_MODULES.map((mod) => {
          const pct = progressMap[mod.code] ?? 0;
          const weeklyCount = sessionCounts[mod.code] ?? 0;
          return (
            <Link
              key={mod.code}
              href={`/vault/${mod.code}`}
              className="group flex flex-col justify-between rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5 transition hover:border-[var(--primary)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {mod.components.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[13px] font-semibold text-[var(--primary)]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <ArrowUpLeft className="h-4 w-4 text-[var(--text-secondary)] transition group-hover:text-[var(--primary)]" />
                </div>

                <h2 className="mt-3 text-[17px] font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)]">
                  {mod.name}
                </h2>
                <p className="mt-0.5 text-[14px] text-[var(--text-secondary)]">
                  {mod.arabicName}
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-[var(--border)] pt-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="tabular-nums text-[var(--text-secondary)]">
                    {weeklyCount} حصص أسبوعياً
                  </span>
                  <span className="tabular-nums font-bold text-[var(--primary)]">
                    {pct}% مكتمل
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--primary-light)]">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
