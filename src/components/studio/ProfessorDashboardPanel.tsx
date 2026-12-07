"use client";

import React, { useMemo, useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck, Trash2 } from "lucide-react";
import {
  computeProjectSchedule,
  type StudioProject,
} from "@/lib/projectScheduler";

type FilterMode = "all" | "approved" | "hidden";

export function ProfessorDashboardPanel({
  studentProjects,
  globalPeerSharingEnabled,
  isAdmin = false,
  professorUnlocked = false,
  storageMode,
  onToggleGlobal,
  onToggleApproval,
  onSelectProject,
  onDeleteProject,
  onLock,
}: {
  studentProjects: StudioProject[];
  globalPeerSharingEnabled: boolean;
  isAdmin?: boolean;
  professorUnlocked?: boolean;
  storageMode?: "supabase" | "fallback";
  onToggleGlobal: (enabled: boolean) => void;
  onToggleApproval: (projectId: string, approved: boolean) => void;
  onSelectProject: (projectId: string) => void;
  onDeleteProject?: (projectId: string) => void;
  onLock: () => void;
}) {
  const [filter, setFilter] = useState<FilterMode>("all");

  const filtered = useMemo(() => {
    if (filter === "approved") {
      return studentProjects.filter((p) => p.is_approved_for_peers);
    }
    if (filter === "hidden") {
      return studentProjects.filter((p) => !p.is_approved_for_peers);
    }
    return studentProjects;
  }, [studentProjects, filter]);

  return (
    <section className="rounded-[20px] border border-[var(--primary)]/30 bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary)]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
                {isAdmin
                  ? `إدارة جميع مشاريع الطلبة (وضع الإدارة) (${studentProjects.length})`
                  : `لوحة الأستاذ — جميع مشاريع الطلبة (${studentProjects.length})`}
              </h2>
              {storageMode && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    storageMode === "supabase"
                      ? "bg-[var(--success-soft)] text-[var(--success)]"
                      : "bg-[var(--warning-soft)] text-[var(--warning)]"
                  }`}
                >
                  {storageMode === "supabase" ? "Supabase ✓" : "Fallback"}
                </span>
              )}
            </div>
            <p className="text-[12px] text-[var(--text-secondary)]">
              تحكم في اعتماد المشاريع وإظهارها لبقية الطلبة أو حذفها
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleGlobal(!globalPeerSharingEnabled)}
            className={`inline-flex items-center gap-2 rounded-[24px] border px-3.5 py-1.5 text-[12px] font-bold transition ${
              globalPeerSharingEnabled
                ? "border-[var(--success)] bg-[var(--success-soft)] text-[var(--success)]"
                : "border-[var(--border)] bg-[var(--background)] text-[var(--text-secondary)]"
            }`}
          >
            <span>
              السماح للطلبة بمشاهدة المشاريع المعتمدة:{" "}
              {globalPeerSharingEnabled ? "مُفعّل" : "مُعطّل"}
            </span>
          </button>

          {professorUnlocked && (
            <button
              type="button"
              onClick={onLock}
              className="inline-flex items-center gap-1.5 rounded-[24px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--danger)]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>قفل لوحة الأستاذ</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[
          { id: "all", label: `الكل (${studentProjects.length})` },
          {
            id: "approved",
            label: `معتمد للعرض (${
              studentProjects.filter((p) => p.is_approved_for_peers).length
            })`,
          },
          {
            id: "hidden",
            label: `مخفي / خاص (${
              studentProjects.filter((p) => !p.is_approved_for_peers).length
            })`,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id as FilterMode)}
            className={`rounded-[24px] px-3.5 py-1.5 text-[12px] font-semibold transition ${
              filter === tab.id
                ? "bg-[var(--primary)] text-white"
                : "bg-[var(--primary-light)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-6 text-center text-[13px] text-[var(--text-secondary)]">
          لا توجد مشاريع طلابية في هذا التصنيف حالياً.
        </div>
      ) : (
        <div className="w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)]">
          <table className="w-full min-w-[680px] border-collapse text-right text-[12px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)]">
                <th className="px-4 py-3 font-bold">اسم المشروع</th>
                <th className="px-3 py-3 font-bold">الفوج / الأعضاء</th>
                <th className="px-3 py-3 text-center font-bold">المهام</th>
                <th className="px-3 py-3 text-center font-bold">المسار الحرج</th>
                <th className="px-3 py-3 text-center font-bold">الحالة</th>
                <th className="px-4 py-3 text-center font-bold">التحكم</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {filtered.map((proj) => {
                const sched = computeProjectSchedule(proj.tasks);
                const approved = Boolean(proj.is_approved_for_peers);
                return (
                  <tr key={proj.id} className="hover:bg-[var(--primary-light)]/30">
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        className="font-bold text-[var(--primary)] hover:underline"
                      >
                        {proj.title}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-[var(--text-secondary)]">
                      {proj.group_label || "L2DD"} ·{" "}
                      {proj.roles.map((r) => r.code).join(", ")}
                    </td>
                    <td className="tabular-nums px-3 py-3 text-center font-semibold text-[var(--text-primary)]">
                      {proj.tasks.length}
                    </td>
                    <td className="tabular-nums px-3 py-3 text-center font-semibold text-[var(--warning)]">
                      {sched.ok ? `${sched.projectDuration} يوم` : "—"}
                    </td>
                    <td className="px-3 py-3 text-center">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          approved
                            ? "bg-[var(--success-soft)] text-[var(--success)]"
                            : "bg-[var(--warning-soft)] text-[var(--warning)]"
                        }`}
                      >
                        {approved ? "معتمد للعرض" : "مخفي عن الطلبة"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleApproval(proj.id, !approved)}
                          className={`inline-flex items-center gap-1 rounded-[24px] border px-3 py-1 text-[11px] font-bold transition ${
                            approved
                              ? "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--danger)]"
                              : "border-[var(--primary)] bg-[var(--primary)] text-white"
                          }`}
                        >
                          {approved ? (
                            <>
                              <EyeOff className="h-3 w-3" />
                              <span>إخفاء عن الطلبة</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" />
                              <span>إظهار للطلبة</span>
                            </>
                          )}
                        </button>
                        {onDeleteProject && (
                          <button
                            type="button"
                            onClick={() => onDeleteProject(proj.id)}
                            title="حذف المشروع"
                            aria-label="حذف المشروع"
                            className="inline-flex items-center justify-center rounded-full border border-[var(--danger)]/30 bg-[var(--danger-soft)] p-1.5 text-[var(--danger)] transition hover:opacity-85"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
