import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, buildAdjacency, validateGraphInput } from "../shared/graphHelpers";

const primPlugin = {
  meta: {
    id: "prim",
    name: "Prim's MST",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Greedy",
    problemType: "mst",
    route: "/lab/greedy/prim",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 10,
    complexity: {
      best: "O(E log V)",
      average: "O(E log V)",
      worst: "O(E log V)",
      space: "O(V + E)"
    },
    overview:
      "Grows a single Minimum Spanning Tree from start vertex by repeatedly extracting the unvisited vertex with smallest key[v] and updating adjacent keys.",
    correctness:
      "Cut Property: Each extracted vertex connects via the minimum-weight edge crossing the cut (MST_vertices, V \\ MST_vertices).",
    pseudocode: [
      "function Prim(G, start):",
      "  key[v] = ∞; parent[v] = null for all v",
      "  key[start] = 0; PQ = all vertices",
      "  while PQ is not empty:",
      "    u = extractMin(PQ); add u to MST",
      "    for each neighbor (u, v, w):",
      "      if v not in MST and w < key[v]:",
      "        key[v] = w; parent[v] = u"
    ],
    presets: [
      {
        id: "prim-6",
        label: "6-Vertex Graph Starting at A (MST Weight = 12)",
        description: "Matches Kruskal's optimal MST weight via priority-queue cut updates",
        input: {
          directed: false,
          start: "A",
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
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Vertices",
    customPlaceholder: "A-B:4, A-F:2, B-C:6, C-F:1 | A",
    customHelp: "Undirected weighted edges u-v:weight | start.",
    formatInput: inp =>
      `${(inp.edges || []).map(e => `${e.from}-${e.to}:${e.weight}`).join(", ")} | ${inp.start || "A"}`,
    parseCustom: text => {
      const [ePart, sPart] = String(text || "").split("|");
      const tokens = (ePart || "").split(",").map(s => s.trim()).filter(Boolean);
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
      return {
        valid: true,
        value: { directed: false, nodes: layoutCircleNodes(ids), edges, start: (sPart && sPart.trim()) || ids[0] }
      };
    }
  },

  generateInput: () => primPlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges, start } = input;
    const adj = buildAdjacency(nodes, edges, false);
    const rec = createStepRecorder();
    const src = start && nodes.some(n => n.id === start) ? start : nodes[0].id;

    const key = {};
    const parent = {};
    const inMST = new Set();
    nodes.forEach(n => {
      key[n.id] = Infinity;
      parent[n.id] = null;
    });
    key[src] = 0;

    let mstWeight = 0;
    let relaxations = 0;
    const eKey = (a, b) => [a, b].sort().join("-");
    const mstEdgeKeys = new Set();

    const pqList = () =>
      nodes
        .filter(n => !inMST.has(n.id))
        .map(n => ({ id: n.id, key: key[n.id] === Infinity ? "∞" : key[n.id] }))
        .sort((a, b) => (a.key === "∞" ? 1 : b.key === "∞" ? -1 : a.key - b.key));

    const snapshot = (cur = null, activeEdge = null) => ({
      title: `Prim's MST (Weight: ${mstWeight})`,
      directed: false,
      nodes: nodes.map(n => ({
        ...n,
        distance: key[n.id],
        role: n.id === cur ? "current" : inMST.has(n.id) ? "visited" : "unvisited"
      })),
      edges: edges.map(e => {
        const k = eKey(e.from, e.to);
        const role =
          activeEdge && eKey(activeEdge.from, activeEdge.to) === k
            ? "considering"
            : mstEdgeKeys.has(k)
            ? "inSolution"
            : "default";
        return { ...e, role };
      }),
      auxiliary: {
        priorityQueue: pqList(),
        distances: { ...key }
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(src),
      pseudocodeLine: 2,
      explanation: `Set key[${src}] = 0 and all other keys = ∞.`,
      variables: { start: src, mstWeight: 0 },
      stats: { mstWeight: 0, relaxations: 0 }
    });

    for (let step = 0; step < nodes.length; step++) {
      let u = null;
      nodes.forEach(n => {
        if (!inMST.has(n.id) && (u === null || key[n.id] < key[u])) u = n.id;
      });
      if (!u || key[u] === Infinity) break;

      inMST.add(u);
      mstWeight += key[u];
      if (parent[u]) mstEdgeKeys.add(eKey(parent[u], u));

      rec.push({
        type: "extract",
        payload: snapshot(u),
        pseudocodeLine: 4,
        explanation: `Extract min vertex ${u} (key=${key[u]})${parent[u] ? `, add edge (${parent[u]}, ${u})` : ""}. MST weight = ${mstWeight}.`,
        variables: { u, keyU: key[u], parentU: parent[u] || "—", mstWeight },
        stats: { mstWeight, relaxations }
      });

      for (const { to: v, weight } of adj[u] || []) {
        if (!inMST.has(v) && weight < key[v]) {
          key[v] = weight;
          parent[v] = u;
          relaxations += 1;
          rec.push({
            type: "update-key",
            payload: snapshot(u, { from: u, to: v }),
            pseudocodeLine: 7,
            explanation: `Edge (${u}, ${v}) weight ${weight} < key[${v}]: update key[${v}] = ${weight}, parent[${v}] = ${u}.`,
            variables: { u, v, weight, "key[v]": key[v] },
            stats: { mstWeight, relaxations }
          });
        }
      }
    }

    return rec.finalize(
      { mstWeight, mstEdges: mstEdgeKeys.size },
      {
        passed: inMST.size === nodes.length && mstEdgeKeys.size === nodes.length - 1,
        details: `Verified: Prim's MST spans all ${nodes.length} vertices with ${mstEdgeKeys.size} edges and total weight ${mstWeight}.`
      }
    );
  }
};

export default primPlugin;
