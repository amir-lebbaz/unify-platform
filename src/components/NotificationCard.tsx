"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpLeft,
  BookOpen,
  CalendarClock,
  CheckCircle2,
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
  variant = "card",
}: {
  item: UnifyNotification;
  variant?: "card" | "editorial";
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!item.event_date) return;
    const id = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, [item.event_date]);

  const categoryStyles = {
    EXAM: {
      border: "border-[rgba(214,180,126,0.28)]",
      badge: "bg-[#FEF3C7] text-[#D97706] border-[rgba(214,180,126,0.28)]",
      label: "فرض / اختبار",
      Icon: BookOpen,
    },
    URGENT: {
      border: "border-[#FECACA]",
      badge: "bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]",
      label: "تنبيه عاجل",
      Icon: AlertTriangle,
    },
    GENERAL: {
      border: "border-[#DCE6F2]",
      badge: "bg-[#DBEAFE] text-[#2563EB] border-[rgba(143,178,196,0.28)]",
      label: "إعلان عام",
      Icon: Megaphone,
    },
  }[item.category] ?? {
    border: "border-[#DCE6F2]",
    badge: "bg-[#DBEAFE] text-[#2563EB] border-[rgba(143,178,196,0.28)]",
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

  const wrapperClass =
    variant === "editorial"
      ? "p-5 transition hover:bg-[#EBF1F8]/40"
      : `rounded-2xl border ${categoryStyles.border} bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] p-5 transition hover:border-[#DCE6F2]`;

  return (
    <article className={wrapperClass}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${categoryStyles.badge}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {categoryStyles.label}
          </span>
          <span className="rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-2.5 py-0.5 text-[13px] text-[#5B6E85]">
            {groupLabel}
          </span>
        </div>
        <span className="tabular-nums text-[13px] text-[#5B6E85]">
          {formatRelativeDate(item.created_at)}
        </span>
      </div>

      <h3 className="text-[16px] font-bold leading-snug text-[#0F2342]">
        {item.title}
      </h3>
      <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-[#5B6E85]">
        {item.body}
      </p>

      {/* Metadata Row: Professor Badge, Countdown Chip, Resource Link */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-1">
        {isProfessor ? (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#DBEAFE] px-2.5 py-0.5 text-[13px] font-semibold text-[#2563EB]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              أستاذ مقياس ✓
            </span>
            {item.author_name && (
              <span dir="ltr" className="text-[13px] font-medium text-[#0F2342]">
                {item.author_name}
              </span>
            )}
          </div>
        ) : (
          <span className="text-[13px] text-[#5B6E85]">إدارة القسم</span>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {item.event_date && (
            <span className="tabular-nums inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1 text-[13px] font-semibold text-[#D97706]">
              <CalendarClock className="h-3.5 w-3.5" />
              {formatCountdown(item.event_date, nowMs)}
            </span>
          )}

          {item.resource_url && (
            <a
              href={item.resource_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#EBF1F8] px-3 py-1 text-[13px] font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white"
            >
              <span>فتح الرابط المرفق</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
