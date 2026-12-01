import { createStepRecorder } from "../../types/pluginContract";
import { createArrayInputConfig, validateArrayInput, generateRandomArray } from "../shared/arrayHelpers";

const MAX_SIZE = 20;

const orderStatisticsPlugin = {
  meta: {
    id: "order-statistics",
    name: "Order Statistics (Select & Median of Medians)",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "selection",
    route: "/lab/dc/order-statistics",
    visualizer: "array+recursion",
    heavy: false,
    minSize: 3,
    defaultSize: 10,
    maxInputSize: MAX_SIZE,
    recurrence: "T(n) <= T(n/5) + T(7n/10) + Θ(n)",
    complexity: {
      best: "Ω(n)",
      average: "Θ(n)",
      worst: "O(n) MoM / O(n²) Rand",
      space: "O(log n)"
    },
    overview:
      "Finds the k-th smallest element in linear time using Randomized Select or deterministic Median-of-Medians (splitting into groups of 5).",
    correctness:
      "Since only the partition containing target rank k is explored, each step reduces problem size geometrically while guaranteeing pivot rank within [3n/10, 7n/10] for MoM5.",
    pseudocode: [
      "function Select(arr, low, high, k):",
      "  if low == high: return arr[low]",
      "  // For MoM: split into groups of 5, find median of medians",
      "  pivot = choosePivot(arr, low, high)",
      "  p = partition(arr, low, high, pivot)",
      "  rank = p - low + 1",
      "  if k == rank: return arr[p]",
      "  else if k < rank: return Select(arr, low, p - 1, k)",
      "  else: return Select(arr, p + 1, high, k - rank)"
    ],
    presets: [
      {
        id: "os-mom5",
        label: "Deterministic Median of Medians (Groups of 5)",
        description: "Shows explicit groups of 5 and worst-case O(n) pivot guarantee",
        input: { array: [23, 17, 31, 8, 45, 12, 54, 19, 3, 28, 37, 11], k: 5, mode: "mom" }
      },
      {
        id: "os-random",
        label: "Randomized Select (k = 4th smallest)",
        description: "Expected O(n) Quickselect using uniform random pivot",
        input: { array: [42, 15, 8, 29, 51, 19, 34, 6], k: 4, mode: "random" }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE, minSize: 3, withParam: "k" }),
  generateInput: ({ size = 10 } = {}) => {
    const arr = generateRandomArray(size, 3, MAX_SIZE);
    return { array: arr, k: Math.ceil(arr.length / 2), mode: "mom" };
  },
  validateInput: input => validateArrayInput(input, { minSize: 3, maxSize: MAX_SIZE, withParam: "k" }),

  run: input => {
    const orig = [...input.array];
    const arr = [...input.array];
    const targetK = input.k;
    const mode = input.mode || "mom";
    const rec = createStepRecorder();
    let comparisons = 0;
    let nodeCounter = 0;

    const callStack = [];
    const treeNodes = [];
    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.map(n => ({ ...n })), activeNodeId: id });

    const medianOfSmall = slice => [...slice].sort((a, b) => a - b)[Math.floor(slice.length / 2)];

    const selectMoMPivotValue = (lo, hi) => {
      const sub = arr.slice(lo, hi + 1);
      const groups = [];
      const medians = [];
      for (let i = 0; i < sub.length; i += 5) {
        const g = sub.slice(i, i + 5);
        groups.push(g);
        medians.push(medianOfSmall(g));
      }
      return { groups, pivotVal: medianOfSmall(medians) };
    };

    const selectRec = (lo, hi, k, depth, parentId) => {
      const nodeId = `sel-${++nodeCounter}`;
      const nodeObj = {
        id: nodeId,
        parentId,
        label: `k=${k} [${lo}..${hi}]`,
        sublabel: "",
        depth,
        status: "active"
      };
      treeNodes.push(nodeObj);
      callStack.push({ id: nodeId, label: `Select(${lo}..${hi}, k=${k})`, depth });

      if (lo === hi) {
        nodeObj.status = "done";
        nodeObj.sublabel = `ans=${arr[lo]}`;
        rec.push({
          type: "found",
          payload: { array: [...arr], range: [lo, hi], roles: { [lo]: "found" } },
          pseudocodeLine: 1,
          explanation: `Base case [${lo}]: ${targetK}-th smallest is ${arr[lo]}.`,
          variables: { lo, hi, k, result: arr[lo] },
          stats: { comparisons },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        callStack.pop();
        return arr[lo];
      }

      let groups = null;
      let pIdx;
      if (mode === "mom") {
        const momInfo = selectMoMPivotValue(lo, hi);
        groups = momInfo.groups;
        pIdx = lo + arr.slice(lo, hi + 1).indexOf(momInfo.pivotVal);
      } else {
        pIdx = lo + Math.floor(Math.random() * (hi - lo + 1));
      }

      const pivotVal = arr[pIdx];
      [arr[pIdx], arr[hi]] = [arr[hi], arr[pIdx]];

      rec.push({
        type: "pivot",
        payload: {
          array: [...arr],
          range: [lo, hi],
          groups,
          pivotValue: pivotVal,
          roles: { [hi]: "pivot" }
        },
        pseudocodeLine: 3,
        explanation:
          mode === "mom"
            ? `Grouped [${lo}..${hi}] into ${groups.length} group(s) of <=5 -> Median of Medians pivot = ${pivotVal}.`
            : `Randomized Select picked pivot = ${pivotVal}.`,
        variables: { lo, hi, k, pivot: pivotVal },
        stats: { comparisons },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      let store = lo;
      for (let j = lo; j < hi; j++) {
        comparisons += 1;
        if (arr[j] <= pivotVal) {
          [arr[store], arr[j]] = [arr[j], arr[store]];
          store += 1;
        }
      }
      [arr[store], arr[hi]] = [arr[hi], arr[store]];
      const rank = store - lo + 1;

      rec.push({
        type: "partition",
        payload: {
          array: [...arr],
          range: [lo, hi],
          pivotValue: pivotVal,
          roles: { [store]: k === rank ? "found" : "pivot" }
        },
        pseudocodeLine: 5,
        explanation: `Pivot ${pivotVal} landed at rank ${rank} (target k = ${k}).`,
        variables: { lo, hi, k, rank, pivotIndex: store },
        stats: { comparisons },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      let ans;
      if (k === rank) {
        ans = arr[store];
      } else if (k < rank) {
        ans = selectRec(lo, store - 1, k, depth + 1, nodeId);
      } else {
        ans = selectRec(store + 1, hi, k - rank, depth + 1, nodeId);
      }

      nodeObj.status = "done";
      nodeObj.sublabel = `ans=${ans}`;
      callStack.pop();
      return ans;
    };

    const answer = selectRec(0, arr.length - 1, targetK, 0, null);
    const expected = [...orig].sort((a, b) => a - b)[targetK - 1];

    return rec.finalize(
      { k: targetK, kthSmallest: answer },
      {
        passed: answer === expected,
        details: `Verified: ${targetK}-th smallest element is ${answer} (sorted[${targetK - 1}] == ${expected}).`
      }
    );
  }
};

export default orderStatisticsPlugin;
