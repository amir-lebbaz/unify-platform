"use client";

import React from "react";
import type { ScheduleResult } from "@/lib/projectScheduler";

export function GanttChartView({ schedule }: { schedule: ScheduleResult }) {
  if (!schedule.ok) {
    return (
      <div className="rounded-[20px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-6 text-center text-[14px] font-semibold text-[var(--danger)]">
        {schedule.error}
      </div>
    );
  }

  if (schedule.tasks.length === 0 || schedule.projectDuration === 0) {
    return (
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[14px] text-[var(--text-secondary)] shadow-[var(--card-shadow)]">
        أضف مهام المشروع لتوليد مخطط GANTT تلقائياً.
      </div>
    );
  }

  const totalDays = schedule.projectDuration;
  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <div className="print-section rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5 print:border-slate-300 print:p-3">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[12px] print:mb-2 print:text-[10px]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="h-2.5 w-5 rounded-sm bg-[var(--danger)]" />
            مهمة حرجة (Slack = 0)
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="h-2.5 w-5 rounded-sm bg-[var(--primary)]" />
            مهمة عادية [ES .. EF]
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="h-2.5 w-5 rounded-sm border border-dashed border-[var(--warning)] bg-[var(--warning-soft)]" />
            هامش التأخير (Slack)
          </span>
        </div>
        <span className="tabular-nums font-bold text-[var(--text-primary)]">
          اليوم 1 ← اليوم {totalDays}
        </span>
      </div>

      <div dir="ltr" className="w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)] print:overflow-visible print:border-slate-300">
        <div
          className="gantt-print-scope min-w-[680px] print:w-full print:min-w-0"
          style={
            {
              "--gantt-task-w": "170px",
              "--gantt-day-min": "26px",
            } as React.CSSProperties
          }
        >
          <div
            className="grid border-b border-[var(--border)] bg-[var(--primary-light)] text-[11px] font-bold text-[var(--text-primary)] print:text-[8px]"
            style={{
              gridTemplateColumns: `var(--gantt-task-w) repeat(${totalDays}, minmax(var(--gantt-day-min), 1fr))`,
            }}
          >
            <div className="border-r border-[var(--border)] px-3 py-2.5 text-left print:px-1.5 print:py-1">
              Task
            </div>
            {days.map((d) => (
              <div
                key={d}
                className="tabular-nums border-r border-[var(--border)]/50 py-2.5 text-center font-mono print:py-1"
              >
                {d}
              </div>
            ))}
          </div>

          {schedule.tasks.map((t) => (
            <div
              key={t.id}
              className="grid items-center border-b border-[var(--border)]/60 last:border-b-0 hover:bg-[var(--primary-light)]/35"
              style={{
                gridTemplateColumns: `var(--gantt-task-w) repeat(${totalDays}, minmax(var(--gantt-day-min), 1fr))`,
              }}
            >
              <div className="flex items-center justify-between gap-2 border-r border-[var(--border)] px-3 py-2.5 print:px-1.5 print:py-1">
                <span className="truncate text-[12px] font-semibold text-[var(--text-primary)] print:text-[9px]">
                  <strong className={t.isCritical ? "text-[var(--danger)]" : "text-[var(--primary)]"}>
                    {t.id}
                  </strong>{" "}
                  · {t.name}
                </span>
                <span className="tabular-nums shrink-0 font-mono text-[10px] text-[var(--text-secondary)] print:text-[8px]">
                  {t.duration}d
                </span>
              </div>

              <div
                className="relative col-span-full grid h-9 items-center print:h-6"
                style={{
                  gridColumn: `2 / span ${totalDays}`,
                  gridTemplateColumns: `repeat(${totalDays}, minmax(var(--gantt-day-min), 1fr))`,
                }}
              >
                {days.map((d) => (
                  <div
                    key={d}
                    className="h-full border-r border-[var(--border)]/35"
                  />
                ))}

                {t.slack > 0 && (
                  <div
                    className="pointer-events-none absolute h-5 rounded-r-md border border-dashed border-[var(--warning)] bg-[var(--warning-soft)]"
                    style={{
                      left: `${(t.ef / totalDays) * 100}%`,
                      width: `${(t.slack / totalDays) * 100}%`,
                    }}
                    title={`Slack: ${t.slack}d`}
                  />
                )}

                <div
                  className={`absolute flex h-6 items-center justify-center rounded-md px-1.5 text-[10px] font-bold text-white shadow-sm ${
                    t.isCritical ? "bg-[var(--danger)]" : "bg-[var(--primary)]"
                  }`}
                  style={{
                    left: `${((t.es - 1) / totalDays) * 100}%`,
                    width: `${(t.duration / totalDays) * 100}%`,
                  }}
                  title={`${t.id}: [${t.es}..${t.ef}]`}
                >
                  <span className="tabular-nums truncate font-mono">
                    {t.es}–{t.ef}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
