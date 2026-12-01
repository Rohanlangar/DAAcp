/**
 * Shared graph generation, circular positioning, edge-list parsing, and validation
 * helpers for GraphVisualizer algorithms (BFS, DFS, Topological Sort, etc.).
 */

export const layoutCircleNodes = (ids, width = 640, height = 360, radius = 128) => {
  const cx = width / 2;
  const cy = height / 2;
  return ids.map((id, idx) => {
    const angle = (2 * Math.PI * idx) / Math.max(ids.length, 1) - Math.PI / 2;
    return {
      id: String(id),
      label: String(id),
      x: Math.round(cx + radius * Math.cos(angle)),
      y: Math.round(cy + radius * Math.sin(angle))
    };
  });
};

export const buildAdjacency = (nodes, edges, directed = false) => {
  const adj = {};
  nodes.forEach(n => {
    adj[n.id] = [];
  });
  edges.forEach(e => {
    const u = String(e.from);
    const v = String(e.to);
    const w = e.weight !== undefined ? e.weight : 1;
    if (adj[u]) adj[u].push({ to: v, weight: w });
    if (!directed && adj[v] && u !== v) {
      adj[v].push({ to: u, weight: w });
    }
  });
  Object.keys(adj).forEach(k => {
    adj[k].sort((a, b) => a.to.localeCompare(b.to));
  });
  return adj;
};

export const createGraphInputConfig = ({ directed = false, maxNodes = 12 } = {}) => ({
  sizeLabel: "Vertices (n)",
  customPlaceholder: "Edges comma-separated | start (e.g. A-B, A-C, B-D, C-E | A)",
  customHelp: `Format: u-v edges (max ${maxNodes} vertices), optionally followed by | startVertex.`,
  formatInput: input => {
    if (!input || !Array.isArray(input.edges)) return "";
    const edgeStr = input.edges.map(e => `${e.from}-${e.to}`).join(", ");
    return input.start ? `${edgeStr} | ${input.start}` : edgeStr;
  },
  parseCustom: text => {
    const parts = String(text || "").split("|");
    const rawEdges = (parts[0] || "")
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    if (rawEdges.length === 0) {
      return { valid: false, error: "Enter at least one edge like A-B, B-C." };
    }

    const nodeSet = new Set();
    const edges = [];
    for (const token of rawEdges) {
      const match = token.split(/[-:>]+/).map(s => s.trim()).filter(Boolean);
      if (match.length < 2) {
        return { valid: false, error: `Invalid edge "${token}". Use u-v format.` };
      }
      const [u, v] = match;
      nodeSet.add(u);
      nodeSet.add(v);
      edges.push({ from: u, to: v });
    }

    if (nodeSet.size > maxNodes) {
      return { valid: false, error: `Graph capped at ${maxNodes} vertices.` };
    }

    const nodeIds = Array.from(nodeSet).sort();
    const start =
      parts.length > 1 && parts[1].trim() && nodeSet.has(parts[1].trim())
        ? parts[1].trim()
        : nodeIds[0];

    return {
      valid: true,
      value: {
        directed,
        nodes: layoutCircleNodes(nodeIds),
        edges,
        start
      }
    };
  }
});

export const validateGraphInput = (input, { maxNodes = 12 } = {}) => {
  if (!input || !Array.isArray(input.nodes) || input.nodes.length < 2) {
    return { valid: false, error: "Graph must contain at least 2 vertices." };
  }
  if (input.nodes.length > maxNodes) {
    return { valid: false, error: `Graph capped at ${maxNodes} vertices.` };
  }
  return { valid: true, normalized: input };
};

export const generateRandomGraph = ({ size = 6, directed = false, acyclic = false } = {}) => {
  const n = Math.max(3, Math.min(size, 10));
  const labels = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
  const nodes = layoutCircleNodes(labels);
  const edges = [];
  const seen = new Set();

  const addEdge = (u, v) => {
    const key = directed ? `${u}->${v}` : [u, v].sort().join("-");
    if (!seen.has(key) && u !== v) {
      seen.add(key);
      edges.push({ from: u, to: v });
    }
  };

  for (let i = 0; i < n - 1; i++) {
    addEdge(labels[i], labels[i + 1]);
  }
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.random() < 0.35) {
        if (acyclic || Math.random() < 0.75) addEdge(labels[i], labels[j]);
        else addEdge(labels[j], labels[i]);
      }
    }
  }

  return { directed, nodes, edges, start: labels[0] };
};
