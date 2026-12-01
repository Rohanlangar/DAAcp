import { createStepRecorder } from "../../types/pluginContract";

const MAX_POINTS = 18;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const closestPairPlugin = {
  meta: {
    id: "closest-pair",
    name: "Closest Pair of Points (D&C)",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "geometry",
    route: "/lab/dc/closest-pair",
    visualizer: "plane2d",
    heavy: false,
    minSize: 4,
    defaultSize: 8,
    maxInputSize: MAX_POINTS,
    recurrence: "T(n) = 2T(n/2) + Θ(n)",
    complexity: {
      best: "Ω(n log n)",
      average: "Θ(n log n)",
      worst: "O(n log n)",
      space: "O(n)"
    },
    overview:
      "Sorts 2D points by x-coordinate, recursively solves left/right halves to obtain d = min(dL, dR), and scans the vertical strip [midX - d, midX + d] sorted by y.",
    correctness:
      "By geometric packing in a d x 2d rectangle, at most 7 subsequent points in the y-sorted strip need to be checked per strip point.",
    pseudocode: [
      "function ClosestPair(Px, Py):",
      "  if |Px| <= 3: bruteForceClosest(Px)",
      "  midX = Px[floor(n/2)].x",
      "  dL = ClosestPair(Left); dR = ClosestPair(Right)",
      "  d = min(dL, dR)",
      "  strip = { p in Py : |p.x - midX| < d }",
      "  for each p in strip, check next <= 7 points q:",
      "    if dist(p, q) < d: update best pair & d",
      "  return bestPair"
    ],
    presets: [
      {
        id: "cp-cross",
        label: "Closest Pair Crosses Divide Strip (8 Points)",
        description: "Closest pair straddles x = midX so strip check improves d!",
        input: {
          points: [
            { id: "P1", label: "P1", x: 10, y: 80 },
            { id: "P2", label: "P2", x: 25, y: 20 },
            { id: "P3", label: "P3", x: 46, y: 52 },
            { id: "P4", label: "P4", x: 49, y: 55 },
            { id: "P5", label: "P5", x: 35, y: 70 },
            { id: "P6", label: "P6", x: 65, y: 25 },
            { id: "P7", label: "P7", x: 80, y: 75 },
            { id: "P8", label: "P8", x: 92, y: 40 }
          ]
        }
      },
      {
        id: "cp-cluster",
        label: "Dense Cluster on Right Half (8 Points)",
        description: "Closest pair found inside right recursive subproblem",
        input: {
          points: [
            { id: "A", label: "A", x: 12, y: 18 },
            { id: "B", label: "B", x: 28, y: 65 },
            { id: "C", label: "C", x: 40, y: 30 },
            { id: "D", label: "D", x: 64, y: 50 },
            { id: "E", label: "E", x: 67, y: 52 },
            { id: "F", label: "F", x: 82, y: 22 },
            { id: "G", label: "G", x: 88, y: 78 },
            { id: "H", label: "H", x: 52, y: 12 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Points (n)",
    customPlaceholder: "(10,20); (30,45); (48,50); (51,52); (80,30)",
    customHelp: `Semicolon-separated (x, y) pairs (4..${MAX_POINTS} points).`,
    formatInput: inp => (inp.points || []).map(p => `(${p.x},${p.y})`).join("; "),
    parseCustom: text => {
      const pairs = String(text || "")
        .split(";")
        .map(s => s.trim())
        .filter(Boolean);
      const pts = [];
      for (let i = 0; i < pairs.length; i++) {
        const clean = pairs[i].replace(/[()]/g, "");
        const [x, y] = clean.split(",").map(v => Number(v.trim()));
        if (Number.isNaN(x) || Number.isNaN(y)) {
          return { valid: false, error: `Invalid coordinate "${pairs[i]}". Use (x,y); (x2,y2).` };
        }
        pts.push({ id: `P${i + 1}`, label: `P${i + 1}`, x, y });
      }
      if (pts.length < 4 || pts.length > MAX_POINTS) {
        return { valid: false, error: `Provide between 4 and ${MAX_POINTS} points.` };
      }
      return { valid: true, value: { points: pts } };
    }
  },

  generateInput: ({ size = 8 } = {}) => {
    const n = Math.max(4, Math.min(size, MAX_POINTS));
    const points = Array.from({ length: n }, (_, i) => ({
      id: `P${i + 1}`,
      label: `P${i + 1}`,
      x: Math.floor(Math.random() * 90) + 5,
      y: Math.floor(Math.random() * 85) + 8
    }));
    return { points };
  },

  validateInput: input =>
    input && Array.isArray(input.points) && input.points.length >= 4 && input.points.length <= MAX_POINTS
      ? { valid: true, normalized: input }
      : { valid: false, error: `Provide 4 to ${MAX_POINTS} points.` },

  run: input => {
    const allPts = [...input.points].sort((a, b) => a.x - b.x);
    const rec = createStepRecorder();
    let comparisons = 0;
    let bestGlobal = { pair: [allPts[0], allPts[1]], distance: dist(allPts[0], allPts[1]) };

    const snapshot = (divideX = null, strip = null, comparingPair = null, stripIds = new Set()) => ({
      title: "2D Closest Pair — Divide & Strip Check",
      points: allPts.map(p => ({
        ...p,
        role:
          comparingPair && (comparingPair[0].id === p.id || comparingPair[1].id === p.id)
            ? "comparing"
            : bestGlobal.pair && (bestGlobal.pair[0].id === p.id || bestGlobal.pair[1].id === p.id)
            ? "best"
            : stripIds.has(p.id)
            ? "strip"
            : "default"
      })),
      divideX,
      strip,
      comparingPair,
      bestPair: bestGlobal
    });

    const solve = pts => {
      if (pts.length <= 3) {
        let localBest = { pair: [pts[0], pts[1]], distance: dist(pts[0], pts[1]) };
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            comparisons += 1;
            const d = dist(pts[i], pts[j]);
            if (d < localBest.distance) localBest = { pair: [pts[i], pts[j]], distance: d };
            if (d < bestGlobal.distance) bestGlobal = { pair: [pts[i], pts[j]], distance: d };
            rec.push({
              type: "brute-compare",
              payload: snapshot(null, null, [pts[i], pts[j]]),
              pseudocodeLine: 1,
              explanation: `Base case compare ${pts[i].label} & ${pts[j].label}: dist = ${d.toFixed(2)} (best = ${bestGlobal.distance.toFixed(2)}).`,
              variables: { pair: `${pts[i].label}-${pts[j].label}`, dist: d.toFixed(2), bestD: bestGlobal.distance.toFixed(2) },
              stats: { comparisons }
            });
          }
        }
        return localBest;
      }

      const mid = Math.floor(pts.length / 2);
      const midX = pts[mid].x;
      rec.push({
        type: "divide",
        payload: snapshot(midX),
        pseudocodeLine: 2,
        explanation: `Divide ${pts.length} points at vertical line x = ${midX}.`,
        variables: { midX, leftSize: mid, rightSize: pts.length - mid },
        stats: { comparisons }
      });

      const leftRes = solve(pts.slice(0, mid));
      const rightRes = solve(pts.slice(mid));
      let best = leftRes.distance <= rightRes.distance ? leftRes : rightRes;
      let d = best.distance;

      const stripPts = pts
        .filter(p => Math.abs(p.x - midX) < d)
        .sort((a, b) => a.y - b.y);
      const stripIds = new Set(stripPts.map(p => p.id));
      const stripBand = { leftX: midX - d, rightX: midX + d };

      rec.push({
        type: "strip",
        payload: snapshot(midX, stripBand, null, stripIds),
        pseudocodeLine: 5,
        explanation: `Construct strip [${(midX - d).toFixed(1)}, ${(midX + d).toFixed(1)}] with d = ${d.toFixed(2)} (${stripPts.length} points).`,
        variables: { midX, d: d.toFixed(2), stripCount: stripPts.length },
        stats: { comparisons }
      });

      for (let i = 0; i < stripPts.length; i++) {
        for (let j = i + 1; j < stripPts.length && stripPts[j].y - stripPts[i].y < d; j++) {
          comparisons += 1;
          const dij = dist(stripPts[i], stripPts[j]);
          if (dij < d) {
            d = dij;
            best = { pair: [stripPts[i], stripPts[j]], distance: dij };
            if (dij < bestGlobal.distance) bestGlobal = best;
          }
          rec.push({
            type: "strip-compare",
            payload: snapshot(midX, stripBand, [stripPts[i], stripPts[j]], stripIds),
            pseudocodeLine: 7,
            explanation: `Strip compare ${stripPts[i].label} & ${stripPts[j].label}: dist = ${dij.toFixed(2)} (d = ${d.toFixed(2)}).`,
            variables: { p: stripPts[i].label, q: stripPts[j].label, dist: dij.toFixed(2), d: d.toFixed(2) },
            stats: { comparisons }
          });
        }
      }

      return best;
    };

    const result = solve(allPts);

    let bruteMin = Infinity;
    for (let i = 0; i < allPts.length; i++) {
      for (let j = i + 1; j < allPts.length; j++) {
        bruteMin = Math.min(bruteMin, dist(allPts[i], allPts[j]));
      }
    }

    const passed = Math.abs(result.distance - bruteMin) < 1e-6;
    return rec.finalize(
      {
        pair: [result.pair[0].label, result.pair[1].label],
        distance: +result.distance.toFixed(4)
      },
      {
        passed,
        details: `Verified: D&C closest distance ${result.distance.toFixed(3)} matches exact all-pairs minimum ${bruteMin.toFixed(3)}.`
      }
    );
  }
};

export default closestPairPlugin;
