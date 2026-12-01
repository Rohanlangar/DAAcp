import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, buildAdjacency, validateGraphInput } from "../shared/graphHelpers";

const dagShortestPathPlugin = {
  meta: {
    id: "dag-shortest-path",
    name: "Shortest Paths in a DAG (DP)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "shortest-path",
    route: "/lab/dp/dag-shortest-path",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 10,
    complexity: {
      best: "O(V + E)",
      average: "O(V + E)",
      worst: "O(V + E)",
      space: "O(V)"
    },
    overview:
      "Computes single-source shortest paths in a Directed Acyclic Graph (supporting negative weights!) by processing vertices in topological order and relaxing outgoing edges once.",
    correctness:
      "Because every path in a DAG respects topological order, when vertex u is processed its shortest distance dist[u] is already final.",
    pseudocode: [
      "function DAG_ShortestPaths(G, w, source):",
      "  order = TopologicalSort(G)",
      "  dist[v] = ∞ for all v; dist[source] = 0",
      "  for each u in order:",
      "    if dist[u] != ∞:",
      "      for each (u, v) with weight w:",
      "        if dist[u] + w < dist[v]:",
      "          dist[v] = dist[u] + w; parent[v] = u"
    ],
    presets: [
      {
        id: "dag-sp-neg",
        label: "CLRS DAG with Negative Edge Weights",
        description: "Linear O(V + E) DP handles negative weights cleanly without cycles",
        input: {
          directed: true,
          start: "S",
          nodes: layoutCircleNodes(["S", "A", "B", "C", "D", "E"]),
          edges: [
            { from: "S", to: "A", weight: 5 },
            { from: "S", to: "B", weight: 3 },
            { from: "A", to: "B", weight: 2 },
            { from: "A", to: "C", weight: 6 },
            { from: "B", to: "C", weight: 7 },
            { from: "B", to: "D", weight: 4 },
            { from: "B", to: "E", weight: 2 },
            { from: "C", to: "D", weight: -1 },
            { from: "C", to: "E", weight: 1 },
            { from: "D", to: "E", weight: -2 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Vertices",
    customPlaceholder: "S-A:5, S-B:3, A-C:6, B-D:4, C-D:-1 | S",
    customHelp: "Format: u-v:weight edges (DAG) | source.",
    formatInput: inp =>
      `${(inp.edges || []).map(e => `${e.from}-${e.to}:${e.weight}`).join(", ")} | ${inp.start}`,
    parseCustom: text => {
      const [ePart, sPart] = String(text || "").split("|");
      const tokens = (ePart || "").split(",").map(s => s.trim()).filter(Boolean);
      const set = new Set();
      const edges = [];
      for (const tok of tokens) {
        const [uv, wStr] = tok.split(":");
        const [u, v] = (uv || "").split(/[-:>]+/).map(x => x.trim());
        const weight = wStr !== undefined ? Number(wStr.trim()) : 1;
        if (!u || !v || Number.isNaN(weight)) return { valid: false, error: `Invalid edge "${tok}".` };
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v, weight });
      }
      const ids = Array.from(set).sort();
      return {
        valid: true,
        value: {
          directed: true,
          nodes: layoutCircleNodes(ids),
          edges,
          start: (sPart && sPart.trim()) || ids[0]
        }
      };
    }
  },

  generateInput: () => dagShortestPathPlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges, start } = input;
    const adj = buildAdjacency(nodes, edges, true);
    const rec = createStepRecorder();

    // Kahn topo sort
    const inDeg = {};
    nodes.forEach(n => { inDeg[n.id] = 0; });
    edges.forEach(e => { if (inDeg[e.to] !== undefined) inDeg[e.to] += 1; });
    const q = nodes.filter(n => inDeg[n.id] === 0).map(n => n.id);
    const topo = [];
    while (q.length) {
      const u = q.shift();
      topo.push(u);
      (adj[u] || []).forEach(({ to: v }) => {
        if (--inDeg[v] === 0) q.push(v);
      });
    }

    const dist = {};
    const parent = {};
    nodes.forEach(n => {
      dist[n.id] = Infinity;
      parent[n.id] = null;
    });
    const src = start && dist[start] !== undefined ? start : topo[0];
    dist[src] = 0;

    let relaxations = 0;
    const processed = new Set();

    const snapshot = (cur = null, activeEdge = null) => ({
      title: `DAG Shortest Paths (Topo Order: ${topo.join(" → ")})`,
      directed: true,
      nodes: nodes.map(n => ({
        ...n,
        distance: dist[n.id],
        role: n.id === cur ? "current" : n.id === src ? "start" : processed.has(n.id) ? "visited" : "unvisited"
      })),
      edges: edges.map(e => {
        const isTree = parent[e.to] === e.from;
        let role = isTree ? "inSolution" : "default";
        if (activeEdge && activeEdge.from === e.from && activeEdge.to === e.to) role = "considering";
        return { ...e, role };
      }),
      auxiliary: {
        queue: [...topo.filter(id => !processed.has(id))],
        distances: { ...dist }
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(src),
      pseudocodeLine: 2,
      explanation: `Topological order: [${topo.join(" → ")}]. Set dist[${src}] = 0.`,
      variables: { source: src, topoOrder: topo.join(" → ") },
      stats: { relaxations }
    });

    for (const u of topo) {
      processed.add(u);
      if (dist[u] === Infinity) continue;
      for (const { to: v, weight } of adj[u] || []) {
        const cand = dist[u] + weight;
        const improved = cand < dist[v];
        if (improved) {
          dist[v] = cand;
          parent[v] = u;
          relaxations += 1;
        }
        rec.push({
          type: improved ? "relax" : "skip",
          payload: snapshot(u, { from: u, to: v }),
          pseudocodeLine: improved ? 7 : 6,
          explanation: improved
            ? `Relax (${u}→${v}, w=${weight}): dist[${v}] updated to ${cand}.`
            : `Check (${u}→${v}, w=${weight}): ${cand} >= dist[${v}] (${dist[v]}).`,
          variables: { u, v, weight, "dist[u]": dist[u], "dist[v]": dist[v] },
          stats: { relaxations }
        });
      }
    }

    const triangleOk = edges.every(
      e => dist[e.from] === Infinity || dist[e.to] <= dist[e.from] + e.weight
    );
    return rec.finalize(
      { source: src, topoOrder: topo, distances: dist },
      {
        passed: topo.length === nodes.length && triangleOk,
        details: `Verified: all ${edges.length} edges satisfy shortest-path triangle inequality dist[v] <= dist[u] + w(u,v).`
      }
    );
  }
};

export default dagShortestPathPlugin;
