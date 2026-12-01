import { createStepRecorder } from "../../types/pluginContract";
import {
  layoutCircleNodes,
  buildAdjacency,
  createGraphInputConfig,
  validateGraphInput,
  generateRandomGraph
} from "../shared/graphHelpers";

const topologicalSortPlugin = {
  meta: {
    id: "topological-sort",
    name: "Topological Sort (Kahn & DFS)",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Graph Traversal",
    problemType: "topological-sort",
    route: "/lab/unit1/topological-sort",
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
      "Produces a linear ordering of vertices in a Directed Acyclic Graph (DAG) such that for every directed edge u -> v, u appears before v.",
    correctness:
      "Kahn's invariant: Only vertices with zero remaining prerequisites (inDegree == 0) enter the queue; if fewer than V vertices are output, a directed cycle exists.",
    pseudocode: [
      "function KahnTopoSort(V, E):",
      "  compute inDegree[v] for every vertex v",
      "  enqueue all v with inDegree[v] == 0 into Q",
      "  while Q is not empty:",
      "    u = dequeue(Q); order.append(u)",
      "    for each neighbor v of u:",
      "      inDegree[v] = inDegree[v] - 1",
      "      if inDegree[v] == 0: enqueue(Q, v)",
      "  if |order| < |V|: report CYCLE DETECTED"
    ],
    presets: [
      {
        id: "topo-dag-kahn",
        label: "Course Prerequisites DAG (Kahn's BFS)",
        description: "Valid DAG producing complete topological ordering via in-degree zero queue",
        input: {
          mode: "kahn",
          directed: true,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "C" },
            { from: "B", to: "C" },
            { from: "B", to: "D" },
            { from: "C", to: "E" },
            { from: "D", to: "F" },
            { from: "E", to: "F" }
          ]
        }
      },
      {
        id: "topo-dag-dfs",
        label: "DFS Finish-Time Ordering",
        description: "Orders vertices by reverse DFS finishing timestamp",
        input: {
          mode: "dfs",
          directed: true,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E", "F"]),
          edges: [
            { from: "A", to: "C" },
            { from: "B", to: "C" },
            { from: "B", to: "D" },
            { from: "C", to: "E" },
            { from: "D", to: "F" },
            { from: "E", to: "F" }
          ]
        }
      },
      {
        id: "topo-cycle",
        label: "Cyclic Graph (Impossible)",
        description: "Demonstrates cycle detection when remaining nodes keep inDegree > 0",
        input: {
          mode: "kahn",
          directed: true,
          nodes: layoutCircleNodes(["A", "B", "C", "D"]),
          edges: [
            { from: "A", to: "B" },
            { from: "B", to: "C" },
            { from: "C", to: "A" },
            { from: "C", to: "D" }
          ]
        }
      }
    ]
  },

  inputConfig: createGraphInputConfig({ directed: true, maxNodes: 10 }),
  generateInput: ({ size = 6 } = {}) => ({
    mode: "kahn",
    ...generateRandomGraph({ size, directed: true, acyclic: true })
  }),
  validateInput: input => validateGraphInput(input, { maxNodes: 10 }),

  run: input => {
    const { nodes, edges, mode = "kahn" } = input;
    const adj = buildAdjacency(nodes, edges, true);
    const rec = createStepRecorder();
    const order = [];
    let hasCycle = false;

    if (mode === "dfs") {
      const state = {};
      const stack = [];
      nodes.forEach(n => {
        state[n.id] = 0;
      });
      const snapshot = cur => ({
        title: "Topological Sort (DFS Reverse Finish Order)",
        directed: true,
        nodes: nodes.map(n => ({
          ...n,
          role: n.id === cur ? "current" : state[n.id] === 2 ? "visited" : state[n.id] === 1 ? "inQueue" : "unvisited"
        })),
        edges: edges.map(e => ({ ...e, role: state[e.from] === 2 ? "inSolution" : "default" })),
        auxiliary: { stack: [...stack] }
      });

      const dfs = u => {
        state[u] = 1;
        stack.push(u);
        rec.push({
          type: "call",
          payload: snapshot(u),
          pseudocodeLine: 4,
          explanation: `Visit ${u} in DFS.`,
          variables: { current: u, orderSoFar: order.join(" → ") || "—" },
          stats: { visited: order.length }
        });

        for (const { to: v } of adj[u] || []) {
          if (state[v] === 0) dfs(v);
          else if (state[v] === 1) hasCycle = true;
        }
        state[u] = 2;
        stack.pop();
        order.unshift(u);
        rec.push({
          type: "finish",
          payload: snapshot(u),
          pseudocodeLine: 7,
          explanation: `Finished ${u}: prepend to front -> [${order.join(", ")}].`,
          variables: { current: u, topoOrder: order.join(" → ") },
          stats: { finished: order.length }
        });
      };

      nodes.forEach(n => {
        if (state[n.id] === 0) dfs(n.id);
      });
    } else {
      const inDeg = {};
      nodes.forEach(n => {
        inDeg[n.id] = 0;
      });
      edges.forEach(e => {
        if (inDeg[e.to] !== undefined) inDeg[e.to] += 1;
      });
      const queue = nodes.filter(n => inDeg[n.id] === 0).map(n => n.id);
      const doneSet = new Set();

      const snapshot = (cur = null, activeEdge = null) => ({
        title: "Topological Sort (Kahn's In-Degree Algorithm)",
        directed: true,
        nodes: nodes.map(n => ({
          ...n,
          distance: inDeg[n.id],
          role:
            n.id === cur
              ? "current"
              : doneSet.has(n.id)
              ? "visited"
              : queue.includes(n.id)
              ? "inQueue"
              : "unvisited"
        })),
        edges: edges.map(e => ({
          ...e,
          role:
            activeEdge && activeEdge.from === e.from && activeEdge.to === e.to
              ? "considering"
              : doneSet.has(e.from)
              ? "inSolution"
              : "default"
        })),
        auxiliary: {
          queue: [...queue],
          distances: { ...inDeg }
        }
      });

      rec.push({
        type: "init",
        payload: snapshot(),
        pseudocodeLine: 2,
        explanation: `Computed in-degrees (shown above vertices as d=inDegree). Initial zero in-degree queue: [${queue.join(", ")}].`,
        variables: { queue: queue.join(", ") || "empty", outputCount: 0 },
        stats: { processed: 0, edgesRelaxed: 0 }
      });

      let edgesRelaxed = 0;
      while (queue.length > 0) {
        const u = queue.shift();
        order.push(u);
        doneSet.add(u);

        rec.push({
          type: "pop",
          payload: snapshot(u),
          pseudocodeLine: 4,
          explanation: `Dequeue ${u} (inDegree == 0) and append to topological order: [${order.join(", ")}].`,
          variables: { current: u, topoOrder: order.join(" → ") },
          stats: { processed: order.length, edgesRelaxed }
        });

        for (const { to: v } of adj[u] || []) {
          inDeg[v] -= 1;
          edgesRelaxed += 1;
          if (inDeg[v] === 0) queue.push(v);

          rec.push({
            type: "decrement",
            payload: snapshot(u, { from: u, to: v }),
            pseudocodeLine: inDeg[v] === 0 ? 7 : 6,
            explanation: `Decrement inDegree[${v}] -> ${inDeg[v]}${inDeg[v] === 0 ? " (enqueue!)" : ""}.`,
            variables: { u, v, "inDeg[v]": inDeg[v], topoOrder: order.join(" → ") },
            stats: { processed: order.length, edgesRelaxed }
          });
        }
      }

      if (order.length < nodes.length) {
        hasCycle = true;
        rec.push({
          type: "cycle",
          payload: snapshot(),
          pseudocodeLine: 8,
          explanation: `Queue empty with ${nodes.length - order.length} vertex(es) remaining — CYCLE DETECTED! No topological order exists.`,
          variables: { processed: order.length, total: nodes.length, hasCycle: true },
          stats: { processed: order.length, edgesRelaxed }
        });
      }
    }

    const pos = {};
    order.forEach((id, i) => {
      pos[id] = i;
    });
    const validOrder =
      !hasCycle &&
      order.length === nodes.length &&
      edges.every(e => pos[e.from] < pos[e.to]);

    return rec.finalize(
      { order: hasCycle ? [] : order, hasCycle },
      {
        passed: hasCycle || validOrder,
        details: hasCycle
          ? "Verified: cycle prevented complete topological ordering."
          : `Verified: valid topological order [${order.join(" → ")}] satisfies u < v for all ${edges.length} edges.`
      }
    );
  }
};

export default topologicalSortPlugin;
