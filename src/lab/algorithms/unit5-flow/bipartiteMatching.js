import { createStepRecorder } from "../../types/pluginContract";
import { runFlowSolver } from "./fordFulkerson";

const bipartiteMatchingPlugin = {
  meta: {
    id: "bipartite-matching",
    name: "Bipartite Matching via Max Flow",
    unit: "unit5",
    unitLabel: "Unit V: Network Flow",
    strategy: "Network Flow",
    problemType: "matching",
    route: "/lab/flow/bipartite-matching",
    visualizer: "flow",
    heavy: false,
    minSize: 2,
    defaultSize: 4,
    maxInputSize: 6,
    complexity: {
      best: "O(V·E)",
      average: "O(V·E)",
      worst: "O(V·E)",
      space: "O(V + E)"
    },
    overview:
      "Reduces Maximum Bipartite Matching (L, R, E) to a unit-capacity s-t flow network by adding Source S -> L (cap 1) and R -> Sink T (cap 1). Each unit of flow corresponds to one matched pair.",
    correctness:
      "Integrality Theorem: Since all capacities are 1, augmenting paths yield 0/1 flows where each L and R vertex has degree <= 1 in the matching.",
    pseudocode: [
      "function BipartiteMatching(L, R, E):",
      "  add Source S with cap=1 edges S -> u for each u in L",
      "  add Sink T with cap=1 edges v -> T for each v in R",
      "  add directed cap=1 edges u -> v for each (u, v) in E",
      "  run EdmondsKarp(Network, S, T)",
      "  matchedPairs = { (u,v) in E : flow(u,v) == 1 }"
    ],
    presets: [
      {
        id: "bm-4x4",
        label: "4 Applicants × 4 Jobs (Max Matching = 4)",
        description: "Demonstrates augmenting re-assignment via backward residual edge",
        input: {
          left: ["L1", "L2", "L3", "L4"],
          right: ["R1", "R2", "R3", "R4"],
          pairs: [
            ["L1", "R1"],
            ["L1", "R2"],
            ["L2", "R2"],
            ["L3", "R1"],
            ["L3", "R3"],
            ["L3", "R4"],
            ["L4", "R3"]
          ]
        }
      },
      {
        id: "bm-3x3-hall",
        label: "Hall's Condition Constricted (3×3, Max Matching = 2)",
        description: "L1 and L2 both only connect to R1, capping max matching at 2",
        input: {
          left: ["L1", "L2", "L3"],
          right: ["R1", "R2", "R3"],
          pairs: [
            ["L1", "R1"],
            ["L2", "R1"],
            ["L3", "R2"],
            ["L3", "R3"]
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Bipartite Pairs",
    customPlaceholder: "L1-R1, L1-R2, L2-R2, L3-R1, L3-R3",
    customHelp: "Enter L-R matching edges separated by commas.",
    formatInput: inp => (inp.pairs || []).map(([l, r]) => `${l}-${r}`).join(", "),
    parseCustom: text => {
      const tokens = String(text || "").split(",").map(s => s.trim()).filter(Boolean);
      const leftSet = new Set();
      const rightSet = new Set();
      const pairs = [];
      for (const tok of tokens) {
        const [l, r] = tok.split(/[-:>]+/).map(s => s.trim());
        if (!l || !r) return { valid: false, error: `Invalid pair "${tok}".` };
        leftSet.add(l);
        rightSet.add(r);
        pairs.push([l, r]);
      }
      if (pairs.length === 0 || leftSet.size > 6 || rightSet.size > 6) {
        return { valid: false, error: "Provide valid pairs with <= 6 vertices per side." };
      }
      return {
        valid: true,
        value: { left: Array.from(leftSet), right: Array.from(rightSet), pairs }
      };
    }
  },

  generateInput: () => bipartiteMatchingPlugin.meta.presets[0].input,
  validateInput: input =>
    input && Array.isArray(input.left) && Array.isArray(input.right) && Array.isArray(input.pairs)
      ? { valid: true, normalized: input }
      : { valid: false, error: "Invalid bipartite graph input." },

  run: input => {
    const { left, right, pairs } = input;
    const nodes = [
      { id: "S", label: "S", x: 50, y: 140 },
      ...left.map((id, i) => ({
        id,
        label: id,
        x: 165,
        y: Math.round(45 + (i * 190) / Math.max(left.length - 1, 1))
      })),
      ...right.map((id, i) => ({
        id,
        label: id,
        x: 295,
        y: Math.round(45 + (i * 190) / Math.max(right.length - 1, 1))
      })),
      { id: "T", label: "T", x: 410, y: 140 }
    ];
    const edges = [
      ...left.map(l => ({ from: "S", to: l, capacity: 1 })),
      ...pairs.map(([l, r]) => ({ from: l, to: r, capacity: 1 })),
      ...right.map(r => ({ from: r, to: "T", capacity: 1 }))
    ];

    const out = runFlowSolver(
      { method: "bfs", source: "S", sink: "T", nodes, edges },
      { computeMinCut: false }
    );
    const maxMatching = out.result.maxFlow;
    const lastStep = out.steps[out.steps.length - 1];
    const matchedEdges = (lastStep.payload.edges || [])
      .filter(e => left.includes(e.from) && right.includes(e.to) && e.flow === 1)
      .map(e => `${e.from}-${e.to}`);

    const rec = createStepRecorder();
    out.steps.forEach(s => rec.push(s));

    return rec.finalize(
      { maxMatching, matchedPairs: matchedEdges },
      {
        passed: out.correctnessCheck.passed && matchedEdges.length === maxMatching,
        details: `Verified: Maximum Bipartite Matching = ${maxMatching} pairs [${matchedEdges.join(", ")}].`
      }
    );
  }
};

export default bipartiteMatchingPlugin;
