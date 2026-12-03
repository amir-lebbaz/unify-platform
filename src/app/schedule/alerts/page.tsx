"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, Radio } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { NotificationCard } from "@/components/NotificationCard";
import { OfflineSnapshotBanner } from "@/components/OfflineSnapshotBanner";
import type { NotificationCategory, TargetGroup } from "@/types/unify";

export default function ScheduleAlertsPage() {
  const { profile } = useAuth();
  const { notifications, loading, isOffline, cachedAt } = useLiveAcademicData();

  const [groupFilter, setGroupFilter] = useState<TargetGroup>(
    profile?.role === "student" && profile.group_number
      ? profile.group_number
      : "ALL"
  );
  const [catFilter, setCatFilter] = useState<NotificationCategory | "ALL">(
    "ALL"
  );

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (catFilter !== "ALL" && n.category !== catFilter) return false;
      if (groupFilter === "ALL") return true;
      return n.target_group === "ALL" || n.target_group === groupFilter;
    });
  }, [notifications, groupFilter, catFilter]);

  return (
    <div className="space-y-6">
      <OfflineSnapshotBanner isOffline={isOffline} cachedAt={cachedAt} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/schedule"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] px-4 py-1.5 text-[13px] font-semibold text-[#0F2342] hover:border-[#2563EB]"
        >
          <ArrowRight className="h-4 w-4 text-[#2563EB]" />
          العودة إلى التوقيت
        </Link>
      </div>

      <section className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[#0F2342]">
              <Bell className="h-5 w-5 text-[#D97706]" />
              الإشعارات الرسمية والامتحانات
            </h1>
            <p className="mt-1 flex items-center gap-2 text-[14px] text-[#5B6E85]">
              <Radio className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>تصل تنبيهات الأساتذة والعدّاد التنازلي للفروض فور نشرها</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "1", "2", "3", "4"] as TargetGroup[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`tabular-nums rounded-full border px-3 py-1 text-[13px] font-semibold transition ${
                  groupFilter === g
                    ? "border-[#2563EB] bg-[#2563EB] text-white"
                    : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
                }`}
              >
                {g === "ALL" ? "الكل" : `فوج ${g}`}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#DCE6F2] pt-4">
          {(
            [
              { id: "ALL", label: "الكل" },
              { id: "EXAM", label: "فروض وامتحانات" },
              { id: "URGENT", label: "عاجل / إلغاء" },
              { id: "GENERAL", label: "تنبيه عام" },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`rounded-full border px-3.5 py-1 text-[13px] font-semibold transition ${
                catFilter === c.id
                  ? "border-[#D97706] bg-[#D97706] text-white"
                  : "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]" />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-10 text-center text-[15px] text-[#5B6E85]">
          لا توجد إشعارات مطابقة للتصفية المحددة.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <NotificationCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
