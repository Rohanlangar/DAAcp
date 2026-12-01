import { createStepRecorder } from "../../types/pluginContract";

const MAX_NODES = 8;

const runFlowSolver = (input, { computeMinCut = false } = {}) => {
  const { nodes, edges, source = "S", sink = "T", method = "bfs" } = input;
  const rec = createStepRecorder();
  const nodeIds = nodes.map(n => n.id);

  // Build residual capacity map
  const cap = {};
  const flow = {};
  nodeIds.forEach(u => {
    cap[u] = {};
    flow[u] = {};
  });
  edges.forEach(e => {
    cap[e.from][e.to] = (cap[e.from][e.to] || 0) + e.capacity;
    flow[e.from][e.to] = 0;
    if (flow[e.to][e.from] === undefined) flow[e.to][e.from] = 0;
  });

  const buildResidualEdges = (pathEdges = new Set()) => {
    const res = [];
    edges.forEach(e => {
      const f = flow[e.from][e.to] || 0;
      const fwd = e.capacity - f;
      if (fwd > 0) {
        res.push({
          from: e.from,
          to: e.to,
          capacity: fwd,
          isBackward: false,
          role: pathEdges.has(`${e.from}->${e.to}`) ? "augmenting" : "default"
        });
      }
      if (f > 0) {
        res.push({
          from: e.to,
          to: e.from,
          capacity: f,
          isBackward: true,
          role: pathEdges.has(`${e.to}->${e.from}`) ? "augmenting" : "default"
        });
      }
    });
    return res;
  };

  let totalFlow = 0;
  let augmentations = 0;

  const snapshot = (augPath = [], bottleneck = null, pathEdges = new Set(), minCut = null) => ({
    nodes: nodes.map(n => ({
      ...n,
      role: n.id === source ? "source" : n.id === sink ? "sink" : "node"
    })),
    edges: edges.map(e => {
      const f = flow[e.from][e.to] || 0;
      const isCut =
        minCut && minCut.sSide.includes(e.from) && minCut.tSide.includes(e.to);
      const isAug = pathEdges.has(`${e.from}->${e.to}`) || pathEdges.has(`${e.to}->${e.from}`);
      return {
        ...e,
        flow: f,
        role: isCut ? "mincut" : isAug ? "augmenting" : "default"
      };
    }),
    residualEdges: buildResidualEdges(pathEdges),
    augmentingPath: augPath,
    bottleneck,
    totalFlow,
    minCut
  });

  rec.push({
    type: "init",
    payload: snapshot(),
    pseudocodeLine: 1,
    explanation: `Initialized zero flow (total = 0) using ${method === "bfs" ? "Edmonds-Karp (BFS)" : "Ford-Fulkerson (DFS)"}.`,
    variables: { source, sink, method, totalFlow: 0 },
    stats: { augmentations: 0, totalFlow: 0 }
  });

  const findPath = () => {
    const parent = {};
    const visited = new Set([source]);
    const container = [source];

    while (container.length > 0) {
      const u = method === "bfs" ? container.shift() : container.pop();
      if (u === sink) break;
      for (const v of nodeIds) {
        const resCap = (cap[u][v] || 0) - (flow[u][v] || 0);
        if (!visited.has(v) && resCap > 0) {
          visited.add(v);
          parent[v] = u;
          container.push(v);
        }
      }
    }

    if (!visited.has(sink)) return null;
    const path = [];
    let cur = sink;
    let bottleneck = Infinity;
    while (cur !== source) {
      const prev = parent[cur];
      const resCap = (cap[prev][cur] || 0) - (flow[prev][cur] || 0);
      bottleneck = Math.min(bottleneck, resCap);
      path.unshift(cur);
      cur = prev;
    }
    path.unshift(source);
    return { path, bottleneck };
  };

  while (true) {
    const found = findPath();
    if (!found) break;
    const { path, bottleneck } = found;
    const pathEdges = new Set();
    for (let i = 0; i < path.length - 1; i++) {
      pathEdges.add(`${path[i]}->${path[i + 1]}`);
    }

    rec.push({
      type: "path-found",
      payload: snapshot(path, bottleneck, pathEdges),
      pseudocodeLine: 3,
      explanation: `Found augmenting path ${path.join(" → ")} with bottleneck capacity ${bottleneck}.`,
      variables: { path: path.join(" → "), bottleneck, totalFlow },
      stats: { augmentations, totalFlow }
    });

    for (let i = 0; i < path.length - 1; i++) {
      const u = path[i];
      const v = path[i + 1];
      flow[u][v] = (flow[u][v] || 0) + bottleneck;
      flow[v][u] = (flow[v][u] || 0) - bottleneck;
    }
    totalFlow += bottleneck;
    augmentations += 1;

    rec.push({
      type: "augment",
      payload: snapshot(path, bottleneck, pathEdges),
      pseudocodeLine: 5,
      explanation: `Augmented +${bottleneck} along ${path.join(" → ")}! Running max flow = ${totalFlow}.`,
      variables: { path: path.join(" → "), bottleneck, totalFlow },
      stats: { augmentations, totalFlow }
    });
  }

  let minCut = null;
  if (computeMinCut) {
    const sSet = new Set([source]);
    const q = [source];
    while (q.length > 0) {
      const u = q.shift();
      for (const v of nodeIds) {
        if (!sSet.has(v) && (cap[u][v] || 0) - (flow[u][v] || 0) > 0) {
          sSet.add(v);
          q.push(v);
        }
      }
    }
    const sSide = nodeIds.filter(id => sSet.has(id));
    const tSide = nodeIds.filter(id => !sSet.has(id));
    let cutCapacity = 0;
    edges.forEach(e => {
      if (sSet.has(e.from) && !sSet.has(e.to)) cutCapacity += e.capacity;
    });
    minCut = { sSide, tSide, cutCapacity, verified: cutCapacity === totalFlow };

    rec.push({
      type: "min-cut",
      payload: snapshot([], null, new Set(), minCut),
      pseudocodeLine: 6,
      explanation: `Min-Cut S={${sSide.join(",")}} | T={${tSide.join(",")}} -> Cut Capacity = ${cutCapacity} == Max Flow (${totalFlow})!`,
      variables: { sSide: sSide.join(","), tSide: tSide.join(","), cutCapacity, maxFlow: totalFlow },
      stats: { augmentations, totalFlow, cutCapacity }
    });
  }

  // Flow conservation check at internal vertices and capacity bounds
  let validFlow = true;
  edges.forEach(e => {
    const f = flow[e.from][e.to] || 0;
    if (f < 0 || f > e.capacity) validFlow = false;
  });
  nodeIds.forEach(u => {
    if (u === source || u === sink) return;
    let net = 0;
    edges.forEach(e => {
      if (e.from === u) net -= flow[e.from][e.to] || 0;
      if (e.to === u) net += flow[e.from][e.to] || 0;
    });
    if (net !== 0) validFlow = false;
  });

  const minCutMatch = !minCut || minCut.cutCapacity === totalFlow;
  return rec.finalize(
    { maxFlow: totalFlow, augmentations, minCut },
    {
      passed: validFlow && minCutMatch,
      details: minCut
        ? `Verified: valid flow conservation & capacity bounds; Max Flow (${totalFlow}) === Min-Cut Capacity (${minCut.cutCapacity}).`
        : `Verified: valid flow conservation & capacity bounds; Max Flow = ${totalFlow} across ${augmentations} augmentation(s).`
    }
  );
};

export { runFlowSolver };

const fordFulkersonPlugin = {
  meta: {
    id: "ford-fulkerson",
    name: "Ford-Fulkerson & Edmonds-Karp",
    unit: "unit5",
    unitLabel: "Unit V: Network Flow",
    strategy: "Network Flow",
    problemType: "max-flow",
    route: "/lab/flow/ford-fulkerson",
    visualizer: "flow",
    heavy: false,
    minSize: 4,
    defaultSize: 6,
    maxInputSize: MAX_NODES,
    complexity: {
      best: "O(E·|f*|)",
      average: "O(V·E²) Edmonds-Karp",
      worst: "O(V·E²) Edmonds-Karp",
      space: "O(V + E)"
    },
    overview:
      "Computes Maximum s-t Flow by iteratively finding augmenting paths in the residual graph (DFS for Ford-Fulkerson, BFS shortest path for Edmonds-Karp) and pushing bottleneck flow.",
    correctness:
      "Max-Flow Min-Cut Theorem: Flow is maximum iff no augmenting path remains in the residual graph G_f.",
    pseudocode: [
      "function MaxFlow(G, S, T, mode):",
      "  flow(u, v) = 0 for all edges",
      "  while exists augmenting path P from S to T in residual G_f:",
      "    bottleneck = min residual capacity along P",
      "    for each edge (u, v) in P:",
      "      flow(u,v) += bottleneck; flow(v,u) -= bottleneck",
      "  return totalFlow out of S"
    ],
    presets: [
      {
        id: "ff-edmonds-karp",
        label: "Edmonds-Karp (BFS) on CLRS 6-Node Network (Max Flow = 23)",
        description: "Shortest augmenting path guarantees O(V·E²) termination",
        input: {
          method: "bfs",
          source: "S",
          sink: "T",
          nodes: [
            { id: "S", label: "S", x: 55, y: 140 },
            { id: "A", label: "A", x: 170, y: 65 },
            { id: "B", label: "B", x: 170, y: 215 },
            { id: "C", label: "C", x: 300, y: 65 },
            { id: "D", label: "D", x: 300, y: 215 },
            { id: "T", label: "T", x: 410, y: 140 }
          ],
          edges: [
            { from: "S", to: "A", capacity: 16 },
            { from: "S", to: "B", capacity: 13 },
            { from: "A", to: "C", capacity: 12 },
            { from: "B", to: "A", capacity: 4 },
            { from: "C", to: "B", capacity: 9 },
            { from: "B", to: "D", capacity: 14 },
            { from: "D", to: "C", capacity: 7 },
            { from: "C", to: "T", capacity: 20 },
            { from: "D", to: "T", capacity: 4 }
          ]
        }
      },
      {
        id: "ff-dfs",
        label: "Ford-Fulkerson (DFS) Toggle on Classic Cancellation Graph (Max Flow = 2000)",
        description: "Shows backward residual edge cancellation on S->A->B->T",
        input: {
          method: "dfs",
          source: "S",
          sink: "T",
          nodes: [
            { id: "S", label: "S", x: 60, y: 140 },
            { id: "A", label: "A", x: 230, y: 60 },
            { id: "B", label: "B", x: 230, y: 220 },
            { id: "T", label: "T", x: 400, y: 140 }
          ],
          edges: [
            { from: "S", to: "A", capacity: 1000 },
            { from: "S", to: "B", capacity: 1000 },
            { from: "A", to: "B", capacity: 1 },
            { from: "A", to: "T", capacity: 1000 },
            { from: "B", to: "T", capacity: 1000 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Network Nodes",
    customPlaceholder: "S-A:10, S-B:5, A-B:4, A-T:8, B-T:10 | bfs",
    customHelp: "Format: u-v:capacity edges (nodes S..T) | bfs or dfs.",
    formatInput: inp =>
      `${(inp.edges || []).map(e => `${e.from}-${e.to}:${e.capacity}`).join(", ")} | ${inp.method || "bfs"}`,
    parseCustom: text => {
      const [ePart, mPart] = String(text || "").split("|");
      const tokens = (ePart || "").split(",").map(s => s.trim()).filter(Boolean);
      const set = new Set();
      const edges = [];
      for (const tok of tokens) {
        const [uv, cStr] = tok.split(":");
        const [u, v] = (uv || "").split(/[-:>]+/).map(s => s.trim());
        const c = Number(cStr);
        if (!u || !v || !(c > 0)) return { valid: false, error: `Invalid edge "${tok}".` };
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v, capacity: c });
      }
      const ids = Array.from(set);
      const nodes = ids.map((id, i) => ({
        id,
        label: id,
        x: 60 + Math.round((i / Math.max(ids.length - 1, 1)) * 340),
        y: id === "S" || id === "T" ? 140 : i % 2 === 1 ? 65 : 215
      }));
      return {
        valid: true,
        value: {
          method: mPart && mPart.trim() === "dfs" ? "dfs" : "bfs",
          source: set.has("S") ? "S" : ids[0],
          sink: set.has("T") ? "T" : ids[ids.length - 1],
          nodes,
          edges
        }
      };
    }
  },

  generateInput: () => fordFulkersonPlugin.meta.presets[0].input,
  validateInput: input =>
    input && Array.isArray(input.nodes) && input.nodes.length >= 2 && Array.isArray(input.edges)
      ? { valid: true, normalized: input }
      : { valid: false, error: "Provide valid network nodes and edges." },

  run: input => runFlowSolver(input, { computeMinCut: false })
};

export default fordFulkersonPlugin;
