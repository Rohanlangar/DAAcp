import { createStepRecorder } from "../../types/pluginContract";

const recursiveVsIterativePlugin = {
  meta: {
    id: "recursive-vs-iterative",
    name: "Recursive vs Non-Recursive Analysis",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Interactive Explainer",
    problemType: "recursion-analysis",
    route: "/lab/unit1/recursive-vs-iterative",
    visualizer: "plot",
    heavy: false,
    minSize: 4,
    defaultSize: 12,
    maxInputSize: 16,
    complexity: {
      best: "Iterative O(n)",
      average: "Recursive O(2^n) for Fib",
      worst: "Recursive O(2^n)",
      space: "Iterative O(1) vs Stack O(n)"
    },
    overview:
      "Compares operation counts of naive recursive vs iterative implementations of Fibonacci and Factorial as n increases.",
    correctness:
      "Both produce identical mathematical values, while iterative Fibonacci avoids O(φ^n) redundant subproblem calls.",
    pseudocode: [
      "function CompareRecVsIter(problem, maxN):",
      "  for n = 1 to maxN:",
      "    [recVal, recCalls] = runRecursive(n)",
      "    [iterVal, iterSteps] = runIterative(n)",
      "    assert(recVal === iterVal)",
      "  plot(recCalls vs iterSteps)"
    ],
    presets: [
      {
        id: "rvi-fib",
        label: "Fibonacci (Exponential O(2^n) vs Linear O(n))",
        description: "Illustrates massive call explosion in naive recursion",
        input: { problem: "fibonacci", maxN: 14 }
      },
      {
        id: "rvi-fact",
        label: "Factorial (Stack O(n) vs Loop O(n))",
        description: "Both take n steps, but recursion incurs O(n) call stack frames",
        input: { problem: "factorial", maxN: 12 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Max n",
    customPlaceholder: "fibonacci | 14  (or factorial | 12)",
    customHelp: "Format: fibonacci | maxN or factorial | maxN (max 16).",
    formatInput: inp => `${inp.problem} | ${inp.maxN}`,
    parseCustom: text => {
      const [p, nStr] = String(text || "").split("|").map(s => s.trim());
      if (p !== "fibonacci" && p !== "factorial") {
        return { valid: false, error: "Problem must be 'fibonacci' or 'factorial'." };
      }
      const maxN = Math.max(4, Math.min(parseInt(nStr || "12", 10) || 12, 16));
      return { valid: true, value: { problem: p, maxN } };
    }
  },

  generateInput: ({ size = 12 } = {}) => ({
    problem: "fibonacci",
    maxN: Math.max(4, Math.min(size, 16))
  }),

  validateInput: input =>
    input && (input.problem === "fibonacci" || input.problem === "factorial")
      ? { valid: true, normalized: input }
      : { valid: false, error: "Invalid problem mode." },

  run: input => {
    const { problem = "fibonacci", maxN = 12 } = input;
    const rec = createStepRecorder();
    const recData = [];
    const iterData = [];
    let allMatched = true;

    const fibRec = n => {
      let calls = 0;
      const go = k => {
        calls += 1;
        return k <= 1 ? k : go(k - 1) + go(k - 2);
      };
      return { val: go(n), calls };
    };

    const fibIter = n => {
      if (n <= 1) return { val: n, steps: 1 };
      let a = 0, b = 1, steps = 1;
      for (let i = 2; i <= n; i++) {
        const c = a + b;
        a = b;
        b = c;
        steps += 1;
      }
      return { val: b, steps };
    };

    const factRec = n => {
      let calls = 0;
      const go = k => {
        calls += 1;
        return k <= 1 ? 1 : k * go(k - 1);
      };
      return { val: go(n), calls };
    };

    const factIter = n => {
      let ans = 1, steps = 1;
      for (let i = 2; i <= n; i++) {
        ans *= i;
        steps += 1;
      }
      return { val: ans, steps };
    };

    for (let n = 1; n <= maxN; n++) {
      const r = problem === "fibonacci" ? fibRec(n) : factRec(n);
      const it = problem === "fibonacci" ? fibIter(n) : factIter(n);
      if (r.val !== it.val) allMatched = false;

      recData.push({ x: n, y: r.calls });
      iterData.push({ x: n, y: it.steps });

      rec.push({
        type: "step",
        payload: {
          title: `${problem === "fibonacci" ? "Fibonacci" : "Factorial"}: Recursive Calls vs Iterative Steps`,
          series: [
            { id: "rec", label: "Recursive Calls", color: "#ef5350", type: "line", data: [...recData] },
            { id: "iter", label: "Iterative Steps", color: "#4caf50", type: "line", data: [...iterData] }
          ],
          summaryStats: [
            { label: "Value", value: String(it.val) },
            { label: "Ratio", value: `${(r.calls / it.steps).toFixed(1)}×` }
          ]
        },
        pseudocodeLine: 4,
        explanation: `n = ${n}: Value = ${it.val}. Recursive = ${r.calls} calls vs Iterative = ${it.steps} steps.`,
        variables: { n, value: it.val, recursiveCalls: r.calls, iterativeSteps: it.steps },
        stats: { maxRecursiveCalls: r.calls, iterativeSteps: it.steps }
      });
    }

    return rec.finalize(
      { problem, maxN, lastRecCalls: recData[recData.length - 1].y, lastIterSteps: iterData[iterData.length - 1].y },
      {
        passed: allMatched,
        details: `Verified: Recursive and Iterative produced identical outputs for all n = 1..${maxN}.`
      }
    );
  }
};

export default recursiveVsIterativePlugin;
