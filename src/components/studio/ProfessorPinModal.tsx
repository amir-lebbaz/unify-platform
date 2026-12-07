"use client";

import React, { useState } from "react";
import { Loader2, Lock, X } from "lucide-react";

export function ProfessorPinModal({
  open,
  onClose,
  onUnlocked,
}: {
  open: boolean;
  onClose: () => void;
  onUnlocked: () => void;
}) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/projects/professor-auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "رمز غير صحيح");
        return;
      }
      setPin("");
      onUnlocked();
      onClose();
    } catch {
      setError("تعذر التحقق من الرمز.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--text-primary)] shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)]">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-[16px] font-bold">لوحة الأستاذ</h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                أدخل رمز الأستاذ
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-full p-1 text-[var(--text-secondary)] hover:bg-[var(--primary-light)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            required
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setError(null);
            }}
            placeholder="••••"
            dir="ltr"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-2.5 text-center font-mono text-[18px] tracking-widest text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
          />

          {error && (
            <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-center text-[12px] font-semibold text-[var(--danger)]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !pin.trim()}
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-[24px] bg-[var(--primary)] text-[13px] font-bold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <span>فتح لوحة الأستاذ</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
