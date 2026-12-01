import { createStepRecorder } from "../../types/pluginContract";
import insertionSortPlugin from "./insertionSort";
import bubbleSortPlugin from "./bubbleSort";
import linearSearchPlugin from "./linearSearch";

const ALGO_MAP = {
  "insertion-sort": { name: "Insertion Sort", runner: arr => insertionSortPlugin.run({ array: arr }) },
  "bubble-sort": { name: "Bubble Sort", runner: arr => bubbleSortPlugin.run({ array: arr }) },
  "linear-search": {
    name: "Linear Search",
    runner: (arr, targetMode) =>
      linearSearchPlugin.run({
        array: arr,
        target:
          targetMode === "best"
            ? arr[0]
            : targetMode === "avg"
            ? arr[Math.floor(arr.length / 2)]
            : -9999
      })
  }
};

const getOps = out => {
  const last = out.steps[out.steps.length - 1];
  const st = (last && last.stats) || {};
  return (st.comparisons || 0) + (st.shifts || 0) + (st.swaps || 0);
};

const caseRunnerPlugin = {
  meta: {
    id: "case-runner",
    name: "Best / Average / Worst Case Runner",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Interactive Explainer",
    problemType: "case-analysis",
    route: "/lab/unit1/case-runner",
    visualizer: "plot",
    heavy: false,
    minSize: 8,
    defaultSize: 20,
    maxInputSize: 24,
    complexity: {
      best: "Varies (Ω(1) / Ω(n))",
      average: "Θ(n) / Θ(n²)",
      worst: "O(n) / O(n²)",
      space: "O(1)"
    },
    overview:
      "Runs a chosen algorithm across Best (sorted / first hit), Average (random / middle), and Worst (reversed / missing) inputs over growing n and plots operation counts.",
    correctness:
      "Empirically confirms theoretical best, average, and worst-case growth separation.",
    pseudocode: [
      "function BenchmarkCases(algorithm, maxN):",
      "  for n = 4, 8, 12, ... up to maxN:",
      "    bestOps = run(algorithm, bestCaseInput(n))",
      "    avgOps  = run(algorithm, randomInput(n))",
      "    worstOps = run(algorithm, worstCaseInput(n))",
      "  plot(bestOps, avgOps, worstOps)"
    ],
    presets: [
      {
        id: "cr-insertion",
        label: "Insertion Sort (Ω(n) vs Θ(n²) vs O(n²))",
        description: "Shows dramatic gap between sorted O(n) and reversed O(n²)",
        input: { algorithmId: "insertion-sort", maxN: 20 }
      },
      {
        id: "cr-bubble",
        label: "Bubble Sort (Early-Exit vs Reverse)",
        description: "Sorted input finishes in 1 pass; reversed takes n(n-1)/2 swaps",
        input: { algorithmId: "bubble-sort", maxN: 20 }
      },
      {
        id: "cr-linear",
        label: "Linear Search (O(1) vs O(n))",
        description: "Index-0 match stays constant at 1 comparison; missing scales linearly",
        input: { algorithmId: "linear-search", maxN: 24 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Max Array Size (n)",
    customPlaceholder: "insertion-sort | 20   (or bubble-sort / linear-search)",
    customHelp: "Format: algorithmId | maxN (insertion-sort, bubble-sort, or linear-search).",
    formatInput: inp => `${inp.algorithmId} | ${inp.maxN}`,
    parseCustom: text => {
      const [id, nStr] = String(text || "").split("|").map(s => s.trim());
      if (!ALGO_MAP[id]) return { valid: false, error: "Choose insertion-sort, bubble-sort, or linear-search." };
      const maxN = Math.max(8, Math.min(parseInt(nStr || "20", 10) || 20, 24));
      return { valid: true, value: { algorithmId: id, maxN } };
    }
  },

  generateInput: ({ size = 20 } = {}) => ({
    algorithmId: "insertion-sort",
    maxN: Math.max(8, Math.min(size, 24))
  }),

  validateInput: input =>
    input && ALGO_MAP[input.algorithmId]
      ? { valid: true, normalized: input }
      : { valid: false, error: "Invalid algorithm selected." },

  run: input => {
    const { algorithmId, maxN = 20 } = input;
    const entry = ALGO_MAP[algorithmId];
    const rec = createStepRecorder();
    const bestSeries = [];
    const avgSeries = [];
    const worstSeries = [];

    for (let n = 4; n <= maxN; n += 4) {
      const sorted = Array.from({ length: n }, (_, i) => i + 1);
      const reversed = [...sorted].reverse();
      const random = [...sorted].sort((a, b) => ((a * 37) % n) - ((b * 37) % n));

      const bestOps = getOps(entry.runner(sorted, "best"));
      const avgOps = getOps(entry.runner(random, "avg"));
      const worstOps = getOps(entry.runner(reversed, "worst"));

      bestSeries.push({ x: n, y: bestOps });
      avgSeries.push({ x: n, y: avgOps });
      worstSeries.push({ x: n, y: worstOps });

      rec.push({
        type: "measure",
        payload: {
          title: `${entry.name} — Best vs Average vs Worst Operations`,
          series: [
            { id: "best", label: "Best Case", color: "#4caf50", type: "line", data: [...bestSeries] },
            { id: "avg", label: "Average Case", color: "#2979ff", type: "line", data: [...avgSeries] },
            { id: "worst", label: "Worst Case", color: "#ef5350", type: "line", data: [...worstSeries] }
          ],
          summaryStats: [
            { label: "Best (n=" + n + ")", value: bestOps },
            { label: "Worst (n=" + n + ")", value: worstOps }
          ]
        },
        pseudocodeLine: 4,
        explanation: `n = ${n}: Best = ${bestOps} ops, Average = ${avgOps} ops, Worst = ${worstOps} ops.`,
        variables: { n, bestOps, avgOps, worstOps },
        stats: { sizesMeasured: bestSeries.length }
      });
    }

    const lastBest = bestSeries[bestSeries.length - 1].y;
    const lastWorst = worstSeries[worstSeries.length - 1].y;
    return rec.finalize(
      { algorithmId, bestOps: lastBest, worstOps: lastWorst },
      {
        passed: lastBest <= lastWorst,
        details: `Verified across ${bestSeries.length} sizes: Best case (${lastBest} ops) <= Worst case (${lastWorst} ops) at n = ${maxN}.`
      }
    );
  }
};

export default caseRunnerPlugin;
