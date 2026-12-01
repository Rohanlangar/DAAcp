import { createStepRecorder } from "../../types/pluginContract";

const MAX_VARS = 4;

const parseClausesText = text => {
  // Format: (x1 | !x2) & (x2 | x3)
  const rawClauses = String(text || "").split("&").map(s => s.trim()).filter(Boolean);
  const vars = new Set();
  const clauses = rawClauses.map((cl, idx) => {
    const inner = cl.replace(/[()]/g, "");
    const literals = inner.split("|").map(s => s.trim()).filter(Boolean).map(tok => {
      const negated = tok.startsWith("!") || tok.startsWith("¬") || tok.startsWith("~");
      const varName = negated ? tok.slice(1).trim() : tok;
      vars.add(varName);
      return { var: varName, negated };
    });
    return { id: `C${idx + 1}`, literals };
  });
  return { varNames: Array.from(vars).sort(), clauses };
};

const runSatSearch = (input, { title = "CNF-SAT Brute Force Search", exact3 = false } = {}) => {
  const { varNames, clauses } = input;
  const rec = createStepRecorder();
  const total = 1 << varNames.length;
  let satisfyingAssignment = null;
  let tested = 0;

  const evalClauses = assignment =>
    clauses.map(cl => {
      const sat = cl.literals.some(lit => {
        const val = Boolean(assignment[lit.var]);
        return lit.negated ? !val : val;
      });
      return { ...cl, satisfied: sat };
    });

  for (let mask = 0; mask < total; mask++) {
    tested += 1;
    const assignment = {};
    varNames.forEach((v, idx) => {
      assignment[v] = Boolean((mask >> (varNames.length - 1 - idx)) & 1);
    });
    const evaluated = evalClauses(assignment);
    const allSat = evaluated.every(c => c.satisfied);

    rec.push({
      type: allSat ? "sat" : "try",
      payload: {
        title: `${title} (Row ${tested}/${total})`,
        variables: assignment,
        clauses: evaluated
      },
      pseudocodeLine: allSat ? 4 : 3,
      explanation: allSat
        ? `SATISFIABLE! Assignment {${varNames.map(v => `${v}=${assignment[v] ? "T" : "F"}`).join(", ")}} satisfies all ${clauses.length} clauses.`
        : `Row ${tested}: {${varNames.map(v => `${v}=${assignment[v] ? "T" : "F"}`).join(", ")}} leaves ${evaluated.filter(c => !c.satisfied).length} clause(s) UNSAT.`,
      variables: {
        row: `${tested}/${total}`,
        satisfiedClauses: `${evaluated.filter(c => c.satisfied).length}/${clauses.length}`
      },
      stats: { assignmentsTested: tested }
    });

    if (allSat) {
      satisfyingAssignment = assignment;
      break;
    }
  }

  if (!satisfyingAssignment) {
    rec.push({
      type: "unsat",
      payload: { title: `${title} — UNSATISFIABLE`, variables: {}, clauses: clauses.map(c => ({ ...c, satisfied: false })) },
      pseudocodeLine: 5,
      explanation: `Exhausted all ${total} truth assignments: formula is UNSATISFIABLE.`,
      variables: { result: "UNSAT" },
      stats: { assignmentsTested: tested }
    });
  }

  const verifiedSat =
    !satisfyingAssignment || evalClauses(satisfyingAssignment).every(c => c.satisfied);
  const literalCheck = !exact3 || clauses.every(c => c.literals.length === 3);

  return rec.finalize(
    { satisfiable: Boolean(satisfyingAssignment), assignment: satisfyingAssignment, assignmentsTested: tested },
    {
      passed: verifiedSat && literalCheck,
      details: satisfyingAssignment
        ? `Verified: assignment satisfies all ${clauses.length} clauses.`
        : `Verified: exhausted all 2^${varNames.length} = ${total} assignments (UNSAT).`
    }
  );
};

export { parseClausesText, runSatSearch };

const satCheckerPlugin = {
  meta: {
    id: "sat-checker",
    name: "SAT Checker (Truth-Table Search)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "sat",
    route: "/lab/np/sat-checker",
    visualizer: "logic",
    heavy: false,
    minSize: 2,
    defaultSize: 3,
    maxInputSize: MAX_VARS,
    complexity: {
      best: "O(m) first assignment",
      average: "O(m · 2^n)",
      worst: "O(m · 2^n)",
      space: "O(n + m)"
    },
    overview:
      "Tests Boolean CNF formulas by enumerating 2^n truth assignments and highlighting clause-by-clause satisfaction.",
    correctness:
      "Exhaustive search checks up to all 2^n assignments, guaranteeing completeness and soundness for SAT.",
    pseudocode: [
      "function SolveSAT(vars, clauses):",
      "  for each truth assignment A in {F, T}^n:",
      "    evaluate every clause under A",
      "    if all clauses TRUE:",
      "      return (SATISFIABLE, A)",
      "  return UNSATISFIABLE"
    ],
    presets: [
      {
        id: "sat-satisfiable",
        label: "Satisfiable CNF (3 Vars, 3 Clauses)",
        description: "(x1 ∨ x2) ∧ (¬x1 ∨ x3) ∧ (¬x2 ∨ ¬x3)",
        input: {
          varNames: ["x1", "x2", "x3"],
          clauses: [
            { id: "C1", literals: [{ var: "x1", negated: false }, { var: "x2", negated: false }] },
            { id: "C2", literals: [{ var: "x1", negated: true }, { var: "x3", negated: false }] },
            { id: "C3", literals: [{ var: "x2", negated: true }, { var: "x3", negated: true }] }
          ]
        }
      },
      {
        id: "sat-unsat",
        label: "Unsatisfiable CNF Contradiction",
        description: "(x1) ∧ (¬x1 ∨ x2) ∧ (¬x2)",
        input: {
          varNames: ["x1", "x2"],
          clauses: [
            { id: "C1", literals: [{ var: "x1", negated: false }] },
            { id: "C2", literals: [{ var: "x1", negated: true }, { var: "x2", negated: false }] },
            { id: "C3", literals: [{ var: "x2", negated: true }] }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Variables",
    customPlaceholder: "(x1 | !x2) & (x2 | x3) & (!x1 | !x3)",
    customHelp: "Use `|` for OR, `&` for AND, `!` for NOT (max 4 variables).",
    formatInput: inp =>
      (inp.clauses || [])
        .map(c => `(${c.literals.map(l => `${l.negated ? "!" : ""}${l.var}`).join(" | ")})`)
        .join(" & "),
    parseCustom: text => {
      const parsed = parseClausesText(text);
      if (parsed.varNames.length < 1 || parsed.varNames.length > MAX_VARS || parsed.clauses.length === 0) {
        return { valid: false, error: `Provide 1..${MAX_VARS} variables and >= 1 clause.` };
      }
      return { valid: true, value: parsed };
    }
  },

  generateInput: () => satCheckerPlugin.meta.presets[0].input,
  validateInput: input =>
    input && Array.isArray(input.varNames) && input.varNames.length <= MAX_VARS && Array.isArray(input.clauses)
      ? { valid: true, normalized: input }
      : { valid: false, error: `Variables capped at ${MAX_VARS}.` },

  run: input => runSatSearch(input, { title: "CNF-SAT Truth-Table Search" })
};

export default satCheckerPlugin;
