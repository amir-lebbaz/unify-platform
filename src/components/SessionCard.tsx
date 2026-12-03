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
    ? "border-[#FECACA] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]"
    : isRescheduled
      ? "border-[#FDE68A] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)]"
      : "border-[#DCE6F2] bg-white shadow-[0_4px_20px_-4px_rgba(15,35,66,0.06)] hover:border-[#DCE6F2]";

  const typeBadge =
    session.session_type === "Cours"
      ? "bg-[#DBEAFE] text-[#2563EB] border-[rgba(143,178,196,0.28)]"
      : session.session_type === "TD" || session.session_type === "Rattrapage"
        ? "bg-[#FEF3C7] text-[#D97706] border-[rgba(214,180,126,0.28)]"
        : "bg-[#DBEAFE] text-[#2563EB] border-[rgba(118,168,126,0.28)]";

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
          <span className="tabular-nums rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-2.5 py-0.5 text-[13px] text-[#5B6E85]">
            {session.group_number === "ALL"
              ? "الجميع"
              : `فوج ${session.group_number}`}
          </span>
        </div>

        {isCancelled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#FECACA] bg-[#FEE2E2] px-2.5 py-0.5 text-[13px] font-bold text-[#DC2626]">
            <AlertOctagon className="h-3.5 w-3.5" />
            حصة ملغاة
          </span>
        )}

        {isRescheduled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-2.5 py-0.5 text-[13px] font-bold text-[#D97706]">
            <RefreshCw className="h-3.5 w-3.5" />
            تم التعديل
          </span>
        )}
      </div>

      <Link
        href={`/vault/${modCode}?tab=${encodeURIComponent(vaultTab)}`}
        className={`text-[16px] font-bold leading-snug transition hover:text-[#2563EB] ${
          isCancelled
            ? "text-[#5B6E85] line-through decoration-[#DC2626]"
            : "text-[#0F2342]"
        }`}
      >
        {session.subject}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#5B6E85]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[#2563EB]" />
          <span dir="ltr" className="tabular-nums text-[#0F2342]">
            {session.start_time} - {session.end_time}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#2563EB]" />
          <span>{session.room}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-[#5B6E85]" />
          <span>{session.professor}</span>
        </span>
      </div>

      {session.status_note && (isCancelled || isRescheduled) && (
        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-[13px] ${
            isCancelled
              ? "border-[rgba(212,122,122,0.28)] bg-[#FEE2E2]/70 text-[#0F2342]"
              : "border-[rgba(214,180,126,0.28)] bg-[#FEF3C7]/70 text-[#0F2342]"
          }`}
        >
          {session.status_note}
        </div>
      )}

      {!isCancelled && (
        <div className="mt-auto pt-3.5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DCE6F2] pt-2.5">
            <Link
              href={`/vault/${modCode}?tab=${encodeURIComponent(vaultTab)}`}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#2563EB] hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>خزنة المادة</span>
            </Link>

            <Link
              href={`/map?room=${encodeURIComponent(session.room)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE6F2] bg-[#EBF1F8] px-3.5 py-1.5 text-[13px] font-semibold text-[#2563EB] transition hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white"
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
