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
    ? "border-[var(--danger)]/40 bg-[var(--surface)] shadow-[var(--card-shadow)]"
    : isRescheduled
      ? "border-[var(--warning)]/40 bg-[var(--surface)] shadow-[var(--card-shadow)]"
      : "border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] hover:border-[var(--border)]";

  const typeBadge =
    session.session_type === "Cours"
      ? "bg-[var(--primary-light)] text-[var(--primary)] border-[rgba(143,178,196,0.28)]"
      : session.session_type === "TD" || session.session_type === "Rattrapage"
        ? "bg-[var(--warning-soft)] text-[var(--warning)] border-[rgba(214,180,126,0.28)]"
        : "bg-[var(--primary-light)] text-[var(--primary)] border-[rgba(118,168,126,0.28)]";

  const modCode = inferModuleCode(session.module_code, session.subject);
  const vaultTab =
    session.session_type === "Rattrapage" ? "Cours" : session.session_type;

  return (
    <div className={`flex flex-col rounded-[20px] border p-4 transition ${cardStyle}`}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[13px] font-bold ${typeBadge}`}
          >
            {session.session_type}
          </span>
          <span className="tabular-nums rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-2.5 py-0.5 text-[13px] text-[var(--text-secondary)]">
            {session.group_number === "ALL"
              ? "الجميع"
              : `فوج ${session.group_number}`}
          </span>
        </div>

        {isCancelled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-2.5 py-0.5 text-[13px] font-bold text-[var(--danger)]">
            <AlertOctagon className="h-3.5 w-3.5" />
            حصة ملغاة
          </span>
        )}

        {isRescheduled && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-2.5 py-0.5 text-[13px] font-bold text-[var(--warning)]">
            <RefreshCw className="h-3.5 w-3.5" />
            تم التعديل
          </span>
        )}
      </div>

      <Link
        href={`/vault/${modCode}?tab=${encodeURIComponent(vaultTab)}`}
        className={`text-[16px] font-bold leading-snug transition hover:text-[var(--primary)] ${
          isCancelled
            ? "text-[var(--text-secondary)] line-through decoration-[var(--danger)]"
            : "text-[var(--text-primary)]"
        }`}
      >
        {session.subject}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[var(--text-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-[var(--primary)]" />
          <span dir="ltr" className="tabular-nums text-[var(--text-primary)]">
            {session.start_time} - {session.end_time}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" />
          <span>{session.room}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
          <span>{session.professor}</span>
        </span>
      </div>

      {session.status_note && (isCancelled || isRescheduled) && (
        <div
          className={`mt-3 rounded-xl border px-3 py-2 text-[13px] ${
            isCancelled
              ? "border-[rgba(212,122,122,0.28)] bg-[var(--danger-soft)] text-[var(--text-primary)]"
              : "border-[rgba(214,180,126,0.28)] bg-[var(--warning-soft)] text-[var(--text-primary)]"
          }`}
        >
          {session.status_note}
        </div>
      )}

      {!isCancelled && (
        <div className="mt-auto pt-3.5 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
            <Link
              href={`/vault/${modCode}?tab=${encodeURIComponent(vaultTab)}`}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>خزنة المادة</span>
            </Link>

            <Link
              href={`/map?room=${encodeURIComponent(session.room)}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[13px] font-semibold text-[var(--primary)] transition hover:border-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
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
