"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Rocket,
  ShieldCheck,
  UserCheck,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import {
  ALL_OPEN_FLAGS,
  CONTROLLABLE_PAGES,
  DEFAULT_PRE_LAUNCH_FLAGS,
  type PageKey,
  type PageVisibilityFlags,
} from "@/lib/pageVisibility";

interface PendingProfessorRequest {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export function PageVisibilityModal({
  open,
  onClose,
  flags,
  onSaveFlags,
}: {
  open: boolean;
  onClose: () => void;
  flags: PageVisibilityFlags;
  onSaveFlags: (next: PageVisibilityFlags) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"flags" | "requests">("flags");
  const [requests, setRequests] = useState<PendingProfessorRequest[]>([]);
  const [loadingReqs, setLoadingReqs] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [reqError, setReqError] = useState<string | null>(null);

  const fetchPendingRequests = useCallback(async () => {
    setLoadingReqs(true);
    setReqError(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) return;
      const res = await fetch("/api/admin/professor-requests", {
        headers: { Authorization: `Bearer ${session.access_token}` },
        cache: "no-store",
      });
      const data = await res.json();
      if (Array.isArray(data.requests)) {
        setRequests(data.requests);
      }
      if (data.error) {
        setReqError(data.error);
      }
    } catch {
      setReqError("تعذر جلب طلبات الأساتذة.");
    } finally {
      setLoadingReqs(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchPendingRequests();
    }
  }, [open, fetchPendingRequests]);

  if (!open) return null;

  const applyFlags = async (next: PageVisibilityFlags) => {
    setSaving(true);
    try {
      await onSaveFlags(next);
    } finally {
      setSaving(false);
    }
  };

  const toggleOne = (key: PageKey) => {
    applyFlags({ ...flags, [key]: !flags[key] });
  };

  const handleDecision = async (
    userId: string,
    decision: "approve" | "reject"
  ) => {
    setActingId(userId);
    setReqError(null);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) return;
      const res = await fetch("/api/admin/professor-requests", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ userId, decision }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReqError(data.error ?? "تعذر تنفيذ القرار.");
        return;
      }
      setRequests((prev) => prev.filter((r) => r.id !== userId));
    } catch {
      setReqError("حدث خطأ أثناء الاتصال بالخادم.");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--text-primary)] shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--danger-soft)] text-[var(--danger)]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-[16px] font-bold">لوحة الإدارة (Admin)</h2>
              <p className="text-[12px] text-[var(--text-secondary)]">
                التحكم في ظهور الصفحات والموافقة على حسابات الأساتذة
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

        {/* Admin Section Tabs */}
        <div className="mb-4 grid grid-cols-2 gap-2 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-1">
          <button
            type="button"
            onClick={() => setTab("flags")}
            className={`rounded-xl py-2 text-[12px] font-bold transition ${
              tab === "flags"
                ? "bg-[var(--primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            التحكم في الصفحات
          </button>
          <button
            type="button"
            onClick={() => setTab("requests")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-[12px] font-bold transition ${
              tab === "requests"
                ? "bg-[var(--primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>طلبات حسابات الأساتذة</span>
            {requests.length > 0 && (
              <span
                className={`tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                  tab === "requests"
                    ? "bg-white/20 text-white"
                    : "bg-[var(--warning-soft)] text-[var(--warning)]"
                }`}
              >
                {requests.length}
              </span>
            )}
          </button>
        </div>

        {tab === "flags" ? (
          <>
            {/* Quick Master Buttons */}
            <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => applyFlags(ALL_OPEN_FLAGS)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[24px] bg-[var(--primary)] px-4 py-2.5 text-[12px] font-bold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>إطلاق المنصة بالكامل للجميع 🚀</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => applyFlags(DEFAULT_PRE_LAUNCH_FLAGS)}
                className="inline-flex items-center justify-center gap-1.5 rounded-[24px] border border-[var(--border)] bg-[var(--warning-soft)] px-4 py-2.5 text-[12px] font-bold text-[var(--warning)] transition hover:opacity-90 disabled:opacity-60"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>تفعيل وضع ما قبل العرض 🔒</span>
              </button>
            </div>

            {/* Per-Page Toggles */}
            <div className="divide-y divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--background)]">
              {CONTROLLABLE_PAGES.map((item) => {
                const visible = flags[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 px-4 py-3"
                  >
                    <div>
                      <div className="text-[13px] font-bold text-[var(--text-primary)]">
                        {item.label}
                      </div>
                      <div
                        dir="ltr"
                        className="text-right font-mono text-[11px] text-[var(--text-secondary)]"
                      >
                        {item.route}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => toggleOne(item.key)}
                      className={`inline-flex items-center gap-1.5 rounded-[24px] border px-3 py-1.5 text-[11px] font-bold transition ${
                        visible
                          ? "border-[var(--success)]/40 bg-[var(--success-soft)] text-[var(--success)]"
                          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                      }`}
                    >
                      {visible ? (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          <span>ظاهر للطلبة</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          <span>مخفي عن الطلبة</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {reqError && (
              <div className="rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-[12px] text-[var(--danger)]">
                {reqError}
              </div>
            )}

            {loadingReqs ? (
              <div className="flex items-center justify-center gap-2 py-8 text-[13px] text-[var(--text-secondary)]">
                <Loader2 className="h-4 w-4 animate-spin text-[var(--primary)]" />
                <span>جاري تحميل الطلبات...</span>
              </div>
            ) : requests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--background)] px-4 py-8 text-center text-[13px] text-[var(--text-secondary)]">
                لا توجد طلبات أساتذة معلقة حالياً.
              </div>
            ) : (
              <div className="max-h-[320px] space-y-2 overflow-y-auto">
                {requests.map((reqItem) => {
                  const busy = actingId === reqItem.id;
                  return (
                    <div
                      key={reqItem.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-3.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-bold text-[var(--text-primary)]">
                          {reqItem.full_name}
                        </div>
                        <div
                          dir="ltr"
                          className="truncate text-right font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {reqItem.email}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDecision(reqItem.id, "approve")}
                          className="inline-flex items-center gap-1 rounded-[24px] bg-[var(--success)] px-3 py-1.5 text-[11px] font-bold text-white transition hover:opacity-90 disabled:opacity-60"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>موافقة (تفعيل كأستاذ) ✓</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDecision(reqItem.id, "reject")}
                          className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--danger)] transition hover:opacity-90 disabled:opacity-60"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>رفض ✕</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
