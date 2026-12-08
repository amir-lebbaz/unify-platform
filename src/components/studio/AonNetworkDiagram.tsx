"use client";

import React, { useMemo, useState } from "react";
import type { ScheduleResult, ScheduledTask } from "@/lib/projectScheduler";

interface PositionedNode {
  id: string;
  label: string;
  subLabel: string;
  x: number;
  y: number;
  level: number;
  isCritical: boolean;
  es?: number;
  ef?: number;
  ls?: number;
  lf?: number;
  slack?: number;
  kind: "start" | "task" | "end";
}

export function AonNetworkDiagram({ schedule }: { schedule: ScheduleResult }) {
  const [showBackward, setShowBackward] = useState(true);

  const layout = useMemo(() => {
    if (!schedule.ok || schedule.tasks.length === 0) return null;

    const colWidth = 175;
    const rowHeight = 120;
    const padX = 85;
    const padY = 75;

    const endLevel = schedule.maxLevel + 1;
    const byLevel = new Map<number, ScheduledTask[]>();
    for (const t of schedule.tasks) {
      if (!byLevel.has(t.level)) byLevel.set(t.level, []);
      byLevel.get(t.level)!.push(t);
    }

    const maxRows = Math.max(
      1,
      ...Array.from(byLevel.values()).map((arr) => arr.length)
    );
    const svgHeight = Math.max(320, maxRows * rowHeight + padY * 2);
    const svgWidth = (endLevel + 1) * colWidth + padX * 2 - colWidth;

    const nodes = new Map<string, PositionedNode>();

    nodes.set("__START__", {
      id: "__START__",
      label: "Start",
      subLabel: "t_s = 1",
      x: padX,
      y: svgHeight / 2,
      level: 0,
      isCritical: true,
      kind: "start",
    });

    for (let lvl = 1; lvl <= schedule.maxLevel; lvl++) {
      const group = byLevel.get(lvl) ?? [];
      const totalH = (group.length - 1) * rowHeight;
      const startY = svgHeight / 2 - totalH / 2;
      group.forEach((t, idx) => {
        nodes.set(t.id, {
          id: t.id,
          label: t.id,
          subLabel: `${t.duration}d`,
          x: padX + lvl * colWidth,
          y: startY + idx * rowHeight,
          level: lvl,
          isCritical: t.isCritical,
          es: t.es,
          ef: t.ef,
          ls: t.ls,
          lf: t.lf,
          slack: t.slack,
          kind: "task",
        });
      });
    }

    nodes.set("__END__", {
      id: "__END__",
      label: "End",
      subLabel: `t_e = ${schedule.projectDuration}`,
      x: padX + endLevel * colWidth,
      y: svgHeight / 2,
      level: endLevel,
      isCritical: true,
      kind: "end",
    });

    const edges: { from: PositionedNode; to: PositionedNode; critical: boolean }[] = [];
    for (const t of schedule.tasks) {
      const toNode = nodes.get(t.id)!;
      if (t.predecessors.length === 0) {
        edges.push({
          from: nodes.get("__START__")!,
          to: toNode,
          critical: t.isCritical,
        });
      } else {
        for (const predId of t.predecessors) {
          const fromNode = nodes.get(predId);
          if (fromNode) {
            edges.push({
              from: fromNode,
              to: toNode,
              critical:
                fromNode.isCritical &&
                toNode.isCritical &&
                (fromNode.ef ?? 0) + 1 === (toNode.es ?? 0),
            });
          }
        }
      }
      if (t.successors.length === 0) {
        edges.push({
          from: toNode,
          to: nodes.get("__END__")!,
          critical: t.isCritical && toNode.ef === schedule.projectDuration,
        });
      }
    }

    return {
      svgWidth,
      svgHeight,
      padX,
      colWidth,
      endLevel,
      nodes: Array.from(nodes.values()),
      edges,
    };
  }, [schedule]);

  if (!schedule.ok) {
    return (
      <div className="rounded-[20px] border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-6 text-center text-[14px] font-semibold text-[var(--danger)]">
        {schedule.error}
      </div>
    );
  }

  if (!layout) {
    return (
      <div className="rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-[14px] text-[var(--text-secondary)] shadow-[var(--card-shadow)]">
        أضف مهام المشروع لعرض مخطط شبكة الأسبقية (AON).
      </div>
    );
  }

  return (
    <div className="print-section rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--card-shadow)] sm:p-5 print:border-slate-300 print:p-3">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 print:mb-2">
        <div className="flex flex-wrap items-center gap-3 text-[12px]">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--danger)]" />
            المسار الحرج (Critical Path):
            <strong dir="ltr" className="tabular-nums text-[var(--text-primary)]">
              {schedule.criticalPath.join(" → ")}
            </strong>
          </span>
          <span className="tabular-nums rounded-full bg-[var(--warning-soft)] px-2.5 py-0.5 font-semibold text-[var(--warning)]">
            المدة الإجمالية t_e = {schedule.projectDuration} يوم
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowBackward((v) => !v)}
          className="rounded-[24px] border border-[var(--border)] bg-[var(--primary-light)] px-3.5 py-1.5 text-[12px] font-semibold text-[var(--text-primary)] transition hover:border-[var(--primary)] print:hidden"
        >
          {showBackward ? "إخفاء [LS | LF] و Slack" : "إظهار [LS | LF] و Slack"}
        </button>
      </div>

      <div dir="ltr" className="w-full overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--background)] print:overflow-visible print:border-slate-300">
        <svg
          width={layout.svgWidth}
          height={layout.svgHeight}
          viewBox={`0 0 ${layout.svgWidth} ${layout.svgHeight}`}
          preserveAspectRatio="xMidYMid meet"
          className="mx-auto block min-w-[680px] print:h-auto print:w-full print:min-w-0 print:max-w-full"
        >
          <defs>
            <marker
              id="aon-arrow-normal"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-secondary)" />
            </marker>
            <marker
              id="aon-arrow-critical"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--danger)" />
            </marker>
          </defs>

          {Array.from({ length: layout.endLevel + 1 }, (_, lvl) => {
            const x = layout.padX + lvl * layout.colWidth;
            return (
              <g key={`lvl-${lvl}`}>
                <line
                  x1={x}
                  y1={28}
                  x2={x}
                  y2={layout.svgHeight - 16}
                  stroke="var(--border)"
                  strokeDasharray="4 5"
                />
                <text
                  x={x}
                  y={20}
                  textAnchor="middle"
                  fill="var(--text-secondary)"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  L{lvl}
                </text>
              </g>
            );
          })}

          {layout.edges.map((e, i) => {
            const rFrom = e.from.kind === "task" ? 28 : 26;
            const rTo = e.to.kind === "task" ? 31 : 29;
            const dx = e.to.x - e.from.x;
            const dy = e.to.y - e.from.y;
            const dist = Math.max(1, Math.hypot(dx, dy));
            const x1 = e.from.x + (dx / dist) * rFrom;
            const y1 = e.from.y + (dy / dist) * rFrom;
            const x2 = e.to.x - (dx / dist) * rTo;
            const y2 = e.to.y - (dy / dist) * rTo;

            return (
              <line
                key={`edge-${i}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={e.critical ? "var(--danger)" : "var(--text-secondary)"}
                strokeOpacity={e.critical ? 1 : 0.45}
                strokeWidth={e.critical ? 2.3 : 1.4}
                markerEnd={
                  e.critical
                    ? "url(#aon-arrow-critical)"
                    : "url(#aon-arrow-normal)"
                }
              />
            );
          })}

          {layout.nodes.map((n) => {
            if (n.kind !== "task") {
              return (
                <g key={n.id}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={26}
                    fill="var(--surface)"
                    stroke="var(--warning)"
                    strokeWidth={2}
                  />
                  <text
                    x={n.x}
                    y={n.y - 2}
                    textAnchor="middle"
                    fill="var(--text-primary)"
                    fontSize="12"
                    fontWeight="700"
                  >
                    {n.label}
                  </text>
                  <text
                    x={n.x}
                    y={n.y + 13}
                    textAnchor="middle"
                    fill="var(--warning)"
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {n.subLabel}
                  </text>
                </g>
              );
            }

            return (
              <g key={n.id}>
                <rect
                  x={n.x - 28}
                  y={n.y - 52}
                  width={56}
                  height={19}
                  rx={5}
                  fill={n.isCritical ? "var(--danger-soft)" : "var(--primary-light)"}
                  stroke={n.isCritical ? "var(--danger)" : "var(--border)"}
                  strokeWidth={1}
                />
                <text
                  x={n.x}
                  y={n.y - 39}
                  textAnchor="middle"
                  fill={n.isCritical ? "var(--danger)" : "var(--text-primary)"}
                  fontSize="10.5"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  [{n.es}|{n.ef}]
                </text>

                <circle
                  cx={n.x}
                  cy={n.y}
                  r={27}
                  fill="var(--surface)"
                  stroke={n.isCritical ? "var(--danger)" : "var(--primary)"}
                  strokeWidth={n.isCritical ? 2.5 : 1.6}
                />
                <text
                  x={n.x}
                  y={n.y - 2}
                  textAnchor="middle"
                  fill="var(--text-primary)"
                  fontSize="13"
                  fontWeight="800"
                >
                  {n.label}
                </text>
                <text
                  x={n.x}
                  y={n.y + 13}
                  textAnchor="middle"
                  fill={n.isCritical ? "var(--danger)" : "var(--text-secondary)"}
                  fontSize="10.5"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {n.subLabel}
                </text>

                {showBackward && (
                  <text
                    x={n.x}
                    y={n.y + 42}
                    textAnchor="middle"
                    fill={n.isCritical ? "var(--danger)" : "var(--text-secondary)"}
                    fontSize="10"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    [{n.ls}|{n.lf}] S={n.slack}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
