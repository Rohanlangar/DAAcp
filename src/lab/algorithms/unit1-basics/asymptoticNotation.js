import { createStepRecorder } from "../../types/pluginContract";

// Safe polynomial/log expression evaluator (no eval/Function)
const evalExpr = (expr, n) => {
  const cleaned = String(expr || "").replace(/\s+/g, "").toLowerCase();
  const terms = cleaned.replace(/-/g, "+-").split("+").filter(Boolean);
  let total = 0;

  for (const term of terms) {
    if (!term) continue;
    let coeff = 1;
    let body = term;

    const coeffMatch = term.match(/^(-?\d*\.?\d+)\*?(.*)$/);
    if (coeffMatch && coeffMatch[1] !== "" && coeffMatch[1] !== "-") {
      coeff = parseFloat(coeffMatch[1]);
      body = coeffMatch[2];
    } else if (term.startsWith("-")) {
      coeff = -1;
      body = term.slice(1);
    }

    if (!body) {
      total += coeff;
    } else if (body === "n") {
      total += coeff * n;
    } else if (/^n\^(\d+)$/.test(body)) {
      const exp = parseInt(body.split("^")[1], 10);
      total += coeff * Math.pow(n, exp);
    } else if (body === "nlogn" || body === "n*log(n)") {
      total += coeff * n * Math.log2(Math.max(n, 2));
    } else if (body === "logn" || body === "log(n)") {
      total += coeff * Math.log2(Math.max(n, 2));
    } else if (body === "2^n") {
      total += coeff * Math.pow(2, Math.min(n, 20));
    } else {
      const val = Number(body);
      if (!Number.isNaN(val)) total += coeff * val;
    }
  }
  return total;
};

const asymptoticNotationPlugin = {
  meta: {
    id: "asymptotic-notation",
    name: "Asymptotic Notation Visualizer (O, o, Ω, Θ)",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Interactive Explainer",
    problemType: "asymptotics",
    route: "/lab/unit1/asymptotic-notation",
    visualizer: "plot",
    heavy: false,
    minSize: 8,
    defaultSize: 20,
    maxInputSize: 40,
    complexity: {
      best: "O(maxN)",
      average: "O(maxN)",
      worst: "O(maxN)",
      space: "O(maxN)"
    },
    overview:
      "Plots f(n) against c·g(n) for Big-O, small-o, Big-Omega, and Theta to find the threshold n₀ beyond which the asymptotic inequality holds.",
    correctness:
      "f(n) ∈ O(g(n)) iff ∃ c > 0, n₀ ≥ 1 such that 0 ≤ f(n) ≤ c·g(n) for all n ≥ n₀.",
    pseudocode: [
      "function VerifyAsymptotic(f, g, c, notation, maxN):",
      "  for n = 1 to maxN:",
      "    y1 = f(n); y2 = c * g(n)",
      "    check inequality for notation (O / o / Ω / Θ)",
      "  n0 = smallest k where inequality holds for all n >= k",
      "  return (verified, n0)"
    ],
    presets: [
      {
        id: "asym-big-o",
        label: "Big-O: 2n² + 5n + 10 vs 3·n²",
        description: "Shows quadratic term dominating linear/constant terms after n₀",
        input: { fExpr: "2*n^2 + 5*n + 10", gExpr: "n^2", c: 3, notation: "O", maxN: 20 }
      },
      {
        id: "asym-small-o",
        label: "small-o: 4n*log(n) vs 1·n²",
        description: "Strictly tighter upper bound (f(n)/g(n) -> 0)",
        input: { fExpr: "4*n*log(n)", gExpr: "n^2", c: 1, notation: "o", maxN: 25 }
      },
      {
        id: "asym-omega",
        label: "Big-Ω: 3n² - 4n vs 2·n²",
        description: "Lower bound witness showing f(n) >= c·g(n) for all n >= n₀",
        input: { fExpr: "3*n^2 - 4*n", gExpr: "n^2", c: 2, notation: "Ω", maxN: 20 }
      },
      {
        id: "asym-theta",
        label: "Big-Θ: 2n*log(n) + 5 vs n*log(n)",
        description: "Tight bound trapped between c1·g(n) and c2·g(n)",
        input: { fExpr: "2*n*log(n) + 5", gExpr: "n*log(n)", c: 3, notation: "Θ", maxN: 20 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Max n",
    customPlaceholder: "f(n) | g(n) | c | O/o/Ω/Θ  (e.g. 2*n^2 + 5*n + 10 | n^2 | 3 | O)",
    customHelp: "Supports polynomials (n, n^2, n^3), log(n), n*log(n), 2^n. Format: f | g | c | notation.",
    formatInput: inp => `${inp.fExpr} | ${inp.gExpr} | ${inp.c} | ${inp.notation}`,
    parseCustom: text => {
      const parts = String(text || "").split("|").map(s => s.trim());
      if (parts.length < 3 || !parts[0] || !parts[1]) {
        return { valid: false, error: "Use format: f(n) | g(n) | c | O" };
      }
      const c = Number(parts[2]);
      if (Number.isNaN(c) || c <= 0) return { valid: false, error: "Constant c must be > 0." };
      const notation = parts[3] || "O";
      return { valid: true, value: { fExpr: parts[0], gExpr: parts[1], c, notation, maxN: 20 } };
    }
  },

  generateInput: ({ size = 20 } = {}) => ({
    fExpr: "2*n^2 + 5*n + 10",
    gExpr: "n^2",
    c: 3,
    notation: "O",
    maxN: Math.max(8, Math.min(size, 40))
  }),

  validateInput: input => {
    if (!input || !input.fExpr || !input.gExpr || !(input.c > 0)) {
      return { valid: false, error: "Provide fExpr, gExpr, and positive constant c." };
    }
    return { valid: true, normalized: input };
  },

  run: input => {
    const { fExpr, gExpr, c, notation = "O", maxN = 20 } = input;
    const rec = createStepRecorder();
    const fPoints = [];
    const gPoints = [];
    const checks = [];

    for (let n = 1; n <= maxN; n++) {
      const y1 = evalExpr(fExpr, n);
      const y2 = c * evalExpr(gExpr, n);
      fPoints.push({ x: n, y: y1 });
      gPoints.push({ x: n, y: y2 });

      const holds =
        notation === "O"
          ? y1 <= y2
          : notation === "o"
          ? y1 < y2
          : notation === "Ω"
          ? y1 >= y2
          : y1 <= y2 && y1 >= 0.5 * evalExpr(gExpr, n);
      checks.push({ n, holds });

      rec.push({
        type: "plot-point",
        payload: {
          title: `Asymptotic ${notation}: f(n) = ${fExpr} vs ${c}·(${gExpr})`,
          series: [
            { id: "f", label: `f(n) = ${fExpr}`, color: "#ff9800", type: "line", data: [...fPoints] },
            { id: "cg", label: `${c}·g(n) = ${c}·${gExpr}`, color: "#2979ff", type: "line", data: [...gPoints] }
          ],
          markers: [{ x: n, label: `n=${n}: ${holds ? "Holds" : "Violated"}` }]
        },
        pseudocodeLine: 2,
        explanation: `At n = ${n}: f(${n}) = ${y1.toFixed(1)}, ${c}·g(${n}) = ${y2.toFixed(1)} -> ${holds ? "Inequality holds" : "Not yet satisfied"}.`,
        variables: { n, "f(n)": y1.toFixed(1), "c*g(n)": y2.toFixed(1), holds: String(holds) },
        stats: { evaluatedN: n }
      });
    }

    let n0 = null;
    for (let i = 0; i < checks.length; i++) {
      if (checks.slice(i).every(item => item.holds)) {
        n0 = checks[i].n;
        break;
      }
    }

    rec.push({
      type: "done",
      payload: {
        title: `Asymptotic ${notation} Analysis Complete`,
        series: [
          { id: "f", label: `f(n) = ${fExpr}`, color: "#ff9800", type: "line", data: [...fPoints] },
          { id: "cg", label: `${c}·g(n) = ${c}·${gExpr}`, color: "#2979ff", type: "line", data: [...gPoints] }
        ],
        markers: [{ x: n0 || maxN, label: n0 ? `Witness n₀ = ${n0}` : "No n₀ in range" }],
        summaryStats: [
          { label: "Notation", value: notation },
          { label: "Witness n₀", value: n0 ? String(n0) : "None <= maxN" }
        ]
      },
      pseudocodeLine: 5,
      explanation: n0
        ? `Witness found: inequality holds for all n >= n₀ = ${n0}.`
        : `Inequality did not stabilize for all tail values within n <= ${maxN}.`,
      variables: { notation, c, n0: n0 || "None" },
      stats: { evaluatedN: maxN }
    });

    return rec.finalize(
      { notation, c, n0, holdsInRange: n0 !== null },
      {
        passed: n0 !== null,
        details: n0
          ? `Verified: ${fExpr} vs ${c}·(${gExpr}) satisfies ${notation} for all n >= ${n0} (up to ${maxN}).`
          : `No crossover n₀ found within n <= ${maxN}; try larger c or maxN.`
      }
    );
  }
};

export default asymptoticNotationPlugin;
