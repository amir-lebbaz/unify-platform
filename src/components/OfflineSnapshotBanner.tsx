"use client";

import React from "react";
import { WifiOff } from "lucide-react";
import { formatSnapshotAge } from "@/lib/offlineCache";

export function OfflineSnapshotBanner({
  isOffline,
  cachedAt,
}: {
  isOffline: boolean;
  cachedAt: string | null;
}) {
  if (!isOffline) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[rgba(214,180,126,0.3)] bg-[#212E33] px-4 py-2.5 text-[13px] text-[#EAEFED]">
      <span className="flex items-center gap-2 font-semibold text-[#D6B47E]">
        <WifiOff className="h-4 w-4 shrink-0" />
        وضع عدم الاتصال · يتم عرض آخر نسخة محفوظة محلياً
      </span>
      <span className="tabular-nums text-[12px] text-[#8F9FA3]">
        {cachedAt ? `آخر تحديث ${formatSnapshotAge(cachedAt)}` : "نسخة محلية"}
      </span>
    </div>
  );
}
