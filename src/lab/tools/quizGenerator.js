/**
 * Generates interactive DAA quiz questions directly from the algorithm registry
 * and live algorithm trace steps.
 */

import { ALGORITHM_CATALOG, getPluginById } from "../registry/algorithmRegistry";

export const generateQuizQuestions = () => {
  const qs = [];

  // 1. Live Kruskal next-edge question generated directly from Kruskal plugin
  const kruskal = getPluginById("kruskal");
  if (kruskal) {
    const out = kruskal.run(kruskal.meta.presets[0].input);
    const acceptSteps = out.steps.filter(s => s.type === "accept");
    const firstAccepted = acceptSteps[0]?.variables?.edge || "C-F";
    const thirdRejected = out.steps.find(s => s.type === "reject")?.variables?.edge || "B-F";
    qs.push({
      id: "q-kruskal-first",
      topic: "Unit IV: Greedy (Kruskal's MST)",
      prompt: "In Kruskal's MST on the 6-vertex weighted graph preset, which edge is accepted FIRST?",
      options: [firstAccepted, "A-B (weight 4)", "E-F (weight 7)", "B-C (weight 6)"],
      correctIndex: 0,
      explanation: `Kruskal sorts all edges ascending by weight and picks the lightest acyclic edge first: ${firstAccepted} (weight 1).`
    });
    qs.push({
      id: "q-kruskal-reject",
      topic: "Unit IV: Union-Find Cycle Detection",
      prompt: "Why does Kruskal's algorithm reject an edge (u, v) even if its weight is next smallest?",
      options: [
        `Find(u) === Find(v), meaning adding it creates a cycle (e.g., ${thirdRejected})`,
        "Because Kruskal stops after checking V edges",
        "Because directed edges cannot enter a spanning tree",
        "Because Union-Find rank exceeded log V"
      ],
      correctIndex: 0,
      explanation: "If Find(u) == Find(v), u and v already belong to the same connected component, so adding (u, v) forms a cycle."
    });
  }

  // 2. DP Table dependency question from LCS
  const lcs = getPluginById("lcs");
  if (lcs) {
    qs.push({
      id: "q-lcs-cell",
      topic: "Unit III: Dynamic Programming (LCS)",
      prompt: "When filling LCS table cell dp[i][j], if X[i-1] === Y[j-1], which predecessor cell is used?",
      options: [
        "Diagonal predecessor dp[i-1][j-1] + 1",
        "max(dp[i-1][j], dp[i][j-1])",
        "dp[0][0] + 1",
        "dp[i][j-1] + dp[i-1][j]"
      ],
      correctIndex: 0,
      explanation: "A matching character extends the optimal common subsequence of prefixes X[0..i-2] and Y[0..j-2] diagonally: 1 + dp[i-1][j-1]."
    });
  }

  // 3. Strategy choice question
  qs.push({
    id: "q-strategy-coin",
    topic: "Unit IV vs Unit III: Greedy vs DP",
    prompt: "Given non-canonical coin denominations [1, 3, 4] and target amount 6, which strategy guarantees the minimum number of coins?",
    options: [
      "Dynamic Programming (picks 3 + 3 = 2 coins)",
      "Greedy largest-coin-first (picks 4 + 1 + 1 = 3 coins)",
      "Binary Search",
      "Topological Sort"
    ],
    correctIndex: 0,
    explanation: "Greedy traps at 4 + 1 + 1 (3 coins), whereas Dynamic Programming explores optimal subproblems to find 3 + 3 (2 coins)."
  });

  // 4. Master Theorem question
  qs.push({
    id: "q-master-karatsuba",
    topic: "Unit II: Master Theorem",
    prompt: "What is the tight asymptotic bound for Karatsuba Multiplication's recurrence T(n) = 3T(n/2) + Θ(n)?",
    options: [
      "Θ(n^(log₂ 3)) ≈ Θ(n^1.585) — Case 1",
      "Θ(n log n) — Case 2",
      "Θ(n²) — Case 3",
      "Θ(2^n)"
    ],
    correctIndex: 0,
    explanation: "With a = 3, b = 2, n^(log_2 3) ≈ n^1.585 dominates f(n) = n, giving Case 1: Θ(n^1.585)."
  });

  // 5. Network Flow Max-Flow Min-Cut question
  qs.push({
    id: "q-flow-mincut",
    topic: "Unit V: Network Flow",
    prompt: "After Edmonds-Karp terminates with no augmenting path in the residual graph G_f, what equals the maximum s-t flow?",
    options: [
      "Capacity of edges crossing from S-reachable vertices to T-unreachable vertices",
      "Sum of all backward residual edges",
      "Number of BFS iterations",
      "Minimum edge weight in the graph"
    ],
    correctIndex: 0,
    explanation: "By the Max-Flow Min-Cut Theorem, the capacity of the s-t cut (S, T) defined by residual reachability from S equals the maximum flow."
  });

  // 6. NP-Completeness Reduction question
  qs.push({
    id: "q-np-reduction",
    topic: "Unit VI: NP-Completeness",
    prompt: "In the polynomial reduction from Hamiltonian Cycle (G) to Decision TSP (K = |V|), what edge weights are assigned in the complete graph?",
    options: [
      "Weight 1 for edges in G, and weight 2 for non-edges",
      "Weight 0 for all edges",
      "Negative weights for non-edges",
      "Random Euclidean weights"
    ],
    correctIndex: 0,
    explanation: "Any tour using only original edges in G costs exactly |V| * 1 = |V|, while any tour using a non-edge costs >= |V| + 1 > K."
  });

  // 7. Dynamic registry complexity question
  const mergeEntry = ALGORITHM_CATALOG.find(a => a.id === "merge-sort");
  if (mergeEntry && mergeEntry.plugin) {
    qs.push({
      id: "q-merge-space",
      topic: "Unit II: Divide & Conquer",
      prompt: `What is the worst-case time complexity of ${mergeEntry.name}?`,
      options: [
        mergeEntry.plugin.meta.complexity.worst,
        "O(n²)",
        "O(n)",
        "O(log n)"
      ],
      correctIndex: 0,
      explanation: `Merge Sort always splits evenly and merges linearly: T(n) = 2T(n/2) + Θ(n) = ${mergeEntry.plugin.meta.complexity.worst}.`
    });
  }

  return qs;
};
