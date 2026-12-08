export type RaciValue = "R" | "A" | "C" | "I" | "I/C" | "-";

export interface TaskInput {
  id: string;
  name: string;
  duration: number;
  predecessors: string[];
}

export interface ScheduledTask extends TaskInput {
  successors: string[];
  level: number;
  es: number;
  ef: number;
  ls: number;
  lf: number;
  slack: number;
  isCritical: boolean;
}

export type ScheduleResult =
  | {
      ok: true;
      tasks: ScheduledTask[];
      maxLevel: number;
      projectDuration: number;
      criticalPath: string[];
    }
  | {
      ok: false;
      error: string;
      cycleNodes: string[];
    };

export interface RaciRole {
  code: string;
  label: string;
  memberName?: string;
}

export interface ScopeBaseline {
  objective: string;
  deliverables: string[];
  exclusions: string[];
}

export interface WbsEntry {
  workId: string;
  description: string;
  responsible: string;
  deliverable: string;
  acceptanceCriteria: string;
  cost: string;
  milestone: string;
  risk: string;
}

export interface ProjectLinks {
  demoUrl?: string;
  repoUrl?: string;
  videoUrl?: string;
}

export interface ProjectPhoto {
  id: string;
  url: string;
  caption?: string;
  sizeKb?: number;
}

export interface ProjectDossier {
  links: ProjectLinks;
  photos: ProjectPhoto[];
  pdfUrl?: string;
  reportMarkdown: string;
}

export interface StudioProject {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  isPreset?: boolean;
  owner_id?: string;
  group_label?: string;
  is_approved_for_peers?: boolean;
  tasks: TaskInput[];
  roles: RaciRole[];
  raci: Record<string, Record<string, RaciValue>>;
  scope: ScopeBaseline;
  wbs: WbsEntry[];
  dossier?: ProjectDossier;
  createdAt: string;
}

/**
 * Converts Google Drive /file/d/<ID>/view... links into /file/d/<ID>/preview
 * so they embed cleanly inside an inline <iframe> at 0 bytes storage cost.
 */
export function toEmbeddablePdfUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  const gdriveMatch = trimmed.match(
    /^https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/
  );
  if (gdriveMatch) {
    return `https://drive.google.com/file/d/${gdriveMatch[1]}/preview`;
  }
  return trimmed;
}

/**
 * Parses comma/space separated predecessor IDs (e.g. "A, B" -> ["A", "B"]).
 */
export function parsePredecessors(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[,،\s.;]+/)
        .map((s) => s.trim().toUpperCase())
        .filter((s) => s.length > 0 && s !== "-" && s !== "—")
    )
  );
}

/**
 * 1-Based AON & PERT Scheduling Engine (Pole 2 Techno L2DD Gestion de Projets):
 * - L0 = Start (t_s = 1)
 * - L1 = tasks with no predecessors (ES = 1)
 * - Lk = max(level of predecessors) + 1
 * - Forward pass: ES = max(pred.EF) + 1 (or 1), EF = ES + D - 1
 * - Backward pass: LF = min(succ.LS) - 1 (or t_e), LS = LF - D + 1
 * - Slack = LS - ES, Critical = (Slack === 0)
 */
export function computeProjectSchedule(rawTasks: TaskInput[]): ScheduleResult {
  const tasks: TaskInput[] = rawTasks
    .map((t) => ({
      id: t.id.trim().toUpperCase(),
      name: t.name.trim() || t.id.trim().toUpperCase(),
      duration: Math.max(1, Math.floor(Number(t.duration) || 1)),
      predecessors: Array.from(
        new Set(
          t.predecessors
            .map((p) => p.trim().toUpperCase())
            .filter((p) => p.length > 0 && p !== "-" && p !== "—")
        )
      ),
    }))
    .filter((t) => t.id.length > 0);

  if (tasks.length === 0) {
    return {
      ok: true,
      tasks: [],
      maxLevel: 0,
      projectDuration: 0,
      criticalPath: [],
    };
  }

  const taskMap = new Map<string, TaskInput>();
  for (const t of tasks) {
    if (taskMap.has(t.id)) {
      return {
        ok: false,
        error: `معرّف المهمة "${t.id}" مكرر. يجب أن يكون لكل مهمة معرّف فريد.`,
        cycleNodes: [t.id],
      };
    }
    taskMap.set(t.id, t);
  }

  // Self-dependency check & filter valid predecessors
  const succMap = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  for (const t of tasks) {
    succMap.set(t.id, []);
    inDegree.set(t.id, 0);
  }

  for (const t of tasks) {
    const validPreds: string[] = [];
    for (const p of t.predecessors) {
      if (p === t.id) {
        return {
          ok: false,
          error: `المهمة "${t.id}" تعتمد على نفسها (اعتماد دائري).`,
          cycleNodes: [t.id],
        };
      }
      if (taskMap.has(p)) {
        validPreds.push(p);
        succMap.get(p)!.push(t.id);
        inDegree.set(t.id, (inDegree.get(t.id) ?? 0) + 1);
      }
    }
    t.predecessors = validPreds;
  }

  // Kahn's topological sort for cycle detection & forward pass order
  const queue: string[] = [];
  for (const t of tasks) {
    if ((inDegree.get(t.id) ?? 0) === 0) {
      queue.push(t.id);
    }
  }

  const topoOrder: string[] = [];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    topoOrder.push(cur);
    for (const nextId of succMap.get(cur) ?? []) {
      const nextDeg = (inDegree.get(nextId) ?? 0) - 1;
      inDegree.set(nextId, nextDeg);
      if (nextDeg === 0) {
        queue.push(nextId);
      }
    }
  }

  if (topoOrder.length !== tasks.length) {
    const cycleNodes = tasks
      .filter((t) => !topoOrder.includes(t.id))
      .map((t) => t.id);
    return {
      ok: false,
      error: `تم اكتشاف اعتماد دائري (Circular Dependency) يشمل المهام: ${cycleNodes.join("، ")}.`,
      cycleNodes,
    };
  }

  // Forward Pass (1-based) + Topological Levels
  const levelMap = new Map<string, number>();
  const esMap = new Map<string, number>();
  const efMap = new Map<string, number>();

  for (const id of topoOrder) {
    const t = taskMap.get(id)!;
    if (t.predecessors.length === 0) {
      levelMap.set(id, 1);
      esMap.set(id, 1);
      efMap.set(id, 1 + t.duration - 1);
    } else {
      const maxPredLevel = Math.max(
        ...t.predecessors.map((p) => levelMap.get(p) ?? 1)
      );
      const maxPredEf = Math.max(
        ...t.predecessors.map((p) => efMap.get(p) ?? 1)
      );
      const es = maxPredEf + 1;
      levelMap.set(id, maxPredLevel + 1);
      esMap.set(id, es);
      efMap.set(id, es + t.duration - 1);
    }
  }

  const projectDuration = Math.max(...Array.from(efMap.values()));
  const maxLevel = Math.max(...Array.from(levelMap.values()));

  // Backward Pass (1-based)
  const lsMap = new Map<string, number>();
  const lfMap = new Map<string, number>();

  for (let i = topoOrder.length - 1; i >= 0; i--) {
    const id = topoOrder[i];
    const t = taskMap.get(id)!;
    const succs = succMap.get(id) ?? [];
    if (succs.length === 0) {
      lfMap.set(id, projectDuration);
      lsMap.set(id, projectDuration - t.duration + 1);
    } else {
      const minSuccLs = Math.min(...succs.map((s) => lsMap.get(s)!));
      const lf = minSuccLs - 1;
      lfMap.set(id, lf);
      lsMap.set(id, lf - t.duration + 1);
    }
  }

  const scheduled: ScheduledTask[] = tasks.map((t) => {
    const es = esMap.get(t.id)!;
    const ef = efMap.get(t.id)!;
    const ls = lsMap.get(t.id)!;
    const lf = lfMap.get(t.id)!;
    const slack = ls - es;
    return {
      ...t,
      successors: succMap.get(t.id) ?? [],
      level: levelMap.get(t.id)!,
      es,
      ef,
      ls,
      lf,
      slack,
      isCritical: slack === 0,
    };
  });

  const criticalPath = topoOrder.filter(
    (id) => lsMap.get(id)! - esMap.get(id)! === 0
  );

  return {
    ok: true,
    tasks: scheduled,
    maxLevel,
    projectDuration,
    criticalPath,
  };
}

export interface RaciWarning {
  taskId: string;
  taskName: string;
  message: string;
}

export function validateRaciMatrix(
  tasks: Pick<TaskInput, "id" | "name">[],
  roles: RaciRole[],
  raci: Record<string, Record<string, RaciValue>>
): RaciWarning[] {
  const warnings: RaciWarning[] = [];
  for (const t of tasks) {
    const row = raci[t.id] ?? {};
    let rCount = 0;
    let aCount = 0;
    for (const role of roles) {
      const val = row[role.code] ?? "-";
      if (val === "R") rCount++;
      if (val === "A") aCount++;
    }
    if (rCount === 0) {
      warnings.push({
        taskId: t.id,
        taskName: t.name,
        message: `المهمة ${t.id} (${t.name}): لا يوجد منفّذ (R).`,
      });
    }
    if (aCount === 0) {
      warnings.push({
        taskId: t.id,
        taskName: t.name,
        message: `المهمة ${t.id} (${t.name}): لا يوجد مُحاسب واحد (A).`,
      });
    } else if (aCount > 1) {
      warnings.push({
        taskId: t.id,
        taskName: t.name,
        message: `المهمة ${t.id} (${t.name}): يوجد أكثر من مُحاسب (A) — يجب وجود مُحاسب واحد فقط لكل مهمة.`,
      });
    }
  }
  return warnings;
}
