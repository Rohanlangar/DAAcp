/**
 * Pseudocode definitions for each algorithm, keyed by solverKey.
 * Each entry has:
 *   - title: Display name
 *   - lines: Array of { text, indent } representing pseudocode lines
 *
 * Workers send SET_SOLVER_STEP with line index to highlight during execution.
 */

const PSEUDOCODE = {
  nearestNeighbor: {
    title: "Nearest Neighbor",
    lines: [
      { text: "function NearestNeighbor(cities):", indent: 0 },
      { text: "  path = [cities[0]]", indent: 1 },
      { text: "  unvisited = cities[1..n]", indent: 1 },
      { text: "  while unvisited is not empty:", indent: 1 },
      { text: "    current = last city in path", indent: 2 },
      { text: "    nearest = closest city in unvisited", indent: 2 },
      { text: "    path.append(nearest)", indent: 2 },
      { text: "    remove nearest from unvisited", indent: 2 },
      { text: "  path.append(path[0])  // return home", indent: 1 },
      { text: "  return path", indent: 1 }
    ]
  },

  convexHull: {
    title: "Convex Hull Insertion",
    lines: [
      { text: "function ConvexHull(cities):", indent: 0 },
      { text: "  hull = computeConvexHull(cities)", indent: 1 },
      { text: "  remaining = cities not on hull", indent: 1 },
      { text: "  while remaining is not empty:", indent: 1 },
      { text: "    for each city c in remaining:", indent: 2 },
      { text: "      find edge (i,j) in hull minimizing", indent: 2 },
      { text: "        dist(i,c) + dist(c,j) - dist(i,j)", indent: 3 },
      { text: "    insert best city into hull", indent: 2 },
      { text: "  return hull as tour", indent: 1 }
    ]
  },

  mstApproximation: {
    title: "MST 2-Approximation",
    lines: [
      { text: "function MST_Approx(cities):", indent: 0 },
      { text: "  // Step 1: Build MST (Prim's)", indent: 1 },
      { text: "  mst = Prim(cities)", indent: 1 },
      { text: "  for each vertex u not in MST:", indent: 2 },
      { text: "    find min edge to MST, add u", indent: 2 },
      { text: "  // Step 2: DFS preorder walk", indent: 1 },
      { text: "  tour = DFS_Preorder(mst, root=0)", indent: 1 },
      { text: "  // Step 3: Shortcut visited nodes", indent: 1 },
      { text: "  remove duplicates from tour", indent: 1 },
      { text: "  tour.append(tour[0])", indent: 1 },
      { text: "  return tour  // cost <= 2 * OPT", indent: 1 }
    ]
  },

  heldKarp: {
    title: "Held-Karp (Dynamic Programming)",
    lines: [
      { text: "function HeldKarp(cities):", indent: 0 },
      { text: "  n = |cities|", indent: 1 },
      { text: "  dp[S][i] = min cost path visiting set S", indent: 1 },
      { text: "             ending at city i", indent: 1 },
      { text: "  // Base: dp[{0,i}][i] = dist(0, i)", indent: 1 },
      { text: "  for each subset S of size 2..n:", indent: 1 },
      { text: "    for each city i in S:", indent: 2 },
      { text: "      for each city j in S, j != i:", indent: 3 },
      { text: "        dp[S][i] = min(dp[S\\{i}][j]", indent: 3 },
      { text: "                       + dist(j, i))", indent: 4 },
      { text: "  return min(dp[all][i] + dist(i, 0))", indent: 1 }
    ]
  },

  branchAndBoundOnCost: {
    title: "Branch & Bound (Cost)",
    lines: [
      { text: "function BranchAndBound(cities):", indent: 0 },
      { text: "  bestCost = Infinity", indent: 1 },
      { text: "  queue = [initial partial tour]", indent: 1 },
      { text: "  while queue is not empty:", indent: 1 },
      { text: "    node = dequeue()", indent: 2 },
      { text: "    if node.cost >= bestCost:", indent: 2 },
      { text: "      PRUNE  // bound exceeded", indent: 3 },
      { text: "    if node is complete tour:", indent: 2 },
      { text: "      bestCost = node.cost", indent: 3 },
      { text: "      bestTour = node.path", indent: 3 },
      { text: "    else:", indent: 2 },
      { text: "      branch on unvisited cities", indent: 3 },
      { text: "  return bestTour", indent: 1 }
    ]
  },

  twoOptInversion: {
    title: "2-Opt Local Search",
    lines: [
      { text: "function TwoOpt(tour):", indent: 0 },
      { text: "  improved = true", indent: 1 },
      { text: "  while improved:", indent: 1 },
      { text: "    improved = false", indent: 2 },
      { text: "    for i = 0 to n-2:", indent: 2 },
      { text: "      for j = i+2 to n:", indent: 3 },
      { text: "        delta = dist(i,j) + dist(i+1,j+1)", indent: 3 },
      { text: "              - dist(i,i+1) - dist(j,j+1)", indent: 4 },
      { text: "        if delta < 0:", indent: 3 },
      { text: "          reverse tour[i+1..j]", indent: 4 },
      { text: "          improved = true", indent: 4 },
      { text: "  return tour", indent: 1 }
    ]
  },

  simulatedAnnealing: {
    title: "Simulated Annealing",
    lines: [
      { text: "function SA(cities):", indent: 0 },
      { text: "  tour = initial_tour(cities)", indent: 1 },
      { text: "  T = T_initial", indent: 1 },
      { text: "  while T > T_min:", indent: 1 },
      { text: "    neighbor = random_swap(tour)", indent: 2 },
      { text: "    delta = cost(neighbor) - cost(tour)", indent: 2 },
      { text: "    if delta < 0:", indent: 2 },
      { text: "      tour = neighbor  // accept better", indent: 3 },
      { text: "    else if random() < exp(-delta/T):", indent: 2 },
      { text: "      tour = neighbor  // accept worse", indent: 3 },
      { text: "    T = T * cooling_rate", indent: 2 },
      { text: "  return tour", indent: 1 }
    ]
  },

  antColony: {
    title: "Ant Colony Optimization",
    lines: [
      { text: "function ACO(cities):", indent: 0 },
      { text: "  initialize pheromone matrix tau", indent: 1 },
      { text: "  for each iteration:", indent: 1 },
      { text: "    for each ant k:", indent: 2 },
      { text: "      tour_k = constructTour(tau)", indent: 2 },
      { text: "      // choose next city by probability:", indent: 3 },
      { text: "      //   p(j) ~ tau[i][j]^a * eta[i][j]^b", indent: 3 },
      { text: "    bestAnt = ant with shortest tour", indent: 2 },
      { text: "    evaporate: tau *= (1 - rho)", indent: 2 },
      { text: "    deposit: tau[bestEdges] += Q/cost", indent: 2 },
      { text: "  return globalBestTour", indent: 1 }
    ]
  },

  furthestInsertion: {
    title: "Furthest Insertion",
    lines: [
      { text: "function FurthestInsertion(cities):", indent: 0 },
      { text: "  tour = [two furthest cities]", indent: 1 },
      { text: "  while unvisited not empty:", indent: 1 },
      { text: "    find city c furthest from tour", indent: 2 },
      { text: "    find edge (i,j) in tour where", indent: 2 },
      { text: "      insertion cost is minimum", indent: 3 },
      { text: "    insert c between i and j", indent: 2 },
      { text: "  return tour", indent: 1 }
    ]
  },

  depthFirstSearch: {
    title: "Depth-First Search (Brute Force)",
    lines: [
      { text: "function DFS(cities):", indent: 0 },
      { text: "  bestCost = Infinity", indent: 1 },
      { text: "  function explore(path, remaining):", indent: 1 },
      { text: "    if remaining is empty:", indent: 2 },
      { text: "      cost = pathCost(path + start)", indent: 3 },
      { text: "      if cost < bestCost:", indent: 3 },
      { text: "        bestCost = cost; bestPath = path", indent: 4 },
      { text: "    for each city in remaining:", indent: 2 },
      { text: "      explore(path + city, rest)", indent: 3 },
      { text: "  explore([start], others)", indent: 1 },
      { text: "  return bestPath", indent: 1 }
    ]
  },

  random: {
    title: "Random Search",
    lines: [
      { text: "function RandomSearch(cities):", indent: 0 },
      { text: "  bestCost = Infinity", indent: 1 },
      { text: "  repeat many times:", indent: 1 },
      { text: "    tour = random_permutation(cities)", indent: 2 },
      { text: "    cost = pathCost(tour)", indent: 2 },
      { text: "    if cost < bestCost:", indent: 2 },
      { text: "      bestCost = cost", indent: 3 },
      { text: "      bestTour = tour", indent: 3 },
      { text: "  return bestTour", indent: 1 }
    ]
  }
};

export default PSEUDOCODE;
