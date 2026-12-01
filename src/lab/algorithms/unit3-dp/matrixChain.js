import { createStepRecorder } from "../../types/pluginContract";

const MAX_MATRICES = 7;

const matrixChainPlugin = {
  meta: {
    id: "matrix-chain",
    name: "Matrix Chain Multiplication",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "matrix-chain",
    route: "/lab/dp/matrix-chain",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 4,
    maxInputSize: MAX_MATRICES,
    complexity: {
      best: "Θ(n³)",
      average: "Θ(n³)",
      worst: "O(n³)",
      space: "O(n²)"
    },
    overview:
      "Finds the optimal parenthesization of a chain of n matrices A1..An to minimize scalar multiplications, filling cost table m[i][j] and split table s[i][j] by increasing chain length.",
    correctness:
      "Optimal substructure: An optimal parenthesization of Ai..Aj splits at some k and uses optimal sub-parenthesizations of Ai..Ak and Ak+1..Aj.",
    pseudocode: [
      "function MatrixChainOrder(p):",
      "  for i = 1 to n: m[i][i] = 0",
      "  for len = 2 to n:",
      "    for i = 1 to n - len + 1:",
      "      j = i + len - 1; m[i][j] = ∞",
      "      for k = i to j - 1:",
      "        q = m[i][k] + m[k+1][j] + p[i-1]*p[k]*p[j]",
      "        if q < m[i][j]: m[i][j] = q; s[i][j] = k"
    ],
    presets: [
      {
        id: "mcm-clrs",
        label: "CLRS Classic 6 Matrices (p = [30,35,15,5,10,20,25])",
        description: "Optimal scalar cost = 15,125 with ((A1(A2A3))((A4A5)A6))",
        input: { dims: [30, 35, 15, 5, 10, 20, 25] }
      },
      {
        id: "mcm-4",
        label: "4 Matrices (p = [10, 20, 30, 40, 30])",
        description: "Compact 4x4 table ideal for tracing every split k",
        input: { dims: [10, 20, 30, 40, 30] }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Matrices (n)",
    customPlaceholder: "30, 35, 15, 5, 10, 20, 25   (n+1 dimensions)",
    customHelp: `Enter n+1 positive integers for n matrices (2 <= n <= ${MAX_MATRICES}).`,
    formatInput: inp => (inp.dims || []).join(", "),
    parseCustom: text => {
      const dims = String(text || "").split(",").map(s => parseInt(s.trim(), 10));
      if (dims.length < 3 || dims.length > MAX_MATRICES + 1 || dims.some(d => Number.isNaN(d) || d <= 0)) {
        return { valid: false, error: `Provide 3 to ${MAX_MATRICES + 1} positive integers.` };
      }
      return { valid: true, value: { dims } };
    }
  },

  generateInput: ({ size = 4 } = {}) => {
    const n = Math.max(2, Math.min(size, MAX_MATRICES));
    const dims = Array.from({ length: n + 1 }, () => (Math.floor(Math.random() * 8) + 1) * 5);
    return { dims };
  },

  validateInput: input =>
    input && Array.isArray(input.dims) && input.dims.length >= 3 && input.dims.length <= MAX_MATRICES + 1
      ? { valid: true, normalized: input }
      : { valid: false, error: `Provide between 2 and ${MAX_MATRICES} matrices.` },

  run: input => {
    const p = input.dims;
    const n = p.length - 1;
    const rec = createStepRecorder();
    const m = Array.from({ length: n }, () => new Array(n).fill(null));
    const s = Array.from({ length: n }, () => new Array(n).fill(null));
    const headers = Array.from({ length: n }, (_, i) => `A${i + 1}`);
    const clone = tbl => tbl.map(r => [...r]);

    for (let i = 0; i < n; i++) m[i][i] = 0;

    let splitsEvaluated = 0;
    rec.push({
      type: "init",
      payload: {
        tableTitle: "Cost Table m[i][j]",
        rowHeaders: headers,
        colHeaders: headers,
        table: clone(m),
        secondaryTable: { title: "Optimal Split Table s[i][j]", table: clone(s) }
      },
      pseudocodeLine: 1,
      explanation: `Initialized main diagonal m[i][i] = 0 for ${n} matrices (dims: [${p.join("×")}]).`,
      variables: { n, chainLength: 1 },
      stats: { splitsEvaluated }
    });

    for (let len = 2; len <= n; len++) {
      for (let i = 0; i <= n - len; i++) {
        const j = i + len - 1;
        m[i][j] = Infinity;
        for (let k = i; k < j; k++) {
          splitsEvaluated += 1;
          const q = m[i][k] + m[k + 1][j] + p[i] * p[k + 1] * p[j + 1];
          const improved = q < m[i][j];
          if (improved) {
            m[i][j] = q;
            s[i][j] = k + 1;
          }
          rec.push({
            type: "split-eval",
            payload: {
              tableTitle: "Cost Table m[i][j]",
              rowHeaders: headers,
              colHeaders: headers,
              table: clone(m),
              activeCell: { row: i, col: j },
              dependencies: [{ row: i, col: k }, { row: k + 1, col: j }],
              secondaryTable: { title: "Optimal Split Table s[i][j]", table: clone(s) }
            },
            pseudocodeLine: improved ? 7 : 6,
            explanation: `len=${len}, A${i + 1}..A${j + 1} split at k=A${k + 1}: cost = ${m[i][k]} + ${m[k + 1][j]} + ${p[i]}·${p[k + 1]}·${p[j + 1]} = ${q}${improved ? " (NEW BEST!)" : ""}.`,
            variables: { len, i: i + 1, j: j + 1, k: k + 1, candidateCost: q, bestCost: m[i][j] },
            stats: { splitsEvaluated }
          });
        }
      }
    }

    const traceCells = [];
    const buildParen = (i, j) => {
      traceCells.push({ row: i, col: j });
      if (i === j) return `A${i + 1}`;
      const k = s[i][j] - 1;
      return `(${buildParen(i, k)}${buildParen(k + 1, j)})`;
    };
    const parenthesization = buildParen(0, n - 1);

    rec.push({
      type: "backtrace",
      payload: {
        tableTitle: "Cost Table m[i][j] & Backtrace",
        rowHeaders: headers,
        colHeaders: headers,
        table: clone(m),
        backtraceCells: traceCells,
        reconstructedAnswer: `${parenthesization} (Cost: ${m[0][n - 1]})`,
        secondaryTable: { title: "Optimal Split Table s[i][j]", table: clone(s) }
      },
      pseudocodeLine: 7,
      explanation: `Backtrace complete! Optimal parenthesization: ${parenthesization} with ${m[0][n - 1]} multiplications.`,
      variables: { optimalCost: m[0][n - 1], parenthesization },
      stats: { splitsEvaluated }
    });

    // Cross-check via recursive memoized solver
    const memo = {};
    const solveExact = (i, j) => {
      if (i === j) return 0;
      const key = `${i},${j}`;
      if (memo[key] !== undefined) return memo[key];
      let best = Infinity;
      for (let k = i; k < j; k++) {
        best = Math.min(best, solveExact(i, k) + solveExact(k + 1, j) + p[i] * p[k + 1] * p[j + 1]);
      }
      return (memo[key] = best);
    };
    const expectedCost = solveExact(0, n - 1);

    return rec.finalize(
      { optimalCost: m[0][n - 1], parenthesization },
      {
        passed: m[0][n - 1] === expectedCost,
        details: `Verified: minimum scalar multiplications = ${m[0][n - 1]}, parenthesization = ${parenthesization}.`
      }
    );
  }
};

export default matrixChainPlugin;
