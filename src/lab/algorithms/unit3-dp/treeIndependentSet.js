import { createStepRecorder } from "../../types/pluginContract";

const treeIndependentSetPlugin = {
  meta: {
    id: "tree-independent-set",
    name: "Largest Independent Set in Trees (Tree DP)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Tree DP",
    problemType: "tree-dp",
    route: "/lab/dp/tree-independent-set",
    visualizer: "tree",
    heavy: false,
    minSize: 4,
    defaultSize: 7,
    maxInputSize: 12,
    complexity: {
      best: "Θ(V)",
      average: "Θ(V)",
      worst: "O(V)",
      space: "O(V)"
    },
    overview:
      "Computes the maximum-size subset of non-adjacent tree vertices via bottom-up Tree DP: in[u] = 1 + Σ out[child], out[u] = Σ max(in[child], out[child]), then backtraces selected nodes.",
    correctness:
      "Selecting u forces all children to be excluded; excluding u lets every child independently pick max(in, out).",
    pseudocode: [
      "function TreeMIS(u):",
      "  in[u] = 1; out[u] = 0",
      "  for each child v of u:",
      "    TreeMIS(v)",
      "    in[u] += out[v]",
      "    out[u] += max(in[v], out[v])",
      "  // Backtrace top-down choosing nodes where in[u] > out[u]"
    ],
    presets: [
      {
        id: "tis-7",
        label: "7-Node Binary Tree (MIS = 4 or 5)",
        description: "Shows in/out DP state pairs per node and final selected independent set",
        input: {
          nodes: [
            { id: "A", parentId: null, depth: 0, label: "A" },
            { id: "B", parentId: "A", depth: 1, label: "B" },
            { id: "C", parentId: "A", depth: 1, label: "C" },
            { id: "D", parentId: "B", depth: 2, label: "D" },
            { id: "E", parentId: "B", depth: 2, label: "E" },
            { id: "F", parentId: "C", depth: 2, label: "F" },
            { id: "G", parentId: "E", depth: 3, label: "G" }
          ]
        }
      },
      {
        id: "tis-star",
        label: "Star-like Tree (Center vs Leaves)",
        description: "Excluding root yields optimal independent set of all leaves",
        input: {
          nodes: [
            { id: "R", parentId: null, depth: 0, label: "R" },
            { id: "L1", parentId: "R", depth: 1, label: "L1" },
            { id: "L2", parentId: "R", depth: 1, label: "L2" },
            { id: "L3", parentId: "R", depth: 1, label: "L3" },
            { id: "L4", parentId: "R", depth: 1, label: "L4" }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Tree Nodes",
    customPlaceholder: "Parent-Child pairs e.g. A-B, A-C, B-D, B-E",
    customHelp: "Enter rooted tree edges parent-child separated by commas.",
    formatInput: inp =>
      (inp.nodes || [])
        .filter(n => n.parentId)
        .map(n => `${n.parentId}-${n.id}`)
        .join(", "),
    parseCustom: text => {
      const pairs = String(text || "").split(",").map(s => s.trim()).filter(Boolean);
      if (pairs.length < 2) return { valid: false, error: "Provide at least 2 parent-child edges." };
      const nodeMap = {};
      const children = {};
      let rootId = null;
      for (const tok of pairs) {
        const [p, c] = tok.split(/[-:>]+/).map(s => s.trim());
        if (!p || !c) return { valid: false, error: `Invalid edge "${tok}".` };
        if (!rootId) rootId = p;
        if (!nodeMap[p]) nodeMap[p] = { id: p, parentId: null, label: p, depth: 0 };
        nodeMap[c] = { id: c, parentId: p, label: c, depth: 1 };
        if (!children[p]) children[p] = [];
        children[p].push(c);
      }
      // Compute depths
      const assignDepth = (id, d) => {
        nodeMap[id].depth = d;
        (children[id] || []).forEach(ch => assignDepth(ch, d + 1));
      };
      assignDepth(rootId, 0);
      return { valid: true, value: { nodes: Object.values(nodeMap) } };
    }
  },

  generateInput: () => treeIndependentSetPlugin.meta.presets[0].input,
  validateInput: input =>
    input && Array.isArray(input.nodes) && input.nodes.length >= 2
      ? { valid: true, normalized: input }
      : { valid: false, error: "Provide at least 2 tree nodes." },

  run: input => {
    const baseNodes = input.nodes.map(n => ({ ...n }));
    const children = {};
    baseNodes.forEach(n => {
      children[n.id] = [];
    });
    baseNodes.forEach(n => {
      if (n.parentId && children[n.parentId]) children[n.parentId].push(n.id);
    });
    const root = baseNodes.find(n => !n.parentId) || baseNodes[0];

    const rec = createStepRecorder();
    const inVal = {};
    const outVal = {};
    const selected = new Set();
    const excluded = new Set();

    const snapshot = activeId => ({
      title: "Tree DP — Largest Independent Set",
      activeNodeId: activeId,
      nodes: baseNodes.map(n => ({
        ...n,
        sublabel:
          inVal[n.id] !== undefined ? `in=${inVal[n.id]} | out=${outVal[n.id]}` : "pending",
        role: selected.has(n.id) ? "selected" : excluded.has(n.id) ? "excluded" : "default"
      }))
    });

    const solve = u => {
      inVal[u] = 1;
      outVal[u] = 0;
      for (const v of children[u] || []) {
        solve(v);
        inVal[u] += outVal[v];
        outVal[u] += Math.max(inVal[v], outVal[v]);
      }
      rec.push({
        type: "dp-node",
        payload: snapshot(u),
        pseudocodeLine: 5,
        explanation: `Node ${u}: in[${u}] = ${inVal[u]}, out[${u}] = ${outVal[u]} -> best = ${Math.max(inVal[u], outVal[u])}.`,
        variables: { node: u, "in[u]": inVal[u], "out[u]": outVal[u] },
        stats: { nodesEvaluated: Object.keys(inVal).length }
      });
    };

    solve(root.id);

    const reconstruct = (u, parentSelected) => {
      const take = !parentSelected && inVal[u] > outVal[u];
      if (take) selected.add(u);
      else excluded.add(u);
      for (const v of children[u] || []) {
        reconstruct(v, take);
      }
    };
    reconstruct(root.id, false);

    const maxSetSize = Math.max(inVal[root.id], outVal[root.id]);
    const selectedArr = Array.from(selected);

    rec.push({
      type: "backtrace",
      payload: snapshot(null),
      pseudocodeLine: 6,
      explanation: `Backtrace selected Independent Set = {${selectedArr.join(", ")}} (size ${selectedArr.length}).`,
      variables: { maxSize: maxSetSize, selected: `{${selectedArr.join(", ")}}` },
      stats: { maxSetSize }
    });

    // Verify independence: no selected node has a selected parent
    const independentOk = baseNodes.every(
      n => !(selected.has(n.id) && n.parentId && selected.has(n.parentId))
    );

    return rec.finalize(
      { maxSetSize, selectedNodes: selectedArr },
      {
        passed: independentOk && selectedArr.length === maxSetSize,
        details: `Verified: {${selectedArr.join(", ")}} has zero adjacent pairs and achieves optimal DP size ${maxSetSize}.`
      }
    );
  }
};

export default treeIndependentSetPlugin;
