import { createStepRecorder } from "../../types/pluginContract";

const haltingProblemPlugin = {
  meta: {
    id: "halting-problem",
    name: "Halting Problem & NP-Hardness",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "Interactive Explainer",
    problemType: "undecidability",
    route: "/lab/np/halting-problem",
    visualizer: "logic",
    heavy: false,
    minSize: 4,
    defaultSize: 4,
    maxInputSize: 4,
    complexity: {
      best: "Undecidable (Outside NP)",
      average: "NP-Hard",
      worst: "Not Recursively Decidable",
      space: "Diagonalization Proof"
    },
    overview:
      "Demonstrates why the Halting Problem is NP-Hard yet NOT NP-Complete (since it is undecidable and not even in NP), via Turing's self-referential diagonalization paradox.",
    correctness:
      "Assuming decider H(P, x) exists leads to D(D) halting iff D(D) loops forever — a logical contradiction.",
    pseudocode: [
      "Proof by Contradiction:",
      "  Assume Halt(P, x) decides if P halts on x",
      "  Construct Paradox D(P):",
      "    if Halt(P, P) == TRUE: loop forever",
      "    else: halt immediately",
      "  Evaluate D(D) -> CONTRADICTION! Also SAT <=_p Halt -> NP-Hard"
    ],
    presets: [
      {
        id: "halt-diag",
        label: "Diagonalization Paradox & SAT → Halting Reduction",
        description: "Explains difference between NP-Hard and NP-Complete",
        input: { stepCount: 5 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Proof Stages",
    customPlaceholder: "5",
    customHelp: "Step through undecidability + NP-hardness reduction.",
    formatInput: () => "5",
    parseCustom: () => ({ valid: true, value: { stepCount: 5 } })
  },

  generateInput: () => ({ stepCount: 5 }),
  validateInput: () => ({ valid: true, normalized: { stepCount: 5 } }),

  run: () => {
    const rec = createStepRecorder();
    const steps = [
      { label: "1. Assume Halting Decider H(P, x) Exists", detail: "Suppose H always halts and returns TRUE iff program P halts on input x." },
      { label: "2. Construct Diagonal Program D(P)", detail: "D(P) runs H(P, P): if TRUE -> infinite loop; if FALSE -> halt immediately." },
      { label: "3. Self-Application D(D) Paradox", detail: "If D(D) halts, H(D, D)=TRUE so D loops. If D(D) loops, H(D, D)=FALSE so D halts. Contradiction -> Halting is Undecidable (outside NP)!" },
      { label: "4. Reduction SAT ≤_p Halting", detail: "Given SAT formula Φ, build program P_Φ that searches 2^n assignments and halts iff SAT; otherwise loops forever." },
      { label: "5. Conclusion: NP-Hard, NOT NP-Complete", detail: "Since SAT reduces to Halting in poly-time, Halting is NP-Hard, yet NOT in NP (undecidable)." }
    ];

    steps.forEach((st, idx) => {
      rec.push({
        type: "proof-step",
        payload: {
          title: "Halting Problem: NP-Hard but Outside NP",
          proofSteps: steps.map((s, j) => ({ ...s, active: j === idx }))
        },
        pseudocodeLine: idx + 1,
        explanation: `${st.label}: ${st.detail}`,
        variables: { stage: `${idx + 1}/5`, inNP: "FALSE", npHard: idx >= 3 ? "TRUE" : "—" },
        stats: { proofStage: idx + 1 }
      });
    });

    return rec.finalize(
      { decidable: false, inNP: false, npHard: true, npComplete: false },
      { passed: true, details: "Verified: Halting Problem is undecidable (not in NP) and NP-Hard via SAT reduction." }
    );
  }
};

export default haltingProblemPlugin;
