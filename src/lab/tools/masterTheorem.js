/**
 * Pure Master Theorem Calculator for T(n) = a * T(n / b) + Theta(n^k * log^p(n)).
 */

export const MASTER_THEOREM_PRESETS = [
  { id: "merge-sort", label: "Merge Sort: T(n) = 2T(n/2) + n", a: 2, b: 2, k: 1, p: 0 },
  { id: "binary-search", label: "Binary Search: T(n) = T(n/2) + 1", a: 1, b: 2, k: 0, p: 0 },
  { id: "karatsuba", label: "Karatsuba: T(n) = 3T(n/2) + n", a: 3, b: 2, k: 1, p: 0 },
  { id: "closest-pair", label: "Closest Pair: T(n) = 2T(n/2) + n", a: 2, b: 2, k: 1, p: 0 },
  { id: "nlogn-case2", label: "2T(n/2) + n log n (Extended Case 2)", a: 2, b: 2, k: 1, p: 1 },
  { id: "case3-cubic", label: "2T(n/2) + n² (Case 3 Root Dominates)", a: 2, b: 2, k: 2, p: 0 }
];

const formatPoly = (k, p) => {
  const nPart =
    k === 0 ? (p === 0 ? "1" : "") : k === 1 ? "n" : `n^${Number.isInteger(k) ? k : k.toFixed(3)}`;
  const logPart =
    p === 0 ? "" : p === 1 ? "log n" : `log^${p} n`;
  if (!nPart && !logPart) return "1";
  if (nPart && logPart) return `${nPart} ${logPart}`;
  return nPart || logPart;
};

export const solveMasterTheorem = ({ a, b, k = 1, p = 0 }) => {
  if (!(a >= 1) || !(b > 1) || k < 0) {
    return {
      valid: false,
      error: "Requires a >= 1, b > 1, and k >= 0."
    };
  }

  const critExp = Math.log(a) / Math.log(b);
  const eps = 1e-6;
  let caseName = "";
  let solution = "";
  let explanation = "";

  if (k < critExp - eps) {
    caseName = "Case 1 (Leaves Dominate)";
    solution = `Θ(${formatPoly(critExp, 0)})`;
    explanation = `Since k = ${k} < log_${b}(${a}) ≈ ${critExp.toFixed(3)}, f(n) = O(n^(log_b a - ε)) is polynomially smaller than the leaf count n^(${critExp.toFixed(3)}).`;
  } else if (Math.abs(k - critExp) <= eps) {
    if (p > -1) {
      caseName = p === 0 ? "Case 2 (Balanced Work per Level)" : "Extended Case 2 (Balanced with log^p n)";
      solution = `Θ(${formatPoly(critExp, p + 1)})`;
      explanation = `Since k = ${k} equals log_${b}(${a}) ≈ ${critExp.toFixed(3)} and p = ${p} > -1, every level contributes equal work multiplied by log n (accumulating p + 1 = ${p + 1} log factors).`;
    } else {
      caseName = "Gap Case (p <= -1)";
      solution = "Outside standard Master Theorem";
      explanation = "For p <= -1 at critical exponent, Akra-Bazzi or direct summation applies.";
    }
  } else {
    caseName = "Case 3 (Root Dominates)";
    solution = `Θ(${formatPoly(k, p)})`;
    const ratio = a / Math.pow(b, k);
    explanation = `Since k = ${k} > log_${b}(${a}) ≈ ${critExp.toFixed(3)} and regularity holds (a / b^k = ${ratio.toFixed(3)} < 1), root work f(n) dominates the geometric sum.`;
  }

  // Generate 4 recursion tree levels for visualization
  const levels = [0, 1, 2, 3].map(level => {
    const subproblems = Math.pow(a, level);
    const subSize = `n / ${Math.pow(b, level)}`;
    const levelCoeff = (a / Math.pow(b, k)) ** level;
    return {
      level,
      subproblems,
      subSize: level === 0 ? "n" : subSize,
      costExpr:
        level === 0
          ? formatPoly(k, p)
          : `${levelCoeff.toFixed(3)} · ${formatPoly(k, p)}`
    };
  });

  // Tree nodes up to depth 2 for TreeVisualizer
  const treeNodes = [{ id: "L0-0", parentId: null, depth: 0, label: `f(n)`, sublabel: "1 call", role: "active" }];
  if (a <= 4) {
    for (let i = 0; i < Math.round(a); i++) {
      const cId = `L1-${i}`;
      treeNodes.push({ id: cId, parentId: "L0-0", depth: 1, label: `f(n/${b})`, sublabel: `branch ${i + 1}`, role: "default" });
      for (let j = 0; j < Math.min(2, Math.round(a)); j++) {
        treeNodes.push({
          id: `L2-${i}-${j}`,
          parentId: cId,
          depth: 2,
          label: `f(n/${b * b})`,
          sublabel: "",
          role: "done"
        });
      }
    }
  }

  return {
    valid: true,
    a,
    b,
    k,
    p,
    critExp: +critExp.toFixed(4),
    fExpr: formatPoly(k, p),
    caseName,
    solution,
    explanation,
    levels,
    treeNodes
  };
};
