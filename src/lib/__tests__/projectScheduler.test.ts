import test from "node:test";
import assert from "node:assert/strict";
import {
  computeProjectSchedule,
  toEmbeddablePdfUrl,
  validateRaciMatrix,
  type TaskInput,
} from "../projectScheduler.ts";

test("1-based AON/PERT matches official L2DD lecture example (A..G, t_e = 24)", () => {
  const lectureTasks: TaskInput[] = [
    { id: "A", name: "Task A", duration: 3, predecessors: [] },
    { id: "B", name: "Task B", duration: 12, predecessors: [] },
    { id: "C", name: "Task C", duration: 1, predecessors: ["A", "B"] },
    { id: "D", name: "Task D", duration: 6, predecessors: ["B"] },
    { id: "E", name: "Task E", duration: 7, predecessors: ["C"] },
    { id: "F", name: "Task F", duration: 3, predecessors: ["C", "D"] },
    { id: "G", name: "Task G", duration: 3, predecessors: ["F"] },
  ];

  const result = computeProjectSchedule(lectureTasks);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.projectDuration, 24);
  assert.deepEqual(result.criticalPath, ["B", "D", "F", "G"]);

  const byId = new Map(result.tasks.map((t) => [t.id, t]));

  assert.deepEqual(
    { es: byId.get("A")!.es, ef: byId.get("A")!.ef, level: byId.get("A")!.level },
    { es: 1, ef: 3, level: 1 }
  );
  assert.deepEqual(
    { es: byId.get("B")!.es, ef: byId.get("B")!.ef, level: byId.get("B")!.level },
    { es: 1, ef: 12, level: 1 }
  );
  assert.deepEqual(
    { es: byId.get("C")!.es, ef: byId.get("C")!.ef, level: byId.get("C")!.level },
    { es: 13, ef: 13, level: 2 }
  );
  assert.deepEqual(
    { es: byId.get("D")!.es, ef: byId.get("D")!.ef, level: byId.get("D")!.level },
    { es: 13, ef: 18, level: 2 }
  );
  assert.deepEqual(
    { es: byId.get("E")!.es, ef: byId.get("E")!.ef, level: byId.get("E")!.level },
    { es: 14, ef: 20, level: 3 }
  );
  assert.deepEqual(
    { es: byId.get("F")!.es, ef: byId.get("F")!.ef, level: byId.get("F")!.level },
    { es: 19, ef: 21, level: 3 }
  );
  assert.deepEqual(
    { es: byId.get("G")!.es, ef: byId.get("G")!.ef, level: byId.get("G")!.level },
    { es: 22, ef: 24, level: 4 }
  );

  // Verify backward pass & slack
  assert.equal(byId.get("A")!.slack, 13);
  assert.equal(byId.get("E")!.slack, 4);
  assert.equal(byId.get("B")!.isCritical, true);
  assert.equal(byId.get("D")!.isCritical, true);
  assert.equal(byId.get("F")!.isCritical, true);
  assert.equal(byId.get("G")!.isCritical, true);
});

test("Detects circular dependencies cleanly", () => {
  const result = computeProjectSchedule([
    { id: "A", name: "Task A", duration: 2, predecessors: ["B"] },
    { id: "B", name: "Task B", duration: 3, predecessors: ["A"] },
  ]);
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.deepEqual(result.cycleNodes, ["A", "B"]);
});

test("RACI validator flags missing R and multiple/missing A", () => {
  const warnings = validateRaciMatrix(
    [
      { id: "A", name: "Task A" },
      { id: "B", name: "Task B" },
    ],
    [
      { code: "PM", label: "Project Manager" },
      { code: "Dev", label: "Developer" },
    ],
    {
      A: { PM: "A", Dev: "A" }, // missing R, two As
      B: { PM: "R", Dev: "I" }, // missing A
    }
  );
  assert.equal(warnings.length, 3);
});

test("toEmbeddablePdfUrl converts Google Drive /view links to /preview", () => {
  assert.equal(
    toEmbeddablePdfUrl(
      "https://drive.google.com/file/d/1AbCDefGhIjK_99/view?usp=sharing"
    ),
    "https://drive.google.com/file/d/1AbCDefGhIjK_99/preview"
  );
  assert.equal(
    toEmbeddablePdfUrl("https://example.com/report.pdf"),
    "https://example.com/report.pdf"
  );
});
