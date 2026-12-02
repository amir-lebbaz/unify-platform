"use client";

import React from "react";
import Link from "next/link";
import {
  AlertOctagon,
  ArrowUpLeft,
  BookOpen,
  Clock,
  MapPin,
  RefreshCw,
  User,
} from "lucide-react";
import { inferModuleCode } from "@/lib/l2ddModules";
import type { TimetableSession } from "@/types/unify";

export function SessionCard({ session }: { session: TimetableSession }) {
  const isCancelled = session.status === "CANCELLED";
  const isRescheduled = session.status === "RESCHEDULED";

  const cardStyle = isCancelled
    ? "border-[rgba(212,122,122,0.3)] bg-[#1A2428]"
    : isRescheduled
      ? "border-[rgba(214,180,126,0.3)] bg-[#1A2428]"
      : "border-[rgba(234,239,237,0.08)] bg-[#1A2428] hover:border-[rgba(234,239,237,0.16)]";

  const typeBadge =
    session.session_type === "Cours"
      ? "bg-[#8FB2C4]/15 text-[#8FB2C4] border-[rgba(143,178,196,0.28)]"
      : session.session_type === "TD" || session.session_type === "Rattrapage"
        ? "bg-[#D6B47E]/15 text-[#D6B47E] border-[rgba(214,180,126,0.28)]"
        : "bg-[#76A87E]/15 text-[#76A87E] border-[rgba(118,168,126,0.28)]";

  const modCode = inferModuleCode(session.module_code, session.subject);
  const vaultTab =
    session.session_type === "Rattrapage" ? "Cours" : session.session_type;

  return (
    <div className={`flex flex-col rounded-2xl border p-4 transition ${cardStyle}`}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[13px] font-bold ${typeBadge}`}
          >
            {session.session_type}
          </span>
          <span className="tabular-nums rounded-full border border-[rgba(234,239,237,0.08)] bg-[#212E33] px-2.5 py-0.5 text-[13px] text-[#8F9FA3]">
            {session.group_number === "ALL"
              ? "الجميع"
              : `فوج ${session.group_number}`}
          </span>
        </div>

        {isCancelled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(212,122,122,0.35)] bg-[#D47A7A]/15 px-2.5 py-0.5 text-[13px] font-bold text-[#D47A7A]">
            <AlertOctagon className="h-3.5 w-3.5" />
            حصة ملغاة
          </span>
        )}

        {isRescheduled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[rgba(214,180,126,0.35)] bg-[#D6B47E]/15 px-2.5 py-0.5 text-[13px] font-bold text-[#D6B47E]">
            <RefreshCw className="h-3.5 w-3.5" />
            تم التعديل
          </span>
        )}
      </div>

      <Link
        href={`/vault/${modCode}?tab=${encodeURIComponent(vaultTab)}`}
        className={`text-[16px] font-bold leading-snug transition hover:text-[#76A87E] ${
          isCancelled
            ? "text-[#8F9FA3] line-through decoration-[#D47A7A]"
            : "text-[#EAEFED]"
        }`}
      >
        {session.subject}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#8F9FA3]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#8FB2C4]" />
          <span dir="ltr" className="tabular-nums text-[#EAEFED]">
            {session.start_time} - {session.end_time}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#76A87E]" />
          <span>{session.room}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-[#8F9FA3]" />
          <span>{session.professor}</span>
        </span>
      </div>

      {session.status_note && (isCancelled || isRescheduled) && (
        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-[13px] ${
            isCancelled
              ? "border-[rgba(212,122,122,0.28)] bg-[#D47A7A]/10 text-[#EAEFED]"
              : "border-[rgba(214,180,126,0.28)] bg-[#D6B47E]/10 text-[#EAEFED]"
          }`}
        >
          {session.status_note}
        </div>
      )}

      {!isCancelled && (
        <div className="mt-auto pt-3.5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[rgba(234,239,237,0.08)] pt-2.5">
            <Link
              href={`/vault/${modCode}?tab=${encodeURIComponent(vaultTab)}`}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#8FB2C4] hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>خزنة المادة</span>
            </Link>

            <Link
              href={`/map?room=${encodeURIComponent(session.room)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgba(234,239,237,0.1)] bg-[#212E33] px-3.5 py-1.5 text-[13px] font-semibold text-[#76A87E] transition hover:border-[#76A87E] hover:bg-[#76A87E] hover:text-[#0F1714]"
            >
              <span>أرشدني للقاعة</span>
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
