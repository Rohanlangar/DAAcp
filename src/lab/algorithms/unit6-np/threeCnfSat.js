import satCheckerPlugin, { parseClausesText, runSatSearch } from "./satChecker";

const threeCnfSatPlugin = {
  meta: {
    id: "three-cnf-sat",
    name: "3-CNF SAT (Cook-Levin Canonical NPC)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "3sat",
    route: "/lab/np/3-cnf-sat",
    visualizer: "logic",
    heavy: false,
    minSize: 3,
    defaultSize: 3,
    maxInputSize: 4,
    complexity: {
      best: "O(m)",
      average: "O(m · 2^n)",
      worst: "O(m · 2^n)",
      space: "O(n + m)"
    },
    overview:
      "Evaluates 3-CNF formulas where every clause has exactly 3 literals. 3-SAT is the foundational NP-Complete target for reductions like 3-SAT -> Clique.",
    correctness:
      "Verifies exact 3-literal clause structure and tests truth assignments until a witness satisfies all clauses.",
    pseudocode: satCheckerPlugin.meta.pseudocode,
    presets: [
      {
        id: "3sat-yes",
        label: "Satisfiable 3-CNF (3 Vars, 3 Clauses)",
        description: "(x1 ∨ ¬x2 ∨ x3) ∧ (¬x1 ∨ x2 ∨ x3) ∧ (x1 ∨ x2 ∨ ¬x3)",
        input: {
          varNames: ["x1", "x2", "x3"],
          clauses: [
            {
              id: "C1",
              literals: [
                { var: "x1", negated: false },
                { var: "x2", negated: true },
                { var: "x3", negated: false }
              ]
            },
            {
              id: "C2",
              literals: [
                { var: "x1", negated: true },
                { var: "x2", negated: false },
                { var: "x3", negated: false }
              ]
            },
            {
              id: "C3",
              literals: [
                { var: "x1", negated: false },
                { var: "x2", negated: false },
                { var: "x3", negated: true }
              ]
            }
          ]
        }
      },
      {
        id: "3sat-unsat",
        label: "Unsatisfiable 3-CNF (All 8 Combinations of 3 Vars)",
        description: "All 8 3-literal clauses over x1, x2, x3 forbid every truth assignment",
        input: parseClausesText(
          "(x1|x2|x3) & (x1|x2|!x3) & (x1|!x2|x3) & (x1|!x2|!x3) & (!x1|x2|x3) & (!x1|x2|!x3) & (!x1|!x2|x3) & (!x1|!x2|!x3)"
        )
      }
    ]
  },

  inputConfig: {
    ...satCheckerPlugin.inputConfig,
    customPlaceholder: "(x1 | !x2 | x3) & (!x1 | x2 | x3)",
    customHelp: "Each clause must contain 3 literals separated by `|`."
  },
  generateInput: () => threeCnfSatPlugin.meta.presets[0].input,
  validateInput: input => {
    const base = satCheckerPlugin.validateInput(input);
    if (!base.valid) return base;
    if (input.clauses.some(c => !c.literals || c.literals.length !== 3)) {
      return { valid: false, error: "3-CNF SAT requires exactly 3 literals per clause." };
    }
    return base;
  },

  run: input => runSatSearch(input, { title: "3-CNF SAT Solver", exact3: true })
};

export default threeCnfSatPlugin;
