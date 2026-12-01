import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, buildAdjacency, validateGraphInput } from "../shared/graphHelpers";

const cliqueSolverPlugin = {
  meta: {
    id: "clique-solver",
    name: "k-Clique Solver (Brute Force)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "clique",
    route: "/lab/np/clique-solver",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 8,
    complexity: {
      best: "O(k²)",
      average: "O(C(V, k) · k²)",
      worst: "O(V^k · k²)",
      space: "O(k)"
    },
    overview:
      "Enumerates candidate subsets of size k and verifies whether all k(k-1)/2 pairs share an edge in G.",
    correctness:
      "Exhausts all k-subsets of V; stops immediately on the first complete K_k subgraph or reports none exists.",
    pseudocode: [
      "function FindClique(V, E, k):",
      "  for each subset S of size k:",
      "    if every pair (u, v) in S has edge in E:",
      "      return S  // k-Clique found!",
      "  return NO k-CLIQUE"
    ],
    presets: [
      {
        id: "clq-4",
        label: "6-Vertex Graph with 4-Clique {A, B, C, D}",
        description: "Finds complete K4 subgraph among 15 candidate subsets",
        input: {
          k: 4,
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "B" },
            { from: "A", to: "C" },
            { from: "A", to: "D" },
            { from: "B", to: "C" },
            { from: "B", to: "D" },
            { from: "C", to: "D" },
            { from: "D", to: "E" },
            { from: "E", to: "F" }
          ]
        }
      },
      {
        id: "clq-no",
        label: "Bipartite Graph (No 3-Clique / Triangle-Free)",
        description: "Exhausts all C(5,3)=10 subsets and confirms no K3 exists",
        input: {
          k: 3,
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "D" },
            { from: "A", to: "E" },
            { from: "B", to: "D" },
            { from: "B", to: "E" },
            { from: "C", to: "D" }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Clique Size (k)",
    customPlaceholder: "A-B, A-C, B-C, C-D | 3",
    customHelp: "Undirected edges u-v | target clique size k.",
    formatInput: inp => `${(inp.edges || []).map(e => `${e.from}-${e.to}`).join(", ")} | ${inp.k}`,
    parseCustom: text => {
      const [ePart, kPart] = String(text || "").split("|");
      const tokens = (ePart || "").split(",").map(s => s.trim()).filter(Boolean);
      const set = new Set();
      const edges = [];
      for (const tok of tokens) {
        const [u, v] = tok.split(/[-:>]+/).map(s => s.trim());
        if (!u || !v) return { valid: false, error: `Invalid edge "${tok}".` };
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v });
      }
      const k = parseInt(kPart || "3", 10);
      const ids = Array.from(set).sort();
      return { valid: true, value: { k, directed: false, nodes: layoutCircleNodes(ids), edges } };
    }
  },

  generateInput: () => cliqueSolverPlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 8 }),

  run: input => {
    const { nodes, edges, k = 3 } = input;
    const adj = buildAdjacency(nodes, edges, false);
    const rec = createStepRecorder();
    const hasEdge = (u, v) => (adj[u] || []).some(e => e.to === v);
    const ids = nodes.map(n => n.id);
    const subsets = [];

    const comb = (start, cur) => {
      if (cur.length === k) {
        subsets.push([...cur]);
        return;
      }
      for (let i = start; i < ids.length; i++) {
        cur.push(ids[i]);
        comb(i + 1, cur);
        cur.pop();
      }
    };
    comb(0, []);

    let foundClique = null;
    let tested = 0;

    const snapshot = (subset, ok) => {
      const set = new Set(subset);
      return {
        title: `${k}-Clique Search (Tested ${tested}/${subsets.length})`,
        directed: false,
        nodes: nodes.map(n => ({
          ...n,
          role: set.has(n.id) ? (ok ? "inSolution" : "current") : "unvisited"
        })),
        edges: edges.map(e => ({
          ...e,
          role: set.has(e.from) && set.has(e.to) ? (ok ? "inSolution" : "considering") : "default"
        })),
        auxiliary: { queue: [...subset] }
      };
    };

    for (const sub of subsets) {
      tested += 1;
      let isClique = true;
      for (let i = 0; i < sub.length; i++) {
        for (let j = i + 1; j < sub.length; j++) {
          if (!hasEdge(sub[i], sub[j])) isClique = false;
        }
      }

      rec.push({
        type: isClique ? "found" : "test",
        payload: snapshot(sub, isClique),
        pseudocodeLine: isClique ? 3 : 2,
        explanation: isClique
          ? `FOUND ${k}-Clique: {${sub.join(", ")}}! All pairs connected.`
          : `Candidate {${sub.join(", ")}} is missing >= 1 edge -> continue.`,
        variables: { subset: `{${sub.join(",")}}`, isClique },
        stats: { subsetsTested: tested, totalSubsets: subsets.length }
      });

      if (isClique) {
        foundClique = sub;
        break;
      }
    }

    if (!foundClique) {
      rec.push({
        type: "none",
        payload: snapshot([], false),
        pseudocodeLine: 4,
        explanation: `No ${k}-Clique exists in graph.`,
        variables: { result: "None" },
        stats: { subsetsTested: tested }
      });
    }

    const cliqueValid =
      !foundClique ||
      (foundClique.length === k &&
        foundClique.every((u, i) =>
          foundClique.slice(i + 1).every(v => hasEdge(u, v))
        ));

    return rec.finalize(
      { found: Boolean(foundClique), clique: foundClique, subsetsTested: tested },
      {
        passed: cliqueValid,
        details: foundClique
          ? `Verified: {${foundClique.join(", ")}} is a complete K_${k} subgraph.`
          : `Verified: exhausted all ${subsets.length} k-subsets; no ${k}-Clique exists.`
      }
    );
  }
};

export default cliqueSolverPlugin;
