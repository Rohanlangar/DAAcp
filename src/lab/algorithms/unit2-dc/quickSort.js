import { createStepRecorder } from "../../types/pluginContract";
import {
  createArrayInputConfig,
  validateArrayInput,
  generateRandomArray,
  verifySortedPermutation
} from "../shared/arrayHelpers";

const MAX_SIZE = 20;

const quickSortPlugin = {
  meta: {
    id: "quick-sort",
    name: "Quick Sort",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "sorting",
    route: "/lab/dc/quick-sort",
    visualizer: "array+recursion",
    heavy: false,
    minSize: 2,
    defaultSize: 8,
    maxInputSize: MAX_SIZE,
    recurrence: "T(n) = 2T(n/2) + Θ(n)",
    complexity: {
      best: "Ω(n log n)",
      average: "Θ(n log n)",
      worst: "O(n²)",
      space: "O(log n) avg stack"
    },
    overview:
      "Selects a pivot (last, first, median-of-three, or random), partitions elements around it in place, and recursively sorts both partitions.",
    correctness:
      "Lomuto Partition Invariant: Elements in [low..i] <= pivot, [i+1..j-1] > pivot. After placing pivot at i+1, every left element <= pivot <= every right element.",
    pseudocode: [
      "function QuickSort(arr, low, high):",
      "  if low >= high: return",
      "  pIdx = choosePivot(arr, low, high)",
      "  swap(arr[pIdx], arr[high]); pivot = arr[high]",
      "  i = low - 1",
      "  for j = low to high - 1:",
      "    if arr[j] <= pivot: i++; swap(arr[i], arr[j])",
      "  swap(arr[i + 1], arr[high]); p = i + 1",
      "  QuickSort(arr, low, p - 1)",
      "  QuickSort(arr, p + 1, high)"
    ],
    presets: [
      {
        id: "qs-last",
        label: "Last-Element Pivot (Mixed 8)",
        description: "Standard Lomuto partition using arr[high] as pivot",
        input: { array: [38, 27, 43, 3, 9, 82, 10, 19], pivotStrategy: "last" }
      },
      {
        id: "qs-first",
        label: "First-Element Pivot",
        description: "Uses arr[low] as pivot; swaps to end before partitioning",
        input: { array: [38, 27, 43, 3, 9, 82, 10, 19], pivotStrategy: "first" }
      },
      {
        id: "qs-median3",
        label: "Median-of-Three Pivot (Sorted Edge Case)",
        description: "Avoids O(n²) worst case on sorted input using median(low, mid, high)",
        input: { array: [5, 12, 19, 24, 33, 41, 56, 70], pivotStrategy: "median3" }
      },
      {
        id: "qs-random",
        label: "Randomized Pivot",
        description: "Uniformly picks a random pivot in [low..high] at each call",
        input: { array: [70, 56, 41, 33, 24, 19, 12, 5], pivotStrategy: "random" }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE }),
  generateInput: ({ size = 8 } = {}) => ({
    array: generateRandomArray(size, 2, MAX_SIZE),
    pivotStrategy: "last"
  }),
  validateInput: input => validateArrayInput(input, { maxSize: MAX_SIZE }),

  run: input => {
    const original = [...input.array];
    const arr = [...input.array];
    const strategy = input.pivotStrategy || "last";
    const rec = createStepRecorder();

    let comparisons = 0;
    let swaps = 0;
    let recursiveCalls = 0;
    let nodeCounter = 0;

    const sortedSet = new Set();
    const callStack = [];
    const treeNodes = [];

    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = activeId => ({
      nodes: treeNodes.map(n => ({ ...n })),
      activeNodeId: activeId
    });

    const roles = (low, high, extras = {}) => {
      const r = {};
      arr.forEach((_, idx) => {
        if (extras[idx]) r[idx] = extras[idx];
        else if (sortedSet.has(idx)) r[idx] = "sorted";
        else if (idx >= low && idx <= high) r[idx] = "active";
        else r[idx] = "discarded";
      });
      return r;
    };

    const pickPivotIdx = (low, high) => {
      if (strategy === "first") return low;
      if (strategy === "random") return low + Math.floor(Math.random() * (high - low + 1));
      if (strategy === "median3") {
        const mid = Math.floor((low + high) / 2);
        const trio = [
          { idx: low, val: arr[low] },
          { idx: mid, val: arr[mid] },
          { idx: high, val: arr[high] }
        ].sort((a, b) => a.val - b.val);
        return trio[1].idx;
      }
      return high;
    };

    const swap = (a, b) => {
      if (a === b) return;
      const t = arr[a];
      arr[a] = arr[b];
      arr[b] = t;
      swaps += 1;
    };

    const qs = (low, high, depth, parentId) => {
      recursiveCalls += 1;
      const nodeId = `qs-${++nodeCounter}`;
      const nodeObj = {
        id: nodeId,
        parentId,
        label: `[${low}..${high}]`,
        sublabel: arr.slice(low, high + 1).join(","),
        depth,
        status: "active"
      };
      treeNodes.push(nodeObj);
      callStack.push({
        id: nodeId,
        label: `QuickSort(${low}, ${high})`,
        args: `strategy=${strategy}`,
        depth
      });

      rec.push({
        type: "call",
        payload: { array: [...arr], range: [low, high], roles: roles(low, high) },
        pseudocodeLine: 0,
        explanation: `Call QuickSort(${low}, ${high}) at depth ${depth}.`,
        variables: { low, high, strategy, depth },
        stats: { comparisons, swaps, recursiveCalls },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      if (low >= high) {
        if (low === high) sortedSet.add(low);
        nodeObj.status = "done";
        rec.push({
          type: "base-case",
          payload: { array: [...arr], range: [low, high], roles: roles(low, high) },
          pseudocodeLine: 1,
          explanation: `Base case for [${low}..${high}] (size <= 1).`,
          variables: { low, high, depth },
          stats: { comparisons, swaps, recursiveCalls },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        callStack.pop();
        return;
      }

      const chosen = pickPivotIdx(low, high);
      swap(chosen, high);
      const pivot = arr[high];

      rec.push({
        type: "pivot",
        payload: {
          array: [...arr],
          range: [low, high],
          pivotValue: pivot,
          roles: roles(low, high, { [high]: "pivot" })
        },
        pseudocodeLine: 3,
        explanation: `Selected pivot = ${pivot} (${strategy} strategy), placed at arr[${high}].`,
        variables: { low, high, pivot, i: low - 1 },
        stats: { comparisons, swaps, recursiveCalls },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      let i = low - 1;
      for (let j = low; j < high; j++) {
        comparisons += 1;
        const le = arr[j] <= pivot;
        rec.push({
          type: "compare",
          payload: {
            array: [...arr],
            range: [low, high],
            low: i + 1,
            mid: j,
            high,
            pivotValue: pivot,
            roles: roles(low, high, { [high]: "pivot", [j]: "comparing" })
          },
          pseudocodeLine: 6,
          explanation: `Compare arr[${j}] (${arr[j]}) <= pivot (${pivot}): ${le ? "swap left" : "keep right"}.`,
          variables: { low, high, i, j, pivot, "arr[j]": arr[j] },
          stats: { comparisons, swaps, recursiveCalls },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });

        if (le) {
          i += 1;
          if (i !== j) {
            swap(i, j);
            rec.push({
              type: "swap",
              payload: {
                array: [...arr],
                range: [low, high],
                pivotValue: pivot,
                roles: roles(low, high, { [high]: "pivot", [i]: "swapping", [j]: "swapping" })
              },
              pseudocodeLine: 6,
              explanation: `Swapped arr[${i}] and arr[${j}] (${arr[i]} <-> ${arr[j]}).`,
              variables: { low, high, i, j, pivot },
              stats: { comparisons, swaps, recursiveCalls },
              callStack: cloneStack(),
              recursionTree: cloneTree(nodeId)
            });
          }
        }
      }

      swap(i + 1, high);
      const p = i + 1;
      sortedSet.add(p);
      nodeObj.sublabel = `piv=${pivot}@${p}`;

      rec.push({
        type: "partition-done",
        payload: { array: [...arr], range: [low, high], roles: roles(low, high, { [p]: "sorted" }) },
        pseudocodeLine: 7,
        explanation: `Placed pivot ${pivot} in final sorted slot ${p}. Left: [${low}..${p - 1}], Right: [${p + 1}..${high}].`,
        variables: { low, high, pivotIndex: p, pivot },
        stats: { comparisons, swaps, recursiveCalls },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      qs(low, p - 1, depth + 1, nodeId);
      qs(p + 1, high, depth + 1, nodeId);

      nodeObj.status = "done";
      callStack.pop();
    };

    qs(0, arr.length - 1, 0, null);
    arr.forEach((_, idx) => sortedSet.add(idx));

    rec.push({
      type: "done",
      payload: { array: [...arr], range: [0, arr.length - 1], roles: roles(0, arr.length - 1) },
      pseudocodeLine: 0,
      explanation: `Quick Sort complete! Sorted: [${arr.join(", ")}].`,
      variables: { strategy },
      stats: { comparisons, swaps, recursiveCalls },
      callStack: [],
      recursionTree: cloneTree(null)
    });

    return rec.finalize({ sortedArray: [...arr] }, verifySortedPermutation(original, arr));
  }
};

export default quickSortPlugin;
