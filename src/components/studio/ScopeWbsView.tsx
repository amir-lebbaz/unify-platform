"use client";

import React from "react";
import {
  CheckCircle2,
  FileText,
  Plus,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import type {
  RaciRole,
  ScopeBaseline,
  WbsEntry,
} from "@/lib/projectScheduler";

export function ScopeWbsView({
  scope,
  wbs,
  roles = [],
  canEdit = false,
  onChangeScope,
  onChangeWbs,
}: {
  scope: ScopeBaseline;
  wbs: WbsEntry[];
  roles?: RaciRole[];
  canEdit?: boolean;
  onChangeScope?: (next: ScopeBaseline) => void;
  onChangeWbs?: (next: WbsEntry[]) => void;
}) {
  const updateDeliverable = (idx: number, val: string) => {
    if (!onChangeScope) return;
    onChangeScope({
      ...scope,
      deliverables: scope.deliverables.map((d, i) => (i === idx ? val : d)),
    });
  };

  const addDeliverable = () => {
    if (!onChangeScope) return;
    onChangeScope({
      ...scope,
      deliverables: [...scope.deliverables, "مخرج جديد..."],
    });
  };

  const removeDeliverable = (idx: number) => {
    if (!onChangeScope) return;
    onChangeScope({
      ...scope,
      deliverables: scope.deliverables.filter((_, i) => i !== idx),
    });
  };

  const updateExclusion = (idx: number, val: string) => {
    if (!onChangeScope) return;
    onChangeScope({
      ...scope,
      exclusions: scope.exclusions.map((d, i) => (i === idx ? val : d)),
    });
  };

  const addExclusion = () => {
    if (!onChangeScope) return;
    onChangeScope({
      ...scope,
      exclusions: [...scope.exclusions, "استثناء جديد..."],
    });
  };

  const removeExclusion = (idx: number) => {
    if (!onChangeScope) return;
    onChangeScope({
      ...scope,
      exclusions: scope.exclusions.filter((_, i) => i !== idx),
    });
  };

  const updateWbsRow = (idx: number, field: keyof WbsEntry, value: string) => {
    if (!onChangeWbs) return;
    onChangeWbs(
      wbs.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  const addWbsRow = () => {
    if (!onChangeWbs) return;
    const defaultResp =
      roles[0]?.memberName || roles[0]?.code || "PM";
    onChangeWbs([
      ...wbs,
      {
        workId: `1.${wbs.length + 1}`,
        description: "وصف حزمة العمل...",
        responsible: defaultResp,
        deliverable: "المخرج المطلوب",
        acceptanceCriteria: "معيار القبول",
        cost: "0 DZD",
        milestone: "اليوم 1",
        risk: "—",
      },
    ]);
  };

  const removeWbsRow = (idx: number) => {
    if (!onChangeWbs) return;
    onChangeWbs(wbs.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-5">
      {/* Scope Statement */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="mb-2.5 flex items-center gap-2 text-[13px] font-bold text-[var(--primary)]">
            <FileText className="h-4 w-4" />
            <span>الهدف العام (Objective)</span>
          </div>
          {canEdit && onChangeScope ? (
            <textarea
              rows={4}
              value={scope.objective}
              onChange={(e) =>
                onChangeScope({ ...scope, objective: e.target.value })
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] p-2.5 text-[13px] leading-relaxed text-[var(--text-primary)] focus:border-[var(--primary)] focus:outline-none"
            />
          ) : (
            <p className="text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {scope.objective}
            </p>
          )}
        </div>

        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--success)]">
              <CheckCircle2 className="h-4 w-4" />
              <span>المخرجات (Deliverables)</span>
            </div>
            {canEdit && onChangeScope && (
              <button
                type="button"
                onClick={addDeliverable}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--success-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--success)]"
              >
                <Plus className="h-3 w-3" />
                إضافة
              </button>
            )}
          </div>
          {canEdit && onChangeScope ? (
            <div className="space-y-2">
              {scope.deliverables.map((item, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateDeliverable(i, e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-[12px] text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => removeDeliverable(i)}
                    aria-label="حذف"
                    className="text-[var(--text-secondary)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-1.5 pr-4 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {scope.deliverables.map((item, i) => (
                <li key={i} className="list-disc">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--card-shadow)]">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--warning)]">
              <ShieldAlert className="h-4 w-4" />
              <span>خارج النطاق (Out of Scope)</span>
            </div>
            {canEdit && onChangeScope && (
              <button
                type="button"
                onClick={addExclusion}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--warning)]"
              >
                <Plus className="h-3 w-3" />
                إضافة
              </button>
            )}
          </div>
          {canEdit && onChangeScope ? (
            <div className="space-y-2">
              {scope.exclusions.map((item, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateExclusion(i, e.target.value)}
                    className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-[12px] text-[var(--text-primary)]"
                  />
                  <button
                    type="button"
                    onClick={() => removeExclusion(i)}
                    aria-label="حذف"
                    className="text-[var(--text-secondary)] hover:text-[var(--danger)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <ul className="space-y-1.5 pr-4 text-[13px] leading-relaxed text-[var(--text-secondary)]">
              {scope.exclusions.map((item, i) => (
                <li key={i} className="list-disc">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* WBS Dictionary Table */}
      <div className="print-section rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5 print:border-slate-300 print:p-3">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
            قاموس هيكل تجزئة العمل (WBS Dictionary)
          </h3>
          {canEdit && onChangeWbs && (
            <button
              type="button"
              onClick={addWbsRow}
              className="inline-flex items-center gap-1 rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-bold text-[var(--primary)]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>إضافة صف WBS</span>
            </button>
          )}
        </div>
        <div className="w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)] print:overflow-visible print:border-slate-300">
          <table className="w-full min-w-[820px] border-collapse text-right text-[12px] print:w-full print:min-w-0 print:table-fixed print:text-[9px]">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--primary-light)] text-[var(--text-primary)]">
                <th className="px-3 py-3 font-bold print:w-[10%] print:px-1.5 print:py-1">Work ID</th>
                <th className="px-3 py-3 font-bold print:w-[18%] print:px-1.5 print:py-1">Description</th>
                <th className="px-3 py-3 font-bold print:w-[11%] print:px-1.5 print:py-1">Responsible</th>
                <th className="px-3 py-3 font-bold print:w-[16%] print:px-1.5 print:py-1">Deliverable</th>
                <th className="px-3 py-3 font-bold print:w-[17%] print:px-1.5 print:py-1">Acceptance Criteria</th>
                <th className="px-3 py-3 font-bold print:w-[7%] print:px-1.5 print:py-1">Cost</th>
                <th className="px-3 py-3 font-bold print:w-[9%] print:px-1.5 print:py-1">Milestone</th>
                <th className="px-3 py-3 font-bold print:w-[12%] print:px-1.5 print:py-1">Risk</th>
                {canEdit && onChangeWbs && (
                  <th className="px-3 py-3 text-center font-bold print:hidden">
                    حذف
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60 text-[var(--text-secondary)]">
              {wbs.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--primary-light)]/35 print:break-words [&>td]:print:px-1.5 [&>td]:print:py-1 [&>td]:print:whitespace-normal">
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.workId}
                        onChange={(e) =>
                          updateWbsRow(idx, "workId", e.target.value)
                        }
                        dir="ltr"
                        className="w-16 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-center font-mono font-bold text-[var(--primary)]"
                      />
                    ) : (
                      <span className="tabular-nums font-mono font-bold text-[var(--primary)]">
                        {row.workId}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.description}
                        onChange={(e) =>
                          updateWbsRow(idx, "description", e.target.value)
                        }
                        className="w-full min-w-[140px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text-primary)]"
                      />
                    ) : (
                      <span className="text-[var(--text-primary)]">
                        {row.description}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <select
                        value={row.responsible}
                        onChange={(e) =>
                          updateWbsRow(idx, "responsible", e.target.value)
                        }
                        className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text-primary)]"
                      >
                        {!roles.some(
                          (r) =>
                            (r.memberName || r.code) === row.responsible ||
                            r.code === row.responsible
                        ) && (
                          <option value={row.responsible}>
                            {row.responsible}
                          </option>
                        )}
                        {roles.map((r) => {
                          const label = r.memberName
                            ? `${r.memberName} (${r.code})`
                            : r.code;
                          return (
                            <option key={r.code} value={label}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    ) : (
                      <span className="font-semibold text-[var(--text-primary)]">
                        {row.responsible}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.deliverable}
                        onChange={(e) =>
                          updateWbsRow(idx, "deliverable", e.target.value)
                        }
                        className="w-full min-w-[120px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text-primary)]"
                      />
                    ) : (
                      row.deliverable
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.acceptanceCriteria}
                        onChange={(e) =>
                          updateWbsRow(idx, "acceptanceCriteria", e.target.value)
                        }
                        className="w-full min-w-[140px] rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text-primary)]"
                      />
                    ) : (
                      row.acceptanceCriteria
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.cost}
                        onChange={(e) =>
                          updateWbsRow(idx, "cost", e.target.value)
                        }
                        className="w-24 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text-primary)]"
                      />
                    ) : (
                      <span className="tabular-nums">{row.cost}</span>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.milestone}
                        onChange={(e) =>
                          updateWbsRow(idx, "milestone", e.target.value)
                        }
                        className="w-24 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-semibold text-[var(--warning)]"
                      />
                    ) : (
                      <span className="tabular-nums font-semibold text-[var(--warning)]">
                        {row.milestone}
                      </span>
                    )}
                  </td>
                  <td className="px-2 py-2">
                    {canEdit && onChangeWbs ? (
                      <input
                        type="text"
                        value={row.risk}
                        onChange={(e) =>
                          updateWbsRow(idx, "risk", e.target.value)
                        }
                        className="w-28 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--danger)]"
                      />
                    ) : (
                      <span className="text-[var(--danger)]">{row.risk}</span>
                    )}
                  </td>
                  {canEdit && onChangeWbs && (
                    <td className="px-2 py-2 text-center print:hidden">
                      <button
                        type="button"
                        onClick={() => removeWbsRow(idx)}
                        aria-label="حذف"
                        className="text-[var(--text-secondary)] hover:text-[var(--danger)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
