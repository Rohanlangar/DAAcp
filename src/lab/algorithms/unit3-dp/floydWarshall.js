import { createStepRecorder } from "../../types/pluginContract";

const MAX_VERTICES = 6;

const floydWarshallPlugin = {
  meta: {
    id: "floyd-warshall",
    name: "Floyd-Warshall (All-Pairs Shortest Path)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "all-pairs-sp",
    route: "/lab/dp/floyd-warshall",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 4,
    maxInputSize: MAX_VERTICES,
    complexity: {
      best: "Θ(V³)",
      average: "Θ(V³)",
      worst: "O(V³)",
      space: "O(V²)"
    },
    overview:
      "Computes all-pairs shortest path weights across V vertices by allowing intermediate vertices 0..k iteratively, highlighting relaxed matrix entries and reconstructing paths via next[i][j].",
    correctness:
      "Inductive invariant on k: after iteration k, dist[i][j] holds the shortest path from i to j using only intermediate vertices in {0..k}.",
    pseudocode: [
      "function FloydWarshall(W):",
      "  dist = copy(W); init next[i][j]",
      "  for k = 0 to V - 1:",
      "    for i = 0 to V - 1:",
      "      for j = 0 to V - 1:",
      "        if dist[i][k] + dist[k][j] < dist[i][j]:",
      "          dist[i][j] = dist[i][k] + dist[k][j]",
      "          next[i][j] = next[i][k]"
    ],
    presets: [
      {
        id: "fw-4",
        label: "4-Vertex Directed Graph (With Negative Edge)",
        description: "Shows multiple intermediate-vertex improvements across k=0..3",
        input: {
          labels: ["A", "B", "C", "D"],
          matrix: [
            [0, 3, Infinity, 7],
            [8, 0, 2, Infinity],
            [5, Infinity, 0, 1],
            [2, Infinity, Infinity, 0]
          ]
        }
      },
      {
        id: "fw-5",
        label: "5-Vertex Weighted Matrix",
        description: "Demonstrates step-by-step all-pairs matrix convergence",
        input: {
          labels: ["0", "1", "2", "3", "4"],
          matrix: [
            [0, 3, 8, Infinity, -4],
            [Infinity, 0, Infinity, 1, 7],
            [Infinity, 4, 0, Infinity, Infinity],
            [2, Infinity, -5, 0, Infinity],
            [Infinity, Infinity, Infinity, 6, 0]
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Vertices (V <= 6)",
    customPlaceholder: "0,3,INF,7; 8,0,2,INF; 5,INF,0,1; 2,INF,INF,0",
    customHelp: `Semicolon-separated rows (use INF for no direct edge, 3 <= V <= ${MAX_VERTICES}).`,
    formatInput: inp =>
      (inp.matrix || []).map(r => r.map(x => (x === Infinity ? "INF" : x)).join(",")).join("; "),
    parseCustom: text => {
      const rows = String(text || "")
        .split(";")
        .map(r =>
          r.split(",").map(v => {
            const s = v.trim().toUpperCase();
            return s === "INF" || s === "∞" ? Infinity : Number(s);
          })
        );
      const n = rows.length;
      if (n < 3 || n > MAX_VERTICES || rows.some(r => r.length !== n || r.some(Number.isNaN))) {
        return { valid: false, error: `Provide a valid ${3}..${MAX_VERTICES} square matrix.` };
      }
      return {
        valid: true,
        value: { labels: Array.from({ length: n }, (_, i) => `V${i}`), matrix: rows }
      };
    }
  },

  generateInput: ({ size = 4 } = {}) => {
    const n = Math.max(3, Math.min(size, MAX_VERTICES));
    const matrix = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) =>
        i === j ? 0 : Math.random() < 0.65 ? Math.floor(Math.random() * 12) + 1 : Infinity
      )
    );
    return { labels: Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i)), matrix };
  },

  validateInput: input =>
    input && Array.isArray(input.matrix) && input.matrix.length >= 3 && input.matrix.length <= MAX_VERTICES
      ? { valid: true, normalized: input }
      : { valid: false, error: `Vertices capped at ${MAX_VERTICES}.` },

  run: input => {
    const dist = input.matrix.map(r => [...r]);
    const n = dist.length;
    const labels = input.labels || Array.from({ length: n }, (_, i) => `V${i}`);
    const next = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (dist[i][j] < Infinity && i !== j ? labels[j] : "—"))
    );
    const rec = createStepRecorder();
    let updates = 0;

    rec.push({
      type: "init",
      payload: {
        tableTitle: "All-Pairs Shortest Path Matrix dist[i][j]",
        rowHeaders: labels,
        colHeaders: labels,
        table: dist.map(r => [...r]),
        secondaryTable: { title: "Next-Hop Table next[i][j]", table: next.map(r => [...r]) }
      },
      pseudocodeLine: 1,
      explanation: `Initialized V×V distance matrix (V=${n}).`,
      variables: { k: "—", V: n },
      stats: { updates }
    });

    for (let k = 0; k < n; k++) {
      const changed = [];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          if (dist[i][k] === Infinity || dist[k][j] === Infinity) continue;
          const throughK = dist[i][k] + dist[k][j];
          if (throughK < dist[i][j]) {
            dist[i][j] = throughK;
            next[i][j] = next[i][k];
            updates += 1;
            changed.push({ row: i, col: j });

            rec.push({
              type: "relax",
              payload: {
                tableTitle: `Floyd-Warshall (Intermediate k = ${labels[k]})`,
                rowHeaders: labels,
                colHeaders: labels,
                table: dist.map(r => [...r]),
                activeCell: { row: i, col: j },
                dependencies: [{ row: i, col: k }, { row: k, col: j }],
                updatedCells: [...changed],
                secondaryTable: { title: "Next-Hop Table next[i][j]", table: next.map(r => [...r]) }
              },
              pseudocodeLine: 6,
              explanation: `Via ${labels[k]}: dist[${labels[i]}][${labels[j]}] improved to ${dist[i][k]} + ${dist[k][j]} = ${throughK}.`,
              variables: { k: labels[k], i: labels[i], j: labels[j], newDist: throughK },
              stats: { updates }
            });
          }
        }
      }

      if (changed.length === 0) {
        rec.push({
          type: "pass-k",
          payload: {
            tableTitle: `Floyd-Warshall (Intermediate k = ${labels[k]})`,
            rowHeaders: labels,
            colHeaders: labels,
            table: dist.map(r => [...r]),
            secondaryTable: { title: "Next-Hop Table next[i][j]", table: next.map(r => [...r]) }
          },
          pseudocodeLine: 2,
          explanation: `Completed k = ${labels[k]}: no shorter paths discovered via ${labels[k]}.`,
          variables: { k: labels[k] },
          stats: { updates }
        });
      }
    }

    // Check triangle inequality across all pairs
    let ok = true;
    for (let i = 0; i < n; i++) {
      if (dist[i][i] < 0) ok = false; // negative cycle
      for (let j = 0; j < n; j++) {
        for (let k = 0; k < n; k++) {
          if (dist[i][k] < Infinity && dist[k][j] < Infinity && dist[i][j] > dist[i][k] + dist[k][j]) {
            ok = false;
          }
        }
      }
    }

    return rec.finalize(
      { matrix: dist, totalUpdates: updates },
      {
        passed: ok,
        details: `Verified: final matrix satisfies all-pairs triangle inequality across ${n} vertices (${updates} relaxations).`
      }
    );
  }
};

export default floydWarshallPlugin;
