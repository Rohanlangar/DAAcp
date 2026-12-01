/**
 * TSP Syllabus Links Adapter
 * 
 * Maps TSP solver keys to their DAA syllabus units and provides navigation
 * links for cross-referencing between TSP Lab and future DAA Lab pages.
 */

const TSP_SYLLABUS_MAP = {
  heldKarp: {
    badge: "Unit III",
    unitTag: "Dynamic Programming",
    labRoute: "/lab/dp/held-karp", // Future DAA Lab route
    description: "DP with bitmask subsets, O(n² × 2ⁿ) optimal TSP solution"
  },
  depthFirstSearch: {
    badge: "Unit IV",
    unitTag: "Backtracking",
    labRoute: "/lab/backtracking/hamiltonian-cycle",
    description: "Exhaustive backtracking, explores all n! permutations"
  },
  nearestNeighbor: {
    badge: "Unit IV",
    unitTag: "Greedy",
    labRoute: "/lab/greedy/tsp-nearest-neighbor",
    description: "Greedy heuristic, O(n²), locally optimal choices"
  },
  mstApproximation: {
    badge: "Unit IV & VI",
    unitTag: "Approximation",
    labRoute: "/lab/approximation/tsp-mst-2approx",
    description: "2-approximation using MST + triangle inequality"
  },
  branchAndBoundOnCost: {
    badge: "Unit IV",
    unitTag: "Backtracking + Pruning",
    labRoute: "/lab/backtracking/branch-and-bound",
    description: "Backtracking with bound-based pruning for efficiency"
  }
};

/**
 * Get syllabus link information for a TSP algorithm
 * @param {string} solverKey - The solver key (e.g., 'heldKarp')
 * @returns {object|null} Link information or null if not a core algorithm
 */
export function getTspSyllabusLink(solverKey) {
  return TSP_SYLLABUS_MAP[solverKey] || null;
}

/**
 * Check if an algorithm is part of the core syllabus
 * @param {string} solverKey
 * @returns {boolean}
 */
export function isCoreAlgorithm(solverKey) {
  return solverKey in TSP_SYLLABUS_MAP;
}

/**
 * Get all core algorithm keys
 * @returns {string[]}
 */
export function getCoreAlgorithmKeys() {
  return Object.keys(TSP_SYLLABUS_MAP);
}
