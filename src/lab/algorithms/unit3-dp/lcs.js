import { createStepRecorder } from "../../types/pluginContract";

const MAX_STR_LEN = 12;

const lcsPlugin = {
  meta: {
    id: "lcs",
    name: "Longest Common Subsequence (LCS)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "lcs",
    route: "/lab/dp/lcs",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: MAX_STR_LEN,
    complexity: {
      best: "Θ(m·n)",
      average: "Θ(m·n)",
      worst: "O(m·n)",
      space: "O(m·n)"
    },
    overview:
      "Fills an (m+1)×(n+1) DP grid comparing prefixes of strings X and Y, showing dependency arrows and backtracing the exact longest common subsequence.",
    correctness:
      "Optimal substructure: If X[i] == Y[j], dp[i][j] = 1 + dp[i-1][j-1]; otherwise max(dp[i-1][j], dp[i][j-1]). Backtracing diagonal matches yields a valid LCS.",
    pseudocode: [
      "function LCS(X, Y):",
      "  dp[0..m][0] = 0; dp[0][0..n] = 0",
      "  for i = 1 to m:",
      "    for j = 1 to n:",
      "      if X[i-1] == Y[j-1]: dp[i][j] = dp[i-1][j-1] + 1",
      "      else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])",
      "  backtrace from (m, n) to reconstruct LCS"
    ],
    presets: [
      {
        id: "lcs-clrs",
        label: "CLRS Classic: ABCBDAB vs BDCABA (LCS len = 4)",
        description: "Reconstructs BCBA / BDAB of length 4",
        input: { s1: "ABCBDAB", s2: "BDCABA" }
      },
      {
        id: "lcs-dna",
        label: "DNA Motifs: AGGTAB vs GXTXAYB (GTAB)",
        description: "Bioinformatics alignment classic",
        input: { s1: "AGGTAB", s2: "GXTXAYB" }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "String Length",
    customPlaceholder: "ABCBDAB | BDCABA",
    customHelp: `Format: string1 | string2 (max length ${MAX_STR_LEN} each).`,
    formatInput: inp => `${inp.s1} | ${inp.s2}`,
    parseCustom: text => {
      const [a, b] = String(text || "").split("|").map(s => s.trim().toUpperCase());
      if (!a || !b || a.length > MAX_STR_LEN || b.length > MAX_STR_LEN) {
        return { valid: false, error: `Provide two non-empty strings (<= ${MAX_STR_LEN} chars each) separated by |.` };
      }
      return { valid: true, value: { s1: a, s2: b } };
    }
  },

  generateInput: ({ size = 6 } = {}) => {
    const len = Math.max(3, Math.min(size, MAX_STR_LEN));
    const alphabet = "ABCD";
    const mk = () =>
      Array.from({ length: len }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    return { s1: mk(), s2: mk() };
  },

  validateInput: input =>
    input && input.s1 && input.s2 && input.s1.length <= MAX_STR_LEN && input.s2.length <= MAX_STR_LEN
      ? { valid: true, normalized: input }
      : { valid: false, error: `Strings capped at ${MAX_STR_LEN} characters.` },

  run: input => {
    const { s1, s2 } = input;
    const m = s1.length;
    const n = s2.length;
    const rec = createStepRecorder();
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    const clone = () => dp.map(r => [...r]);

    const rowHeaders = ["∅", ...s1.split("")];
    const colHeaders = ["∅", ...s2.split("")];
    let filled = 0;

    rec.push({
      type: "init",
      payload: { tableTitle: `LCS DP Grid ("${s1}" vs "${s2}")`, rowHeaders, colHeaders, table: clone() },
      pseudocodeLine: 1,
      explanation: `Initialized base row 0 and column 0 to 0.`,
      variables: { m, n },
      stats: { cellsFilled: 0 }
    });

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const match = s1[i - 1] === s2[j - 1];
        const deps = match
          ? [{ row: i - 1, col: j - 1 }]
          : [{ row: i - 1, col: j }, { row: i, col: j - 1 }];
        dp[i][j] = match ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        filled += 1;

        rec.push({
          type: "table-cell",
          payload: {
            tableTitle: `LCS DP Grid ("${s1}" vs "${s2}")`,
            rowHeaders,
            colHeaders,
            table: clone(),
            activeCell: { row: i, col: j },
            dependencies: deps
          },
          pseudocodeLine: match ? 4 : 5,
          explanation: match
            ? `Match '${s1[i - 1]}' == '${s2[j - 1]}': dp[${i}][${j}] = 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`
            : `Mismatch '${s1[i - 1]}' != '${s2[j - 1]}': dp[${i}][${j}] = max(${dp[i - 1][j]}, ${dp[i][j - 1]}) = ${dp[i][j]}.`,
          variables: { i, j, "X[i]": s1[i - 1], "Y[j]": s2[j - 1], "dp[i][j]": dp[i][j] },
          stats: { cellsFilled: filled }
        });
      }
    }

    // Backtrace reconstruction
    let r = m, c = n;
    const trace = [{ row: r, col: c }];
    const chars = [];
    while (r > 0 && c > 0) {
      if (s1[r - 1] === s2[c - 1]) {
        chars.unshift(s1[r - 1]);
        r -= 1;
        c -= 1;
      } else if (dp[r - 1][c] >= dp[r][c - 1]) {
        r -= 1;
      } else {
        c -= 1;
      }
      trace.push({ row: r, col: c });
    }
    const lcsStr = chars.join("");

    rec.push({
      type: "backtrace",
      payload: {
        tableTitle: `LCS Backtrace Complete -> "${lcsStr}"`,
        rowHeaders,
        colHeaders,
        table: clone(),
        backtraceCells: trace,
        reconstructedAnswer: `"${lcsStr}" (Length ${lcsStr.length})`
      },
      pseudocodeLine: 6,
      explanation: `Backtrace reconstructed LCS = "${lcsStr}" of length ${dp[m][n]}.`,
      variables: { lcs: lcsStr, length: dp[m][n] },
      stats: { cellsFilled: filled }
    });

    const isSubseq = (sub, full) => {
      let idx = 0;
      for (const ch of full) if (idx < sub.length && ch === sub[idx]) idx++;
      return idx === sub.length;
    };
    const passed = lcsStr.length === dp[m][n] && isSubseq(lcsStr, s1) && isSubseq(lcsStr, s2);

    return rec.finalize(
      { lcs: lcsStr, length: dp[m][n] },
      {
        passed,
        details: `Verified: "${lcsStr}" (length ${lcsStr.length}) is a valid common subsequence of "${s1}" and "${s2}".`
      }
    );
  }
};

export default lcsPlugin;
