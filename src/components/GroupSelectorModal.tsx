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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2342]/45 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-[#DCE6F2] bg-white p-6 shadow-[0_12px_36px_-8px_rgba(15,35,66,0.18)]">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DCE6F2] bg-[#F3F7FB]">
            <UnexusLogo variant="icon" size="sm" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#0F2342]">
              مرحباً <span dir="ltr">{profile.full_name}</span> في Unexus
            </h2>
            <p className="text-[13px] text-[#5B6E85]">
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
                    ? "border-[#2563EB] bg-[#DBEAFE]/60 text-[#0F2342]"
                    : "border-[#DCE6F2] bg-[#F3F7FB] text-[#5B6E85] hover:border-[#BFD0E6]"
                }`}
              >
                <span className="tabular-nums text-lg font-bold">
                  فوج {grp}
                </span>
                <span className="text-[13px] opacity-80">Groupe {grp}</span>
                {active && (
                  <CheckCircle2 className="mt-1 h-4 w-4 text-[#2563EB]" />
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mb-3 rounded-xl border border-[#FECACA] bg-[#FEE2E2] px-3 py-2 text-[13px] text-[#DC2626]">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] py-3 text-[14px] font-bold text-white transition hover:bg-[#1D4ED8] disabled:opacity-60"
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
