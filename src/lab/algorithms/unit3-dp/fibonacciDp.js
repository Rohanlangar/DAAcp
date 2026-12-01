import { createStepRecorder } from "../../types/pluginContract";

const MAX_FIB = 12;

const fibonacciDpPlugin = {
  meta: {
    id: "fibonacci-dp",
    name: "Fibonacci (Naive vs Memo vs Tabulation)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "fibonacci",
    route: "/lab/dp/fibonacci",
    visualizer: "dp-table",
    heavy: false,
    minSize: 2,
    defaultSize: 6,
    maxInputSize: MAX_FIB,
    complexity: {
      best: "O(n) DP / O(2^n) Naive",
      average: "O(n) DP / O(φ^n) Naive",
      worst: "O(n) DP / O(2^n) Naive",
      space: "O(n)"
    },
    overview:
      "Demonstrates overlapping subproblems by comparing naive recursion (recomputing subtrees), top-down memoization (cache hits in purple), and bottom-up DP tabulation.",
    correctness:
      "By induction on k >= 2, dp[k] = dp[k-1] + dp[k-2] computes the exact k-th Fibonacci number.",
    pseudocode: [
      "// Tabulation: dp[0]=0, dp[1]=1; for i=2..n: dp[i]=dp[i-1]+dp[i-2]",
      "// Memoization:",
      "function FibMemo(n, memo):",
      "  if n <= 1: return n",
      "  if n in memo: return memo[n]  // CACHE HIT",
      "  memo[n] = FibMemo(n - 1) + FibMemo(n - 2)",
      "  return memo[n]"
    ],
    presets: [
      {
        id: "fib-memo",
        label: "Top-Down Memoization (n = 6, Shows Cache Hits)",
        description: "Highlights repeated subproblems served directly from memo table",
        input: { n: 6, mode: "memo" }
      },
      {
        id: "fib-naive",
        label: "Naive Recursion Tree (n = 5, Exponential Calls)",
        description: "Shows duplicated subtrees without memoization",
        input: { n: 5, mode: "naive" }
      },
      {
        id: "fib-tab",
        label: "Bottom-Up DP Tabulation (n = 8)",
        description: "Fills 1D DP table iteratively with dependency arrows",
        input: { n: 8, mode: "tab" }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Fibonacci Index (n)",
    customPlaceholder: "6 | memo   (or 5 | naive, or 8 | tab)",
    customHelp: `Format: n | mode (2 <= n <= ${MAX_FIB}, mode: memo, naive, or tab).`,
    formatInput: inp => `${inp.n} | ${inp.mode || "memo"}`,
    parseCustom: text => {
      const [nStr, modeStr] = String(text || "").split("|").map(s => s.trim());
      const n = parseInt(nStr, 10);
      const mode = modeStr || "memo";
      if (Number.isNaN(n) || n < 2 || n > MAX_FIB) {
        return { valid: false, error: `Enter n between 2 and ${MAX_FIB}.` };
      }
      if (!["memo", "naive", "tab"].includes(mode)) {
        return { valid: false, error: "Mode must be memo, naive, or tab." };
      }
      return { valid: true, value: { n, mode } };
    }
  },

  generateInput: ({ size = 6 } = {}) => ({
    n: Math.max(2, Math.min(size, MAX_FIB)),
    mode: "memo"
  }),

  validateInput: input =>
    input && input.n >= 2 && input.n <= MAX_FIB
      ? { valid: true, normalized: { n: input.n, mode: input.mode || "memo" } }
      : { valid: false, error: `n must be between 2 and ${MAX_FIB}.` },

  run: input => {
    const { n, mode = "memo" } = input;
    const rec = createStepRecorder();
    const dp = new Array(n + 1).fill(null);
    let calls = 0;
    let cacheHits = 0;
    let nodeCounter = 0;
    const callStack = [];
    const treeNodes = [];

    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.map(x => ({ ...x })), activeNodeId: id });
    const tablePayload = (activeCol, deps = [], ans = "") => ({
      tableTitle: `Fibonacci DP Table (${mode.toUpperCase()}, n = ${n})`,
      colHeaders: Array.from({ length: n + 1 }, (_, i) => `F(${i})`),
      rowHeaders: ["dp"],
      table: [[...dp]],
      activeCell: activeCol !== null ? { row: 0, col: activeCol } : null,
      dependencies: deps.map(c => ({ row: 0, col: c })),
      reconstructedAnswer: ans
    });

    if (mode === "tab") {
      dp[0] = 0;
      dp[1] = 1;
      rec.push({
        type: "init",
        payload: tablePayload(1),
        pseudocodeLine: 0,
        explanation: `Base cases initialized: dp[0] = 0, dp[1] = 1.`,
        variables: { i: 1, "dp[0]": 0, "dp[1]": 1 },
        stats: { cellsFilled: 2, cacheHits: 0, calls: 0 }
      });

      for (let i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
        rec.push({
          type: "tab-step",
          payload: tablePayload(i, [i - 1, i - 2], i === n ? `F(${n}) = ${dp[n]}` : ""),
          pseudocodeLine: 0,
          explanation: `dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]}.`,
          variables: { i, "dp[i-1]": dp[i - 1], "dp[i-2]": dp[i - 2], "dp[i]": dp[i] },
          stats: { cellsFilled: i + 1, cacheHits: 0, calls: 0 }
        });
      }
    } else {
      const cappedN = mode === "naive" ? Math.min(n, 7) : n;
      const memo = {};

      const solve = (k, depth, parentId) => {
        calls += 1;
        const id = `f-${++nodeCounter}`;
        const node = { id, parentId, label: `F(${k})`, sublabel: "...", depth, status: "active" };
        treeNodes.push(node);
        callStack.push({ id, label: `Fib(${k})`, depth });

        if (k <= 1) {
          dp[k] = k;
          node.status = "done";
          node.sublabel = `=${k}`;
          rec.push({
            type: "base",
            payload: tablePayload(k),
            pseudocodeLine: 3,
            explanation: `Base case F(${k}) = ${k}.`,
            variables: { k, result: k },
            stats: { calls, cacheHits },
            callStack: cloneStack(),
            recursionTree: cloneTree(id)
          });
          callStack.pop();
          return k;
        }

        if (mode === "memo" && memo[k] !== undefined) {
          cacheHits += 1;
          node.status = "memo";
          node.sublabel = `HIT=${memo[k]}`;
          rec.push({
            type: "memo-hit",
            payload: tablePayload(k),
            pseudocodeLine: 4,
            explanation: `CACHE HIT for F(${k}) = ${memo[k]}! Avoided recomputing subtree.`,
            variables: { k, cachedValue: memo[k] },
            stats: { calls, cacheHits },
            callStack: cloneStack(),
            recursionTree: cloneTree(id)
          });
          callStack.pop();
          return memo[k];
        }

        rec.push({
          type: "call",
          payload: tablePayload(null),
          pseudocodeLine: 5,
          explanation: `Compute F(${k}) = F(${k - 1}) + F(${k - 2}).`,
          variables: { k },
          stats: { calls, cacheHits },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });

        const v = solve(k - 1, depth + 1, id) + solve(k - 2, depth + 1, id);
        if (mode === "memo") memo[k] = v;
        dp[k] = v;
        node.status = "done";
        node.sublabel = `=${v}`;

        rec.push({
          type: "return",
          payload: tablePayload(k, [k - 1, k - 2], k === cappedN ? `F(${cappedN}) = ${v}` : ""),
          pseudocodeLine: 6,
          explanation: `Return F(${k}) = ${v}${mode === "memo" ? " and store in memo table" : ""}.`,
          variables: { k, value: v },
          stats: { calls, cacheHits },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });

        callStack.pop();
        return v;
      };

      solve(cappedN, 0, null);
      if (mode === "naive" && cappedN !== n) {
        let a = 0, b = 1;
        for (let i = 2; i <= n; i++) {
          const c = a + b;
          a = b;
          b = c;
          dp[i] = b;
        }
      }
    }

    const answer = dp[n];
    let a = 0, b = 1;
    for (let i = 2; i <= n; i++) {
      const c = a + b;
      a = b;
      b = c;
    }

    return rec.finalize(
      { n, value: answer, mode },
      {
        passed: answer === b,
        details: `Verified: F(${n}) = ${answer}.`
      }
    );
  }
};

export default fibonacciDpPlugin;
