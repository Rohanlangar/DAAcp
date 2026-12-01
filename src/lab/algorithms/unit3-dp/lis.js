import { createStepRecorder } from "../../types/pluginContract";
import { createArrayInputConfig, validateArrayInput, generateRandomArray } from "../shared/arrayHelpers";

const MAX_SIZE = 14;

const lisPlugin = {
  meta: {
    id: "lis",
    name: "Longest Increasing Subsequence (LIS)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "lis",
    route: "/lab/dp/lis",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 8,
    maxInputSize: MAX_SIZE,
    complexity: {
      best: "Θ(n²)",
      average: "Θ(n²)",
      worst: "O(n²)",
      space: "O(n)"
    },
    overview:
      "Computes dp[i] = length of the longest strictly increasing subsequence ending at index i via O(n²) DP transitions, then backtraces the optimal subsequence.",
    correctness:
      "Any increasing subsequence ending at i extends some increasing subsequence ending at j < i with arr[j] < arr[i], or starts fresh with length 1.",
    pseudocode: [
      "function LIS(arr):",
      "  dp[0..n-1] = 1; parent[0..n-1] = -1",
      "  for i = 1 to n - 1:",
      "    for j = 0 to i - 1:",
      "      if arr[j] < arr[i] and dp[j] + 1 > dp[i]:",
      "        dp[i] = dp[j] + 1; parent[i] = j",
      "  backtrace from argmax(dp) via parent[]"
    ],
    presets: [
      {
        id: "lis-clrs",
        label: "Classic [10, 22, 9, 33, 21, 50, 41, 60] (Len 5)",
        description: "Finds [10, 22, 33, 50, 60] or [10, 22, 33, 41, 60]",
        input: { array: [10, 22, 9, 33, 21, 50, 41, 60] }
      },
      {
        id: "lis-alt",
        label: "Alternating [3, 10, 2, 1, 20, 4, 25]",
        description: "Multiple competing chains resolved by parent pointers",
        input: { array: [3, 10, 2, 1, 20, 4, 25] }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE, minSize: 3 }),
  generateInput: ({ size = 8 } = {}) => ({ array: generateRandomArray(size, 3, MAX_SIZE) }),
  validateInput: input => validateArrayInput(input, { minSize: 3, maxSize: MAX_SIZE }),

  run: input => {
    const arr = [...input.array];
    const n = arr.length;
    const rec = createStepRecorder();
    const dp = new Array(n).fill(1);
    const parent = new Array(n).fill(-1);
    const colHeaders = arr.map((_, i) => `i=${i}`);
    let transitions = 0;

    const snapshot = (activeCol, deps = [], traceCols = [], ans = "") => ({
      tableTitle: "LIS O(n²) DP & Parent Table",
      rowHeaders: ["arr[i]", "dp[i]", "parent"],
      colHeaders,
      table: [[...arr], [...dp], [...parent]],
      activeCell: activeCol !== null ? { row: 1, col: activeCol } : null,
      dependencies: deps.map(c => ({ row: 1, col: c })),
      backtraceCells: traceCols.flatMap(c => [{ row: 0, col: c }, { row: 1, col: c }]),
      reconstructedAnswer: ans
    });

    rec.push({
      type: "init",
      payload: snapshot(0),
      pseudocodeLine: 1,
      explanation: `Initialized dp[i] = 1 and parent[i] = -1 for all ${n} indices.`,
      variables: { i: 0 },
      stats: { comparisons: 0 }
    });

    for (let i = 1; i < n; i++) {
      for (let j = 0; j < i; j++) {
        transitions += 1;
        const canExtend = arr[j] < arr[i] && dp[j] + 1 > dp[i];
        if (canExtend) {
          dp[i] = dp[j] + 1;
          parent[i] = j;
        }
        rec.push({
          type: "compare",
          payload: snapshot(i, [j]),
          pseudocodeLine: canExtend ? 5 : 4,
          explanation: canExtend
            ? `arr[${j}] (${arr[j]}) < arr[${i}] (${arr[i]}): extend! dp[${i}] = ${dp[i]}, parent[${i}] = ${j}.`
            : `Check j=${j} (${arr[j]}) -> i=${i} (${arr[i]}): no improvement.`,
          variables: { i, j, "arr[j]": arr[j], "arr[i]": arr[i], "dp[i]": dp[i] },
          stats: { comparisons: transitions }
        });
      }
    }

    let bestIdx = 0;
    for (let i = 1; i < n; i++) {
      if (dp[i] > dp[bestIdx]) bestIdx = i;
    }

    const traceIndices = [];
    const subseq = [];
    for (let cur = bestIdx; cur !== -1; cur = parent[cur]) {
      traceIndices.unshift(cur);
      subseq.unshift(arr[cur]);
    }

    rec.push({
      type: "backtrace",
      payload: snapshot(null, [], traceIndices, `[${subseq.join(", ")}] (Length ${subseq.length})`),
      pseudocodeLine: 6,
      explanation: `Backtrace complete! LIS = [${subseq.join(", ")}] (length ${subseq.length}).`,
      variables: { lis: `[${subseq.join(", ")}]`, length: subseq.length },
      stats: { comparisons: transitions }
    });

    const strictlyInc = subseq.every((v, idx) => idx === 0 || subseq[idx - 1] < v);
    return rec.finalize(
      { lis: subseq, length: subseq.length },
      {
        passed: strictlyInc && subseq.length === dp[bestIdx],
        details: `Verified: [${subseq.join(", ")}] is strictly increasing with optimal length ${subseq.length}.`
      }
    );
  }
};

export default lisPlugin;
