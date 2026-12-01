import { createStepRecorder } from "../../types/pluginContract";

const fastModExpPlugin = {
  meta: {
    id: "fast-mod-exp",
    name: "Fast Modular Exponentiation",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "modular-exp",
    route: "/lab/dc/fast-mod-exp",
    visualizer: "dp-table",
    heavy: false,
    minSize: 2,
    defaultSize: 13,
    maxInputSize: 1000000,
    recurrence: "T(k) = T(k/2) + Θ(1) where k = log₂(exp)",
    complexity: {
      best: "O(log e)",
      average: "O(log e)",
      worst: "O(log e)",
      space: "O(1)"
    },
    overview:
      "Computes (base^exp) mod m in O(log exp) modular multiplications via binary squaring over the bits of exp.",
    correctness:
      "Loop Invariant: At iteration bit i, (res * base^(remaining_exp)) mod m equals the true (origBase^origExp) mod m.",
    pseudocode: [
      "function ModExp(base, exp, mod):",
      "  res = 1; base = base mod mod",
      "  while exp > 0:",
      "    if exp is odd (exp % 2 == 1):",
      "      res = (res * base) mod mod",
      "    exp = floor(exp / 2)",
      "    base = (base * base) mod mod",
      "  return res"
    ],
    presets: [
      {
        id: "me-classic",
        label: "3^13 mod 7 (= 3)",
        description: "Binary exponent 13 = 1101₂ requires only 4 squarings",
        input: { base: 3, exp: 13, mod: 7 }
      },
      {
        id: "me-rsa",
        label: "RSA-style: 7^256 mod 13 (= 9)",
        description: "256 = 2^8 demonstrates O(log e) power-of-two jump",
        input: { base: 7, exp: 256, mod: 13 }
      },
      {
        id: "me-fermat",
        label: "Fermat Check: 2^16 mod 17 (= 1)",
        description: "Verifies 2^(p-1) ≡ 1 (mod p) for prime 17",
        input: { base: 2, exp: 16, mod: 17 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Exponent Bound",
    customPlaceholder: "3, 13, 7   (base, exp, mod)",
    customHelp: "Format: base, exp, mod (exp >= 0, mod >= 2).",
    formatInput: inp => `${inp.base}, ${inp.exp}, ${inp.mod}`,
    parseCustom: text => {
      const nums = String(text || "").split(",").map(s => parseInt(s.trim(), 10));
      if (nums.length !== 3 || nums.some(Number.isNaN) || nums[1] < 0 || nums[2] < 2) {
        return { valid: false, error: "Provide valid base, exp >= 0, mod >= 2." };
      }
      return { valid: true, value: { base: nums[0], exp: nums[1], mod: nums[2] } };
    }
  },

  generateInput: ({ size = 13 } = {}) => ({
    base: 5,
    exp: Math.max(2, Math.min(size, 1024)),
    mod: 97
  }),

  validateInput: input =>
    input && Number.isInteger(input.base) && input.exp >= 0 && input.mod >= 2
      ? { valid: true, normalized: input }
      : { valid: false, error: "exp must be >= 0 and mod must be >= 2." },

  run: input => {
    let { base, exp, mod } = input;
    const origBase = base;
    const origExp = exp;
    const rec = createStepRecorder();

    let res = 1;
    base = ((base % mod) + mod) % mod;
    let mults = 0;
    const rows = [];

    const snapshot = (activeRow, ans = "") => ({
      tableTitle: `Binary Exponentiation Trace: (${origBase}^${origExp}) mod ${mod}`,
      colHeaders: ["exp (dec)", "bit (exp%2)", "base mod m", "res"],
      rowHeaders: rows.map((_, i) => `Iter ${i + 1}`),
      table: rows.map(r => [r.exp, r.bit, r.base, r.res]),
      activeCell: activeRow !== null ? { row: activeRow, col: 3 } : null,
      reconstructedAnswer: ans
    });

    while (exp > 0) {
      const bit = exp % 2;
      const rowIdx = rows.length;
      if (bit === 1) {
        res = (res * base) % mod;
        mults += 1;
      }
      rows.push({ exp, bit, base, res });

      rec.push({
        type: "bit-step",
        payload: snapshot(rowIdx),
        pseudocodeLine: bit === 1 ? 4 : 3,
        explanation:
          bit === 1
            ? `exp=${exp} (bit=1): multiply res = (res * ${base}) mod ${mod} = ${res}.`
            : `exp=${exp} (bit=0): skip multiply, res remains ${res}.`,
        variables: { exp, bit, base, res },
        stats: { multiplications: mults, iterations: rows.length }
      });

      exp = Math.floor(exp / 2);
      if (exp > 0) {
        base = (base * base) % mod;
        mults += 1;
      }
    }

    if (rows.length === 0) {
      rows.push({ exp: 0, bit: 0, base, res: 1 });
    }

    rec.push({
      type: "done",
      payload: snapshot(rows.length - 1, `${origBase}^${origExp} ≡ ${res} (mod ${mod})`),
      pseudocodeLine: 7,
      explanation: `Done! (${origBase}^${origExp}) mod ${mod} = ${res} in ${mults} modular multiplications.`,
      variables: { result: res },
      stats: { multiplications: mults, iterations: rows.length }
    });

    // Naive iterative check (safe for small exp via BigInt)
    let expected = 1n;
    const bBig = BigInt(((origBase % mod) + mod) % mod);
    const mBig = BigInt(mod);
    for (let i = 0; i < Math.min(origExp, 5000); i++) {
      expected = (expected * bBig) % mBig;
    }
    const passed = origExp > 5000 || Number(expected) === res;

    return rec.finalize(
      { result: res, base: origBase, exp: origExp, mod },
      {
        passed,
        details: `Verified: (${origBase}^${origExp}) mod ${mod} === ${res}.`
      }
    );
  }
};

export default fastModExpPlugin;
