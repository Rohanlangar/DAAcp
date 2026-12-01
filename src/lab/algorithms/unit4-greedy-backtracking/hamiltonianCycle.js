import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, buildAdjacency, validateGraphInput } from "../shared/graphHelpers";

const hamiltonianCyclePlugin = {
  meta: {
    id: "hamiltonian-cycle",
    name: "Hamiltonian Cycle (Backtracking)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Backtracking",
    problemType: "hamiltonian-cycle",
    route: "/lab/backtracking/hamiltonian-cycle",
    visualizer: "graph",
    tspLinked: true,
    heavy: false,
    minSize: 3,
    defaultSize: 5,
    maxInputSize: 8,
    complexity: {
      best: "O(V)",
      average: "O(V!)",
      worst: "O(V!)",
      space: "O(V) stack"
    },
    overview:
      "Searches for a simple cycle visiting every vertex exactly once and returning to start, pruning non-adjacent steps and repeated vertices. Syllabus-linked with TSP (Unit VI & TSP Lab).",
    correctness:
      "A cycle of length V starting and ending at s is valid iff consecutive vertices share an edge in E and all V vertices appear once.",
    pseudocode: [
      "function HamCycle(pos):",
      "  if pos == V:",
      "    return hasEdge(path[V-1], path[0])",
      "  for each neighbor v of path[pos - 1]:",
      "    if v not in visited:",
      "      path[pos] = v; mark v visited",
      "      if HamCycle(pos + 1): return TRUE",
      "      unmark v  // backtrack",
      "    else: PRUNE already visited"
    ],
    presets: [
      {
        id: "hc-5",
        label: "5-Vertex Graph with Hamiltonian Cycle",
        description: "Finds simple cycle visiting A, B, C, D, E back to A",
        input: {
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B" },
            { from: "A", to: "E" },
            { from: "B", to: "C" },
            { from: "B", to: "E" },
            { from: "B", to: "D" },
            { from: "C", to: "D" },
            { from: "D", to: "E" }
          ]
        }
      },
      {
        id: "hc-no",
        label: "Bridge Graph (No Hamiltonian Cycle)",
        description: "Cut vertex forces backtracking and reports no Hamiltonian cycle",
        input: {
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B" },
            { from: "B", to: "C" },
            { from: "C", to: "A" },
            { from: "C", to: "D" },
            { from: "D", to: "E" }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Vertices",
    customPlaceholder: "A-B, B-C, C-D, D-E, E-A, B-D",
    customHelp: "Undirected edges u-v separated by commas (max 8 vertices).",
    formatInput: inp => (inp.edges || []).map(e => `${e.from}-${e.to}`).join(", "),
    parseCustom: text => {
      const tokens = String(text || "").split(",").map(s => s.trim()).filter(Boolean);
      const set = new Set();
      const edges = [];
      for (const tok of tokens) {
        const [u, v] = tok.split(/[-:>]+/).map(s => s.trim());
        if (!u || !v) return { valid: false, error: `Invalid edge "${tok}".` };
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v });
      }
      const ids = Array.from(set).sort();
      if (ids.length < 3 || ids.length > 8) return { valid: false, error: "Keep 3..8 vertices." };
      return { valid: true, value: { directed: false, nodes: layoutCircleNodes(ids), edges } };
    }
  },

  generateInput: () => hamiltonianCyclePlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 8 }),

  run: input => {
    const { nodes, edges } = input;
    const adj = buildAdjacency(nodes, edges, false);
    const rec = createStepRecorder();
    const startId = nodes[0].id;
    const path = [startId];
    const visited = new Set([startId]);
    const callStack = [];
    const treeNodes = [];
    let nodeCounter = 0;
    let statesExplored = 0;
    let statesPruned = 0;

    const hasEdge = (u, v) => (adj[u] || []).some(e => e.to === v);
    const cloneTree = id => ({ nodes: treeNodes.slice(-40).map(n => ({ ...n })), activeNodeId: id });
    const cloneStack = () => callStack.map(f => ({ ...f }));

    const eKey = (u, v) => [u, v].sort().join("-");
    const snapshot = (closing = false) => {
      const pathEdgeKeys = new Set();
      for (let i = 0; i < path.length - 1; i++) pathEdgeKeys.add(eKey(path[i], path[i + 1]));
      if (closing && path.length === nodes.length) pathEdgeKeys.add(eKey(path[path.length - 1], path[0]));
      const cur = path[path.length - 1];
      return {
        title: "Hamiltonian Cycle Search",
        directed: false,
        nodes: nodes.map(n => ({
          ...n,
          role: n.id === cur ? "current" : visited.has(n.id) ? "visited" : "unvisited"
        })),
        edges: edges.map(e => ({
          ...e,
          role: pathEdgeKeys.has(eKey(e.from, e.to)) ? "inSolution" : "default"
        })),
        auxiliary: { stack: [...path] }
      };
    };

    const solve = parentId => {
      if (path.length === nodes.length) {
        const last = path[path.length - 1];
        if (hasEdge(last, startId)) {
          rec.push({
            type: "cycle-found",
            payload: snapshot(true),
            pseudocodeLine: 2,
            explanation: `Closing edge (${last}, ${startId}) exists -> Hamiltonian Cycle found: ${[...path, startId].join(" → ")}!`,
            variables: { cycle: [...path, startId].join(" → ") },
            stats: { statesExplored, statesPruned },
            callStack: cloneStack(),
            recursionTree: cloneTree(parentId)
          });
          return true;
        }
        statesPruned += 1;
        rec.push({
          type: "prune-close",
          payload: snapshot(false),
          pseudocodeLine: 2,
          explanation: `Visited all vertices, but no edge (${last} → ${startId}). Prune & backtrack.`,
          variables: { last, start: startId },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(parentId)
        });
        return false;
      }

      const u = path[path.length - 1];
      for (const { to: v } of adj[u] || []) {
        statesExplored += 1;
        const id = `hc-${++nodeCounter}`;
        if (visited.has(v)) {
          statesPruned += 1;
          treeNodes.push({ id, parentId, label: v, sublabel: "visited", depth: path.length, status: "pruned" });
          continue;
        }

        const nodeObj = { id, parentId, label: v, sublabel: `pos=${path.length}`, depth: path.length, status: "active" };
        treeNodes.push(nodeObj);
        visited.add(v);
        path.push(v);
        callStack.push({ id, label: `${u}→${v}`, depth: path.length - 1 });

        rec.push({
          type: "extend",
          payload: snapshot(false),
          pseudocodeLine: 5,
          explanation: `Extend path to ${v}: [${path.join(" → ")}].`,
          variables: { path: path.join(" → "), depth: path.length },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });

        if (solve(id)) {
          nodeObj.status = "done";
          callStack.pop();
          return true;
        }

        path.pop();
        visited.delete(v);
        nodeObj.status = "pruned";
        callStack.pop();
        rec.push({
          type: "backtrack",
          payload: snapshot(false),
          pseudocodeLine: 7,
          explanation: `Backtrack from ${v}.`,
          variables: { path: path.join(" → ") },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
      }
      return false;
    };

    const found = solve(null);
    const fullCycle = found ? [...path, startId] : [];
    const cycleValid =
      !found ||
      (new Set(path).size === nodes.length &&
        fullCycle.slice(0, -1).every((u, i) => hasEdge(u, fullCycle[i + 1])));

    return rec.finalize(
      { found, cycle: fullCycle, statesExplored, statesPruned },
      {
        passed: cycleValid,
        details: found
          ? `Verified: Hamiltonian Cycle [${fullCycle.join(" → ")}] visits all ${nodes.length} vertices.`
          : `Verified: no Hamiltonian Cycle exists (explored ${statesExplored}, pruned ${statesPruned}).`
      }
    );
  }
};

export default hamiltonianCyclePlugin;
