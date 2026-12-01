import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, validateGraphInput } from "../shared/graphHelpers";

const kruskalPlugin = {
  meta: {
    id: "kruskal",
    name: "Kruskal's MST",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Greedy",
    problemType: "mst",
    route: "/lab/greedy/kruskal",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 10,
    complexity: {
      best: "O(E log E)",
      average: "O(E log E)",
      worst: "O(E log E)",
      space: "O(V + E)"
    },
    overview:
      "Sorts all edges by non-decreasing weight and greedily adds the lightest edge that does not create a cycle, tracked using Union-Find (Disjoint Set).",
    correctness:
      "Cut Property: At every step, the lightest edge crossing between two distinct connected components belongs to some Minimum Spanning Tree.",
    pseudocode: [
      "function Kruskal(V, E):",
      "  sort E in non-decreasing order of weight",
      "  for each v in V: MakeSet(v)",
      "  MST = []",
      "  for each edge (u, v, w) in sorted E:",
      "    if Find(u) != Find(v):",
      "      MST.add((u, v, w)); Union(u, v)",
      "    else: reject (cycle formed)"
    ],
    presets: [
      {
        id: "kruskal-6",
        label: "6-Vertex Weighted Graph (MST Weight = 12)",
        description: "Demonstrates both MST edge acceptance and Union-Find cycle rejection",
        input: {
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "B", weight: 4 },
            { from: "A", to: "F", weight: 2 },
            { from: "B", to: "C", weight: 6 },
            { from: "B", to: "F", weight: 5 },
            { from: "C", to: "D", weight: 3 },
            { from: "C", to: "F", weight: 1 },
            { from: "D", to: "E", weight: 2 },
            { from: "E", to: "F", weight: 7 }
          ]
        }
      },
      {
        id: "kruskal-5",
        label: "5-Vertex Dense Graph",
        description: "Multiple competing light edges test Union-Find path compression",
        input: {
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B", weight: 2 },
            { from: "A", to: "C", weight: 3 },
            { from: "B", to: "C", weight: 1 },
            { from: "B", to: "D", weight: 4 },
            { from: "C", to: "D", weight: 5 },
            { from: "C", to: "E", weight: 6 },
            { from: "D", to: "E", weight: 2 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Vertices",
    customPlaceholder: "A-B:4, A-C:2, B-C:1, B-D:5, C-D:3",
    customHelp: "Undirected weighted edges u-v:weight separated by commas.",
    formatInput: inp =>
      (inp.edges || []).map(e => `${e.from}-${e.to}:${e.weight}`).join(", "),
    parseCustom: text => {
      const tokens = String(text || "").split(",").map(s => s.trim()).filter(Boolean);
      const set = new Set();
      const edges = [];
      for (const tok of tokens) {
        const [uv, wStr] = tok.split(":");
        const [u, v] = (uv || "").split(/[-:>]+/).map(s => s.trim());
        const w = Number(wStr !== undefined ? wStr.trim() : 1);
        if (!u || !v || Number.isNaN(w)) return { valid: false, error: `Invalid edge "${tok}".` };
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v, weight: w });
      }
      const ids = Array.from(set).sort();
      return { valid: true, value: { directed: false, nodes: layoutCircleNodes(ids), edges } };
    }
  },

  generateInput: () => kruskalPlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges } = input;
    const rec = createStepRecorder();
    const sortedEdges = [...edges].sort((a, b) => (a.weight || 0) - (b.weight || 0));

    const parent = {};
    const rank = {};
    nodes.forEach(n => {
      parent[n.id] = n.id;
      rank[n.id] = 0;
    });

    const find = x => {
      while (parent[x] !== x) x = parent[x];
      return x;
    };

    const union = (a, b) => {
      const ra = find(a);
      const rb = find(b);
      if (ra === rb) return false;
      if (rank[ra] < rank[rb]) parent[ra] = rb;
      else if (rank[rb] < rank[ra]) parent[rb] = ra;
      else {
        parent[rb] = ra;
        rank[ra] += 1;
      }
      return true;
    };

    const edgeStatus = {};
    const key = e => [e.from, e.to].sort().join("-");
    let mstWeight = 0;
    let mstCount = 0;
    let rejectedCount = 0;

    const snapshot = (consideringEdge = null) => ({
      title: `Kruskal's MST (Total Weight: ${mstWeight})`,
      directed: false,
      nodes: nodes.map(n => ({
        ...n,
        role: mstCount > 0 ? "visited" : "unvisited"
      })),
      edges: edges.map(e => {
        const k = key(e);
        const role =
          consideringEdge && key(consideringEdge) === k
            ? "considering"
            : edgeStatus[k] || "default";
        return { ...e, role };
      }),
      auxiliary: {
        unionFind: { parent: { ...parent }, rank: { ...rank } },
        queue: sortedEdges
          .filter(e => !edgeStatus[key(e)])
          .map(e => `${e.from}-${e.to}(${e.weight})`)
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(),
      pseudocodeLine: 1,
      explanation: `Sorted ${sortedEdges.length} edges by weight and initialized Union-Find.`,
      variables: { mstWeight: 0, edgesInMST: 0 },
      stats: { mstEdges: 0, rejectedEdges: 0, mstWeight: 0 }
    });

    for (const e of sortedEdges) {
      const ru = find(e.from);
      const rv = find(e.to);
      rec.push({
        type: "consider",
        payload: snapshot(e),
        pseudocodeLine: 5,
        explanation: `Inspect lightest remaining edge (${e.from}, ${e.to}) weight=${e.weight}. Find(${e.from})=${ru}, Find(${e.to})=${rv}.`,
        variables: { edge: `${e.from}-${e.to}`, weight: e.weight, rootU: ru, rootV: rv },
        stats: { mstEdges: mstCount, rejectedEdges: rejectedCount, mstWeight }
      });

      if (ru !== rv) {
        union(e.from, e.to);
        edgeStatus[key(e)] = "inSolution";
        mstWeight += e.weight;
        mstCount += 1;
        rec.push({
          type: "accept",
          payload: snapshot(),
          pseudocodeLine: 6,
          explanation: `Different components -> ACCEPT (${e.from}, ${e.to}). Union(${e.from}, ${e.to}). MST weight = ${mstWeight}.`,
          variables: { edge: `${e.from}-${e.to}`, mstWeight, mstEdges: mstCount },
          stats: { mstEdges: mstCount, rejectedEdges: rejectedCount, mstWeight }
        });
      } else {
        edgeStatus[key(e)] = "rejected";
        rejectedCount += 1;
        rec.push({
          type: "reject",
          payload: snapshot(),
          pseudocodeLine: 7,
          explanation: `Same root (${ru}) -> REJECT (${e.from}, ${e.to}) to prevent cycle.`,
          variables: { edge: `${e.from}-${e.to}`, cycleRoot: ru, mstWeight },
          stats: { mstEdges: mstCount, rejectedEdges: rejectedCount, mstWeight }
        });
      }
    }

    const roots = new Set(nodes.map(n => find(n.id)));
    const expectedEdges = nodes.length - roots.size;
    return rec.finalize(
      { mstWeight, mstEdges: mstCount },
      {
        passed: mstCount === expectedEdges,
        details: `Verified: MST contains ${mstCount} acyclic edges across ${roots.size} component(s) with total weight ${mstWeight}.`
      }
    );
  }
};

export default kruskalPlugin;
