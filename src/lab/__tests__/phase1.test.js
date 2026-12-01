import binarySearchPlugin from "../algorithms/unit1-basics/binarySearch";
import mergeSortPlugin from "../algorithms/unit2-dc/mergeSort";
import { MAX_STEPS, createStepRecorder } from "../types/pluginContract";
import { normalizeRunOutput, resolveStepPayload } from "../engine/playbackEngine";

describe("Phase 1 — Binary Search plugin", () => {
  test("finds target at exact index and passes correctness check", () => {
    const input = { array: [2, 5, 9, 14, 21, 33, 47], target: 21 };
    const output = binarySearchPlugin.run(input);

    expect(output.result).toEqual({ foundIndex: 4, target: 21, found: true });
    expect(output.correctnessCheck.passed).toBe(true);
    expect(output.steps.length).toBeGreaterThan(2);

    const lastStep = output.steps[output.steps.length - 1];
    expect(lastStep.type).toBe("found");
    expect(lastStep.stats.comparisons).toBeGreaterThanOrEqual(1);
    output.steps.forEach(s => {
      expect(s.pseudocodeLine).toBeGreaterThanOrEqual(0);
      expect(s.pseudocodeLine).toBeLessThan(binarySearchPlugin.meta.pseudocode.length);
      expect(typeof s.explanation).toBe("string");
    });
  });

  test("returns -1 when target is missing and passes correctness check", () => {
    const input = { array: [1, 4, 8, 12, 16], target: 10 };
    const output = binarySearchPlugin.run(input);

    expect(output.result).toEqual({ foundIndex: -1, target: 10, found: false });
    expect(output.correctnessCheck.passed).toBe(true);
    expect(output.steps[output.steps.length - 1].type).toBe("not-found");
  });

  test("rejects unsorted input or exceeding max cap", () => {
    expect(binarySearchPlugin.validateInput({ array: [5, 2, 9], target: 2 }).valid).toBe(false);
    const oversized = Array.from({ length: 40 }, (_, i) => i);
    expect(binarySearchPlugin.validateInput({ array: oversized, target: 5 }).valid).toBe(false);
  });
});

describe("Phase 1 — Merge Sort plugin", () => {
  test("sorts reverse-sorted array and maintains callStack and recursionTree", () => {
    const input = { array: [64, 52, 45, 37, 29, 21, 14, 8] };
    const output = mergeSortPlugin.run(input);

    expect(output.result.sortedArray).toEqual([8, 14, 21, 29, 37, 45, 52, 64]);
    expect(output.correctnessCheck.passed).toBe(true);

    const hasCallStack = output.steps.some(s => Array.isArray(s.callStack) && s.callStack.length > 0);
    const hasTree = output.steps.some(
      s => s.recursionTree && Array.isArray(s.recursionTree.nodes) && s.recursionTree.nodes.length > 1
    );
    expect(hasCallStack).toBe(true);
    expect(hasTree).toBe(true);
  });

  test("handles duplicates and negative numbers accurately", () => {
    const input = { array: [12, -4, 7, 12, 0, -9, 7, 3] };
    const output = mergeSortPlugin.run(input);

    expect(output.result.sortedArray).toEqual([-9, -4, 0, 3, 7, 7, 12, 12]);
    expect(output.correctnessCheck.passed).toBe(true);
  });

  test("rejects oversized arrays beyond cap", () => {
    const tooBig = Array.from({ length: 30 }, (_, i) => 30 - i);
    expect(mergeSortPlugin.validateInput({ array: tooBig }).valid).toBe(false);
  });
});

describe("Phase 1 — Playback Engine (20,000 cap & delta keyframes)", () => {
  test("caps recorded steps at MAX_STEPS (20,000) and flags truncated", () => {
    const rec = createStepRecorder(MAX_STEPS);
    for (let i = 0; i < MAX_STEPS + 250; i++) {
      rec.push({ type: "tick", payload: { i }, pseudocodeLine: 0, explanation: "step", variables: {}, stats: {} });
    }
    const output = rec.finalize("ok", { passed: true, details: "ok" });
    expect(output.steps.length).toBe(MAX_STEPS);
    expect(output.truncated).toBe(true);
    expect(output.totalGeneratedSteps).toBe(MAX_STEPS + 250);
  });

  test("reconstructs delta-based table steps accurately via keyframes", () => {
    const rawSteps = [
      {
        type: "init",
        payload: { table: [[0, 0], [0, 0]], note: "start" },
        pseudocodeLine: 0,
        explanation: "init",
        variables: {},
        stats: {}
      }
    ];
    for (let k = 1; k <= 120; k++) {
      rawSteps.push({
        type: "table-cell",
        delta: {
          tableCells: [{ row: k % 2, col: Math.floor(k / 2) % 2, value: k }],
          note: `step-${k}`
        },
        pseudocodeLine: 1,
        explanation: `cell ${k}`,
        variables: { k },
        stats: { filled: k }
      });
    }

    const normalized = normalizeRunOutput({ steps: rawSteps, result: 120 });
    expect(normalized.keyframes).toBeTruthy();

    const step75 = resolveStepPayload(normalized.steps, 75, normalized.keyframes);
    expect(step75.note).toBe("step-75");
    expect(step75.table[1][1]).toBe(75);

    const step0 = resolveStepPayload(normalized.steps, 0, normalized.keyframes);
    expect(step0.note).toBe("start");
    expect(step0.table).toEqual([[0, 0], [0, 0]]);
  });
});
