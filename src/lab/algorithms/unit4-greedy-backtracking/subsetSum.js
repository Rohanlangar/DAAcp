import { createStepRecorder } from "../../types/pluginContract";
import { createArrayInputConfig, validateArrayInput } from "../shared/arrayHelpers";

const MAX_SET = 10;

const subsetSumPlugin = {
  meta: {
    id: "subset-sum",
    name: "Subset Sum (Backtracking + Bounding)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Backtracking",
    problemType: "subset-sum",
    route: "/lab/backtracking/subset-sum",
    visualizer: "array+recursion",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: MAX_SET,
    complexity: {
      best: "O(n)",
      average: "O(2^n)",
      worst: "O(2^n)",
      space: "O(n) stack"
    },
    overview:
      "Finds a subset summing to target M using state-space backtracking with two bounding functions: prune when curSum > M or when curSum + remainingSum < M.",
    correctness:
      "If curSum > M (all weights positive) or curSum + remaining < M, no descendant leaf can reach M, so pruning is 100% sound.",
    pseudocode: [
      "function SubsetSum(idx, curSum, remSum):",
      "  if curSum == target: return TRUE  // FOUND",
      "  if curSum > target or curSum + remSum < target:",
      "    PRUNE branch  // bound violated",
      "  include arr[idx]: SubsetSum(idx+1, curSum+arr[idx], remSum-arr[idx])",
      "  exclude arr[idx]: SubsetSum(idx+1, curSum, remSum-arr[idx])"
    ],
    presets: [
      {
        id: "ss-classic",
        label: "Set [3, 5, 6, 7, 10], Target = 15",
        description: "Finds [3, 5, 7] or [5, 10] while bounding unreachable branches",
        input: { array: [3, 5, 6, 7, 10], target: 15 }
      },
      {
        id: "ss-impossible",
        label: "Unreachable Target [2, 4, 8, 12], Target = 15",
        description: "Even weights cannot sum to odd target; bounding prunes fast",
        input: { array: [2, 4, 8, 12], target: 15 }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SET, minSize: 3, withParam: "target" }),
  generateInput: ({ size = 6 } = {}) => {
    const n = Math.max(3, Math.min(size, MAX_SET));
    const array = Array.from({ length: n }, () => Math.floor(Math.random() * 14) + 2).sort((a, b) => a - b);
    const target = array[0] + array[Math.min(2, n - 1)] + array[n - 1];
    return { array, target };
  },
  validateInput: input => {
    const base = validateArrayInput(input, { minSize: 2, maxSize: MAX_SET, withParam: "target" });
    if (!base.valid) return base;
    if (input.array.some(v => v <= 0) || input.target < 0) {
      return { valid: false, error: "Positive integers required for bounding." };
    }
    return base;
  },

  run: input => {
    const arr = [...input.array];
    const target = input.target;
    const rec = createStepRecorder();
    const totalSum = arr.reduce((a, b) => a + b, 0);
    const chosenIdx = new Set();
    const callStack = [];
    const treeNodes = [];
    let nodeCounter = 0;
    let statesExplored = 0;
    let statesPruned = 0;

    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.slice(-40).map(n => ({ ...n })), activeNodeId: id });
    const roles = (curIdx = -1, found = false) => {
      const r = {};
      arr.forEach((_, i) => {
        if (chosenIdx.has(i)) r[i] = found ? "found" : "pivot";
        else if (i === curIdx) r[i] = "comparing";
        else if (i < curIdx) r[i] = "discarded";
        else r[i] = "active";
      });
      return r;
    };

    const solve = (idx, curSum, remSum, depth, parentId, tag = "start") => {
      statesExplored += 1;
      const id = `ss-${++nodeCounter}`;
      const node = { id, parentId, label: `s=${curSum}`, sublabel: tag, depth, status: "active" };
      treeNodes.push(node);
      callStack.push({ id, label: `SS(i=${idx}, sum=${curSum})`, depth });

      if (curSum === target) {
        node.status = "done";
        node.sublabel = "MATCH";
        rec.push({
          type: "found",
          payload: { array: arr, target, roles: roles(idx, true) },
          pseudocodeLine: 1,
          explanation: `Subset reached exact target ${target}: [${Array.from(chosenIdx).map(i => arr[i]).join(", ")}]!`,
          variables: { curSum, target, subset: Array.from(chosenIdx).map(i => arr[i]).join(", ") },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
        callStack.pop();
        return true;
      }

      if (curSum > target || curSum + remSum < target || idx >= arr.length) {
        statesPruned += 1;
        node.status = "pruned";
        node.sublabel = curSum > target ? ">target" : "<bound";
        rec.push({
          type: "prune",
          payload: { array: arr, target, roles: roles(idx) },
          pseudocodeLine: 3,
          explanation:
            curSum > target
              ? `PRUNE at sum=${curSum} > target (${target}).`
              : `PRUNE at sum=${curSum} + remaining=${remSum} < target (${target}).`,
          variables: { idx, curSum, remSum, target },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
        callStack.pop();
        return false;
      }

      chosenIdx.add(idx);
      rec.push({
        type: "include",
        payload: { array: arr, target, roles: roles(idx) },
        pseudocodeLine: 4,
        explanation: `Include arr[${idx}] = ${arr[idx]} -> curSum = ${curSum + arr[idx]}.`,
        variables: { idx, val: arr[idx], curSum: curSum + arr[idx], remSum: remSum - arr[idx] },
        stats: { statesExplored, statesPruned },
        callStack: cloneStack(),
        recursionTree: cloneTree(id)
      });
      if (solve(idx + 1, curSum + arr[idx], remSum - arr[idx], depth + 1, id, `+${arr[idx]}`)) {
        node.status = "done";
        callStack.pop();
        return true;
      }
      chosenIdx.delete(idx);

      rec.push({
        type: "exclude",
        payload: { array: arr, target, roles: roles(idx) },
        pseudocodeLine: 5,
        explanation: `Exclude arr[${idx}] = ${arr[idx]} -> curSum remains ${curSum}.`,
        variables: { idx, val: arr[idx], curSum, remSum: remSum - arr[idx] },
        stats: { statesExplored, statesPruned },
        callStack: cloneStack(),
        recursionTree: cloneTree(id)
      });
      if (solve(idx + 1, curSum, remSum - arr[idx], depth + 1, id, `-${arr[idx]}`)) {
        node.status = "done";
        callStack.pop();
        return true;
      }

      node.status = "pruned";
      callStack.pop();
      return false;
    };

    const found = solve(0, 0, totalSum, 0, null);
    const subset = Array.from(chosenIdx).map(i => arr[i]);
    const sumOk = !found || subset.reduce((a, b) => a + b, 0) === target;

    return rec.finalize(
      { found, subset, target, statesExplored, statesPruned },
      {
        passed: sumOk,
        details: found
          ? `Verified: subset [${subset.join(" + ")}] = ${target} (explored ${statesExplored}, pruned ${statesPruned}).`
          : `Verified: no subset sums to ${target} (explored ${statesExplored}, pruned ${statesPruned}).`
      }
    );
  }
};

export default subsetSumPlugin;
