"use client";

import React, { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import {
  parsePredecessors,
  type RaciRole,
  type RaciValue,
  type StudioProject,
  type TaskInput,
} from "@/lib/projectScheduler";

export function NewStudioProjectModal({
  open,
  onClose,
  onCreate,
  ownerId,
  defaultGroupLabel,
}: {
  open: boolean;
  onClose: () => void;
  onCreate: (project: StudioProject) => void;
  ownerId: string;
  defaultGroupLabel?: string;
}) {
  const [title, setTitle] = useState("");
  const [groupLabel, setGroupLabel] = useState(defaultGroupLabel ?? "فوج 1");
  const [rolesRaw, setRolesRaw] = useState("PM, Dev, UI, QA");
  const [objective, setObjective] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [rows, setRows] = useState<
    { id: string; name: string; duration: string; preds: string }[]
  >([
    { id: "A", name: "تحليل المتطلبات", duration: "3", preds: "" },
    { id: "B", name: "التصميم والهيكلة", duration: "4", preds: "A" },
    { id: "C", name: "التطوير والربط", duration: "6", preds: "B" },
  ]);

  if (!open) return null;

  const addTaskRow = () => {
    const nextChar = String.fromCharCode(65 + Math.min(25, rows.length));
    setRows((prev) => [
      ...prev,
      { id: nextChar, name: `مهمة ${nextChar}`, duration: "2", preds: "" },
    ]);
  };

  const removeTaskRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim() || "مشروع طلبة L2DD";
    const parsedRoles: RaciRole[] = rolesRaw
      .split(/[,،]+/)
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 6)
      .map((code) => ({ code, label: code }));

    const roles =
      parsedRoles.length > 0
        ? parsedRoles
        : [{ code: "PM", label: "Project Manager" }];

    const tasks: TaskInput[] = rows
      .filter((r) => r.id.trim().length > 0)
      .map((r) => ({
        id: r.id.trim().toUpperCase(),
        name: r.name.trim() || r.id.trim().toUpperCase(),
        duration: Math.max(1, parseInt(r.duration, 10) || 1),
        predecessors: parsePredecessors(r.preds),
      }));

    const raci: Record<string, Record<string, RaciValue>> = {};
    for (const t of tasks) {
      raci[t.id] = {};
      roles.forEach((role, idx) => {
        if (idx === 0) raci[t.id][role.code] = "A";
        else if (idx === 1 || roles.length === 1) raci[t.id][role.code] = "R";
        else raci[t.id][role.code] = "I";
      });
      if (roles.length === 1) raci[t.id][roles[0].code] = "R";
    }

    const project: StudioProject = {
      id: `proj-${Date.now()}`,
      title: cleanTitle,
      subtitle: objective.trim() || `${groupLabel.trim() || "L2DD"} · مشروع تطبيقي`,
      badge: "خاص بالفوج",
      owner_id: ownerId,
      group_label: groupLabel.trim() || "L2DD",
      is_approved_for_peers: false,
      createdAt: new Date().toISOString(),
      tasks,
      roles,
      raci,
      scope: {
        objective:
          objective.trim() ||
          `تطوير وتسليم ${cleanTitle} وفق منهجية Gestion de Projets.`,
        deliverables: tasks.map((t) => `${t.id}: ${t.name}`),
        exclusions: ["خارج نطاق العرض الأولي للنسخة التجريبية."],
      },
      wbs: tasks.map((t, idx) => ({
        workId: `1.${idx + 1}`,
        description: t.name,
        responsible: roles[Math.min(1, roles.length - 1)].code,
        deliverable: `مخرج المهمة ${t.id}`,
        acceptanceCriteria: "اعتماد المشرف واجتياز الاختبار",
        cost: "—",
        milestone: `${t.duration} أيام`,
        risk: "تأخر التبعيات",
      })),
      dossier: {
        links: {
          demoUrl: demoUrl.trim() || undefined,
          repoUrl: repoUrl.trim() || undefined,
        },
        photos: [],
        pdfUrl: pdfUrl.trim() || undefined,
        reportMarkdown: `## المقدمة والإشكالية\n${objective.trim() || cleanTitle}\n\n## الأهداف والمنهجية\n- تنفيذ المشروع وفق منهجية Gestion de Projets.`,
      },
    };

    onCreate(project);
    onClose();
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
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 text-[var(--text-primary)] shadow-2xl sm:p-6"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div>
            <h2 className="text-[18px] font-bold">إضافة مشروع جديد للاستوديو</h2>
            <p className="text-[12px] text-[var(--text-secondary)]">
              يُحفظ المشروع كخاص افتراضياً ولا يظهر لبقية الطلبة إلا بعد موافقة الأستاذ.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="rounded-full p-1.5 text-[var(--text-secondary)] hover:bg-[var(--primary-light)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[12px] font-semibold text-[var(--text-secondary)]">
                اسم المشروع
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: نظام إدارة المكتبة الذكية"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[var(--text-secondary)]">
                الفوج / الفريق
              </label>
              <input
                type="text"
                value={groupLabel}
                onChange={(e) => setGroupLabel(e.target.value)}
                placeholder="فوج 2"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[var(--text-secondary)]">
                أدوار الفريق (مفصولة بفاصلة)
              </label>
              <input
                type="text"
                value={rolesRaw}
                onChange={(e) => setRolesRaw(e.target.value)}
                dir="ltr"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-semibold text-[var(--text-secondary)]">
                وصف مختصر / الهدف
              </label>
              <input
                type="text"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="وصف موجز لأهداف المشروع"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                رابط التجربة الحية (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                رابط GitHub (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                رابط تقرير PDF (اختياري)
              </label>
              <input
                type="url"
                dir="ltr"
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="Google Drive / PDF"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-[12px] text-[var(--text-primary)]"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[var(--text-secondary)]">
                قائمة المهام (لتوليد AON وGANTT وRACI تلقائياً)
              </span>
              <button
                type="button"
                onClick={addTaskRow}
                className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]"
              >
                <Plus className="h-3 w-3" />
                إضافة مهمة
              </button>
            </div>

            <div className="space-y-2">
              {rows.map((r, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-2"
                >
                  <input
                    type="text"
                    value={r.id}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, id: e.target.value } : item
                        )
                      )
                    }
                    placeholder="ID"
                    dir="ltr"
                    className="col-span-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-center font-mono text-[12px] text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    value={r.name}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="اسم المهمة"
                    className="col-span-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-primary)]"
                  />
                  <input
                    type="number"
                    min={1}
                    value={r.duration}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, duration: e.target.value } : item
                        )
                      )
                    }
                    dir="ltr"
                    className="col-span-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-center font-mono text-[12px] text-[var(--text-primary)]"
                  />
                  <input
                    type="text"
                    value={r.preds}
                    onChange={(e) =>
                      setRows((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, preds: e.target.value } : item
                        )
                      )
                    }
                    placeholder="A, B"
                    dir="ltr"
                    className="col-span-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-center font-mono text-[12px] text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => removeTaskRow(idx)}
                    aria-label="حذف"
                    className="col-span-1 flex justify-center text-[var(--text-secondary)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[24px] border border-[var(--border)] px-4 py-2 text-[13px] font-semibold text-[var(--text-secondary)]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-[24px] bg-[var(--primary)] px-5 py-2 text-[13px] font-bold text-white hover:bg-[var(--primary-hover)]"
            >
              توليد المخططات وحفظ المشروع
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
