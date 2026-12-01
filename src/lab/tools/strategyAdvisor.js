/**
 * Strategy Advisor: recommends algorithmic paradigms based on problem traits
 * and links directly to matching implemented algorithms in the catalog.
 */

export const PROBLEM_TRAITS = [
  {
    id: "divideIndependent",
    label: "Splits into independent subproblems that combine cleanly",
    hint: "No overlapping subproblems; sub-solutions merge cleanly."
  },
  {
    id: "overlappingSubproblems",
    label: "Optimal substructure + overlapping repeated subproblems",
    hint: "Same subproblems recur across branches."
  },
  {
    id: "greedyChoice",
    label: "Local optimal choice extends directly to a global optimum",
    hint: "Satisfies greedy-choice & matroid/cut property without revisiting decisions."
  },
  {
    id: "constraintBacktrack",
    label: "Constraint satisfaction / need all feasible combinations",
    hint: "Explore partial states and prune dead ends immediately."
  },
  {
    id: "flowCapacity",
    label: "Directed network with edge capacities & source-sink conservation",
    hint: "Maximize flow, find min-cut, or bipartite matching."
  },
  {
    id: "npHardExact",
    label: "NP-Hard / NP-Complete decision or optimization problem",
    hint: "No known polynomial exact solver; use reductions, verifiers, DP/B&B or heuristics."
  }
];

export const recommendStrategy = (selectedTraitIds = []) => {
  const set = new Set(selectedTraitIds);

  if (set.has("flowCapacity")) {
    return {
      strategy: "Network Flow (Augmenting Paths)",
      unit: "Unit V: Network Flow",
      reason:
        "Capacity-constrained s-t transport and 1-to-1 matching reduce directly to Residual Graphs & Max-Flow Min-Cut.",
      recommendedRoutes: [
        { name: "Ford-Fulkerson & Edmonds-Karp", route: "/lab/flow/ford-fulkerson" },
        { name: "Max-Flow Min-Cut", route: "/lab/flow/max-flow-min-cut" },
        { name: "Bipartite Matching", route: "/lab/flow/bipartite-matching" }
      ]
    };
  }

  if (set.has("overlappingSubproblems")) {
    return {
      strategy: "Dynamic Programming",
      unit: "Unit III: Dynamic Programming",
      reason:
        "Memoization or bottom-up DP tabulation stores each unique subproblem once instead of exponential recomputation.",
      recommendedRoutes: [
        { name: "Longest Common Subsequence", route: "/lab/dp/lcs" },
        { name: "Matrix Chain Multiplication", route: "/lab/dp/matrix-chain" },
        { name: "Coin Change", route: "/lab/dp/coin-change" },
        { name: "Held-Karp TSP", route: "/lab/dp/held-karp" }
      ]
    };
  }

  if (set.has("greedyChoice")) {
    return {
      strategy: "Greedy Algorithm",
      unit: "Unit IV: Greedy & Backtracking",
      reason:
        "When the greedy-choice property holds, sorting or a priority queue yields fast polynomial solutions in a single pass.",
      recommendedRoutes: [
        { name: "Kruskal's MST", route: "/lab/greedy/kruskal" },
        { name: "Dijkstra's Shortest Path", route: "/lab/greedy/dijkstra" },
        { name: "Huffman Coding", route: "/lab/greedy/huffman-coding" },
        { name: "Greedy vs DP Counterexamples", route: "/lab/greedy/greedy-vs-dp" }
      ]
    };
  }

  if (set.has("constraintBacktrack")) {
    return {
      strategy: "Backtracking (State-Space Search + Pruning)",
      unit: "Unit IV: Greedy & Backtracking",
      reason:
        "Incrementally builds candidate configurations and prunes infeasible branches early using bounding constraints.",
      recommendedRoutes: [
        { name: "N-Queens", route: "/lab/backtracking/n-queens" },
        { name: "Graph Coloring", route: "/lab/backtracking/graph-coloring" },
        { name: "Subset Sum", route: "/lab/backtracking/subset-sum" },
        { name: "Sudoku Solver", route: "/lab/backtracking/sudoku-solver" }
      ]
    };
  }

  if (set.has("npHardExact")) {
    return {
      strategy: "NP-Completeness / Exact Exponential or Heuristics",
      unit: "Unit VI & TSP Lab",
      reason:
        "Classify via polynomial reductions, verify certificates in NP, or apply Branch & Bound / Metaheuristics in TSP Lab.",
      recommendedRoutes: [
        { name: "Reduction Visualizer", route: "/lab/np/reduction-visualizer" },
        { name: "P / NP / NPC Map", route: "/lab/np/p-np-diagram" },
        { name: "TSP Lab (Branch & Bound / Heuristics)", route: "/" }
      ]
    };
  }

  return {
    strategy: "Divide & Conquer",
    unit: "Unit II: Divide & Conquer",
    reason:
      "Split into independent subproblems of size n/b, solve recursively, and merge results cleanly via Master Theorem recurrences.",
    recommendedRoutes: [
      { name: "Merge Sort", route: "/lab/dc/merge-sort" },
      { name: "Quick Sort", route: "/lab/dc/quick-sort" },
      { name: "Closest Pair of Points", route: "/lab/dc/closest-pair" },
      { name: "Karatsuba Multiplication", route: "/lab/dc/karatsuba" }
    ]
  };
};
