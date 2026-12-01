/**
 * Empirical Complexity Fitter: runs a registered plugin across increasing sizes n,
 * records both primary operation counts & wall-clock ms, and fits candidate Big-O
 * curves (n, n log n, n^2, n^3, 2^n) with least-squares R^2.
 */

import { getPluginById } from "../registry/algorithmRegistry";

const CANDIDATE_MODELS = [
  { id: "n", label: "O(n)", fn: n => n, color: "#4caf50" },
  { id: "nlogn", label: "O(n log n)", fn: n => n * Math.log2(Math.max(n, 2)), color: "#29b6f6" },
  { id: "n2", label: "O(n²)", fn: n => n * n, color: "#ff9800" },
  { id: "n3", label: "O(n³)", fn: n => n * n * n, color: "#ab47bc" },
  { id: "2n", label: "O(2^n)", fn: n => Math.pow(2, Math.min(n, 22)), color: "#ef5350" }
];

export const fitModelR2 = (points, basisFn) => {
  if (!points || points.length < 2) return { coeff: 1, r2: 0, predicted: [] };
  const xs = points.map(p => basisFn(p.x));
  const ys = points.map(p => p.y);

  let num = 0;
  let den = 0;
  for (let i = 0; i < xs.length; i++) {
    num += xs[i] * ys[i];
    den += xs[i] * xs[i];
  }
  const coeff = den > 0 ? num / den : 1;

  const meanY = ys.reduce((a, b) => a + b, 0) / ys.length;
  let ssTot = 0;
  let ssRes = 0;
  const predicted = [];

  for (let i = 0; i < xs.length; i++) {
    const yHat = coeff * xs[i];
    predicted.push({ x: points[i].x, y: +yHat.toFixed(2) });
    ssTot += (ys[i] - meanY) ** 2;
    ssRes += (ys[i] - yHat) ** 2;
  }

  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 1;
  return { coeff, r2: +r2.toFixed(4), predicted };
};

export const extractOperationCount = output => {
  if (!output || !output.steps || output.steps.length === 0) return 0;
  const last = output.steps[output.steps.length - 1];
  const stats = (last && last.stats) || {};
  const vals = Object.values(stats).filter(v => typeof v === "number");
  if (vals.length === 0) return output.steps.length;
  // Combine primary operation counters + step count fallback
  const opSum =
    (stats.comparisons || 0) +
    (stats.shifts || 0) +
    (stats.swaps || 0) +
    (stats.writes || 0) +
    (stats.cellsFilled || 0) +
    (stats.splitsEvaluated || 0) +
    (stats.updates || 0) +
    (stats.relaxations || 0) +
    (stats.statesExplored || 0);
  return opSum > 0 ? opSum : output.steps.length;
};

export const runEmpiricalFit = pluginId => {
  const plugin = getPluginById(pluginId);
  if (!plugin) return { error: `Plugin "${pluginId}" not found.` };

  const minN = Math.max(3, plugin.meta.minSize || 3);
  const maxN = Math.min(plugin.meta.maxInputSize || 20, 20);
  const step = Math.max(1, Math.floor((maxN - minN) / 5));

  const measurements = [];
  for (let n = minN; n <= maxN; n += step) {
    const input = plugin.generateInput({ size: n });
    const t0 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const out = plugin.run(input);
    const t1 = typeof performance !== "undefined" ? performance.now() : Date.now();
    const ops = extractOperationCount(out);
    measurements.push({
      x: n,
      y: ops,
      timeMs: +(t1 - t0).toFixed(3),
      steps: out.steps.length
    });
  }

  const fits = CANDIDATE_MODELS.map(m => {
    const res = fitModelR2(measurements, m.fn);
    return {
      ...m,
      coeff: +res.coeff.toFixed(4),
      r2: res.r2,
      predicted: res.predicted
    };
  }).sort((a, b) => b.r2 - a.r2);

  return {
    pluginId,
    name: plugin.meta.name,
    theoretical: plugin.meta.complexity,
    measurements,
    fits,
    bestFit: fits[0]
  };
};
