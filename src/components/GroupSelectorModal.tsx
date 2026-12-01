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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#131B1E]/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border border-[rgba(234,239,237,0.12)] bg-[#1A2428] p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#212E33] text-[#76A87E]">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#EAEFED]">
              مرحباً <span dir="ltr">{profile.full_name}</span>
            </h2>
            <p className="text-[13px] text-[#8F9FA3]">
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
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-4 transition ${
                  active
                    ? "border-[#76A87E] bg-[#212E33] text-[#EAEFED]"
                    : "border-[rgba(234,239,237,0.08)] bg-[#131B1E] text-[#8F9FA3] hover:border-[rgba(234,239,237,0.16)]"
                }`}
              >
                <span className="tabular-nums text-lg font-bold">
                  فوج {grp}
                </span>
                <span className="text-[13px] opacity-80">Groupe {grp}</span>
                {active && (
                  <CheckCircle2 className="mt-1 h-4 w-4 text-[#76A87E]" />
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mb-3 rounded-xl border border-[rgba(212,122,122,0.35)] bg-[#D47A7A]/10 px-3 py-2 text-[13px] text-[#D47A7A]">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#76A87E] px-4 py-3 text-[14px] font-bold text-[#0F1714] transition hover:bg-[#88B890] disabled:opacity-60"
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
