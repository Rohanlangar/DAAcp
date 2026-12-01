import { createStepRecorder } from "../../types/pluginContract";

const MAX_ITEMS = 4;

const recursiveEnumerationPlugin = {
  meta: {
    id: "recursive-enumeration",
    name: "Recursive Enumeration (Subsets / Permutations / Combinations)",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Recursion",
    problemType: "enumeration",
    route: "/lab/dc/recursive-enumeration",
    visualizer: "recursion",
    heavy: false,
    minSize: 2,
    defaultSize: 3,
    maxInputSize: MAX_ITEMS,
    complexity: {
      best: "Ω(2^n) / Ω(n!)",
      average: "Θ(2^n) / Θ(n!)",
      worst: "O(2^n) / O(n!)",
      space: "O(n) stack"
    },
    overview:
      "Enumerates all Subsets (2^n), Permutations (n!), or Combinations C(n, k) recursively, visualizing every call frame and backtracking leaf in the recursion tree.",
    correctness:
      "Each level branches over disjoint choices; leaves match the exact combinatorial count (2^n, n!, or n choose k).",
    pseudocode: [
      "function Enumerate(state, depth):",
      "  if baseConditionMet(state):",
      "    output.append(copy(state)); return",
      "  for each valid choice at depth:",
      "    choose(choice)",
      "    Enumerate(state, depth + 1)",
      "    unchoose(choice)  // backtrack"
    ],
    presets: [
      {
        id: "enum-subsets",
        label: "All Subsets of [1, 2, 3] (2³ = 8)",
        description: "Binary include/exclude tree of depth 3",
        input: { mode: "subsets", items: [1, 2, 3] }
      },
      {
        id: "enum-perms",
        label: "All Permutations of [A, B, C] (3! = 6)",
        description: "Branching factor drops n -> n-1 -> ... -> 1",
        input: { mode: "permutations", items: ["A", "B", "C"] }
      },
      {
        id: "enum-comb",
        label: "Combinations C(4, 2) = 6",
        description: "Chooses k = 2 elements from 4 items",
        input: { mode: "combinations", items: [1, 2, 3, 4], k: 2 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Items (n <= 4)",
    customPlaceholder: "subsets | 1, 2, 3   (or permutations | A, B, C  or combinations | 1,2,3,4 | 2)",
    customHelp: "Mode: subsets, permutations, or combinations. Max 4 items to keep tree readable.",
    formatInput: inp =>
      `${inp.mode} | ${(inp.items || []).join(", ")}${inp.k ? ` | ${inp.k}` : ""}`,
    parseCustom: text => {
      const parts = String(text || "").split("|").map(s => s.trim());
      const mode = parts[0] || "subsets";
      if (!["subsets", "permutations", "combinations"].includes(mode)) {
        return { valid: false, error: "Mode must be subsets, permutations, or combinations." };
      }
      const items = (parts[1] || "1,2,3").split(",").map(s => s.trim()).filter(Boolean);
      if (items.length < 1 || items.length > MAX_ITEMS) {
        return { valid: false, error: `Keep items between 1 and ${MAX_ITEMS}.` };
      }
      const k = parts[2] ? parseInt(parts[2], 10) : 2;
      return { valid: true, value: { mode, items, k } };
    }
  },

  generateInput: ({ size = 3 } = {}) => {
    const n = Math.max(2, Math.min(size, MAX_ITEMS));
    return { mode: "subsets", items: Array.from({ length: n }, (_, i) => i + 1) };
  },

  validateInput: input =>
    input && Array.isArray(input.items) && input.items.length >= 1 && input.items.length <= MAX_ITEMS
      ? { valid: true, normalized: input }
      : { valid: false, error: `Items capped at ${MAX_ITEMS}.` },

  run: input => {
    const { mode = "subsets", items = [1, 2, 3], k = 2 } = input;
    const rec = createStepRecorder();
    const results = [];
    const callStack = [];
    const treeNodes = [];
    let nodeCounter = 0;

    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.map(n => ({ ...n })), activeNodeId: id });

    const runSubsets = (idx, cur, depth, parentId) => {
      const id = `n-${++nodeCounter}`;
      const node = { id, parentId, label: `[${cur.join(",")}]`, sublabel: `i=${idx}`, depth, status: "active" };
      treeNodes.push(node);
      callStack.push({ id, label: `Subsets(i=${idx})`, args: `[${cur.join(",")}]`, depth });

      if (idx === items.length) {
        results.push([...cur]);
        node.status = "done";
        node.sublabel = "leaf";
        rec.push({
          type: "leaf",
          payload: {},
          pseudocodeLine: 2,
          explanation: `Leaf subset emitted: [${cur.join(", ")}] (count = ${results.length}).`,
          variables: { current: `[${cur.join(", ")}]`, outputCount: results.length },
          stats: { leaves: results.length, calls: nodeCounter },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
        callStack.pop();
        return;
      }

      rec.push({
        type: "branch",
        payload: {},
        pseudocodeLine: 3,
        explanation: `At item ${items[idx]}: branch Exclude vs Include.`,
        variables: { item: items[idx], current: `[${cur.join(", ")}]` },
        stats: { leaves: results.length, calls: nodeCounter },
        callStack: cloneStack(),
        recursionTree: cloneTree(id)
      });

      runSubsets(idx + 1, cur, depth + 1, id);
      cur.push(items[idx]);
      runSubsets(idx + 1, cur, depth + 1, id);
      cur.pop();

      node.status = "done";
      callStack.pop();
    };

    const runPerms = (cur, used, depth, parentId) => {
      const id = `n-${++nodeCounter}`;
      const node = { id, parentId, label: `[${cur.join(",")}]`, sublabel: `d=${depth}`, depth, status: "active" };
      treeNodes.push(node);
      callStack.push({ id, label: `Perm(d=${depth})`, args: `[${cur.join(",")}]`, depth });

      if (cur.length === items.length) {
        results.push([...cur]);
        node.status = "done";
        node.sublabel = "leaf";
        rec.push({
          type: "leaf",
          payload: {},
          pseudocodeLine: 2,
          explanation: `Permutation leaf emitted: [${cur.join(", ")}].`,
          variables: { current: `[${cur.join(", ")}]`, outputCount: results.length },
          stats: { leaves: results.length, calls: nodeCounter },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
        callStack.pop();
        return;
      }

      for (let i = 0; i < items.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        cur.push(items[i]);
        rec.push({
          type: "choose",
          payload: {},
          pseudocodeLine: 4,
          explanation: `Choose ${items[i]} -> prefix [${cur.join(", ")}].`,
          variables: { chosen: items[i], current: `[${cur.join(", ")}]` },
          stats: { leaves: results.length, calls: nodeCounter },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
        runPerms(cur, used, depth + 1, id);
        cur.pop();
        used[i] = false;
      }

      node.status = "done";
      callStack.pop();
    };

    const runCombs = (start, cur, depth, parentId) => {
      const id = `n-${++nodeCounter}`;
      const node = { id, parentId, label: `[${cur.join(",")}]`, sublabel: `s=${start}`, depth, status: "active" };
      treeNodes.push(node);
      callStack.push({ id, label: `Comb(s=${start})`, args: `[${cur.join(",")}]`, depth });

      if (cur.length === k) {
        results.push([...cur]);
        node.status = "done";
        node.sublabel = "leaf";
        rec.push({
          type: "leaf",
          payload: {},
          pseudocodeLine: 2,
          explanation: `Combination leaf emitted: [${cur.join(", ")}].`,
          variables: { current: `[${cur.join(", ")}]`, outputCount: results.length },
          stats: { leaves: results.length, calls: nodeCounter },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
        callStack.pop();
        return;
      }

      for (let i = start; i < items.length; i++) {
        cur.push(items[i]);
        runCombs(i + 1, cur, depth + 1, id);
        cur.pop();
      }
      node.status = "done";
      callStack.pop();
    };

    if (mode === "subsets") runSubsets(0, [], 0, null);
    else if (mode === "permutations") runPerms([], new Array(items.length).fill(false), 0, null);
    else runCombs(0, [], 0, null);

    const n = items.length;
    const fact = x => (x <= 1 ? 1 : x * fact(x - 1));
    const expectedCount =
      mode === "subsets"
        ? Math.pow(2, n)
        : mode === "permutations"
        ? fact(n)
        : Math.round(fact(n) / (fact(k) * fact(Math.max(0, n - k))));

    return rec.finalize(
      { mode, count: results.length, outputs: results },
      {
        passed: results.length === expectedCount,
        details: `Verified: generated exact combinatorial count ${results.length} (expected ${expectedCount}).`
      }
    );
  }
};

export default recursiveEnumerationPlugin;
