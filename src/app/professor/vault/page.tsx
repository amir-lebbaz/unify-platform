"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpLeft, BookOpen, Loader2, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { L2DD_MODULES, MODULE_MAP, type ModuleCode } from "@/lib/l2ddModules";
import { ProfessorNav } from "@/components/ProfessorNav";
import type { VaultComponentType, VaultResource } from "@/types/unify";

export default function ProfessorVaultPage() {
  const { user, profile } = useAuth();

  const [moduleCode, setModuleCode] = useState<ModuleCode>("algo");
  const [componentType, setComponentType] =
    useState<VaultComponentType>("Cours");
  const [title, setTitle] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [officialResources, setOfficialResources] = useState<VaultResource[]>(
    []
  );

  const fetchOfficial = useCallback(async () => {
    const { data } = await supabase
      .from("vault_resources")
      .select("*")
      .eq("is_official", true)
      .order("created_at", { ascending: false });
    if (data) setOfficialResources(data as VaultResource[]);
  }, []);

  useEffect(() => {
    fetchOfficial();
  }, [fetchOfficial]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !title.trim()) return;
    setSubmitting(true);

    const { data, error } = await supabase
      .from("vault_resources")
      .insert({
        module_code: moduleCode,
        component_type: componentType,
        title: title.trim(),
        resource_url: resourceUrl.trim() || null,
        notes: notes.trim() || null,
        author_id: user.id,
        author_name: profile.full_name,
        is_official: true,
      })
      .select("*")
      .single();

    setSubmitting(false);
    if (error) {
      setToast("تعذر النشر: " + error.message);
      return;
    }

    if (data) {
      setOfficialResources((prev) => [data as VaultResource, ...prev]);
    }
    setTitle("");
    setResourceUrl("");
    setNotes("");
    setToast("تم نشر المورد الرسمي في خزنة المادة ✓");
    setTimeout(() => setToast(null), 4500);
  };

  const handleDelete = async (id: string) => {
    await supabase.from("vault_resources").delete().eq("id", id);
    setOfficialResources((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-6">
      <ProfessorNav />

      {toast && (
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--primary-light)] px-4 py-3 text-[14px] font-medium text-[var(--primary)]">
          {toast}
        </div>
      )}

      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <h2 className="mb-4 flex items-center gap-2 text-[17px] font-bold text-[var(--text-primary)]">
          <BookOpen className="h-5 w-5 text-[var(--primary)]" />
          نشر مورد رسمي في خزنة المواد (أستاذ مقياس ✓)
        </h2>

        <form onSubmit={handlePublish} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]">
                المقياس
              </label>
              <select
                value={moduleCode}
                onChange={(e) => setModuleCode(e.target.value as ModuleCode)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              >
                {L2DD_MODULES.map((m) => (
                  <option key={m.code} value={m.code}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-[13px] font-medium text-[var(--text-secondary)]">
                القسم
              </label>
              <select
                value={componentType}
                onChange={(e) =>
                  setComponentType(e.target.value as VaultComponentType)
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
              >
                <option value="Cours">Cours</option>
                <option value="TD">TD</option>
                <option value="TP">TP</option>
                <option value="Exam">Exam</option>
              </select>
            </div>
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان الدرس / السلسلة (مثال: Chapitre 3 — Arbres Binaires PDF)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
          />

          <input
            type="url"
            dir="ltr"
            value={resourceUrl}
            onChange={(e) => setResourceUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
          />

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="ملاحظات للطلبة (اختياري)"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2.5 text-[14px] text-[var(--text-primary)]"
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-[14px] font-bold text-white disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            نشر كمورد رسمي ✓
          </button>
        </form>
      </section>

      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <h3 className="tabular-nums mb-3 text-[16px] font-bold text-[var(--text-primary)]">
          الموارد الرسمية المنشورة ({officialResources.length})
        </h3>
        {officialResources.length === 0 ? (
          <p className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-4 text-center text-[13px] text-[var(--text-secondary)]">
            لا توجد موارد رسمية منشورة بعد.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/40">
            {officialResources.map((r) => (
              <div
                key={r.id}
                className="flex items-start justify-between gap-3 p-4"
              >
                <div>
                  <div className="flex items-center gap-2 text-[13px]">
                    <span className="rounded-full bg-[var(--primary)] px-2.5 py-0.5 font-bold text-white">
                      {MODULE_MAP[r.module_code as ModuleCode]?.name ??
                        r.module_code}
                    </span>
                    <span className="rounded-full bg-[var(--surface)] shadow-[var(--card-shadow)] px-2.5 py-0.5 text-[var(--primary)]">
                      {r.component_type}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-[15px] font-bold text-[var(--text-primary)]">
                    {r.title}
                  </h4>
                  {r.resource_url && (
                    <a
                      href={r.resource_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1 text-[13px] text-[var(--primary)] hover:underline"
                    >
                      <span>فتح الرابط</span>
                      <ArrowUpLeft className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-2 text-[var(--text-secondary)] hover:text-[var(--danger)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
