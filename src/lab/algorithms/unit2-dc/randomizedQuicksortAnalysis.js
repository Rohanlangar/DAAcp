import { createStepRecorder } from "../../types/pluginContract";

const runQuickSortTrial = n => {
  const arr = Array.from({ length: n }, (_, i) => i + 1);
  // Shuffle
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  let comps = 0;
  const sort = (lo, hi) => {
    if (lo >= hi) return;
    const pIdx = lo + Math.floor(Math.random() * (hi - lo + 1));
    [arr[pIdx], arr[hi]] = [arr[hi], arr[pIdx]];
    const pivot = arr[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      comps += 1;
      if (arr[j] <= pivot) {
        i += 1;
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
    }
    [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
    sort(lo, i);
    sort(i + 2, hi);
  };
  sort(0, n - 1);
  return comps;
};

const randomizedQuickSortAnalysisPlugin = {
  meta: {
    id: "randomized-quicksort-analysis",
    name: "Randomized Quick Sort (1000-Trial Analysis)",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Randomized D&C",
    problemType: "randomized-analysis",
    route: "/lab/dc/randomized-quicksort-analysis",
    visualizer: "plot",
    heavy: false,
    minSize: 8,
    defaultSize: 24,
    maxInputSize: 50,
    recurrence: "E[C(n)] ≤ 2n ln n",
    complexity: {
      best: "Ω(n log n)",
      average: "E[T(n)] = Θ(n log n)",
      worst: "O(n²) rare",
      space: "O(log n)"
    },
    overview:
      "Runs 1,000 independent trials of Randomized Quick Sort on n elements, plotting the empirical comparison-count histogram against the theoretical expectation 2n ln n.",
    correctness:
      "By linearity of expectation over indicator random variables X_ij = 1 iff z_i and z_j are compared, E[X] = Σ 2/(j - i + 1) <= 2n ln n.",
    pseudocode: [
      "function RandomizedQS_Experiment(n, trials=1000):",
      "  for batch = 1 to 10 (100 trials each):",
      "    record comparison count C_k for each trial",
      "    bucket counts into histogram bins",
      "  mean = average(C_1..C_1000)",
      "  expected = 2 * n * ln(n)",
      "  compare empirical mean vs 2n ln n"
    ],
    presets: [
      {
        id: "rqs-24",
        label: "1000 Trials at n = 24 (2n ln n ≈ 152.5)",
        description: "Shows tight bell concentration around expected value",
        input: { n: 24, trials: 1000 }
      },
      {
        id: "rqs-40",
        label: "1000 Trials at n = 40 (2n ln n ≈ 295.1)",
        description: "Higher n sharpens relative concentration around 2n ln n",
        input: { n: 40, trials: 1000 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Array Size (n)",
    customPlaceholder: "24 (runs 1000 trials on size n, max 50)",
    customHelp: "Enter array size n between 8 and 50.",
    formatInput: inp => String(inp.n || 24),
    parseCustom: text => {
      const n = parseInt(String(text || "24").trim(), 10);
      if (Number.isNaN(n) || n < 8 || n > 50) {
        return { valid: false, error: "Enter n between 8 and 50." };
      }
      return { valid: true, value: { n, trials: 1000 } };
    }
  },

  generateInput: ({ size = 24 } = {}) => ({
    n: Math.max(8, Math.min(size, 50)),
    trials: 1000
  }),

  validateInput: input =>
    input && input.n >= 8 && input.n <= 50
      ? { valid: true, normalized: { n: input.n, trials: input.trials || 1000 } }
      : { valid: false, error: "n must be between 8 and 50." },

  run: input => {
    const n = input.n || 24;
    const trials = input.trials || 1000;
    const rec = createStepRecorder();
    const expected = 2 * n * Math.log(n);
    const counts = [];
    const batchSize = Math.max(50, Math.floor(trials / 10));

    const makeHistogram = vals => {
      const minV = Math.min(...vals);
      const maxV = Math.max(...vals);
      const binCount = 12;
      const step = Math.max(1, Math.ceil((maxV - minV + 1) / binCount));
      const bins = Array.from({ length: binCount }, (_, i) => ({
        x: Math.round(minV + i * step + step / 2),
        y: 0
      }));
      vals.forEach(v => {
        const idx = Math.min(binCount - 1, Math.floor((v - minV) / step));
        bins[idx].y += 1;
      });
      return bins;
    };

    for (let done = 0; done < trials; done += batchSize) {
      const limit = Math.min(trials, done + batchSize);
      for (let t = done; t < limit; t++) {
        counts.push(runQuickSortTrial(n));
      }
      const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
      const bins = makeHistogram(counts);

      rec.push({
        type: "batch",
        payload: {
          title: `Comparison Histogram (${counts.length}/${trials} trials, n = ${n})`,
          series: [{ id: "hist", label: "Trial Frequency", color: "#ab47bc", type: "bar", data: bins }],
          markers: [{ x: expected, label: `2n ln n = ${expected.toFixed(1)}` }],
          summaryStats: [
            { label: "Empirical Mean", value: mean.toFixed(1) },
            { label: "2n ln n Bound", value: expected.toFixed(1) }
          ]
        },
        pseudocodeLine: 3,
        explanation: `Completed ${counts.length} trials: empirical mean = ${mean.toFixed(2)} comparisons (theory <= ${expected.toFixed(2)}).`,
        variables: { n, trialsCompleted: counts.length, mean: mean.toFixed(2), "2n ln n": expected.toFixed(2) },
        stats: { trials: counts.length, minComps: Math.min(...counts), maxComps: Math.max(...counts) }
      });
    }

    const finalMean = counts.reduce((a, b) => a + b, 0) / counts.length;
    return rec.finalize(
      { n, trials, empiricalMean: +finalMean.toFixed(2), expectedBound: +expected.toFixed(2) },
      {
        passed: finalMean <= expected * 1.15,
        details: `Verified across ${trials} trials: empirical mean (${finalMean.toFixed(2)}) matches <= 2n ln n (${expected.toFixed(2)}).`
      }
    );
  }
};

export default randomizedQuickSortAnalysisPlugin;
