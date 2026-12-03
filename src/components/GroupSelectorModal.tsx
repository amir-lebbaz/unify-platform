"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { UnexusLogo } from "@/components/UnexusLogo";
import type { GroupNumber } from "@/types/unify";

export function GroupSelectorModal() {
  const { profile, updateGroup } = useAuth();
  const [selected, setSelected] = useState<GroupNumber>("1");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!profile || profile.role !== "student" || profile.group_number !== null) {
    return null;
  }

  const handleConfirm = async () => {
    setSaving(true);
    setError(null);
    const res = await updateGroup(selected);
    if (res.error) {
      setError(res.error);
    }
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07245F]/55 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--card-shadow)]">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)]">
            <UnexusLogo variant="icon" size="sm" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              مرحباً <span dir="ltr">{profile.full_name}</span> في Unexus
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)]">
              اختر فوجك الدراسي (L2DD) لتخصيص جدولك وخزنة المواد
            </p>
          </div>
        </div>

        <div className="my-5 grid grid-cols-2 gap-3">
          {(["1", "2", "3", "4"] as GroupNumber[]).map((grp) => {
            const active = selected === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => setSelected(grp)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-4 transition ${
                  active
                    ? "border-[var(--primary)] bg-[var(--primary-light)] text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--background)] text-[var(--text-secondary)] hover:border-[var(--border)]"
                }`}
              >
                <span className="tabular-nums text-lg font-bold">
                  فوج {grp}
                </span>
                <span className="text-[13px] opacity-80">Groupe {grp}</span>
                {active && (
                  <CheckCircle2 className="mt-1 h-4 w-4 text-[var(--primary)]" />
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mb-3 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3 py-2 text-[13px] text-[var(--danger)]">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] py-3 text-[14px] font-bold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جاري الحفظ...
            </>
          ) : (
            "تأكيد الفوج والدخول"
          )}
        </button>
      </div>
    </div>
  );
}
