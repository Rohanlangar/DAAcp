import { createStepRecorder } from "../../types/pluginContract";
import {
  layoutCircleNodes,
  buildAdjacency,
  createGraphInputConfig,
  validateGraphInput,
  generateRandomGraph
} from "../shared/graphHelpers";

const dfsPlugin = {
  meta: {
    id: "dfs",
    name: "Depth-First Search (DFS)",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Graph Traversal",
    problemType: "graph-traversal",
    route: "/lab/unit1/dfs",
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
      "Explores as far as possible along each branch before backtracking, recording discovery/finish timestamps (d/f) and classifying Tree, Back, Forward, and Cross edges.",
    correctness:
      "Parenthesis Theorem: For any two vertices u and v, intervals [d[u], f[u]] and [d[v], f[v]] are either completely disjoint or nested; a back edge exists iff the graph contains a cycle.",
    pseudocode: [
      "function DFS(G):",
      "  color[v] = WHITE for all v; time = 0",
      "  for each vertex u in V:",
      "    if color[u] == WHITE: DFS_Visit(u)",
      "function DFS_Visit(u):",
      "  color[u] = GRAY; d[u] = ++time",
      "  for each edge (u, v):",
      "    if color[v] == WHITE: tree edge -> DFS_Visit(v)",
      "    else if color[v] == GRAY: back edge (cycle!)",
      "    else: classify forward/cross edge",
      "  color[u] = BLACK; f[u] = ++time"
    ],
    presets: [
      {
        id: "dfs-cycle-directed",
        label: "Directed Graph with Cycle (Back Edge)",
        description: "Demonstrates d/f timestamps and Tree/Back/Cross edge classification",
        input: {
          directed: true,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B" },
            { from: "B", to: "C" },
            { from: "C", to: "A" }, // Back edge -> cycle
            { from: "A", to: "D" },
            { from: "D", to: "E" },
            { from: "B", to: "E" }  // Cross edge
          ],
          start: "A"
        }
      },
      {
        id: "dfs-dag",
        label: "Directed Acyclic Graph (DAG)",
        description: "Contains Tree, Forward, and Cross edges with zero cycles",
        input: {
          directed: true,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B" },
            { from: "B", to: "C" },
            { from: "A", to: "C" }, // Forward edge
            { from: "A", to: "D" },
            { from: "D", to: "E" },
            { from: "B", to: "E" }  // Cross edge
          ],
          start: "A"
        }
      }
    ]
  },

  inputConfig: createGraphInputConfig({ directed: true, maxNodes: 10 }),
  generateInput: ({ size = 5 } = {}) => generateRandomGraph({ size, directed: true }),
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges, directed = true } = input;
    const startId = input.start && nodes.some(n => n.id === input.start) ? input.start : nodes[0].id;
    const adj = buildAdjacency(nodes, edges, directed);
    const rec = createStepRecorder();

    const color = {};
    const d = {};
    const f = {};
    const edgeRoles = {};
    const stack = [];
    const visitOrder = [];

    nodes.forEach(n => {
      color[n.id] = "WHITE";
    });

    let time = 0;
    let components = 0;
    let backEdges = 0;
    let treeEdges = 0;

    const eKey = (u, v) => (directed ? `${u}->${v}` : [u, v].sort().join("-"));

    const snapshot = (currentId = null, activeEdge = null) => ({
      title: "DFS Timestamps (d/f) & Edge Classification",
      directed,
      nodes: nodes.map(n => ({
        ...n,
        discovery: d[n.id],
        finish: f[n.id],
        role:
          n.id === currentId
            ? "current"
            : color[n.id] === "GRAY"
            ? "visiting"
            : color[n.id] === "BLACK"
            ? "visited"
            : "unvisited"
      })),
      edges: edges.map(e => {
        const k = eKey(e.from, e.to);
        let role = edgeRoles[k] || "default";
        if (activeEdge && eKey(activeEdge.from, activeEdge.to) === k) role = "considering";
        return { ...e, role };
      }),
      auxiliary: {
        stack: [...stack]
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(),
      pseudocodeLine: 1,
      explanation: `Initialize all vertices WHITE (unvisited) and time = 0.`,
      variables: { time, components, hasCycle: false },
      stats: { treeEdges, backEdges, time }
    });

    const dfsVisit = u => {
      color[u] = "GRAY";
      d[u] = ++time;
      stack.push(u);
      visitOrder.push(u);

      rec.push({
        type: "discover",
        payload: snapshot(u),
        pseudocodeLine: 5,
        explanation: `Discover ${u}: color GRAY, d[${u}] = ${d[u]}.`,
        variables: { u, time, "d[u]": d[u], hasCycle: backEdges > 0 },
        stats: { treeEdges, backEdges, time }
      });

      for (const { to: v } of adj[u] || []) {
        const k = eKey(u, v);
        rec.push({
          type: "inspect",
          payload: snapshot(u, { from: u, to: v }),
          pseudocodeLine: 6,
          explanation: `Inspect outgoing edge ${u} → ${v} (${color[v]}).`,
          variables: { u, v, "color[v]": color[v], time },
          stats: { treeEdges, backEdges, time }
        });

        if (color[v] === "WHITE") {
          edgeRoles[k] = "treeEdge";
          treeEdges += 1;
          rec.push({
            type: "tree-edge",
            payload: snapshot(u),
            pseudocodeLine: 7,
            explanation: `${v} is WHITE -> (${u}, ${v}) is a Tree Edge. Recurse into ${v}.`,
            variables: { u, v, edgeType: "Tree", time },
            stats: { treeEdges, backEdges, time }
          });
          dfsVisit(v);
        } else if (color[v] === "GRAY") {
          edgeRoles[k] = "backEdge";
          backEdges += 1;
          rec.push({
            type: "back-edge",
            payload: snapshot(u),
            pseudocodeLine: 8,
            explanation: `${v} is GRAY (ancestor on stack) -> (${u}, ${v}) is a BACK EDGE! Cycle detected.`,
            variables: { u, v, edgeType: "Back (Cycle)", hasCycle: true, time },
            stats: { treeEdges, backEdges, time }
          });
        } else if (!edgeRoles[k]) {
          const isForward = d[u] < d[v];
          edgeRoles[k] = isForward ? "forwardEdge" : "crossEdge";
          rec.push({
            type: "non-tree-edge",
            payload: snapshot(u),
            pseudocodeLine: 9,
            explanation: `${v} is BLACK -> (${u}, ${v}) is a ${isForward ? "Forward" : "Cross"} Edge.`,
            variables: { u, v, edgeType: isForward ? "Forward" : "Cross", time },
            stats: { treeEdges, backEdges, time }
          });
        }
      }

      color[u] = "BLACK";
      f[u] = ++time;
      stack.pop();
      rec.push({
        type: "finish",
        payload: snapshot(u),
        pseudocodeLine: 10,
        explanation: `Finish ${u}: color BLACK, f[${u}] = ${f[u]}. Backtrack.`,
        variables: { u, "d[u]": d[u], "f[u]": f[u], time },
        stats: { treeEdges, backEdges, time }
      });
    };

    const roots = [startId, ...nodes.map(n => n.id).filter(id => id !== startId)];
    for (const r of roots) {
      if (color[r] === "WHITE") {
        components += 1;
        rec.push({
          type: "component-start",
          payload: snapshot(r),
          pseudocodeLine: 3,
          explanation: `Start DFS tree #${components} from unvisited vertex ${r}.`,
          variables: { root: r, components, time },
          stats: { treeEdges, backEdges, time }
        });
        dfsVisit(r);
      }
    }

    rec.push({
      type: "done",
      payload: snapshot(),
      pseudocodeLine: 0,
      explanation: `DFS complete! Discovery order: [${visitOrder.join(" → ")}]. ${backEdges > 0 ? "Cycle present." : "Acyclic."}`,
      variables: { components, hasCycle: backEdges > 0, totalTime: time },
      stats: { treeEdges, backEdges, time }
    });

    const allVisited = nodes.every(n => color[n.id] === "BLACK" && d[n.id] < f[n.id]);
    return rec.finalize(
      { order: visitOrder, discovery: d, finish: f, hasCycle: backEdges > 0, components },
      {
        passed: allVisited,
        details: `Verified: every vertex satisfied d[u] < f[u]; found ${backEdges} back edge(s) across ${components} DFS tree(s).`
      }
    );
  }
};

export default dfsPlugin;
