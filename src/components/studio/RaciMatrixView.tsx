"use client";

import React, { useMemo } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import {
  validateRaciMatrix,
  type RaciRole,
  type RaciValue,
  type TaskInput,
} from "@/lib/projectScheduler";

const RACI_CYCLE: readonly RaciValue[] = ["R", "A", "C", "I", "I/C", "-"];

export function RaciMatrixView({
  tasks,
  roles,
  raci,
  onChangeCell,
}: {
  tasks: TaskInput[];
  roles: RaciRole[];
  raci: Record<string, Record<string, RaciValue>>;
  onChangeCell: (taskId: string, roleCode: string, nextValue: RaciValue) => void;
}) {
  const warnings = useMemo(
    () => validateRaciMatrix(tasks, roles, raci),
    [tasks, roles, raci]
  );

  const cycleValue = (taskId: string, roleCode: string) => {
    const current = raci[taskId]?.[roleCode] ?? "-";
    const idx = RACI_CYCLE.indexOf(current);
    const next = RACI_CYCLE[(idx + 1) % RACI_CYCLE.length];
    onChangeCell(taskId, roleCode, next);
  };

  return (
    <div className="print-section space-y-4">
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5 print:border-slate-300 print:p-3">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 print:mb-2">
          <div>
            <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
              مصفوفة المسؤوليات (RACI Matrix)
            </h3>
            <p className="mt-0.5 text-[12px] text-[var(--text-secondary)] print:hidden">
              اضغط على أي خلية للتبديل بين: R → A → C → I → I/C → -
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1">
              <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--primary)] text-[10px] font-bold text-[var(--primary)]">
                R
              </span>
              منفّذ
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1">
              <strong className="text-[var(--warning)]">A</strong> مُحاسب (واحد فقط)
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1">
              <strong className="text-[var(--primary)]">C</strong> مستشار
            </span>
            <span className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2.5 py-1">
              <strong>I</strong> مُبلَّغ
            </span>
          </div>
        </div>

        <div className="w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)] print:overflow-visible print:border-slate-300">
          <table className="w-full min-w-[540px] border-collapse text-right text-[13px] print:w-full print:min-w-0 print:text-[10px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)]">
                <th className="px-4 py-3 font-bold">المهمة</th>
                {roles.map((role) => (
                  <th
                    key={role.code}
                    className="px-3 py-3 text-center font-bold"
                    title={role.label}
                  >
                    <div className="text-[13px] font-bold text-[var(--text-primary)]">
                      {role.code}
                    </div>
                    <div className="mt-0.5 text-[10px] font-normal text-[var(--text-secondary)]">
                      {role.memberName || role.label}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {tasks.map((task) => (
                <tr key={task.id} className="hover:bg-[var(--primary-light)]/35">
                  <td className="px-4 py-3">
                    <span className="font-mono text-[12px] font-bold text-[var(--primary)]">
                      {task.id}
                    </span>{" "}
                    <span className="text-[13px] text-[var(--text-primary)]">
                      — {task.name}
                    </span>
                  </td>
                  {roles.map((role) => {
                    const val = raci[task.id]?.[role.code] ?? "-";
                    return (
                      <td key={role.code} className="px-3 py-2.5 text-center">
                        <button
                          type="button"
                          onClick={() => cycleValue(task.id, role.code)}
                          className={`inline-flex h-8 w-8 items-center justify-center text-[12px] font-bold transition-transform duration-150 active:scale-95 ${
                            val === "R"
                              ? "rounded-full border-2 border-[var(--primary)] bg-[var(--primary-light)] text-[var(--primary)]"
                              : val === "A"
                                ? "rounded-lg border border-[var(--warning)]/60 bg-[var(--warning-soft)] text-[var(--warning)]"
                                : val === "C" || val === "I/C"
                                  ? "rounded-lg border border-[var(--success)]/50 bg-[var(--success-soft)] text-[var(--success)]"
                                  : val === "I"
                                    ? "rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]"
                                    : "rounded-lg text-[var(--text-secondary)]/50 hover:bg-[var(--surface)]"
                          }`}
                        >
                          {val}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div
        className={`rounded-[20px] border p-4 ${
          warnings.length === 0
            ? "border-[var(--success)]/35 bg-[var(--success-soft)]"
            : "border-[var(--warning)]/40 bg-[var(--warning-soft)]"
        }`}
      >
        {warnings.length === 0 ? (
          <div className="flex items-center gap-2 text-[13px] font-semibold text-[var(--success)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              مصفوفة RACI مطابقة لقواعد المنهجية الأكاديمية (كل مهمة تملك
              منفّذاً R ومُحاسباً واحداً فقط A).
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--warning)]">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                تنبيهات التحقق الأكاديمي (<span className="tabular-nums">{warnings.length}</span>):
              </span>
            </div>
            <ul className="space-y-1 pr-6 text-[12px] text-[var(--text-primary)]">
              {warnings.map((w, idx) => (
                <li key={`${w.taskId}-${idx}`} className="list-disc">
                  {w.message}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
