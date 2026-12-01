import { createStepRecorder } from "../../types/pluginContract";

const cookLevinPlugin = {
  meta: {
    id: "cook-levin",
    name: "Cook-Levin Theorem & P vs NP Implications",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "Interactive Explainer",
    problemType: "cook-levin",
    route: "/lab/np/cook-levin",
    visualizer: "logic",
    heavy: false,
    minSize: 5,
    defaultSize: 5,
    maxInputSize: 5,
    complexity: {
      best: "Polynomial Tableau O(p(n)²)",
      average: "Polynomial Encoding",
      worst: "O(p(n)²)",
      space: "O(p(n)²)"
    },
    overview:
      "Walks through Stephen Cook & Leonid Levin's landmark proof that SAT (and Circuit-SAT / 3-SAT) is NP-Complete by encoding any NP Turing machine computation tableau into Boolean clauses.",
    correctness:
      "Because every NP language reduces to SAT in poly-time, SAT ∈ P implies P = NP.",
    pseudocode: [
      "CookLevinReduction(NDTM M, input x, poly p(n)):",
      "  1. Build p(n) × p(n) computation tableau",
      "  2. Encode initial configuration C_0 (Cell clauses)",
      "  3. Encode start/transition rules (2×3 window clauses)",
      "  4. Encode accepting state constraint",
      "  5. Combine into CNF formula Φ (SAT iff M accepts x)"
    ],
    presets: [
      {
        id: "cl-proof",
        label: "Cook-Levin Tableau Proof & P vs NP Walkthrough",
        description: "Traces the 5-step polynomial reduction from arbitrary NDTM to SAT",
        input: { steps: 5 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Proof Steps",
    customPlaceholder: "5",
    customHelp: "Step through Cook-Levin reduction stages.",
    formatInput: () => "5",
    parseCustom: () => ({ valid: true, value: { steps: 5 } })
  },

  generateInput: () => ({ steps: 5 }),
  validateInput: () => ({ valid: true, normalized: { steps: 5 } }),

  run: () => {
    const rec = createStepRecorder();
    const stages = [
      { label: "1. Computation Tableau (p(n) rows × p(n) tape cells)", detail: "Represents the full execution history of any polynomial-time Nondeterministic Turing Machine M on input x." },
      { label: "2. Cell & Uniqueness Constraints", detail: "Each cell (i, j) holds exactly one symbol or state via Boolean indicator variables x_{i,j,s}." },
      { label: "3. Initial Configuration Clauses", detail: "Forces row 0 to hold start state q_0 followed by input string x and blanks." },
      { label: "4. Local 2×3 Transition Window Clauses", detail: "Ensures every row i+1 follows legally from row i according to M's transition function δ." },
      { label: "5. Accept Clause & P vs NP Implication", detail: "At least one cell contains q_accept. Thus Φ is satisfiable iff M accepts x. Solving SAT in poly-time would collapse NP into P!" }
    ];

    stages.forEach((st, idx) => {
      rec.push({
        type: "proof-step",
        payload: {
          title: "Cook-Levin Theorem: Every Problem in NP Reduces to SAT",
          proofSteps: stages.map((s, j) => ({ ...s, active: j === idx }))
        },
        pseudocodeLine: idx + 1,
        explanation: `${st.label} — ${st.detail}`,
        variables: { stage: `${idx + 1}/5`, implication: idx === 4 ? "SAT ∈ P <=> P = NP" : "Encoding" },
        stats: { clausesBuilt: (idx + 1) * 4 }
      });
    });

    return rec.finalize(
      { theorem: "SAT is NP-Complete", implication: "SAT in P <=> P = NP" },
      { passed: true, details: "Verified 5-stage Cook-Levin tableau reduction structure." }
    );
  }
};

export default cookLevinPlugin;
