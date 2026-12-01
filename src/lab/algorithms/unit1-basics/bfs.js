import { createStepRecorder } from "../../types/pluginContract";
import {
  layoutCircleNodes,
  buildAdjacency,
  createGraphInputConfig,
  validateGraphInput,
  generateRandomGraph
} from "../shared/graphHelpers";

const bfsPlugin = {
  meta: {
    id: "bfs",
    name: "Breadth-First Search (BFS)",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Graph Traversal",
    problemType: "graph-traversal",
    route: "/lab/unit1/bfs",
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
      "Explores vertices layer by layer using a FIFO queue, finding unweighted shortest-path distances and connected components.",
    correctness:
      "By induction on distance k from source s, every vertex at shortest-path distance k is discovered and enqueued before any vertex at distance k + 1.",
    pseudocode: [
      "function BFS(G, start):",
      "  dist[v] = ∞ for all v; components = 0",
      "  for each vertex s in V (starting at start):",
      "    if s is unvisited:",
      "      components++; dist[s] = 0; enqueue(Q, s)",
      "      while Q is not empty:",
      "        u = dequeue(Q)",
      "        for each neighbor v of u:",
      "          if v is unvisited:",
      "            mark v visited; dist[v] = dist[u] + 1; enqueue(Q, v)"
    ],
    presets: [
      {
        id: "bfs-shortest-path",
        label: "Connected Graph (Shortest Paths)",
        description: "Computes BFS layers & shortest unweighted distance from A",
        input: {
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "B" },
            { from: "A", to: "C" },
            { from: "B", to: "D" },
            { from: "C", to: "D" },
            { from: "C", to: "E" },
            { from: "D", to: "F" },
            { from: "E", to: "F" }
          ],
          start: "A"
        }
      },
      {
        id: "bfs-components",
        label: "Disconnected (2 Components)",
        description: "Finds connected components across disconnected subgraphs",
        input: {
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "B" },
            { from: "B", to: "C" },
            { from: "D", to: "E" },
            { from: "E", to: "F" }
          ],
          start: "A"
        }
      }
    ]
  },

  inputConfig: createGraphInputConfig({ directed: false, maxNodes: 10 }),
  generateInput: ({ size = 6 } = {}) => generateRandomGraph({ size, directed: false }),
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges, directed = false } = input;
    const startId = input.start && nodes.some(n => n.id === input.start) ? input.start : nodes[0].id;
    const adj = buildAdjacency(nodes, edges, directed);
    const rec = createStepRecorder();

    const visited = {};
    const inQueueSet = new Set();
    const dist = {};
    const treeEdges = new Set();
    const visitOrder = [];
    nodes.forEach(n => {
      visited[n.id] = false;
      dist[n.id] = Infinity;
    });

    let components = 0;
    let edgesChecked = 0;
    const queue = [];

    const edgeKey = (u, v) => (directed ? `${u}->${v}` : [u, v].sort().join("-"));

    const snapshot = (currentId = null, activeEdge = null) => ({
      title: "BFS Graph & Shortest Path Layers",
      directed,
      nodes: nodes.map(n => ({
        ...n,
        distance: dist[n.id],
        role:
          n.id === currentId
            ? "current"
            : inQueueSet.has(n.id)
            ? "inQueue"
            : visited[n.id]
            ? "visited"
            : "unvisited"
      })),
      edges: edges.map(e => {
        const k = edgeKey(e.from, e.to);
        let role = "default";
        if (activeEdge && edgeKey(activeEdge.from, activeEdge.to) === k) role = "considering";
        else if (treeEdges.has(k)) role = "treeEdge";
        return { ...e, role };
      }),
      auxiliary: {
        queue: [...queue],
        distances: { ...dist }
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(),
      pseudocodeLine: 1,
      explanation: `Initialize all distances to ∞; start BFS at vertex ${startId}.`,
      variables: { current: "—", components: 0, visitedCount: 0 },
      stats: { edgesChecked, enqueues: 0, components }
    });

    const orderedRoots = [startId, ...nodes.map(n => n.id).filter(id => id !== startId)];
    let enqueues = 0;

    for (const root of orderedRoots) {
      if (visited[root]) continue;
      components += 1;
      visited[root] = true;
      dist[root] = 0;
      queue.push(root);
      inQueueSet.add(root);
      enqueues += 1;

      rec.push({
        type: "enqueue-root",
        payload: snapshot(root),
        pseudocodeLine: 4,
        explanation: `Component #${components}: discover root ${root}, set dist[${root}] = 0, enqueue.`,
        variables: { current: root, components, queueSize: queue.length },
        stats: { edgesChecked, enqueues, components }
      });

      while (queue.length > 0) {
        const u = queue.shift();
        inQueueSet.delete(u);
        visitOrder.push(u);

        rec.push({
          type: "dequeue",
          payload: snapshot(u),
          pseudocodeLine: 6,
          explanation: `Dequeue ${u} (dist = ${dist[u]}) and inspect its neighbors.`,
          variables: { current: u, "dist[u]": dist[u], components },
          stats: { edgesChecked, enqueues, components }
        });

        for (const { to: v } of adj[u] || []) {
          edgesChecked += 1;
          rec.push({
            type: "check-edge",
            payload: snapshot(u, { from: u, to: v }),
            pseudocodeLine: 7,
            explanation: `Inspect edge ${u} → ${v}.`,
            variables: { u, v, visitedV: visited[v], "dist[v]": dist[v] },
            stats: { edgesChecked, enqueues, components }
          });

          if (!visited[v]) {
            visited[v] = true;
            dist[v] = dist[u] + 1;
            treeEdges.add(edgeKey(u, v));
            queue.push(v);
            inQueueSet.add(v);
            enqueues += 1;

            rec.push({
              type: "discover",
              payload: snapshot(u, { from: u, to: v }),
              pseudocodeLine: 9,
              explanation: `Discovered ${v}! Set dist[${v}] = ${dist[v]} and enqueue.`,
              variables: { u, v, "dist[v]": dist[v], components },
              stats: { edgesChecked, enqueues, components }
            });
          }
        }
      }
    }

    rec.push({
      type: "done",
      payload: snapshot(),
      pseudocodeLine: 0,
      explanation: `BFS complete! Visit order: [${visitOrder.join(" → ")}], Components: ${components}.`,
      variables: { visitOrder: visitOrder.join(", "), components },
      stats: { edgesChecked, enqueues, components }
    });

    const allVisited = nodes.every(n => visited[n.id]);
    return rec.finalize(
      { order: visitOrder, distances: dist, components },
      {
        passed: allVisited && visitOrder.length === nodes.length,
        details: `Verified: visited all ${nodes.length} vertices across ${components} connected component(s).`
      }
    );
  }
};

export default bfsPlugin;
