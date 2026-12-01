import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes, validateGraphInput } from "../shared/graphHelpers";

const vertexCoverPlugin = {
  meta: {
    id: "vertex-cover",
    name: "Vertex Cover Solver (Brute Force)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "vertex-cover",
    route: "/lab/np/vertex-cover",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 8,
    complexity: {
      best: "O(E)",
      average: "O(C(V, k) · E)",
      worst: "O(V^k · E)",
      space: "O(k)"
    },
    overview:
      "Searches for a vertex subset S of size <= k such that every edge (u, v) in E has at least one endpoint in S.",
    correctness:
      "Tests all k-subsets of V sequentially and verifies full edge coverage |uncovered| == 0.",
    pseudocode: [
      "function FindVertexCover(V, E, k):",
      "  for each subset S of size k:",
      "    if every edge (u, v) has u in S or v in S:",
      "      return S  // Valid k-Vertex Cover",
      "  return NO k-VERTEX-COVER"
    ],
    presets: [
      {
        id: "vc-2",
        label: "5-Vertex Star/Hub Graph (k = 2 Cover Exists)",
        description: "Finds size-2 cover covering all 6 edges",
        input: {
          k: 2,
          directed: false,
          nodes: layoutCircleNodes(["A", "B", "C", "D", "E"]),
          edges: [
            { from: "A", to: "B" },
            { from: "A", to: "C" },
            { from: "A", to: "D" },
            { from: "E", to: "B" },
            { from: "E", to: "C" },
            { from: "E", to: "D" }
          ]
        }
      },
      {
        id: "vc-k4-fail",
        label: "K4 Complete Graph with k = 2 (Impossible)",
        description: "Minimum vertex cover of K4 has size 3, so k = 2 fails",
        input: {
          k: 2,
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
    sizeLabel: "Cover Budget (k)",
    customPlaceholder: "A-B, A-C, B-D, C-D | 2",
    customHelp: "Undirected edges u-v | cover size budget k.",
    formatInput: inp => `${(inp.edges || []).map(e => `${e.from}-${e.to}`).join(", ")} | ${inp.k}`,
    parseCustom: text => {
      const [ePart, kPart] = String(text || "").split("|");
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
      const k = parseInt(kPart || "2", 10);
      const ids = Array.from(set).sort();
      return { valid: true, value: { k, directed: false, nodes: layoutCircleNodes(ids), edges } };
    }
  },

  generateInput: () => vertexCoverPlugin.meta.presets[0].input,
  validateInput: input => validateGraphInput(input, { maxNodes: 8 }),

  run: input => {
    const { nodes, edges, k = 2 } = input;
    const rec = createStepRecorder();
    const ids = nodes.map(n => n.id);
    const subsets = [];
    const comb = (start, cur) => {
      if (cur.length === k) {
        subsets.push([...cur]);
        return;
      }
      for (let i = start; i < ids.length; i++) {
        cur.push(ids[i]);
        comb(i + 1, cur);
        cur.pop();
      }
    };
    comb(0, []);

    let foundCover = null;
    let tested = 0;

    const snapshot = (subset, ok) => {
      const set = new Set(subset);
      return {
        title: `Vertex Cover Search (k = ${k}, Tested ${tested}/${subsets.length})`,
        directed: false,
        nodes: nodes.map(n => ({
          ...n,
          role: set.has(n.id) ? (ok ? "inSolution" : "current") : "unvisited"
        })),
        edges: edges.map(e => {
          const covered = set.has(e.from) || set.has(e.to);
          return { ...e, role: covered ? "inSolution" : "rejected" };
        }),
        auxiliary: { queue: [...subset] }
      };
    };

    for (const sub of subsets) {
      tested += 1;
      const set = new Set(sub);
      const uncovered = edges.filter(e => !set.has(e.from) && !set.has(e.to)).length;
      const ok = uncovered === 0;

      rec.push({
        type: ok ? "found" : "test",
        payload: snapshot(sub, ok),
        pseudocodeLine: ok ? 3 : 2,
        explanation: ok
          ? `FOUND ${k}-Vertex Cover: {${sub.join(", ")}} covers all ${edges.length} edges!`
          : `Candidate {${sub.join(", ")}} leaves ${uncovered} uncovered edge(s).`,
        variables: { subset: `{${sub.join(",")}}`, uncoveredEdges: uncovered },
        stats: { subsetsTested: tested, totalSubsets: subsets.length }
      });

      if (ok) {
        foundCover = sub;
        break;
      }
    }

    const coverValid =
      !foundCover ||
      edges.every(e => foundCover.includes(e.from) || foundCover.includes(e.to));

    return rec.finalize(
      { found: Boolean(foundCover), vertexCover: foundCover, subsetsTested: tested },
      {
        passed: coverValid,
        details: foundCover
          ? `Verified: {${foundCover.join(", ")}} covers all ${edges.length} edges.`
          : `Verified: no Vertex Cover of size <= ${k} exists.`
      }
    );
  }
};

export default vertexCoverPlugin;
