import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, buildAdjacency, validateGraphInput } from "../shared/graphHelpers";

const graphColoringPlugin = {
  meta: {
    id: "graph-coloring",
    name: "Graph Coloring (m-Coloring Backtracking)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Backtracking",
    problemType: "graph-coloring",
    route: "/lab/backtracking/graph-coloring",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 5,
    maxInputSize: 8,
    complexity: {
      best: "O(V·m)",
      average: "O(m^V)",
      worst: "O(m^V)",
      space: "O(V) stack"
    },
    overview:
      "Assigns one of m colors to each vertex such that no two adjacent vertices share a color, pruning invalid color assignments immediately in the state-space tree.",
    correctness:
      "For every edge (u, v), color[u] != color[v] is verified before advancing recursion; termination with true guarantees a valid m-coloring.",
    pseudocode: [
      "function MColoring(idx, m):",
      "  if idx == V: return TRUE",
      "  for c = 0 to m - 1:",
      "    if no neighbor of v[idx] has color c:",
      "      color[idx] = c",
      "      if MColoring(idx + 1, m): return TRUE",
      "      color[idx] = null  // backtrack",
      "    else: PRUNE branch color c"
    ],
    presets: [
      {
        id: "gc-3color",
        label: "5-Vertex Planar Graph (m = 3 Colors)",
        description: "Finds valid 3-coloring while pruning neighbor conflicts",
        input: {
          m: 3,
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B" },
            { from: "A", to: "C" },
            { from: "B", to: "C" },
            { from: "B", to: "D" },
            { from: "C", to: "E" },
            { from: "D", to: "E" }
          ]
        }
      },
      {
        id: "gc-k4",
        label: "K4 Complete Graph with m = 3 (Impossible -> All Pruned)",
        description: "Demonstrates complete search-space exhaustion when m < chromatic number (4)",
        input: {
          m: 3,
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D"]),
          edges: [
            { from: "A", to: "B" },
            { from: "A", to: "C" },
            { from: "A", to: "D" },
            { from: "B", to: "C" },
            { from: "B", to: "D" },
            { from: "C", to: "D" }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Colors (m)",
    customPlaceholder: "A-B, A-C, B-C, B-D, C-D | 3   (edges | m)",
    customHelp: "Format: u-v edges | m colors (2..6).",
    formatInput: inp =>
      `${(inp.edges || []).map(e => `${e.from}-${e.to}`).join(", ")} | ${inp.m || 3}`,
    parseCustom: text => {
      const [ePart, mPart] = String(text || "").split("|");
      const tokens = (ePart || "").split(",").map(s => s.trim()).filter(Boolean);
      const set = new Set();
      const edges = [];
      for (const tok of tokens) {
        const [u, v] = tok.split(/[-:>]+/).map(s => s.trim());
        if (!u || !v) return { valid: false, error: `Invalid edge "${tok}".` };
        set.add(u);
        set.add(v);
        edges.push({ from: u, to: v });
      }
      const m = parseInt(mPart || "3", 10);
      const ids = Array.from(set).sort();
      if (ids.length < 3 || ids.length > 8 || Number.isNaN(m) || m < 1 || m > 6) {
        return { valid: false, error: "Keep 3..8 vertices and 1..6 colors." };
      }
      return { valid: true, value: { m, directed: false, nodes: layoutCircleNodes(ids), edges } };
    }
  },

  generateInput: ({ size = 3 } = {}) => ({
    ...graphColoringPlugin.meta.presets[0].input,
    m: Math.max(2, Math.min(size, 6))
  }),
  validateInput: input => validateGraphInput(input, { maxNodes: 8 }),

  run: input => {
    const { nodes, edges, m = 3 } = input;
    const adj = buildAdjacency(nodes, edges, false);
    const rec = createStepRecorder();
    const colorOf = {};
    nodes.forEach(n => { colorOf[n.id] = null; });

    const callStack = [];
    const treeNodes = [];
    let nodeCounter = 0;
    let statesExplored = 0;
    let statesPruned = 0;

    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.slice(-40).map(n => ({ ...n })), activeNodeId: id });

    const snapshot = (curId = null) => ({
      title: `Graph m-Coloring (m = ${m})`,
      directed: false,
      nodes: nodes.map(n => ({
        ...n,
        colorIndex: colorOf[n.id],
        role: n.id === curId ? "current" : colorOf[n.id] !== null ? "visited" : "unvisited"
      })),
      edges: edges.map(e => ({
        ...e,
        role:
          colorOf[e.from] !== null && colorOf[e.from] === colorOf[e.to]
            ? "rejected"
            : "default"
      })),
      auxiliary: { stack: callStack.map(c => c.label) }
    });

    const isSafe = (u, c) =>
      (adj[u] || []).every(({ to: v }) => colorOf[v] !== c);

    const solve = (idx, parentId) => {
      if (idx === nodes.length) return true;
      const u = nodes[idx].id;

      for (let c = 0; c < m; c++) {
        statesExplored += 1;
        const id = `gc-${++nodeCounter}`;
        const safe = isSafe(u, c);
        const nodeObj = {
          id,
          parentId,
          label: `${u}=C${c + 1}`,
          sublabel: safe ? "ok" : "PRUNED",
          depth: idx,
          status: safe ? "active" : "pruned"
        };
        treeNodes.push(nodeObj);

        if (!safe) {
          statesPruned += 1;
          rec.push({
            type: "prune",
            payload: snapshot(u),
            pseudocodeLine: 7,
            explanation: `PRUNE ${u} = Color ${c + 1}: neighbor already uses Color ${c + 1}.`,
            variables: { vertex: u, tryColor: `C${c + 1}`, safe: false },
            stats: { statesExplored, statesPruned },
            callStack: cloneStack(),
            recursionTree: cloneTree(id)
          });
          continue;
        }

        colorOf[u] = c;
        callStack.push({ id, label: `${u}:C${c + 1}`, depth: idx });
        rec.push({
          type: "assign",
          payload: snapshot(u),
          pseudocodeLine: 4,
          explanation: `Assign ${u} = Color ${c + 1}. Proceed to vertex ${idx + 1}.`,
          variables: { vertex: u, color: `C${c + 1}`, safe: true },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });

        if (solve(idx + 1, id)) {
          nodeObj.status = "done";
          callStack.pop();
          return true;
        }

        colorOf[u] = null;
        nodeObj.status = "pruned";
        callStack.pop();
        rec.push({
          type: "backtrack",
          payload: snapshot(u),
          pseudocodeLine: 6,
          explanation: `Backtrack from ${u} = Color ${c + 1}.`,
          variables: { vertex: u },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
      }
      return false;
    };

    const possible = solve(0, null);
    const valid =
      !possible ||
      edges.every(e => colorOf[e.from] !== null && colorOf[e.from] !== colorOf[e.to]);

    return rec.finalize(
      { possible, m, coloring: possible ? colorOf : null, statesExplored, statesPruned },
      {
        passed: valid,
        details: possible
          ? `Verified: valid ${m}-coloring found across ${nodes.length} vertices with 0 edge conflicts (${statesPruned} branches pruned).`
          : `Verified: no valid ${m}-coloring exists (explored ${statesExplored}, pruned ${statesPruned}).`
      }
    );
  }
};

export default graphColoringPlugin;
