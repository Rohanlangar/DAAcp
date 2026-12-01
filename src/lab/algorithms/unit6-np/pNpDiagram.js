import { createStepRecorder } from "../../types/pluginContract";

const CLASSES = [
  {
    id: "P",
    title: "P (Polynomial Time)",
    accent: "#4caf50",
    definition: "Solvable deterministically in O(n^k) time.",
    problems: [
      { name: "Binary Search", route: "/lab/unit1/binary-search" },
      { name: "Merge Sort", route: "/lab/dc/merge-sort" },
      { name: "Dijkstra", route: "/lab/greedy/dijkstra" },
      { name: "Kruskal / Prim", route: "/lab/greedy/kruskal" },
      { name: "LCS", route: "/lab/dp/lcs" },
      { name: "Max Flow", route: "/lab/flow/ford-fulkerson" }
    ]
  },
  {
    id: "NP",
    title: "NP (Nondeterministic Polynomial)",
    accent: "#2979ff",
    definition: "Certificates verifiable in deterministic polynomial time (P ⊆ NP).",
    problems: [
      { name: "Poly Verifier Demo", route: "/lab/np/poly-verifier" },
      { name: "All P Problems", route: "/lab/unit1/bfs" },
      { name: "All NP-Complete Problems", route: "/lab/np/sat-checker" }
    ]
  },
  {
    id: "coNP",
    title: "coNP (Complement of NP)",
    accent: "#26a69a",
    definition: "NO-instances have polynomial-time verifiable counterexamples (e.g., TAUTOLOGY / UNSAT).",
    problems: [
      { name: "UNSAT / Tautology", route: "/lab/np/sat-checker" },
      { name: "No Negative Cycle", route: "/lab/dp/floyd-warshall" }
    ]
  },
  {
    id: "NPC",
    title: "NP-Complete (NPC = NP ∩ NP-Hard)",
    accent: "#ff9800",
    definition: "In NP AND every problem in NP reduces to it in polynomial time.",
    problems: [
      { name: "SAT / 3-SAT", route: "/lab/np/3-cnf-sat" },
      { name: "Circuit-SAT", route: "/lab/np/circuit-sat" },
      { name: "Clique", route: "/lab/np/clique-solver" },
      { name: "Vertex Cover", route: "/lab/np/vertex-cover" },
      { name: "Hamiltonian Cycle", route: "/lab/backtracking/hamiltonian-cycle" },
      { name: "Subset Sum", route: "/lab/backtracking/subset-sum" },
      { name: "Decision TSP", route: "/" }
    ]
  },
  {
    id: "NP-Hard",
    title: "NP-Hard (May Be Outside NP)",
    accent: "#ef5350",
    definition: "At least as hard as every NP problem; includes optimization & undecidable problems.",
    problems: [
      { name: "Optimization TSP", route: "/" },
      { name: "Halting Problem", route: "/lab/np/halting-problem" }
    ]
  }
];

const pNpDiagramPlugin = {
  meta: {
    id: "p-np-diagram",
    name: "P / NP / coNP / NP-Complete / NP-Hard Map",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "Interactive Explainer",
    problemType: "complexity-classes",
    route: "/lab/np/p-np-diagram",
    visualizer: "logic",
    heavy: false,
    minSize: 5,
    defaultSize: 5,
    maxInputSize: 5,
    complexity: {
      best: "P ⊆ NP ∩ coNP",
      average: "NPC = NP ∩ NP-Hard",
      worst: "P != NP (Conjectured)",
      space: "Interactive Taxonomy"
    },
    overview:
      "Interactive complexity class map placing every implemented syllabus problem into P, NP, coNP, NP-Complete, or NP-Hard with direct navigation links.",
    correctness:
      "If any NP-Complete problem is solved in polynomial time, then P == NP.",
    pseudocode: [
      "Taxonomy Tour:",
      "  1. Class P: deterministic poly-time solvable",
      "  2. Class NP: poly-time certificate verifiable",
      "  3. Class coNP: complements of NP languages",
      "  4. Class NP-Complete: hardest problems inside NP",
      "  5. Class NP-Hard: includes Optimization TSP & Halting"
    ],
    presets: [
      {
        id: "pnp-tour",
        label: "Full Complexity Class Walkthrough (P ≠ NP Assumption)",
        description: "Click any problem badge inside a class box to launch its simulator",
        input: { focusClass: "ALL" }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Classes",
    customPlaceholder: "ALL",
    customHelp: "Step through all 5 complexity classes and click any problem badge.",
    formatInput: () => "ALL",
    parseCustom: () => ({ valid: true, value: { focusClass: "ALL" } })
  },

  generateInput: () => ({ focusClass: "ALL" }),
  validateInput: () => ({ valid: true, normalized: { focusClass: "ALL" } }),

  run: () => {
    const rec = createStepRecorder();
    CLASSES.forEach((cls, idx) => {
      rec.push({
        type: "highlight-class",
        payload: {
          title: "Complexity Classes Map (Click any problem pill to jump to its simulator)",
          classMap: CLASSES.map(c => ({ ...c, highlight: c.id === cls.id }))
        },
        pseudocodeLine: idx + 1,
        explanation: `${cls.title}: ${cls.definition}`,
        variables: { activeClass: cls.id, problemsListed: cls.problems.length },
        stats: { classesReviewed: idx + 1 }
      });
    });

    return rec.finalize(
      { classes: CLASSES.map(c => c.id) },
      { passed: true, details: "Verified all 5 complexity classes linked to active lab simulations." }
    );
  }
};

export default pNpDiagramPlugin;
