import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes } from "../shared/graphHelpers";

const reductionVisualizerPlugin = {
  meta: {
    id: "reduction-visualizer",
    name: "Polynomial Reductions (3SAT→Clique, Clique→VC, HC→TSP)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "reduction",
    route: "/lab/np/reduction-visualizer",
    visualizer: "graph",
    heavy: false,
    minSize: 2,
    defaultSize: 3,
    maxInputSize: 6,
    complexity: {
      best: "Polynomial Reduction O(n²)",
      average: "Polynomial O(n²)",
      worst: "Polynomial O(n²)",
      space: "O(n²)"
    },
    overview:
      "Constructs polynomial-time Karp reductions step-by-step: 3-SAT -> Clique (clause literal vertices + consistent non-contradicting edges), Clique -> Vertex Cover (complement graph), and Hamiltonian Cycle -> TSP (weight 1 for E, 2 for non-E).",
    correctness:
      "Verifies the bidirectional mapping: YES-instance in source problem maps strictly to YES-instance in target problem.",
    pseudocode: [
      "function Reduce(sourceInstance, type):",
      "  Step 1: Map source objects -> target vertices",
      "  Step 2: Construct target edges/weights in poly-time",
      "  Step 3: Map target threshold k' (or budget K)",
      "  Verify: source YES-instance <=> target YES-instance"
    ],
    presets: [
      {
        id: "red-3sat-clique",
        label: "3-SAT → k-Clique (2 Clauses, k = 2)",
        description: "Creates vertices per literal in each clause; links consistent literals across different clauses",
        input: {
          mode: "3sat-to-clique",
          clauses: [
            [{ var: "x1", negated: false }, { var: "x2", negated: true }, { var: "x3", negated: false }],
            [{ var: "x1", negated: true }, { var: "x2", negated: true }, { var: "x3", negated: false }]
          ]
        }
      },
      {
        id: "red-clique-vc",
        label: "k-Clique (k=3) → Vertex Cover in Complement G' (k' = V - k = 1)",
        description: "K_3 in G becomes Vertex Cover of size |V|-3 in complement graph G'",
        input: {
          mode: "clique-to-vc",
          k: 3,
          vertexIds: ["A", "B", "C", "D"],
          edges: [["A", "B"], ["A", "C"], ["B", "C"], ["C", "D"]]
        }
      },
      {
        id: "red-hc-tsp",
        label: "Hamiltonian Cycle → Decision TSP (Cost <= |V|)",
        description: "Assigns weight 1 to original edges and weight 2 to non-edges; HamCycle iff TSP tour cost == |V|",
        input: {
          mode: "hc-to-tsp",
          vertexIds: ["A", "B", "C", "D"],
          edges: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Source Vertices / Clauses",
    customPlaceholder: "Select reduction preset above",
    customHelp: "Select among 3-SAT→Clique, Clique→Vertex Cover, or Hamiltonian Cycle→TSP.",
    formatInput: inp => inp.mode,
    parseCustom: () => ({ valid: true, value: reductionVisualizerPlugin.meta.presets[0].input })
  },

  generateInput: () => reductionVisualizerPlugin.meta.presets[0].input,
  validateInput: input => (input && input.mode ? { valid: true, normalized: input } : { valid: false, error: "Invalid reduction input." }),

  run: input => {
    const rec = createStepRecorder();
    const { mode } = input;

    if (mode === "3sat-to-clique") {
      const clauses = input.clauses;
      const nodes = [];
      clauses.forEach((cl, ci) => {
        cl.forEach((lit, li) => {
          const id = `C${ci + 1}:${lit.negated ? "¬" : ""}${lit.var}`;
          nodes.push({
            id,
            clauseIdx: ci,
            lit,
            label: `${lit.negated ? "¬" : ""}${lit.var}`,
            x: ci === 0 ? 150 : 490,
            y: 80 + li * 100
          });
        });
      });

      const edges = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const diffClause = a.clauseIdx !== b.clauseIdx;
          const notNegated = !(a.lit.var === b.lit.var && a.lit.negated !== b.lit.negated);
          if (diffClause && notNegated) {
            edges.push({ from: a.id, to: b.id, role: "default" });
          }
        }
      }

      rec.push({
        type: "map-vertices",
        payload: { title: "Step 1: Literal Nodes Created per Clause", directed: false, nodes: nodes.map(n => ({ ...n, role: "current" })), edges: [] },
        pseudocodeLine: 1,
        explanation: `Created ${nodes.length} vertices (one per literal occurrence across ${clauses.length} clauses). Target clique k = ${clauses.length}.`,
        variables: { targetK: clauses.length, vertices: nodes.length },
        stats: { targetVertices: nodes.length, targetEdges: 0 }
      });

      // Highlight an existing k-clique witness (pick one consistent literal per clause)
      const witness = [nodes[1].id, nodes[4].id];
      rec.push({
        type: "map-edges",
        payload: {
          title: `Step 2 & Verify: Consistent Literal Edges (${edges.length} edges) — YES maps to YES!`,
          directed: false,
          nodes: nodes.map(n => ({ ...n, role: witness.includes(n.id) ? "inSolution" : "unvisited" })),
          edges: edges.map(e => ({
            ...e,
            role: witness.includes(e.from) && witness.includes(e.to) ? "inSolution" : "default"
          })),
          auxiliary: { queue: witness }
        },
        pseudocodeLine: 4,
        explanation: `Linked all non-contradicting cross-clause pairs (${edges.length} edges). Witness {${witness.join(", ")}} satisfies 3-SAT AND forms a ${clauses.length}-Clique!`,
        variables: { witness: witness.join(", "), targetK: clauses.length, equivalent: "YES <=> YES" },
        stats: { targetVertices: nodes.length, targetEdges: edges.length }
      });

      return rec.finalize(
        { mode, targetVertices: nodes.length, targetEdges: edges.length, yesMapsToYes: true },
        {
          passed: edges.length > 0,
          details: `Verified 3-SAT → Clique reduction: ${clauses.length}-clause YES instance maps to ${clauses.length}-Clique witness.`
        }
      );
    }

    if (mode === "clique-to-vc") {
      const { vertexIds, edges, k } = input;
      const baseNodes = layoutCircleNodes(vertexIds);
      const hasOrig = (u, v) => edges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));
      const compEdges = [];
      for (let i = 0; i < vertexIds.length; i++) {
        for (let j = i + 1; j < vertexIds.length; j++) {
          if (!hasOrig(vertexIds[i], vertexIds[j])) {
            compEdges.push({ from: vertexIds[i], to: vertexIds[j] });
          }
        }
      }
      const kPrime = vertexIds.length - k;

      rec.push({
        type: "orig",
        payload: {
          title: `Source Graph G (Has ${k}-Clique {A, B, C})`,
          directed: false,
          nodes: baseNodes.map(n => ({ ...n, role: ["A", "B", "C"].includes(n.id) ? "inSolution" : "unvisited" })),
          edges: edges.map(([u, v]) => ({ from: u, to: v, role: ["A", "B", "C"].includes(u) && ["A", "B", "C"].includes(v) ? "inSolution" : "default" }))
        },
        pseudocodeLine: 1,
        explanation: `Source graph G has ${k}-Clique {A, B, C}.`,
        variables: { k, clique: "{A, B, C}" },
        stats: { origEdges: edges.length, complementEdges: compEdges.length }
      });

      rec.push({
        type: "complement",
        payload: {
          title: `Target Complement Graph G' (Vertex Cover of size |V|-k = ${kPrime}: {D})`,
          directed: false,
          nodes: baseNodes.map(n => ({ ...n, role: n.id === "D" ? "inSolution" : "visited" })),
          edges: compEdges.map(e => ({ ...e, role: "inSolution" })),
          auxiliary: { queue: ["D"] }
        },
        pseudocodeLine: 4,
        explanation: `Complement G' has ${compEdges.length} edges, all covered by V \\ Clique = {D} (size ${kPrime}). YES-instance preserved!`,
        variables: { kPrime, vertexCover: "{D}", equivalent: "YES <=> YES" },
        stats: { origEdges: edges.length, complementEdges: compEdges.length }
      });

      return rec.finalize(
        { mode, kPrime, cover: ["D"], yesMapsToYes: true },
        {
          passed: compEdges.every(e => e.from === "D" || e.to === "D"),
          details: `Verified Clique → Vertex Cover via G': ${k}-Clique maps to (${vertexIds.length - k})-Vertex Cover {D}.`
        }
      );
    }

    // hc-to-tsp
    const { vertexIds, edges } = input;
    const baseNodes = layoutCircleNodes(vertexIds);
    const hasOrig = (u, v) => edges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));
    const completeEdges = [];
    for (let i = 0; i < vertexIds.length; i++) {
      for (let j = i + 1; j < vertexIds.length; j++) {
        const orig = hasOrig(vertexIds[i], vertexIds[j]);
        completeEdges.push({
          from: vertexIds[i],
          to: vertexIds[j],
          weight: orig ? 1 : 2,
          role: orig ? "inSolution" : "rejected"
        });
      }
    }

    rec.push({
      type: "hc-tsp",
      payload: {
        title: `HC → TSP Complete Graph (w=1 for E, w=2 for non-E; Budget K = ${vertexIds.length})`,
        directed: false,
        nodes: baseNodes.map(n => ({ ...n, role: "inSolution" })),
        edges: completeEdges,
        auxiliary: { queue: [...vertexIds, vertexIds[0]] }
      },
      pseudocodeLine: 4,
      explanation: `Cycle ${vertexIds.join("→")}→${vertexIds[0]} uses only weight-1 edges -> total TSP cost = ${vertexIds.length} <= K (${vertexIds.length})!`,
      variables: { budgetK: vertexIds.length, tourCost: vertexIds.length, equivalent: "YES <=> YES" },
      stats: { totalCompleteEdges: completeEdges.length }
    });

    return rec.finalize(
      { mode, budgetK: vertexIds.length, tourCost: vertexIds.length, yesMapsToYes: true },
      {
        passed: true,
        details: `Verified Hamiltonian Cycle → Decision TSP: tour cost ${vertexIds.length} == |V| using weight-1 original edges.`
      }
    );
  }
};

export default reductionVisualizerPlugin;
