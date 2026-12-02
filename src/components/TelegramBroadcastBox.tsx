"use client";

import React, { useState } from "react";
import { Check, Copy, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";

export interface TelegramBroadcastResult {
  mode: "sent" | "preview" | "error";
  formattedMessage?: string;
  error?: string;
}

export async function dispatchTelegramBroadcast(payload: {
  title: string;
  body: string;
  category?: string;
  targetGroup?: string;
  room?: string;
  timeSlot?: string;
}): Promise<TelegramBroadcastResult> {
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.access_token) {
      return {
        mode: "error",
        error: "لم يتم العثور على جلسة دخول صالحة.",
      };
    }

    const res = await fetch("/api/telegram/broadcast", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      return {
        mode: "error",
        error: data?.error || "تعذر الاتصال بجسر تليغرام.",
      };
    }

    return {
      mode: data.mode === "sent" ? "sent" : "preview",
      formattedMessage: data.formattedMessage,
    };
  } catch {
    return {
      mode: "error",
      error: "تعذر الاتصال بخدمة البث.",
    };
  }
}

export function TelegramBroadcastToggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-3.5 py-2.5 text-[13px]">
      <span className="flex items-center gap-2 font-medium text-[#EAEFED]">
        <Send className="h-3.5 w-3.5 text-[#8FB2C4]" />
        بث تلقائي لقناة تليغرام الدفعة
      </span>
      <input
        type="checkbox"
        checked={enabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[#76A87E]"
      />
    </label>
  );
}

export function TelegramPreviewPanel({
  result,
  onClose,
}: {
  result: TelegramBroadcastResult | null;
  onClose?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!result || !result.formattedMessage) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.formattedMessage || "");
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  return (
    <div className="rounded-2xl border border-[rgba(143,178,196,0.3)] bg-[#1A2428] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Send className="h-4 w-4 text-[#8FB2C4]" />
          <span className="text-[14px] font-bold text-[#EAEFED]">
            {result.mode === "sent"
              ? "تم إرسال التنبيه إلى قناة تليغرام بنجاح"
              : "معاينة رسالة تليغرام (وضع المعاينة المحلي)"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#8FB2C4] px-3.5 py-1.5 text-[12px] font-bold text-[#0F1714] transition hover:opacity-90"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                تم النسخ
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                نسخ النص لقناة تليغرام
              </>
            )}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[rgba(234,239,237,0.1)] px-2.5 py-1 text-[12px] text-[#8F9FA3] hover:text-[#EAEFED]"
            >
              إخفاء
            </button>
          )}
        </div>
      </div>

      <pre
        dir="rtl"
        className="whitespace-pre-wrap rounded-xl border border-[rgba(234,239,237,0.08)] bg-[#131B1E] p-3 font-sans text-[13px] leading-relaxed text-[#EAEFED]"
      >
        {result.formattedMessage}
      </pre>
      {result.mode === "preview" && (
        <p className="mt-2 text-[12px] text-[#8F9FA3]">
          مفاتيح البوت غير مفعلة محلياً — يمكنك نسخ النص أعلاه ولصقه مباشرة في قناة الدفعة، أو إضافة{" "}
          <code dir="ltr" className="text-[#EAEFED]">
            TELEGRAM_BOT_TOKEN
          </code>{" "}
          للإرسال التلقائي.
        </p>
      )}
    </div>
  );
}
