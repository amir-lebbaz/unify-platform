"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Megaphone,
} from "lucide-react";
import type { UnifyNotification } from "@/types/unify";

function formatCountdown(eventDateIso: string, nowMs: number): string {
  const target = new Date(eventDateIso).getTime();
  if (Number.isNaN(target)) return "";
  const diff = target - nowMs;
  if (diff <= 0) return "حان الموعد";

  const totalHours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) return `متبقي ${days} يوم و ${hours} ساعة`;
  if (hours > 0) return `متبقي ${hours} ساعة و ${mins} د`;
  return `متبقي ${mins} دقيقة`;
}

function formatRelativeDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ar-DZ", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function NotificationCard({
  item,
}: {
  item: UnifyNotification;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!item.event_date) return;
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, [item.event_date]);

  const categoryStyles = {
    EXAM: {
      border: "border-amber-500/30",
      badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      label: "فرض / اختبار",
      Icon: BookOpen,
    },
    URGENT: {
      border: "border-rose-500/35",
      badge: "bg-rose-500/15 text-rose-300 border-rose-500/30",
      label: "تنبيه عاجل",
      Icon: AlertTriangle,
    },
    GENERAL: {
      border: "border-[#1E293B]",
      badge: "bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30",
      label: "إعلان عام",
      Icon: Megaphone,
    },
  }[item.category] ?? {
    border: "border-[#1E293B]",
    badge: "bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30",
    label: "إعلان",
    Icon: Megaphone,
  };

  const Icon = categoryStyles.Icon;
  const groupLabel =
    item.target_group === "ALL"
      ? "جميع الأفواج"
      : `Groupe ${item.target_group}`;

  const isProfessor =
    item.author_role === "professor" || Boolean(item.author_name);

  return (
    <article
      className={`rounded-2xl border ${categoryStyles.border} bg-[#111827] p-4 transition hover:border-slate-600`}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${categoryStyles.badge}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {categoryStyles.label}
          </span>
          <span className="rounded-full border border-[#1E293B] bg-[#0B1120] px-2.5 py-0.5 text-[11px] text-[#94A3B8]">
            {groupLabel}
          </span>
        </div>
        <span className="text-[11px] text-[#94A3B8]">
          {formatRelativeDate(item.created_at)}
        </span>
      </div>

      <h3 className="text-base font-bold leading-snug text-[#F1F5F9]">
        {item.title}
      </h3>
      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#94A3B8]">
        {item.body}
      </p>

      {/* Metadata Row: Professor Badge, Countdown Chip, Resource Button */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#1E293B]/80 pt-3">
        {isProfessor ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              أستاذ مقياس ✓
            </span>
            {item.author_name && (
              <span dir="ltr" className="text-xs font-medium text-[#F1F5F9]">
                {item.author_name}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[11px] text-[#94A3B8]">إدارة القسم</span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {item.event_date && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              <CalendarClock className="h-3.5 w-3.5" />
              {formatCountdown(item.event_date, nowMs)}
            </span>
          )}

          {item.resource_url && (
            <a
              href={item.resource_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#06B6D4]/15 px-3 py-1 text-xs font-semibold text-[#06B6D4] transition hover:bg-[#06B6D4]/25"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              فتح الرابط المرفق
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
