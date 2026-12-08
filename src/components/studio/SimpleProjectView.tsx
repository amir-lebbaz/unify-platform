"use client";

import React from "react";
import {
  CalendarClock,
  CheckCircle2,
  ListChecks,
  Plus,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import type {
  ProjectDossier,
  ScheduleResult,
  StudioProject,
} from "@/lib/projectScheduler";
import { DossierMediaView } from "@/components/studio/DossierMediaView";
import { PredecessorsInput } from "@/components/studio/PredecessorsInput";

export function SimpleProjectView({
  project,
  schedule,
  dossier,
  canEdit,
  onUpdateProject,
  onTaskFieldChange,
  onAddTask,
  onDeleteTask,
  onDossierChange,
}: {
  project: StudioProject;
  schedule: ScheduleResult;
  dossier: ProjectDossier;
  canEdit: boolean;
  onUpdateProject: (updater: (proj: StudioProject) => StudioProject) => void;
  onTaskFieldChange: (
    idx: number,
    field: "id" | "name" | "duration" | "predecessors",
    value: string
  ) => void;
  onAddTask: () => void;
  onDeleteTask: (idx: number) => void;
  onDossierChange: (next: ProjectDossier) => void;
}) {
  const totalDays = schedule.ok
    ? schedule.projectDuration
    : project.tasks.reduce((sum, t) => sum + (t.duration || 0), 0);

  return (
    <div className="space-y-5 print:hidden">
      {/* Card 1: بطاقة التعريف والفريق (Identity & Team) */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <Users className="h-4 w-4 text-[var(--primary)]" />
          <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
            بطاقة التعريف والفريق
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
              اسم المشروع
            </label>
            {canEdit ? (
              <input
                type="text"
                value={project.title}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, title: e.target.value }))
                }
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-[13px] font-bold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
              />
            ) : (
              <div className="text-[14px] font-bold text-[var(--text-primary)]">
                {project.title}
              </div>
            )}
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
              الفوج / المجموعة
            </label>
            {canEdit ? (
              <input
                type="text"
                value={project.group_label ?? ""}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    group_label: e.target.value,
                  }))
                }
                placeholder="مثال: الفوج 02 - L2DD"
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-[13px] text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
              />
            ) : (
              <div className="text-[13px] text-[var(--text-secondary)]">
                {project.group_label || project.badge}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-[11px] font-bold text-[var(--text-secondary)]">
              وصف مختصر للفكرة
            </label>
            {canEdit ? (
              <input
                type="text"
                value={project.subtitle}
                onChange={(e) =>
                  onUpdateProject((p) => ({ ...p, subtitle: e.target.value }))
                }
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 text-[13px] text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
              />
            ) : (
              <p className="text-[13px] text-[var(--text-secondary)]">
                {project.subtitle}
              </p>
            )}
          </div>
        </div>

        {/* Team Members */}
        <div className="mt-4 border-t border-[var(--border)] pt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[12px] font-bold text-[var(--text-primary)]">
              أعضاء الفريق ({project.roles.length})
            </span>
            {canEdit && (
              <button
                type="button"
                onClick={() =>
                  onUpdateProject((p) => ({
                    ...p,
                    roles: [
                      ...p.roles,
                      {
                        code: `M${p.roles.length + 1}`,
                        label: "عضو",
                        memberName: `عضو ${p.roles.length + 1}`,
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]"
              >
                <Plus className="h-3 w-3" />
                <span>إضافة عضو</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {project.roles.map((role, idx) => (
              <div
                key={`${role.code}-${idx}`}
                className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2"
              >
                {canEdit ? (
                  <>
                    <input
                      type="text"
                      value={role.code}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          roles: p.roles.map((r, i) =>
                            i === idx
                              ? {
                                  ...r,
                                  code: e.target.value.toUpperCase().slice(0, 6),
                                }
                              : r
                          ),
                        }))
                      }
                      className="h-7 w-14 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 text-center font-mono text-[11px] font-bold text-[var(--primary)] outline-none focus:border-[var(--primary)]"
                    />
                    <input
                      type="text"
                      value={role.memberName}
                      onChange={(e) =>
                        onUpdateProject((p) => ({
                          ...p,
                          roles: p.roles.map((r, i) =>
                            i === idx ? { ...r, memberName: e.target.value } : r
                          ),
                        }))
                      }
                      className="h-7 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[12px] text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                    />
                    {project.roles.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject((p) => ({
                            ...p,
                            roles: p.roles.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label="حذف العضو"
                        className="rounded-lg p-1 text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <div className="flex w-full items-center justify-between gap-2 text-[12px]">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {role.memberName}
                    </span>
                    <span className="rounded-full bg-[var(--primary-light)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--primary)]">
                      {role.code}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Card 2: الفكرة والنطاق (Idea & Scope) */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
        <div className="mb-4 flex items-center gap-2 border-b border-[var(--border)] pb-3">
          <Target className="h-4 w-4 text-[var(--primary)]" />
          <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
            الفكرة والنطاق
          </h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] font-bold text-[var(--text-secondary)]">
              الهدف الرئيسي للمشروع
            </label>
            {canEdit ? (
              <textarea
                rows={3}
                value={project.scope.objective}
                onChange={(e) =>
                  onUpdateProject((p) => ({
                    ...p,
                    scope: { ...p.scope, objective: e.target.value },
                  }))
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-[13px] leading-relaxed text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
              />
            ) : (
              <p className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 text-[13px] leading-relaxed text-[var(--text-primary)]">
                {project.scope.objective || "لم يُضف هدف المشروع بعد."}
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[12px] font-bold text-[var(--text-secondary)]">
                المخرجات الأساسية ({project.scope.deliverables.length})
              </span>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    onUpdateProject((p) => ({
                      ...p,
                      scope: {
                        ...p.scope,
                        deliverables: [...p.scope.deliverables, "مخرج جديد"],
                      },
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[11px] font-bold text-[var(--primary)]"
                >
                  <Plus className="h-3 w-3" />
                  <span>إضافة مخرج</span>
                </button>
              )}
            </div>

            <div className="space-y-2">
              {project.scope.deliverables.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-3 py-2"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--success)]" />
                  {canEdit ? (
                    <>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) =>
                          onUpdateProject((p) => ({
                            ...p,
                            scope: {
                              ...p.scope,
                              deliverables: p.scope.deliverables.map((d, i) =>
                                i === idx ? e.target.value : d
                              ),
                            },
                          }))
                        }
                        className="h-7 flex-1 bg-transparent text-[13px] text-[var(--text-primary)] outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject((p) => ({
                            ...p,
                            scope: {
                              ...p.scope,
                              deliverables: p.scope.deliverables.filter(
                                (_, i) => i !== idx
                              ),
                            },
                          }))
                        }
                        aria-label="حذف المخرج"
                        className="rounded-lg p-1 text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  ) : (
                    <span className="text-[13px] text-[var(--text-primary)]">
                      {item}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Card 3: خطة العمل والمدة الإجمالية (Tasks & Timeline Summary) */}
      <section className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-[var(--primary)]" />
            <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
              خطة العمل والمدة الإجمالية
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--warning)]/30 bg-[var(--warning-soft)] px-3 py-1 text-[12px] font-bold text-[var(--warning)]">
              <CalendarClock className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                إجمالي المدة المقدّرة (t_e): {totalDays} يوم
              </span>
            </span>

            {canEdit && (
              <button
                type="button"
                onClick={onAddTask}
                className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3 py-1 text-[12px] font-bold text-[var(--primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة مرحلة</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          {project.tasks.map((task, idx) => (
            <div
              key={`${idx}-${task.id}`}
              className="grid grid-cols-1 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] p-3 sm:grid-cols-[56px_1fr_110px_130px_auto]"
            >
              <span className="inline-flex h-8 items-center justify-center rounded-lg bg-[var(--primary-light)] font-mono text-[12px] font-bold text-[var(--primary)]">
                {task.id}
              </span>

              {canEdit ? (
                <input
                  type="text"
                  value={task.name}
                  onChange={(e) =>
                    onTaskFieldChange(idx, "name", e.target.value)
                  }
                  placeholder="اسم المهمة"
                  className="h-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[13px] font-semibold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                />
              ) : (
                <div className="text-[13px] font-semibold text-[var(--text-primary)]">
                  {task.name}
                </div>
              )}

              {canEdit ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    value={task.duration}
                    onChange={(e) =>
                      onTaskFieldChange(idx, "duration", e.target.value)
                    }
                    className="tabular-nums h-8 w-16 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-center font-mono text-[12px] font-bold text-[var(--text-primary)] outline-none focus:border-[var(--primary)]"
                  />
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    يوم
                  </span>
                </div>
              ) : (
                <div className="tabular-nums text-[12px] font-bold text-[var(--text-secondary)]">
                  {task.duration} يوم
                </div>
              )}

              {canEdit ? (
                <PredecessorsInput
                  value={task.predecessors}
                  onChangeRaw={(raw) =>
                    onTaskFieldChange(idx, "predecessors", raw)
                  }
                  placeholder="تعتمد على (A, B)"
                  className="h-8 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-center font-mono text-[12px] text-[var(--text-secondary)] outline-none focus:border-[var(--primary)]"
                />
              ) : (
                <div className="text-[11px] text-[var(--text-secondary)]">
                  تعتمد على:{" "}
                  <span dir="ltr" className="font-mono font-bold">
                    {task.predecessors.length > 0
                      ? task.predecessors.join(", ")
                      : "البداية"}
                  </span>
                </div>
              )}

              {canEdit && (
                <button
                  type="button"
                  onClick={() => onDeleteTask(idx)}
                  aria-label="حذف المهمة"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--danger)] hover:bg-[var(--danger-soft)]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Card 4: التقرير والروابط الحية والصور (Report, Live Links & Photos) */}
      <DossierMediaView
        dossier={dossier}
        onChange={onDossierChange}
        canEdit={canEdit}
      />
    </div>
  );
}
