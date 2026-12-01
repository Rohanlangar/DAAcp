import fordFulkersonPlugin, { runFlowSolver } from "./fordFulkerson";

const maxFlowMinCutPlugin = {
  meta: {
    id: "max-flow-min-cut",
    name: "Max-Flow Min-Cut Theorem",
    unit: "unit5",
    unitLabel: "Unit V: Network Flow",
    strategy: "Network Flow",
    problemType: "max-flow",
    route: "/lab/flow/max-flow-min-cut",
    visualizer: "flow",
    heavy: false,
    minSize: 4,
    defaultSize: 6,
    maxInputSize: 8,
    complexity: {
      best: "O(V·E²)",
      average: "O(V·E²)",
      worst: "O(V·E²)",
      space: "O(V + E)"
    },
    overview:
      "Runs Edmonds-Karp to saturation, then partitions vertices into S-side (reachable from source in final residual graph) and T-side, highlighting saturated cut edges and verifying Cut Capacity == Max Flow.",
    correctness:
      "Every forward edge crossing (S, T) is saturated (flow == cap) and every backward edge T->S carries zero flow, proving cut capacity equals max flow.",
    pseudocode: [
      "function MaxFlowMinCut(G, S, T):",
      "  run EdmondsKarp(G, S, T) until no augmenting path exists",
      "  S_side = BFS_Reachable(residual G_f, S)",
      "  T_side = V \\ S_side",
      "  MinCutEdges = { (u,v) in E : u in S_side, v in T_side }",
      "  cutCapacity = sum_{e in MinCutEdges} e.capacity",
      "  assert(cutCapacity === maxFlow)"
    ],
    presets: [
      {
        id: "mfmc-clrs",
        label: "CLRS 6-Node Network (Max Flow = Min Cut = 23)",
        description: "Partitions {S, A, B, D} vs {C, T} with cut edges 12 + 7 + 4 = 23",
        input: fordFulkersonPlugin.meta.presets[0].input
      },
      {
        id: "mfmc-bottleneck",
        label: "4-Node Bottleneck Network (Cut = 11)",
        description: "Visualizes clear saturated middle bridge cut",
        input: {
          method: "bfs",
          source: "S",
          sink: "T",
          nodes: [
            { id: "S", label: "S", x: 60, y: 140 },
            { id: "A", label: "A", x: 185, y: 65 },
            { id: "B", label: "B", x: 185, y: 215 },
            { id: "C", label: "C", x: 305, y: 140 },
            { id: "T", label: "T", x: 410, y: 140 }
          ],
          edges: [
            { from: "S", to: "A", capacity: 10 },
            { from: "S", to: "B", capacity: 8 },
            { from: "A", to: "C", capacity: 6 },
            { from: "B", to: "C", capacity: 5 },
            { from: "C", to: "T", capacity: 15 }
          ]
        }
      }
    ]
  },

  inputConfig: fordFulkersonPlugin.inputConfig,
  generateInput: () => maxFlowMinCutPlugin.meta.presets[0].input,
  validateInput: fordFulkersonPlugin.validateInput,
  run: input => runFlowSolver(input, { computeMinCut: true })
};

export default maxFlowMinCutPlugin;
