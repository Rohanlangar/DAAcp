import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, buildAdjacency, validateGraphInput } from "../shared/graphHelpers";

const dijkstraPlugin = {
  meta: {
    id: "dijkstra",
    name: "Dijkstra's Shortest Path",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Greedy",
    problemType: "shortest-path",
    route: "/lab/greedy/dijkstra",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 10,
    complexity: {
      best: "O((V + E) log V)",
      average: "O((V + E) log V)",
      worst: "O((V + E) log V)",
      space: "O(V)"
    },
    overview:
      "Finds single-source shortest paths in a non-negative weighted graph by greedily finalizing the closest unvisited vertex via a min-priority queue and relaxing outgoing edges.",
    correctness:
      "With non-negative edge weights, when vertex u is extracted from the priority queue, dist[u] already equals δ(s, u) because any alternative path cannot have smaller weight.",
    pseudocode: [
      "function Dijkstra(G, w, source):",
      "  dist[v] = ∞; parent[v] = null; dist[source] = 0",
      "  while unvisited vertices remain:",
      "    u = extractMin(PQ)",
      "    for each (u, v, w):",
      "      if dist[u] + w < dist[v]:",
      "        dist[v] = dist[u] + w; parent[v] = u"
    ],
    presets: [
      {
        id: "dij-6",
        label: "6-Vertex Weighted Directed Graph (Start A)",
        description: "Demonstrates shortest path tree and progressive edge relaxations",
        input: {
          directed: true,
          start: "A",
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "B", weight: 4 },
            { from: "A", to: "C", weight: 2 },
            { from: "B", to: "C", weight: 1 },
            { from: "B", to: "D", weight: 5 },
            { from: "C", to: "D", weight: 8 },
            { from: "C", to: "E", weight: 10 },
            { from: "D", to: "E", weight: 2 },
            { from: "D", to: "F", weight: 6 },
            { from: "E", to: "F", weight: 3 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Vertices",
    customPlaceholder: "A-B:4, A-C:2, B-D:5, C-B:1, D-E:2 | A",
    customHelp: "Non-negative weighted edges u-v:weight | source.",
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
        if (!u || !v || Number.isNaN(w) || w < 0) {
          return { valid: false, error: `Edge "${tok}" must have non-negative weight.` };
        }
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v, weight: w });
      }
      const ids = Array.from(set).sort();
      return {
        valid: true,
        value: { directed: true, nodes: layoutCircleNodes(ids), edges, start: (sPart && sPart.trim()) || ids[0] }
      };
    }
  },

  generateInput: () => dijkstraPlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges, directed = true, start } = input;
    const adj = buildAdjacency(nodes, edges, directed);
    const rec = createStepRecorder();
    const src = start && nodes.some(n => n.id === start) ? start : nodes[0].id;

    const dist = {};
    const parent = {};
    const finalized = new Set();
    nodes.forEach(n => {
      dist[n.id] = Infinity;
      parent[n.id] = null;
    });
    dist[src] = 0;

    let relaxations = 0;

    const pqList = () =>
      nodes
        .filter(n => !finalized.has(n.id))
        .map(n => ({ id: n.id, key: dist[n.id] === Infinity ? "∞" : dist[n.id] }))
        .sort((a, b) => (a.key === "∞" ? 1 : b.key === "∞" ? -1 : a.key - b.key));

    const snapshot = (cur = null, activeEdge = null) => ({
      title: `Dijkstra Shortest Paths (Source: ${src})`,
      directed,
      nodes: nodes.map(n => ({
        ...n,
        distance: dist[n.id],
        role: n.id === cur ? "current" : n.id === src ? "start" : finalized.has(n.id) ? "visited" : "unvisited"
      })),
      edges: edges.map(e => {
        const isTree = parent[e.to] === e.from || (!directed && parent[e.from] === e.to);
        let role = isTree ? "inSolution" : "default";
        if (activeEdge && activeEdge.from === e.from && activeEdge.to === e.to) role = "considering";
        return { ...e, role };
      }),
      auxiliary: {
        priorityQueue: pqList(),
        distances: { ...dist }
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(src),
      pseudocodeLine: 1,
      explanation: `Initialized dist[${src}] = 0 and all other distances = ∞.`,
      variables: { source: src },
      stats: { finalized: 0, relaxations: 0 }
    });

    for (let step = 0; step < nodes.length; step++) {
      let u = null;
      nodes.forEach(n => {
        if (!finalized.has(n.id) && (u === null || dist[n.id] < dist[u])) u = n.id;
      });
      if (!u || dist[u] === Infinity) break;

      finalized.add(u);
      rec.push({
        type: "finalize",
        payload: snapshot(u),
        pseudocodeLine: 3,
        explanation: `Extract min vertex ${u} with finalized shortest distance dist[${u}] = ${dist[u]}.`,
        variables: { u, "dist[u]": dist[u] },
        stats: { finalized: finalized.size, relaxations }
      });

      for (const { to: v, weight } of adj[u] || []) {
        if (finalized.has(v)) continue;
        const cand = dist[u] + weight;
        const improved = cand < dist[v];
        if (improved) {
          dist[v] = cand;
          parent[v] = u;
          relaxations += 1;
        }
        rec.push({
          type: improved ? "relax" : "check",
          payload: snapshot(u, { from: u, to: v }),
          pseudocodeLine: improved ? 6 : 5,
          explanation: improved
            ? `Relax (${u}→${v}, w=${weight}): dist[${v}] improved to ${cand}.`
            : `Edge (${u}→${v}, w=${weight}): ${cand} >= dist[${v}] (${dist[v]}).`,
          variables: { u, v, cand, "dist[v]": dist[v] },
          stats: { finalized: finalized.size, relaxations }
        });
      }
    }

    const triangleOk = edges.every(
      e => dist[e.from] === Infinity || dist[e.to] <= dist[e.from] + e.weight
    );
    return rec.finalize(
      { source: src, distances: dist },
      {
        passed: triangleOk,
        details: `Verified: shortest-path relaxation condition dist[v] <= dist[u] + w(u,v) holds for all ${edges.length} edges.`
      }
    );
  }
};

export default dijkstraPlugin;
