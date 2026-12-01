"use client";

import React, { useState } from "react";
import { Users, CheckCircle2, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1120]/85 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#1E293B] bg-[#111827] p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#06B6D4]/15 text-[#06B6D4]">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#F1F5F9]">
              مرحباً {profile.full_name}
            </h2>
            <p className="text-xs text-[#94A3B8]">
              اختر فوجك الدراسي لـ L2 - Semester 3 لتخصيص جدولك وإشعاراتك
            </p>
          </div>
        </div>

        <div className="my-5 grid grid-cols-2 gap-3">
          {(["1", "2"] as GroupNumber[]).map((grp) => {
            const active = selected === grp;
            return (
              <button
                key={grp}
                type="button"
                onClick={() => setSelected(grp)}
                className={`flex flex-col items-center justify-center gap-2 rounded-xl border p-4 transition-all ${
                  active
                    ? "border-[#06B6D4] bg-[#06B6D4]/10 text-[#F1F5F9] shadow-[0_0_20px_rgba(6,182,212,0.15)]"
                    : "border-[#1E293B] bg-[#0B1120] text-[#94A3B8] hover:border-slate-600"
                }`}
              >
                <span className="text-lg font-bold">فوج {grp}</span>
                <span className="text-xs opacity-80">Groupe {grp}</span>
                {active && (
                  <CheckCircle2 className="h-4 w-4 text-[#06B6D4]" />
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#06B6D4] px-4 py-3 text-sm font-bold text-[#0B1120] transition hover:bg-cyan-400 disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جاري الحفظ...
            </>
          ) : (
            "تأكيد الفوج والمتابعة"
          )}
        </button>
      </div>
    </div>
  );
}
