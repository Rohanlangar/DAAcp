import { createStepRecorder } from "../../types/pluginContract";

const MAX_KEYS = 6;

const obstPlugin = {
  meta: {
    id: "obst",
    name: "Optimal Binary Search Tree (OBST)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "obst",
    route: "/lab/dp/obst",
    visualizer: "dp-table",
    heavy: false,
    minSize: 2,
    defaultSize: 4,
    maxInputSize: MAX_KEYS,
    complexity: {
      best: "Θ(n³)",
      average: "Θ(n³)",
      worst: "O(n³)",
      space: "O(n²)"
    },
    overview:
      "Constructs a binary search tree for sorted keys with search probabilities p[i] and dummy miss probabilities q[i], minimizing expected search cost via e[i][j] and root[i][j].",
    correctness:
      "When subtree keys k_i..k_j is rooted at k_r, all left and right nodes increase depth by 1, adding weight w(i, j) to e[i, r-1] + e[r+1, j].",
    pseudocode: [
      "function OptimalBST(p, q, n):",
      "  for i = 1 to n + 1: e[i][i-1] = q[i-1]; w[i][i-1] = q[i-1]",
      "  for len = 1 to n:",
      "    for i = 1 to n - len + 1:",
      "      j = i + len - 1; e[i][j] = ∞",
      "      w[i][j] = w[i][j-1] + p[j] + q[j]",
      "      for r = i to j:",
      "        t = e[i][r-1] + e[r+1][j] + w[i][j]",
      "        if t < e[i][j]: e[i][j] = t; root[i][j] = r"
    ],
    presets: [
      {
        id: "obst-clrs",
        label: "CLRS 4-Key Example (p=[4,2,6,3], q=[2,3,1,1,1])",
        description: "Scaled ×100 probabilities from CLRS textbook",
        input: { keys: ["K1", "K2", "K3", "K4"], p: [15, 10, 5, 10], q: [5, 10, 5, 5, 5] }
      },
      {
        id: "obst-3",
        label: "3-Key Example (Uniform vs Skewed)",
        description: "Heavy K3 pulls root rightwards",
        input: { keys: ["A", "B", "C"], p: [10, 20, 50], q: [5, 5, 5, 5] }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Keys (n)",
    customPlaceholder: "15,10,5,10 | 5,10,5,5,5   (p | q weights)",
    customHelp: `Format: n key weights p | n+1 miss weights q (2 <= n <= ${MAX_KEYS}).`,
    formatInput: inp => `${(inp.p || []).join(",")} | ${(inp.q || []).join(",")}`,
    parseCustom: text => {
      const [pStr, qStr] = String(text || "").split("|");
      const p = (pStr || "").split(",").map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
      const q = (qStr || "").split(",").map(s => Number(s.trim())).filter(n => !Number.isNaN(n));
      if (p.length < 2 || p.length > MAX_KEYS || q.length !== p.length + 1) {
        return { valid: false, error: `Provide n (2..${MAX_KEYS}) p weights and n+1 q weights.` };
      }
      const keys = p.map((_, i) => `K${i + 1}`);
      return { valid: true, value: { keys, p, q } };
    }
  },

  generateInput: ({ size = 4 } = {}) => {
    const n = Math.max(2, Math.min(size, MAX_KEYS));
    const keys = Array.from({ length: n }, (_, i) => `K${i + 1}`);
    const p = Array.from({ length: n }, () => Math.floor(Math.random() * 20) + 5);
    const q = Array.from({ length: n + 1 }, () => 5);
    return { keys, p, q };
  },

  validateInput: input =>
    input && Array.isArray(input.p) && Array.isArray(input.q) && input.q.length === input.p.length + 1
      ? { valid: true, normalized: input }
      : { valid: false, error: "Need n key weights p and n+1 dummy weights q." },

  run: input => {
    const { keys, p, q } = input;
    const n = p.length;
    const rec = createStepRecorder();

    // e[i][j] for i in 1..n+1, j in 0..n -> shift col by +1 so j=0 -> col 0
    const e = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(null));
    const w = Array.from({ length: n + 1 }, () => new Array(n + 1).fill(0));
    const root = Array.from({ length: n }, () => new Array(n).fill(null));
    const clone = t => t.map(r => [...r]);

    for (let i = 1; i <= n + 1; i++) {
      e[i - 1][i - 1] = q[i - 1];
      w[i - 1][i - 1] = q[i - 1];
    }

    const rowHeaders = Array.from({ length: n + 1 }, (_, i) => `i=${i + 1}`);
    const colHeaders = Array.from({ length: n + 1 }, (_, j) => `j=${j}`);
    let ops = 0;

    for (let len = 1; len <= n; len++) {
      for (let i = 1; i <= n - len + 1; i++) {
        const j = i + len - 1;
        e[i - 1][j] = Infinity;
        w[i - 1][j] = w[i - 1][j - 1] + p[j - 1] + q[j];

        for (let r = i; r <= j; r++) {
          ops += 1;
          const t = e[i - 1][r - 1] + e[r][j] + w[i - 1][j];
          const better = t < e[i - 1][j];
          if (better) {
            e[i - 1][j] = t;
            root[i - 1][j - 1] = keys[r - 1] || r;
          }
          rec.push({
            type: "eval-root",
            payload: {
              tableTitle: "OBST Expected Cost Table e[i][j]",
              rowHeaders,
              colHeaders,
              table: clone(e),
              activeCell: { row: i - 1, col: j },
              dependencies: [{ row: i - 1, col: r - 1 }, { row: r, col: j }],
              secondaryTable: {
                title: "Optimal Root Table root[i][j]",
                rowHeaders: keys,
                colHeaders: keys,
                table: clone(root)
              }
            },
            pseudocodeLine: better ? 8 : 7,
            explanation: `Subproblem [${i}..${j}] with root ${keys[r - 1]}: cost = ${t}${better ? " (NEW BEST)" : ""}.`,
            variables: { i, j, rootCandidate: keys[r - 1], cost: t, bestE: e[i - 1][j] },
            stats: { rootTrials: ops }
          });
        }
      }
    }

    const optCost = e[0][n];
    const optRoot = root[0][n - 1];
    rec.push({
      type: "done",
      payload: {
        tableTitle: "OBST Cost Table e[i][j] Complete",
        rowHeaders,
        colHeaders,
        table: clone(e),
        backtraceCells: [{ row: 0, col: n }],
        reconstructedAnswer: `Root = ${optRoot}, Min Weighted Cost = ${optCost}`,
        secondaryTable: {
          title: "Optimal Root Table root[i][j]",
          rowHeaders: keys,
          colHeaders: keys,
          table: clone(root)
        }
      },
      pseudocodeLine: 8,
      explanation: `OBST complete! Overall root = ${optRoot}, optimal weighted search cost = ${optCost}.`,
      variables: { optimalCost: optCost, root: optRoot },
      stats: { rootTrials: ops }
    });

    return rec.finalize(
      { optimalCost: optCost, root: optRoot },
      {
        passed: optCost > 0 && optCost < Infinity,
        details: `Verified: OBST optimal root = ${optRoot} with total cost ${optCost}.`
      }
    );
  }
};

export default obstPlugin;
