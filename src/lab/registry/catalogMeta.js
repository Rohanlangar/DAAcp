/**
 * Shared CommonJS metadata catalog for both Gatsby Node (`gatsby-node.js`)
 * and React (`algorithmRegistry.js`) — single source of truth for syllabus units,
 * algorithm entries, routes, and tools.
 */

const SYLLABUS_UNITS = [
  {
    id: "unit1",
    code: "Unit I",
    title: "Unit I: Basics & Analysis",
    shortTitle: "Basics & Analysis",
    description: "Searching, elementary sorting, BFS/DFS, topological sort, asymptotics, invariants, and lower bounds.",
    accent: "#29b6f6"
  },
  {
    id: "unit2",
    code: "Unit II",
    title: "Unit II: Divide & Conquer",
    shortTitle: "Divide & Conquer",
    description: "Merge Sort, Quick Sort, Order Statistics, Closest Pair, Karatsuba, GCD, Enumeration, Hanoi & Master Theorem.",
    accent: "#ab47bc"
  },
  {
    id: "unit3",
    code: "Unit III",
    title: "Unit III: Dynamic Programming",
    shortTitle: "Dynamic Programming",
    description: "Memoization vs tabulation, Matrix Chain, Coin Change, Held-Karp TSP, OBST, Floyd-Warshall, LIS & LCS.",
    accent: "#66bb6a"
  },
  {
    id: "unit4",
    code: "Unit IV",
    title: "Unit IV: Greedy & Backtracking",
    shortTitle: "Greedy & Backtracking",
    description: "Kruskal, Prim, Dijkstra, Fractional Knapsack, Scheduling, Huffman, N-Queens, Coloring, Sudoku & Subset Sum.",
    accent: "#ffa726"
  },
  {
    id: "unit5",
    code: "Unit V",
    title: "Unit V: Network Flow",
    shortTitle: "Network Flow",
    description: "Ford-Fulkerson, Edmonds-Karp, Max-Flow Min-Cut theorem, residual graphs & Bipartite Matching.",
    accent: "#26a69a"
  },
  {
    id: "unit6",
    code: "Unit VI",
    title: "Unit VI: NP-Completeness",
    shortTitle: "NP-Completeness",
    description: "SAT, 3-CNF, Circuit-SAT, Poly Verifiers, Clique, Vertex Cover, Reductions, P/NP map, Cook-Levin & ILP.",
    accent: "#ef5350"
  }
];

const LAB_TOOLS = [
  { id: "master-theorem", name: "Master Theorem Calculator", route: "/lab/tools/master-theorem", implemented: true },
  { id: "complexity-fitter", name: "Empirical Complexity Fitter", route: "/lab/tools/complexity-fitter", implemented: true },
  { id: "strategy-advisor", name: "Strategy Advisor", route: "/lab/tools/strategy-advisor", implemented: true },
  { id: "quiz", name: "Quiz Mode", route: "/lab/tools/quiz", implemented: true }
];

const CATALOG_META = [
  // Unit I: Basics & Analysis
  { id: "linear-search", name: "Linear Search", unit: "unit1", strategy: "Iterative", route: "/lab/unit1/linear-search", implemented: true },
  { id: "binary-search", name: "Binary Search", unit: "unit1", strategy: "Decrease & Conquer", route: "/lab/unit1/binary-search", implemented: true },
  { id: "insertion-sort", name: "Insertion Sort", unit: "unit1", strategy: "Iterative", route: "/lab/unit1/insertion-sort", implemented: true },
  { id: "selection-sort", name: "Selection Sort", unit: "unit1", strategy: "Iterative", route: "/lab/unit1/selection-sort", implemented: true },
  { id: "bubble-sort", name: "Bubble Sort", unit: "unit1", strategy: "Iterative", route: "/lab/unit1/bubble-sort", implemented: true },
  { id: "bfs", name: "Breadth-First Search (BFS)", unit: "unit1", strategy: "Graph Traversal", route: "/lab/unit1/bfs", implemented: true },
  { id: "dfs", name: "Depth-First Search (DFS)", unit: "unit1", strategy: "Graph Traversal", route: "/lab/unit1/dfs", implemented: true },
  { id: "topological-sort", name: "Topological Sort (DFS & Kahn)", unit: "unit1", strategy: "Graph Traversal", route: "/lab/unit1/topological-sort", implemented: true },
  { id: "asymptotic-notation", name: "Asymptotic Notation Visualizer", unit: "unit1", strategy: "Interactive Explainer", route: "/lab/unit1/asymptotic-notation", implemented: true },
  { id: "case-runner", name: "Best / Average / Worst Case Runner", unit: "unit1", strategy: "Interactive Explainer", route: "/lab/unit1/case-runner", implemented: true },
  { id: "recursive-vs-iterative", name: "Recursive vs Non-Recursive Analysis", unit: "unit1", strategy: "Interactive Explainer", route: "/lab/unit1/recursive-vs-iterative", implemented: true },
  { id: "adversary-lower-bound", name: "Adversary Lower Bound", unit: "unit1", strategy: "Interactive Explainer", route: "/lab/unit1/adversary-lower-bound", implemented: true },
  { id: "loop-invariant", name: "Correctness & Loop Invariant", unit: "unit1", strategy: "Interactive Explainer", route: "/lab/unit1/loop-invariant", implemented: true },

  // Unit II: Divide & Conquer
  { id: "merge-sort", name: "Merge Sort", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/merge-sort", implemented: true },
  { id: "quick-sort", name: "Quick Sort", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/quick-sort", implemented: true },
  { id: "randomized-quicksort-analysis", name: "Randomized Quick Sort Analysis", unit: "unit2", strategy: "Randomized D&C", route: "/lab/dc/randomized-quicksort-analysis", implemented: true },
  { id: "counting-inversions", name: "Counting Inversions", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/counting-inversions", implemented: true },
  { id: "majority-element", name: "Majority Element (D&C & Randomized)", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/majority-element", implemented: true },
  { id: "order-statistics", name: "Order Statistics (Select & MoM5)", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/order-statistics", implemented: true },
  { id: "closest-pair", name: "Closest Pair of Points", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/closest-pair", implemented: true },
  { id: "euclid-gcd", name: "Euclid's GCD & Extended GCD", unit: "unit2", strategy: "Decrease & Conquer", route: "/lab/dc/euclid-gcd", implemented: true },
  { id: "karatsuba", name: "Karatsuba Multiplication", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/karatsuba", implemented: true },
  { id: "fast-mod-exp", name: "Fast Modular Exponentiation", unit: "unit2", strategy: "Divide & Conquer", route: "/lab/dc/fast-mod-exp", implemented: true },
  { id: "recursive-enumeration", name: "Recursive Enumeration (Subsets/Perm/Comb)", unit: "unit2", strategy: "Recursion", route: "/lab/dc/recursive-enumeration", implemented: true },
  { id: "josephus", name: "Josephus Problem", unit: "unit2", strategy: "Recursion", route: "/lab/dc/josephus", implemented: true },
  { id: "tower-of-hanoi", name: "Tower of Hanoi", unit: "unit2", strategy: "Recursion", route: "/lab/dc/tower-of-hanoi", implemented: true },

  // Unit III: Dynamic Programming
  { id: "fibonacci-dp", name: "Fibonacci (Naive vs Memo vs Tab)", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/fibonacci", implemented: true },
  { id: "binomial-coefficients", name: "Binomial Coefficients (Pascal)", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/binomial-coefficients", implemented: true },
  { id: "matrix-chain", name: "Matrix Chain Multiplication", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/matrix-chain", implemented: true },
  { id: "coin-change", name: "Coin Change (Min & Ways)", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/coin-change", implemented: true },
  { id: "held-karp-dp", name: "TSP: Held-Karp Subset DP", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/held-karp", implemented: true, tspLinked: true },
  { id: "obst", name: "Optimal Binary Search Tree", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/obst", implemented: true },
  { id: "dag-shortest-path", name: "Shortest Paths in a DAG", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/dag-shortest-path", implemented: true },
  { id: "floyd-warshall", name: "Floyd-Warshall (All-Pairs SP)", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/floyd-warshall", implemented: true },
  { id: "lis", name: "Longest Increasing Subsequence", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/lis", implemented: true },
  { id: "lcs", name: "Longest Common Subsequence", unit: "unit3", strategy: "Dynamic Programming", route: "/lab/dp/lcs", implemented: true },
  { id: "tree-independent-set", name: "Largest Independent Set in Trees", unit: "unit3", strategy: "Tree DP", route: "/lab/dp/tree-independent-set", implemented: true },

  // Unit IV: Greedy & Backtracking
  { id: "kruskal", name: "Kruskal's MST", unit: "unit4", strategy: "Greedy", route: "/lab/greedy/kruskal", implemented: true },
  { id: "prim", name: "Prim's MST", unit: "unit4", strategy: "Greedy", route: "/lab/greedy/prim", implemented: true },
  { id: "dijkstra", name: "Dijkstra's Shortest Path", unit: "unit4", strategy: "Greedy", route: "/lab/greedy/dijkstra", implemented: true },
  { id: "fractional-knapsack", name: "Fractional Knapsack", unit: "unit4", strategy: "Greedy", route: "/lab/greedy/fractional-knapsack", implemented: true },
  { id: "activity-selection", name: "Conflict-Free Scheduling", unit: "unit4", strategy: "Greedy", route: "/lab/greedy/activity-selection", implemented: true },
  { id: "huffman-coding", name: "Huffman Coding", unit: "unit4", strategy: "Greedy", route: "/lab/greedy/huffman-coding", implemented: true },
  { id: "greedy-vs-dp", name: "Greedy vs DP Comparison", unit: "unit4", strategy: "Interactive Explainer", route: "/lab/greedy/greedy-vs-dp", implemented: true },
  { id: "n-queens", name: "N-Queens", unit: "unit4", strategy: "Backtracking", route: "/lab/backtracking/n-queens", implemented: true },
  { id: "graph-coloring", name: "Graph Coloring (m-Coloring)", unit: "unit4", strategy: "Backtracking", route: "/lab/backtracking/graph-coloring", implemented: true },
  { id: "hamiltonian-cycle", name: "Hamiltonian Cycle", unit: "unit4", strategy: "Backtracking", route: "/lab/backtracking/hamiltonian-cycle", implemented: true, tspLinked: true },
  { id: "subset-sum", name: "Subset Sum", unit: "unit4", strategy: "Backtracking", route: "/lab/backtracking/subset-sum", implemented: true },
  { id: "sudoku-solver", name: "Sudoku Solver", unit: "unit4", strategy: "Backtracking", route: "/lab/backtracking/sudoku-solver", implemented: true },

  // Unit V: Network Flow
  { id: "ford-fulkerson", name: "Ford-Fulkerson & Edmonds-Karp", unit: "unit5", strategy: "Network Flow", route: "/lab/flow/ford-fulkerson", implemented: true },
  { id: "max-flow-min-cut", name: "Max-Flow Min-Cut", unit: "unit5", strategy: "Network Flow", route: "/lab/flow/max-flow-min-cut", implemented: true },
  { id: "bipartite-matching", name: "Bipartite Matching via Flow", unit: "unit5", strategy: "Network Flow", route: "/lab/flow/bipartite-matching", implemented: true },

  // Unit VI: NP-Completeness
  { id: "sat-checker", name: "SAT Checker", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/sat-checker", implemented: true },
  { id: "three-cnf-sat", name: "3-CNF SAT", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/3-cnf-sat", implemented: true },
  { id: "circuit-sat", name: "Circuit-SAT", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/circuit-sat", implemented: true },
  { id: "poly-verifier", name: "Polynomial-Time Verifier", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/poly-verifier", implemented: true },
  { id: "clique-solver", name: "Clique Solver", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/clique-solver", implemented: true },
  { id: "vertex-cover", name: "Vertex Cover Solver", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/vertex-cover", implemented: true },
  { id: "reduction-visualizer", name: "Reduction Visualizer (3SAT/Clique/VC/HC-TSP)", unit: "unit6", strategy: "NP-Completeness", route: "/lab/np/reduction-visualizer", implemented: true },
  { id: "p-np-diagram", name: "P / NP / coNP / NPC / NP-Hard Map", unit: "unit6", strategy: "Interactive Explainer", route: "/lab/np/p-np-diagram", implemented: true },
  { id: "cook-levin", name: "Cook-Levin Theorem Explainer", unit: "unit6", strategy: "Interactive Explainer", route: "/lab/np/cook-levin", implemented: true },
  { id: "halting-problem", name: "Halting Problem NP-Hardness", unit: "unit6", strategy: "Interactive Explainer", route: "/lab/np/halting-problem", implemented: true },
  { id: "ilp-modeling", name: "ILP Modeling (VC / Knapsack / TSP-MTZ)", unit: "unit6", strategy: "Interactive Explainer", route: "/lab/np/ilp-modeling", implemented: true }
];

module.exports = {
  SYLLABUS_UNITS,
  LAB_TOOLS,
  CATALOG_META
};
