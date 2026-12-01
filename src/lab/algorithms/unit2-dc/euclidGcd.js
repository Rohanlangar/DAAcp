import { createStepRecorder } from "../../types/pluginContract";

const euclidGcdPlugin = {
  meta: {
    id: "euclid-gcd",
    name: "Euclid's GCD & Extended GCD",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Decrease & Conquer",
    problemType: "number-theory",
    route: "/lab/dc/euclid-gcd",
    visualizer: "dp-table",
    heavy: false,
    minSize: 10,
    defaultSize: 252,
    maxInputSize: 1000000,
    complexity: {
      best: "O(1)",
      average: "O(log min(a, b))",
      worst: "O(log min(a, b))",
      space: "O(log min(a, b))"
    },
    overview:
      "Computes gcd(a, b) via repeated remainder reduction gcd(a, b) = gcd(b, a mod b) and back-substitutes Bézout coefficients (x, y) such that a·x + b·y = gcd(a, b).",
    correctness:
      "By Euclidean division a = bq + r, any common divisor of a and b divides r and vice versa; back-substitution maintains x*a + y*b = gcd.",
    pseudocode: [
      "function ExtendedGCD(a, b):",
      "  if b == 0: return (a, 1, 0)",
      "  q = floor(a / b); r = a mod b",
      "  (g, x1, y1) = ExtendedGCD(b, r)",
      "  x = y1",
      "  y = x1 - q * y1",
      "  return (g, x, y)  // satisfies a*x + b*y = g"
    ],
    presets: [
      {
        id: "gcd-classic",
        label: "gcd(252, 105) = 21",
        description: "Shows 4 Euclidean steps + Bézout identity backtrace",
        input: { a: 252, b: 105 }
      },
      {
        id: "gcd-coprime",
        label: "Coprime Pair gcd(99, 70) = 1",
        description: "Finds modular inverse since gcd == 1",
        input: { a: 99, b: 70 }
      },
      {
        id: "gcd-fib",
        label: "Worst Case: Consecutive Fibonacci (144, 89)",
        description: "Lamé's Theorem: consecutive Fibonacci numbers maximize division steps",
        input: { a: 144, b: 89 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Max Input Bound",
    customPlaceholder: "252, 105",
    customHelp: "Enter two positive integers `a, b` (<= 1,000,000).",
    formatInput: inp => `${inp.a}, ${inp.b}`,
    parseCustom: text => {
      const nums = String(text || "").split(",").map(s => parseInt(s.trim(), 10));
      if (nums.length !== 2 || nums.some(n => Number.isNaN(n) || n <= 0 || n > 1000000)) {
        return { valid: false, error: "Enter two positive integers <= 1,000,000 separated by a comma." };
      }
      return { valid: true, value: { a: nums[0], b: nums[1] } };
    }
  },

  generateInput: ({ size = 252 } = {}) => {
    const a = Math.max(12, Math.min(size, 1000000));
    const b = Math.max(5, Math.floor(a * 0.62));
    return { a, b };
  },

  validateInput: input =>
    input && Number.isInteger(input.a) && Number.isInteger(input.b) && input.a > 0 && input.b > 0
      ? { valid: true, normalized: input }
      : { valid: false, error: "Both a and b must be positive integers." },

  run: input => {
    const { a: origA, b: origB } = input;
    const rec = createStepRecorder();
    const rows = [];
    let divisions = 0;

    const makePayload = (activeRow, backtraceRow = null, answerStr = "") => ({
      tableTitle: `Extended Euclidean Trace for (${origA}, ${origB})`,
      colHeaders: ["a", "b", "q = ⌊a/b⌋", "r = a mod b", "x", "y"],
      rowHeaders: rows.map((_, i) => `S${i + 1}`),
      table: rows.map(r => [r.a, r.b, r.q, r.r, r.x, r.y]),
      activeCell: activeRow !== null ? { row: activeRow, col: 3 } : null,
      backtraceCells: backtraceRow !== null ? [{ row: backtraceRow, col: 4 }, { row: backtraceRow, col: 5 }] : [],
      reconstructedAnswer: answerStr
    });

    const solve = (a, b) => {
      const rowIdx = rows.length;
      if (b === 0) {
        rows.push({ a, b, q: "—", r: "—", x: 1, y: 0 });
        rec.push({
          type: "base",
          payload: makePayload(rowIdx, rowIdx),
          pseudocodeLine: 1,
          explanation: `Base case b = 0: gcd = ${a}, base Bézout coefficients (x=1, y=0).`,
          variables: { a, b, gcd: a, x: 1, y: 0 },
          stats: { divisions }
        });
        return { g: a, x: 1, y: 0 };
      }

      const q = Math.floor(a / b);
      const r = a % b;
      divisions += 1;
      rows.push({ a, b, q, r, x: null, y: null });

      rec.push({
        type: "divide",
        payload: makePayload(rowIdx),
        pseudocodeLine: 2,
        explanation: `${a} = ${b} × ${q} + ${r} -> recurse ExtendedGCD(${b}, ${r}).`,
        variables: { a, b, q, r },
        stats: { divisions }
      });

      const sub = solve(b, r);
      const x = sub.y;
      const y = sub.x - q * sub.y;
      rows[rowIdx].x = x;
      rows[rowIdx].y = y;

      rec.push({
        type: "back-sub",
        payload: makePayload(rowIdx, rowIdx, `${a}·(${x}) + ${b}·(${y}) = ${sub.g}`),
        pseudocodeLine: 5,
        explanation: `Back-substitute: x = ${x}, y = ${sub.x} - ${q}·${sub.y} = ${y}. Check: ${a}·(${x}) + ${b}·(${y}) = ${sub.g}.`,
        variables: { a, b, q, x, y, gcd: sub.g },
        stats: { divisions }
      });

      return { g: sub.g, x, y };
    };

    const res = solve(origA, origB);
    const bezoutOk = origA * res.x + origB * res.y === res.g;
    const dividesBoth = origA % res.g === 0 && origB % res.g === 0;

    return rec.finalize(
      { gcd: res.g, x: res.x, y: res.y },
      {
        passed: bezoutOk && dividesBoth,
        details: `Verified: gcd(${origA}, ${origB}) = ${res.g}, and ${origA}·(${res.x}) + ${origB}·(${res.y}) = ${origA * res.x + origB * res.y}.`
      }
    );
  }
};

export default euclidGcdPlugin;
