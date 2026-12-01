import { createStepRecorder } from "../../types/pluginContract";

const MAX_N = 10;

const binomialCoefficientsPlugin = {
  meta: {
    id: "binomial-coefficients",
    name: "Binomial Coefficients (Pascal's Triangle)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "combinatorics-dp",
    route: "/lab/dp/binomial-coefficients",
    visualizer: "dp-table",
    heavy: false,
    minSize: 2,
    defaultSize: 6,
    maxInputSize: MAX_N,
    complexity: {
      best: "O(n·k)",
      average: "O(n·k)",
      worst: "O(n·k)",
      space: "O(n·k)"
    },
    overview:
      "Computes C(n, k) bottom-up using Pascal's identity C(i, j) = C(i-1, j-1) + C(i-1, j), showing dependency arrows above every filled entry.",
    correctness:
      "Base cases C(i, 0) = 1 and C(i, i) = 1; inductive Pascal recurrence sums subsets excluding item i and subsets including item i.",
    pseudocode: [
      "function BinomialDP(n, k):",
      "  for i = 0 to n:",
      "    for j = 0 to min(i, k):",
      "      if j == 0 or j == i: C[i][j] = 1",
      "      else: C[i][j] = C[i-1][j-1] + C[i-1][j]",
      "  return C[n][k]"
    ],
    presets: [
      {
        id: "bin-6-3",
        label: "C(6, 3) = 20",
        description: "Full Pascal triangle fill up to row 6, column 3",
        input: { n: 6, k: 3 }
      },
      {
        id: "bin-7-2",
        label: "C(7, 2) = 21",
        description: "Shows narrow k <= 2 DP table truncation",
        input: { n: 7, k: 2 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "n (Rows in Pascal Table)",
    customPlaceholder: "6, 3   (n, k)",
    customHelp: `Format: n, k with 0 <= k <= n <= ${MAX_N}.`,
    formatInput: inp => `${inp.n}, ${inp.k}`,
    parseCustom: text => {
      const [n, k] = String(text || "").split(",").map(s => parseInt(s.trim(), 10));
      if (Number.isNaN(n) || Number.isNaN(k) || n < 1 || n > MAX_N || k < 0 || k > n) {
        return { valid: false, error: `Provide 1 <= n <= ${MAX_N} and 0 <= k <= n.` };
      }
      return { valid: true, value: { n, k } };
    }
  },

  generateInput: ({ size = 6 } = {}) => {
    const n = Math.max(2, Math.min(size, MAX_N));
    return { n, k: Math.floor(n / 2) };
  },

  validateInput: input =>
    input && input.n >= 1 && input.n <= MAX_N && input.k >= 0 && input.k <= input.n
      ? { valid: true, normalized: input }
      : { valid: false, error: `Requires 0 <= k <= n <= ${MAX_N}.` },

  run: input => {
    const { n, k } = input;
    const rec = createStepRecorder();
    const C = Array.from({ length: n + 1 }, () => new Array(k + 1).fill(null));
    let filled = 0;

    const cloneTable = () => C.map(r => [...r]);
    const rowHeaders = Array.from({ length: n + 1 }, (_, i) => `n=${i}`);
    const colHeaders = Array.from({ length: k + 1 }, (_, j) => `k=${j}`);

    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= Math.min(i, k); j++) {
        let deps = [];
        if (j === 0 || j === i) {
          C[i][j] = 1;
        } else {
          deps = [
            { row: i - 1, col: j - 1 },
            { row: i - 1, col: j }
          ];
          C[i][j] = C[i - 1][j - 1] + C[i - 1][j];
        }
        filled += 1;

        rec.push({
          type: "table-cell",
          payload: {
            tableTitle: `Pascal's Triangle DP Table: C(${n}, ${k})`,
            rowHeaders,
            colHeaders,
            table: cloneTable(),
            activeCell: { row: i, col: j },
            dependencies: deps,
            backtraceCells: i === n && j === k ? [{ row: n, col: k }] : [],
            reconstructedAnswer: i === n && j === k ? `C(${n}, ${k}) = ${C[n][k]}` : ""
          },
          pseudocodeLine: j === 0 || j === i ? 3 : 4,
          explanation:
            j === 0 || j === i
              ? `Base case C[${i}][${j}] = 1.`
              : `C[${i}][${j}] = C[${i - 1}][${j - 1}] (${C[i - 1][j - 1]}) + C[${i - 1}][${j}] (${C[i - 1][j]}) = ${C[i][j]}.`,
          variables: { i, j, "C[i][j]": C[i][j] },
          stats: { cellsFilled: filled }
        });
      }
    }

    const fact = x => (x <= 1 ? 1 : x * fact(x - 1));
    const exact = Math.round(fact(n) / (fact(k) * fact(n - k)));
    return rec.finalize(
      { n, k, value: C[n][k] },
      {
        passed: C[n][k] === exact,
        details: `Verified: C(${n}, ${k}) = ${C[n][k]} matches n! / (k!(n-k)!) = ${exact}.`
      }
    );
  }
};

export default binomialCoefficientsPlugin;
