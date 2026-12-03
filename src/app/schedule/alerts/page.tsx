"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Bell, CheckCheck, Radio } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { NotificationCard } from "@/components/NotificationCard";
import { OfflineSnapshotBanner } from "@/components/OfflineSnapshotBanner";
import type { NotificationCategory, TargetGroup } from "@/types/unify";

const ALERTS_SEEN_KEY = "unexus_alerts_seen_at";
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function ScheduleAlertsPage() {
  const { profile } = useAuth();
  const { notifications, loading, isOffline, cachedAt } = useLiveAcademicData();

  const [groupFilter, setGroupFilter] = useState<TargetGroup>("ALL");
  const [catFilter, setCatFilter] = useState<NotificationCategory | "ALL">(
    "ALL"
  );
  const [markedRead, setMarkedRead] = useState(false);

  useEffect(() => {
    if (profile?.role === "student" && profile.group_number) {
      setGroupFilter(profile.group_number);
    }
  }, [profile?.role, profile?.group_number]);

  const filtered = useMemo(() => {
    return notifications
      .filter((n) => {
        if (catFilter !== "ALL" && n.category !== catFilter) return false;
        if (groupFilter === "ALL") return true;
        return n.target_group === "ALL" || n.target_group === groupFilter;
      })
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
  }, [notifications, groupFilter, catFilter]);

  const { recentAlerts, archivedAlerts } = useMemo(() => {
    const cutoff = Date.now() - SEVEN_DAYS_MS;
    const recent = filtered.filter(
      (n) => new Date(n.created_at).getTime() >= cutoff
    );
    const archived = filtered.filter(
      (n) => new Date(n.created_at).getTime() < cutoff
    );
    return { recentAlerts: recent, archivedAlerts: archived };
  }, [filtered]);

  const handleMarkAllRead = () => {
    try {
      localStorage.setItem(ALERTS_SEEN_KEY, new Date().toISOString());
      window.dispatchEvent(new Event("unexus-alerts-read"));
      setMarkedRead(true);
      setTimeout(() => setMarkedRead(false), 3000);
    } catch {}
  };

  return (
    <div className="space-y-6">
      <OfflineSnapshotBanner isOffline={isOffline} cachedAt={cachedAt} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/schedule"
          className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--surface)] px-4 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] shadow-[var(--card-shadow)] hover:border-[var(--primary)]"
        >
          <ArrowRight className="h-4 w-4 text-[var(--primary)]" />
          العودة إلى التوقيت
        </Link>

        <button
          type="button"
          onClick={handleMarkAllRead}
          className="inline-flex items-center gap-1.5 rounded-[24px] bg-[var(--primary)] px-4 py-1.5 text-[13px] font-bold text-white transition hover:bg-[var(--primary-hover)]"
        >
          <CheckCheck className="h-4 w-4" />
          {markedRead ? "تم التحديد كمقروء ✓" : "تحديد الكل كمقروء"}
        </button>
      </div>

      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
              <Bell className="h-5 w-5 text-[var(--warning)]" />
              سجل الإشعارات والأرشيف
            </h1>
            <p className="mt-1 flex items-center gap-2 text-[14px] text-[var(--text-secondary)]">
              <Radio className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>
                تنبيهات الأساتذة والعدّاد التنازلي للفروض الخاصة بفوجك
              </span>
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(["ALL", "1", "2", "3", "4"] as TargetGroup[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGroupFilter(g)}
                className={`tabular-nums rounded-[24px] border px-3 py-1 text-[13px] font-semibold transition ${
                  groupFilter === g
                    ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                    : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)]"
                }`}
              >
                {g === "ALL" ? "الكل" : `فوج ${g}`}
              </button>
            ))}
          </div>
        </div>

        <div className="no-scrollbar mt-4 flex flex-nowrap gap-2 overflow-x-auto border-t border-[var(--border)] pt-4 pb-1">
          {(
            [
              { id: "ALL", label: "الكل" },
              { id: "URGENT", label: "إلغاء وتعويض" },
              { id: "EXAM", label: "امتحانات" },
              { id: "GENERAL", label: "إعلانات عامة" },
            ] as const
          ).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCatFilter(c.id)}
              className={`shrink-0 whitespace-nowrap rounded-[24px] border px-3.5 py-1 text-[13px] font-semibold transition active:scale-[0.985] ${
                catFilter === c.id
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : "border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-secondary)]"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <div className="h-48 animate-pulse rounded-[20px] border border-[var(--border)] bg-[var(--surface)]" />
      ) : filtered.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-10 text-center text-[15px] text-[var(--text-secondary)] shadow-[var(--card-shadow)]">
          لا توجد إشعارات مطابقة للتصفية المحددة.
        </div>
      ) : (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="tabular-nums text-[15px] font-bold text-[var(--text-primary)]">
              إشعارات حديثة (آخر 7 أيام) · {recentAlerts.length}
            </h2>
            {recentAlerts.length === 0 ? (
              <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 text-center text-[14px] text-[var(--text-secondary)]">
                لا توجد إشعارات جديدة خلال آخر 7 أيام.
              </div>
            ) : (
              <div className="space-y-3">
                {recentAlerts.map((item) => (
                  <NotificationCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </section>

          {archivedAlerts.length > 0 && (
            <section className="space-y-3">
              <h2 className="tabular-nums text-[15px] font-bold text-[var(--text-secondary)]">
                الإشعارات السابقة (الأرشيف) · {archivedAlerts.length}
              </h2>
              <div className="space-y-3 opacity-90">
                {archivedAlerts.map((item) => (
                  <NotificationCard key={item.id} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
