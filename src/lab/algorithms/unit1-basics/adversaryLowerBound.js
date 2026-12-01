import { createStepRecorder } from "../../types/pluginContract";

const buildDecisionTreeFor3 = () => {
  const nodes = [
    { id: "r", parentId: null, depth: 0, label: "a < b?", sublabel: "6 perms left", role: "default" },
    { id: "l1", parentId: "r", depth: 1, edgeLabel: "Yes", label: "b < c?", sublabel: "3 perms", role: "default" },
    { id: "r1", parentId: "r", depth: 1, edgeLabel: "No", label: "a < c?", sublabel: "3 perms", role: "default" },

    { id: "ll", parentId: "l1", depth: 2, edgeLabel: "Yes", label: "[a,b,c]", sublabel: "Leaf (sorted)", role: "done" },
    { id: "lr", parentId: "l1", depth: 2, edgeLabel: "No", label: "a < c?", sublabel: "2 perms", role: "default" },

    { id: "lrl", parentId: "lr", depth: 3, edgeLabel: "Yes", label: "[a,c,b]", sublabel: "Leaf", role: "done" },
    { id: "lrr", parentId: "lr", depth: 3, edgeLabel: "No", label: "[c,a,b]", sublabel: "Leaf", role: "done" },

    { id: "rl", parentId: "r1", depth: 2, edgeLabel: "Yes", label: "[b,a,c]", sublabel: "Leaf", role: "done" },
    { id: "rr", parentId: "r1", depth: 2, edgeLabel: "No", label: "b < c?", sublabel: "2 perms", role: "default" },

    { id: "rrl", parentId: "rr", depth: 3, edgeLabel: "Yes", label: "[b,c,a]", sublabel: "Leaf", role: "done" },
    { id: "rrr", parentId: "rr", depth: 3, edgeLabel: "No", label: "[c,b,a]", sublabel: "Leaf", role: "done" }
  ];
  return nodes;
};

const adversaryLowerBoundPlugin = {
  meta: {
    id: "adversary-lower-bound",
    name: "Adversary Lower Bound (Ω(n log n))",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Interactive Explainer",
    problemType: "lower-bound",
    route: "/lab/unit1/adversary-lower-bound",
    visualizer: "tree",
    heavy: false,
    minSize: 3,
    defaultSize: 3,
    maxInputSize: 5,
    complexity: {
      best: "Ω(n)",
      average: "Ω(n log n)",
      worst: "Ω(n log n)",
      space: "O(n!) tree leaves"
    },
    overview:
      "Visualizes the binary comparison decision tree for sorting n = 3 items (3! = 6 leaves) and traces how an adversary forces at least ceil(log₂(n!)) comparisons.",
    correctness:
      "Any comparison-based sorting algorithm must distinguish n! possible permutations; a binary tree with >= n! leaves has height h >= ceil(log₂(n!)) = Ω(n log n).",
    pseudocode: [
      "Adversary Argument:",
      "  1. Start with S = all n! permutations",
      "  2. When algorithm asks (x < y):",
      "     split S into S_yes and S_no",
      "     adversary chooses larger branch (|S| >= |S_prev|/2)",
      "  3. Repeat until |S| == 1",
      "  Height h >= ceil(log2(n!))"
    ],
    presets: [
      {
        id: "adv-n3-worst",
        label: "n = 3 Adversary Worst Path ([c, a, b])",
        description: "Forces maximum depth 3 = ceil(log2(3!)) comparisons",
        input: { n: 3, targetPath: ["r", "l1", "lr", "lrr"] }
      },
      {
        id: "adv-n3-fast",
        label: "n = 3 Best Leaf ([a, b, c])",
        description: "Early sorted leaf after 2 comparisons (still < 6 leaves total)",
        input: { n: 3, targetPath: ["r", "l1", "ll"] }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "n (Tree visualized for n=3; bound computed for n<=5)",
    customPlaceholder: "3 (traces 3! = 6 decision tree leaves)",
    customHelp: "Enter n between 3 and 5 to compute lower bound ceil(log₂(n!)).",
    formatInput: inp => String(inp.n || 3),
    parseCustom: text => {
      const n = parseInt(String(text || "3").trim(), 10);
      if (Number.isNaN(n) || n < 3 || n > 5) {
        return { valid: false, error: "Enter n between 3 and 5." };
      }
      return { valid: true, value: { n, targetPath: ["r", "l1", "lr", "lrr"] } };
    }
  },

  generateInput: ({ size = 3 } = {}) => ({
    n: Math.max(3, Math.min(size, 5)),
    targetPath: ["r", "l1", "lr", "lrr"]
  }),

  validateInput: input =>
    input && input.n >= 3 && input.n <= 5
      ? { valid: true, normalized: input }
      : { valid: false, error: "n must be between 3 and 5." },

  run: input => {
    const n = input.n || 3;
    const path = input.targetPath || ["r", "l1", "lr", "lrr"];
    const baseNodes = buildDecisionTreeFor3();
    const rec = createStepRecorder();

    let fact = 1;
    for (let i = 2; i <= n; i++) fact *= i;
    const minHeight = Math.ceil(Math.log2(fact));

    for (let i = 0; i < path.length; i++) {
      const curId = path[i];
      const visitedSet = new Set(path.slice(0, i + 1));
      const nodes = baseNodes.map(node => ({
        ...node,
        role: node.id === curId ? "active" : visitedSet.has(node.id) ? "selected" : node.role
      }));

      const curNode = baseNodes.find(x => x.id === curId);
      rec.push({
        type: "decision",
        payload: {
          title: `Decision Tree (n=3 has 3! = 6 leaves · for n=${n}, n!=${fact}, bound >= ${minHeight})`,
          nodes,
          activeNodeId: curId
        },
        pseudocodeLine: i === path.length - 1 ? 6 : 2,
        explanation:
          i === path.length - 1
            ? `Reached permutation leaf ${curNode.label} after ${i} comparisons. Since ${fact} leaves require height >= ceil(log₂(${fact})) = ${minHeight}, lower bound is Ω(n log n).`
            : `Adversary forces comparison "${curNode.label}" (${curNode.sublabel}).`,
        variables: { n, "n!": fact, "ceil(log2(n!))": minHeight, depth: i, node: curNode.label },
        stats: { comparisonsAlongPath: i, minWorstCaseBound: minHeight }
      });
    }

    return rec.finalize(
      { n, permutations: fact, lowerBoundComparisons: minHeight },
      {
        passed: Math.pow(2, minHeight) >= fact,
        details: `Verified: 2^${minHeight} = ${Math.pow(2, minHeight)} >= ${n}! = ${fact}, proving Ω(n log n) comparison bound.`
      }
    );
  }
};

export default adversaryLowerBoundPlugin;
