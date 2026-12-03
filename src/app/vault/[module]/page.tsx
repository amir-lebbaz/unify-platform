"use client";

import React, { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  MapPin,
  Plus,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLiveAcademicData } from "@/hooks/useLiveAcademicData";
import { supabase } from "@/lib/supabase";
import {
  inferModuleCode,
  MODULE_MAP,
  type ModuleCode,
  type VaultTab,
} from "@/lib/l2ddModules";
import { L2DD_DAYS } from "@/lib/roomRadar";
import type { VaultResource } from "@/types/unify";

export default function VaultModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module: rawModule } = use(params);
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab") as VaultTab | null;

  const modCode: ModuleCode =
    rawModule in MODULE_MAP ? (rawModule as ModuleCode) : "algo";
  const mod = MODULE_MAP[modCode];

  const { user, profile } = useAuth();
  const { timetables } = useLiveAcademicData();

  const [activeTab, setActiveTab] = useState<VaultTab>(
    initialTabParam && (["Cours", "TD", "TP"] as VaultTab[]).includes(initialTabParam)
      ? initialTabParam
      : "Cours"
  );

  const [checkedChapters, setCheckedChapters] = useState<string[]>([]);
  const [personalNotes, setPersonalNotes] = useState("");
  const [resources, setResources] = useState<VaultResource[]>([]);
  const [loadingRes, setLoadingRes] = useState(true);

  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resNotes, setResNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Safeguard 2: Read localStorage strictly inside useEffect
  useEffect(() => {
    try {
      const rawChecks = localStorage.getItem(
        `unify_vault_check_${modCode}_${activeTab}`
      );
      setCheckedChapters(rawChecks ? (JSON.parse(rawChecks) as string[]) : []);
    } catch {
      setCheckedChapters([]);
    }

    try {
      const rawNotes = localStorage.getItem(
        `unify_vault_notes_${modCode}_${activeTab}`
      );
      setPersonalNotes(rawNotes ?? "");
    } catch {
      setPersonalNotes("");
    }
  }, [modCode, activeTab]);

  const fetchResources = useCallback(async () => {
    setLoadingRes(true);
    const { data, error } = await supabase
      .from("vault_resources")
      .select("*")
      .eq("module_code", modCode)
      .order("is_official", { ascending: false })
      .order("created_at", { ascending: false });

    if (!error && data) {
      setResources(data as VaultResource[]);
    }
    setLoadingRes(false);
  }, [modCode]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const moduleSessions = useMemo(() => {
    const grp = profile?.group_number ?? "1";
    return timetables.filter((s) => {
      const code = inferModuleCode(s.module_code, s.subject);
      if (code !== modCode) return false;
      if (profile?.role === "professor") return true;
      return s.group_number === "ALL" || s.group_number === grp;
    });
  }, [timetables, modCode, profile]);

  const hasComponent = mod.components.includes(activeTab);
  const chapters = mod.chapters[activeTab] ?? [];
  const tabProgress =
    chapters.length > 0
      ? Math.round((checkedChapters.length / chapters.length) * 100)
      : 0;

  const filteredResources = useMemo(
    () =>
      resources.filter(
        (r) =>
          r.component_type === activeTab ||
          (activeTab === "Cours" && r.component_type === "Exam")
      ),
    [resources, activeTab]
  );

  const toggleChapter = (chapter: string) => {
    const next = checkedChapters.includes(chapter)
      ? checkedChapters.filter((c) => c !== chapter)
      : [...checkedChapters, chapter];
    setCheckedChapters(next);
    try {
      localStorage.setItem(
        `unify_vault_check_${modCode}_${activeTab}`,
        JSON.stringify(next)
      );
    } catch {}
  };

  const handleNotesChange = (val: string) => {
    setPersonalNotes(val);
    try {
      localStorage.setItem(`unify_vault_notes_${modCode}_${activeTab}`, val);
    } catch {}
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !resTitle.trim()) return;
    setSubmitting(true);

    const { data, error } = await supabase
      .from("vault_resources")
      .insert({
        module_code: modCode,
        component_type: activeTab,
        title: resTitle.trim(),
        resource_url: resUrl.trim() || null,
        notes: resNotes.trim() || null,
        author_id: user.id,
        author_name: profile?.full_name ?? "طالب جامعي",
        is_official: false,
      })
      .select("*")
      .single();

    setSubmitting(false);
    if (!error && data) {
      setResources((prev) => [data as VaultResource, ...prev]);
      setResTitle("");
      setResUrl("");
      setResNotes("");
    }
  };

  const handleDeleteResource = async (id: string) => {
    const { error } = await supabase
      .from("vault_resources")
      .delete()
      .eq("id", id);
    if (!error) {
      setResources((prev) => prev.filter((r) => r.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/vault"
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] px-4 py-1.5 text-[13px] font-semibold text-[var(--text-primary)] hover:border-[var(--primary)]"
        >
          <ArrowRight className="h-4 w-4 text-[var(--primary)]" />
          كل المواد (Vault)
        </Link>
      </div>

      {/* Module Header */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {mod.components.map((c) => (
                <span
                  key={c}
                  className="rounded-full bg-[var(--primary-light)] px-2.5 py-0.5 text-[13px] font-semibold text-[var(--primary)]"
                >
                  {c}
                </span>
              ))}
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">{mod.name}</h1>
            <p className="mt-1 text-[15px] text-[var(--text-secondary)]">{mod.arabicName}</p>
          </div>
        </div>

        {/* Weekly Sessions Strip for Student's Group */}
        {moduleSessions.length > 0 && (
          <div className="mt-5 grid gap-2.5 border-t border-[var(--border)] pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {moduleSessions.map((s) => {
              const dayLabel =
                L2DD_DAYS.find((d) => d.key === s.day_of_week)?.label ??
                s.day_of_week;
              return (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/70 px-3.5 py-2.5 text-[13px]"
                >
                  <div>
                    <div className="font-bold text-[var(--text-primary)]">
                      {s.session_type} · {dayLabel}
                    </div>
                    <div className="tabular-nums mt-0.5 flex items-center gap-2 text-[var(--text-secondary)]">
                      <Clock className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span dir="ltr">{s.start_time}</span>
                      <span>·</span>
                      <MapPin className="h-3.5 w-3.5 text-[var(--primary)]" />
                      <span>{s.room}</span>
                    </div>
                  </div>
                  <Link
                    href={`/map?room=${encodeURIComponent(s.room)}`}
                    className="rounded-full bg-[var(--surface)] shadow-[var(--card-shadow)] p-2 text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white"
                    title="أرشدني للقاعة"
                  >
                    <ArrowUpLeft className="h-4 w-4" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cours / TD / TP Tabs */}
      <div className="flex gap-2">
        {(["Cours", "TD", "TP"] as VaultTab[]).map((tab) => {
          const supported = mod.components.includes(tab);
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-full border px-5 py-2 text-[14px] font-bold transition ${
                activeTab === tab
                  ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                  : supported
                    ? "border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] text-[var(--text-primary)] hover:border-[var(--primary)]"
                    : "border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)]/50 text-[var(--text-secondary)]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {!hasComponent ? (
        <div className="rounded-[20px] border border-[var(--warning)]/40 bg-[var(--surface)] shadow-[var(--card-shadow)] p-8 text-center">
          <p className="text-[16px] font-bold text-[var(--warning)]">
            لا توجد حصص {activeTab} مبرمجة لمقياس {mod.name}
          </p>
          <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
            المكونات الرسمية لهذا المقياس هي: {mod.components.join(" + ")}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Official Chapters Checklist + Personal Notes */}
          <div className="space-y-6 lg:col-span-6">
            <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
                  برنامج {activeTab} الرسمي
                </h2>
                <span className="tabular-nums text-[13px] font-bold text-[var(--primary)]">
                  {tabProgress}%
                </span>
              </div>

              <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--primary-light)]">
                <div
                  className="h-full rounded-full bg-[var(--primary)] transition-all"
                  style={{ width: `${tabProgress}%` }}
                />
              </div>

              <div className="divide-y divide-[var(--border)]">
                {chapters.map((ch) => {
                  const done = checkedChapters.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => toggleChapter(ch)}
                      className="flex w-full items-center gap-3 py-3 text-right transition hover:bg-[var(--primary-light)]/40"
                    >
                      {done ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--primary)]" />
                      ) : (
                        <Circle className="h-5 w-5 shrink-0 text-[var(--text-secondary)]" />
                      )}
                      <span
                        className={`text-[14px] ${
                          done
                            ? "text-[var(--text-secondary)] line-through"
                            : "font-medium text-[var(--text-primary)]"
                        }`}
                      >
                        {ch}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Personal Auto-Saving Notes */}
            <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
              <h2 className="mb-2 text-[16px] font-bold text-[var(--text-primary)]">
                ملاحظاتي الخاصة ({activeTab})
              </h2>
              <p className="mb-3 text-[13px] text-[var(--text-secondary)]">
                تُحفظ تلقائياً في متصفحك للمراجعة السريعة
              </p>
              <textarea
                rows={4}
                value={personalNotes}
                onChange={(e) => handleNotesChange(e.target.value)}
                placeholder="اكتب تلخيصاً أو نقاطاً مهمة للامتحان..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] p-3 text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70/50 focus:border-[var(--primary)] focus:outline-none"
              />
            </section>
          </div>

          {/* Right: Vault Resources + Inline Add Form */}
          <div className="space-y-6 lg:col-span-6">
            <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] shadow-[var(--card-shadow)] p-5">
              <h2 className="mb-4 flex items-center gap-2 text-[16px] font-bold text-[var(--text-primary)]">
                <BookOpen className="h-4 w-4 text-[var(--primary)]" />
                ملفات ومراجع {activeTab}
              </h2>

              {loadingRes ? (
                <div className="h-28 animate-pulse rounded-xl bg-[var(--primary-light)]" />
              ) : filteredResources.length === 0 ? (
                <p className="rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/50 p-5 text-center text-[14px] text-[var(--text-secondary)]">
                  لا توجد روابط مضافة لهذا القسم بعد. كن أول من يشارك ملخصاً!
                </p>
              ) : (
                <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--primary-light)]/40">
                  {filteredResources.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-start justify-between gap-3 p-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {r.is_official && (
                            <span className="rounded-full bg-[var(--primary)] px-2.5 py-0.5 text-[11px] font-bold text-white">
                              أستاذ مقياس ✓
                            </span>
                          )}
                          <span className="text-[13px] text-[var(--text-secondary)]">
                            {r.author_name || "مساهمة"}
                          </span>
                        </div>
                        <h3 className="mt-1 text-[15px] font-bold text-[var(--text-primary)]">
                          {r.title}
                        </h3>
                        {r.notes && (
                          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
                            {r.notes}
                          </p>
                        )}
                        {r.resource_url && /^https?:\/\//i.test(r.resource_url) && (
                          <a
                            href={r.resource_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--primary)] hover:underline"
                          >
                            <span>فتح الملف / الرابط</span>
                            <ArrowUpLeft className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>

                      {(user?.id === r.author_id ||
                        profile?.role === "professor") && (
                        <button
                          type="button"
                          onClick={() => handleDeleteResource(r.id)}
                          aria-label="حذف"
                          className="rounded-full p-1.5 text-[var(--text-secondary)] hover:text-[var(--danger)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Inline Add Resource Form */}
              <form
                onSubmit={handleAddResource}
                className="mt-5 space-y-3 border-t border-[var(--border)] pt-4"
              >
                <h3 className="text-[14px] font-bold text-[var(--warning)]">
                  + إضافة رابط أو ملخص
                </h3>
                <input
                  type="text"
                  required
                  value={resTitle}
                  onChange={(e) => setResTitle(e.target.value)}
                  placeholder={`عنوان الملف (مثال: ملخص ${activeTab} الشامل)`}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                />
                <input
                  type="url"
                  dir="ltr"
                  value={resUrl}
                  onChange={(e) => setResUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={resNotes}
                  onChange={(e) => setResNotes(e.target.value)}
                  placeholder="ملاحظة قصيرة (اختياري)"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--primary-light)] px-3 py-2 text-[14px] text-[var(--text-primary)]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary)] px-4 py-2 text-[13px] font-bold text-white transition hover:bg-[var(--primary-hover)] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {submitting ? "جاري الإضافة..." : "إضافة للخزنة"}
                </button>
              </form>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
