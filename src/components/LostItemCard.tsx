"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Navigation,
  Phone,
  Send,
  User,
} from "lucide-react";
import type { LostItem, LostItemCategory } from "@/types/unify";

export const LOST_CATEGORY_LABELS: Record<LostItemCategory, string> = {
  ELECTRONICS: "إلكترونيات",
  ID_CARDS: "بطاقات ووثائق",
  KEYS: "مفاتيح",
  BOOKS: "كتب وأدوات",
  PERSONAL: "أغراض شخصية",
  OTHER: "أخرى",
};

function parseContactActions(contactInfo: string): {
  telHref: string | null;
  tgHref: string | null;
} {
  // Safeguard 3: Sanitize spaces/dashes for Algerian phone formats (05/06/07... or +213...)
  const phoneMatch = contactInfo.match(/(?:\+213|0[567])[\d\s-]{7,14}/);
  let telHref: string | null = null;
  if (phoneMatch) {
    const cleaned = phoneMatch[0].replace(/[\s-]/g, "");
    if (/^(?:\+213[567]\d{8}|0[567]\d{8})$/.test(cleaned)) {
      telHref = `tel:${cleaned}`;
    }
  }

  // Safeguard 3: Validate Telegram handle (^@?[A-Za-z0-9_]{5,32}$)
  const tgMatch = contactInfo.match(/@([A-Za-z0-9_]{5,32})/);
  let tgHref: string | null = null;
  if (tgMatch && /^[A-Za-z0-9_]{5,32}$/.test(tgMatch[1])) {
    tgHref = `https://t.me/${tgMatch[1]}`;
  }

  return { telHref, tgHref };
}

function formatRelativeArabic(iso: string): string {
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

interface LostItemCardProps {
  item: LostItem;
  canResolve: boolean;
  onResolve: (id: string) => void;
}

export function LostItemCard({
  item,
  canResolve,
  onResolve,
}: LostItemCardProps) {
  const [copied, setCopied] = useState(false);

  const isResolved = item.status === "RESOLVED";
  const isLost = item.item_type === "LOST";

  const { telHref, tgHref } = useMemo(
    () => parseContactActions(item.contact_info),
    [item.contact_info]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.contact_info);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const statusBadge = isResolved
    ? {
        label: "تم الاسترجاع ✓",
        style: "border-slate-600/50 bg-slate-800/80 text-slate-300",
      }
    : isLost
      ? {
          label: "مفقود",
          style: "border-rose-500/40 bg-rose-500/15 text-rose-300",
        }
      : {
          label: "موجود",
          style: "border-emerald-500/40 bg-emerald-500/15 text-emerald-300",
        };

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border bg-[#111827] transition ${
        isResolved
          ? "border-[#1E293B] opacity-80"
          : "border-[#1E293B] hover:border-[#06B6D4]/50"
      }`}
    >
      {/* Photo Header (Safeguard 4: standard <img>) */}
      <div className="relative aspect-video w-full overflow-hidden bg-[#0B1120]">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-[#94A3B8]">
            بدون صورة مرفقة
          </div>
        )}

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-md ${statusBadge.style}`}
          >
            {statusBadge.label}
          </span>

          <span className="rounded-full border border-[#1E293B] bg-[#0B1120]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#06B6D4] backdrop-blur-md">
            {LOST_CATEGORY_LABELS[item.category] ?? "أخرى"}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] text-[#94A3B8]">
          <span className="flex items-center gap-1">
            <User className="h-3 w-3 text-[#06B6D4]" />
            {item.author_name || "طالب جامعي"}
          </span>
          <span>{formatRelativeArabic(item.created_at)}</span>
        </div>

        <h3 className="text-base font-bold leading-snug text-[#F1F5F9]">
          {item.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#94A3B8]">
          {item.description}
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[#06B6D4]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{item.location}</span>
        </div>

        {/* Contact & Actions */}
        <div className="mt-auto space-y-2 border-t border-[#1E293B]/80 pt-3.5 mt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#1E293B] bg-[#0B1120] px-2.5 py-1.5 text-[11px] font-semibold text-[#F1F5F9] transition hover:border-[#06B6D4]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  تم النسخ
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#06B6D4]" />
                  نسخ وسيلة التواصل
                </>
              )}
            </button>

            {telHref && (
              <a
                href={telHref}
                className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
              >
                <Phone className="h-3 w-3" />
                اتصال
              </a>
            )}

            {tgHref && (
              <a
                href={tgHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#06B6D4] transition hover:bg-[#06B6D4]/20"
              >
                <Send className="h-3 w-3" />
                تيليجرام
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {item.latitude != null && item.longitude != null && (
              <Link
                href={`/map?lat=${item.latitude}&lng=${item.longitude}&label=${encodeURIComponent(item.title)}`}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3 py-2 text-xs font-bold text-[#06B6D4] transition hover:bg-[#06B6D4]/20"
              >
                <Navigation className="h-3.5 w-3.5" />
                عرض الموقع على الخريطة
              </Link>
            )}

            {!isResolved && canResolve && (
              <button
                type="button"
                onClick={() => onResolve(item.id)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300 transition hover:bg-emerald-500/25"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                تم الاسترجاع ✓
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
