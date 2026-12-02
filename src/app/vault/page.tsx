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
      <section className="rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5">
        <span className="mb-2 inline-block rounded-full bg-[#212E33] px-3 py-0.5 text-[13px] font-semibold text-[#D6B47E]">
          L2DD · السداسي الثالث
        </span>
        <h1 className="flex items-center gap-2 text-xl font-bold text-[#EAEFED]">
          <BookOpen className="h-5 w-5 text-[#76A87E]" />
          خزنة المواد الدراسية (Study Vault)
        </h1>
        <p className="mt-1 text-[14px] text-[#8F9FA3]">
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
              className="group flex flex-col justify-between rounded-2xl border border-[rgba(234,239,237,0.08)] bg-[#1A2428] p-5 transition hover:border-[#76A87E]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {mod.components.map((c) => (
                      <span
                        key={c}
                        className="rounded-full bg-[#212E33] px-2.5 py-0.5 text-[13px] font-semibold text-[#8FB2C4]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                  <ArrowUpLeft className="h-4 w-4 text-[#8F9FA3] transition group-hover:text-[#76A87E]" />
                </div>

                <h2 className="mt-3 text-[17px] font-bold text-[#EAEFED] group-hover:text-[#76A87E]">
                  {mod.name}
                </h2>
                <p className="mt-0.5 text-[14px] text-[#8F9FA3]">
                  {mod.arabicName}
                </p>
              </div>

              <div className="mt-5 space-y-2 border-t border-[rgba(234,239,237,0.08)] pt-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="tabular-nums text-[#8F9FA3]">
                    {weeklyCount} حصص أسبوعياً
                  </span>
                  <span className="tabular-nums font-bold text-[#76A87E]">
                    {pct}% مكتمل
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#212E33]">
                  <div
                    className="h-full rounded-full bg-[#76A87E] transition-all"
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
