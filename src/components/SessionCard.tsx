"use client";

import React from "react";
import Link from "next/link";
import {
  Clock,
  MapPin,
  User,
  AlertOctagon,
  RefreshCw,
  Navigation,
} from "lucide-react";
import type { TimetableSession } from "@/types/unify";

export function SessionCard({ session }: { session: TimetableSession }) {
  const isCancelled = session.status === "CANCELLED";
  const isRescheduled = session.status === "RESCHEDULED";

  const cardStyle = isCancelled
    ? "border-rose-500/40 bg-rose-950/20"
    : isRescheduled
      ? "border-amber-500/40 bg-amber-950/15"
      : "border-[#1E293B] bg-[#111827]";

  const typeBadge =
    session.session_type === "Cours"
      ? "bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30"
      : session.session_type === "TD"
        ? "bg-violet-500/15 text-violet-300 border-violet-500/30"
        : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";

  return (
    <div className={`rounded-2xl border p-4 transition ${cardStyle}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${typeBadge}`}
          >
            {session.session_type}
          </span>
          <span className="rounded-lg border border-[#1E293B] bg-[#0B1120] px-2.5 py-0.5 text-xs text-[#94A3B8]">
            {session.group_number === "ALL"
              ? "الجميع"
              : `Groupe ${session.group_number}`}
          </span>
        </div>

        {isCancelled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-xs font-bold text-rose-300">
            <AlertOctagon className="h-3.5 w-3.5" />
            حصة ملغاة
          </span>
        )}

        {isRescheduled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">
            <RefreshCw className="h-3.5 w-3.5" />
            تم التعديل
          </span>
        )}
      </div>

      <h3
        className={`text-base font-bold ${
          isCancelled
            ? "text-rose-200/75 line-through decoration-rose-400/70"
            : "text-[#F1F5F9]"
        }`}
      >
        {session.subject}
      </h3>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#94A3B8]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#06B6D4]" />
          <span dir="ltr">
            {session.start_time} - {session.end_time}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#06B6D4]" />
          {session.room}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-[#06B6D4]" />
          {session.professor}
        </span>
      </div>

      {session.status_note && (isCancelled || isRescheduled) && (
        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-xs ${
            isCancelled
              ? "border-rose-500/30 bg-rose-500/10 text-rose-200"
              : "border-amber-500/30 bg-amber-500/10 text-amber-200"
          }`}
        >
          {session.status_note}
        </div>
      )}

      {!isCancelled && (
        <div className="mt-3 flex justify-end border-t border-[#1E293B]/70 pt-2.5">
          <Link
            href={`/map?room=${encodeURIComponent(session.room)}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3 py-1.5 text-xs font-semibold text-[#06B6D4] transition hover:bg-[#06B6D4]/20"
          >
            <Navigation className="h-3.5 w-3.5" />
            أرشدني إلى القاعة
          </Link>
        </div>
      )}
    </div>
  );
}
