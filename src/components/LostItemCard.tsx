"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpLeft,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Phone,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import type { LostFoundMatch } from "@/lib/lostFoundMatcher";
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
  const phoneMatch = contactInfo.match(/(?:\+213|0[567])[\d\s-]{7,14}/);
  let telHref: string | null = null;
  if (phoneMatch) {
    const cleaned = phoneMatch[0].replace(/[\s-]/g, "");
    if (/^(?:\+213[567]\d{8}|0[567]\d{8})$/.test(cleaned)) {
      telHref = `tel:${cleaned}`;
    }
  }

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
  matches?: LostFoundMatch[];
  onInspectMatches?: (item: LostItem, matches: LostFoundMatch[]) => void;
}

export function LostItemCard({
  item,
  canResolve,
  onResolve,
  matches = [],
  onInspectMatches,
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
    } catch {}
  };

  const statusBadge = isResolved
    ? {
        label: "تم الاسترجاع ✓",
        style:
          "border-[#DCE6F2] bg-[#EBF1F8] text-[#5B6E85]",
      }
    : isLost
      ? {
          label: "مفقود",
          style: "border-[#FECACA] bg-[#DC2626] text-white",
        }
      : {
          label: "موجود",
          style: "border-[#BFDBFE] bg-[#2563EB] text-white",
        };

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] transition ${
        isResolved
          ? "border-[#DCE6F2] opacity-80"
          : "border-[#DCE6F2] hover:border-[#DCE6F2]"
      }`}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-[#F3F7FB]">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[13px] text-[#5B6E85]">
            بدون صورة مرفقة
          </div>
        )}

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[13px] font-bold backdrop-blur-md ${statusBadge.style}`}
          >
            {statusBadge.label}
          </span>

          <span className="rounded-full border border-[#DCE6F2] bg-[#0F2342]/45 px-2.5 py-0.5 text-[13px] font-semibold text-[#2563EB] backdrop-blur-md">
            {LOST_CATEGORY_LABELS[item.category] ?? "أخرى"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[13px] text-[#5B6E85]">
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-[#2563EB]" />
            {item.author_name || "طالب جامعي"}
          </span>
          <span className="tabular-nums">
            {formatRelativeArabic(item.created_at)}
          </span>
        </div>

        <h3 className="text-[16px] font-bold leading-snug text-[#0F2342]">
          {item.title}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#5B6E85]">
          {item.description}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5 text-[13px] font-medium text-[#D97706]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>

          {matches.length > 0 && onInspectMatches && (
            <button
              type="button"
              onClick={() => onInspectMatches(item, matches)}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-2.5 py-0.5 text-[12px] font-bold text-[#D97706] transition hover:bg-[#D97706] hover:text-white"
            >
              <Sparkles className="h-3 w-3" />
              تطابق محتمل ({matches.length})
            </button>
          )}
        </div>

        <div className="mt-auto pt-4">
          <div className="space-y-2 border-t border-[#DCE6F2] pt-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-3 py-1.5 text-[13px] font-semibold text-[#0F2342] transition hover:border-[#2563EB]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#2563EB]" />
                    تم النسخ
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-[#2563EB]" />
                    نسخ وسيلة التواصل
                  </>
                )}
              </button>

              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#DBEAFE] px-3 py-1.5 text-[13px] font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white"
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
                  className="inline-flex items-center gap-1 rounded-full border border-[#BFDBFE] bg-[#DBEAFE] px-3 py-1.5 text-[13px] font-semibold text-[#2563EB] transition hover:bg-[#2563EB] hover:text-white"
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
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-3 py-2 text-[13px] font-bold text-[#0F2342] transition hover:border-[#2563EB] hover:text-[#2563EB]"
                >
                  <span>عرض الموقع على الخريطة</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </Link>
              )}

              {!isResolved && canResolve && (
                <button
                  type="button"
                  onClick={() => onResolve(item.id)}
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-[#2563EB] px-3.5 py-2 text-[13px] font-bold text-white transition hover:bg-[#1D4ED8]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  تم الاسترجاع ✓
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
