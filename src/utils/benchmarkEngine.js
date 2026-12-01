import { distance, pathCost } from "../solvers/cost";

/**
 * Fast synchronous solver algorithms used for benchmarking performance metrics
 * on identical point sets.
 */

// MST Lower Bound via Prim's
export const computeMSTWeight = points => {
  const n = points.length;
  if (n <= 1) return 0;
  const inMST = new Array(n).fill(false);
  const minEdge = new Array(n).fill(Infinity);
  minEdge[0] = 0;
  let totalWeight = 0;

  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!inMST[v] && (u === -1 || minEdge[v] < minEdge[u])) {
        u = v;
      }
    }
    if (u === -1 || minEdge[u] === Infinity) break;
    inMST[u] = true;
    totalWeight += minEdge[u];

    for (let v = 0; v < n; v++) {
      if (!inMST[v]) {
        const d = distance(points[u], points[v]);
        if (d < minEdge[v]) {
          minEdge[v] = d;
        }
      }
    }
  }
  return totalWeight;
};

// Nearest Neighbor Benchmark
export const runNearestNeighbor = points => {
  const pts = [...points];
  const path = [pts.shift()];
  while (pts.length > 0) {
    let bestIdx = 0;
    let minDist = Infinity;
    const last = path[path.length - 1];
    for (let i = 0; i < pts.length; i++) {
      const d = distance(last, pts[i]);
      if (d < minDist) {
        minDist = d;
        bestIdx = i;
      }
    }
    path.push(pts.splice(bestIdx, 1)[0]);
  }
  path.push(path[0]);
  return { path, cost: pathCost(path) };
};

// MST 2-Approximation Benchmark
export const runMSTApproximation = points => {
  const n = points.length;
  if (n <= 2) {
    const p = n === 2 ? [points[0], points[1], points[0]] : [...points];
    return { path: p, cost: pathCost(p) };
  }
  const inMST = new Array(n).fill(false);
  const minEdge = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);
  minEdge[0] = 0;

  for (let step = 0; step < n; step++) {
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!inMST[v] && (u === -1 || minEdge[v] < minEdge[u])) {
        u = v;
      }
    }
    if (u === -1 || minEdge[u] === Infinity) break;
    inMST[u] = true;
    for (let v = 0; v < n; v++) {
      if (!inMST[v]) {
        const d = distance(points[u], points[v]);
        if (d < minEdge[v]) {
          minEdge[v] = d;
          parent[v] = u;
        }
      }
    }
  }

  const adj = Array.from({ length: n }, () => []);
  for (let i = 1; i < n; i++) {
    if (parent[i] !== -1) {
      adj[parent[i]].push(i);
      adj[i].push(parent[i]);
    }
  }

  const visited = new Array(n).fill(false);
  const tour = [];
  const dfs = u => {
    visited[u] = true;
    tour.push(points[u]);
    for (const v of adj[u]) {
      if (!visited[v]) dfs(v);
    }
  };
  dfs(0);
  tour.push(points[0]);
  return { path: tour, cost: pathCost(tour) };
};

// 2-Opt Inversion Benchmark
export const run2OptInversion = points => {
  let path = [...points, points[0]];
  let improved = true;
  let iterations = 0;
  const maxIterations = 300;

  while (improved && iterations < maxIterations) {
    improved = false;
    iterations++;
    for (let i = 1; i < path.length - 2; i++) {
      for (let j = i + 1; j < path.length - 1; j++) {
        const dCurrent = distance(path[i - 1], path[i]) + distance(path[j], path[j + 1]);
        const dNew = distance(path[i - 1], path[j]) + distance(path[i], path[j + 1]);
        if (dNew < dCurrent - 1e-6) {
          const reversedSegment = path.slice(i, j + 1).reverse();
          path = [...path.slice(0, i), ...reversedSegment, ...path.slice(j + 1)];
          improved = true;
          break;
        }
      }
      if (improved) break;
    }
  }
  return { path, cost: pathCost(path) };
};

// Simulated Annealing Benchmark
export const runSimulatedAnnealing = points => {
  let current = [...points, points[0]];
  let currentCost = pathCost(current);
  let best = [...current];
  let bestCost = currentCost;

  let temp = 1000.0;
  const coolingRate = 0.98;
  const minTemp = 1.0;

  while (temp > minTemp) {
    for (let i = 0; i < 30; i++) {
      const idx1 = 1 + Math.floor(Math.random() * (points.length - 1));
      const idx2 = 1 + Math.floor(Math.random() * (points.length - 1));
      if (idx1 === idx2) continue;

      const [start, end] = idx1 < idx2 ? [idx1, idx2] : [idx2, idx1];
      const candidate = [
        ...current.slice(0, start),
        ...current.slice(start, end + 1).reverse(),
        ...current.slice(end + 1)
      ];
      const candCost = pathCost(candidate);
      const delta = candCost - currentCost;

      if (delta < 0 || Math.exp(-delta / temp) > Math.random()) {
        current = candidate;
        currentCost = candCost;
        if (candCost < bestCost) {
          best = [...candidate];
          bestCost = candCost;
        }
      }
    }
    temp *= coolingRate;
  }
  return { path: best, cost: bestCost };
};

// Ant Colony Optimization Benchmark
export const runAntColony = points => {
  const n = points.length;
  if (n <= 2) {
    const p = n === 2 ? [points[0], points[1], points[0]] : [...points];
    return { path: p, cost: pathCost(p) };
  }
  const dist = Array.from({ length: n }, () => new Float64Array(n));
  const eta = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const d = i === j ? 0 : distance(points[i], points[j]);
      dist[i][j] = d;
      eta[i][j] = d > 0 ? 1 / d : 1;
    }
  }

  const alpha = 1.0;
  const beta = 2.0;
  const rho = 0.2;
  const Q = 100.0;
  const numAnts = Math.min(Math.max(8, n), 20);
  const maxIter = 25;
  const tau = Array.from({ length: n }, () => new Float64Array(n).fill(1.0));

  let globalBestTour = null;
  let globalBestCost = Infinity;

  for (let iter = 0; iter < maxIter; iter++) {
    let iterBestTour = null;
    let iterBestCost = Infinity;

    for (let k = 0; k < numAnts; k++) {
      const visited = new Uint8Array(n);
      const start = Math.floor(Math.random() * n);
      const tour = [start];
      visited[start] = 1;
      let curr = start;

      for (let step = 1; step < n; step++) {
        let probSum = 0;
        const probs = [];
        for (let next = 0; next < n; next++) {
          if (!visited[next]) {
            const p = Math.pow(tau[curr][next], alpha) * Math.pow(eta[curr][next], beta);
            probs.push({ node: next, weight: p });
            probSum += p;
          }
        }
        let selected = -1;
        if (probSum > 0) {
          let r = Math.random() * probSum;
          for (let p of probs) {
            r -= p.weight;
            if (r <= 0) {
              selected = p.node;
              break;
            }
          }
        }
        if (selected === -1) selected = probs[probs.length - 1].node;
        tour.push(selected);
        visited[selected] = 1;
        curr = selected;
      }
      tour.push(tour[0]);

      let cost = 0;
      for (let i = 0; i < n; i++) cost += dist[tour[i]][tour[i + 1]];
      if (cost < iterBestCost) {
        iterBestCost = cost;
        iterBestTour = tour;
      }
    }

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        tau[i][j] *= (1.0 - rho);
        if (tau[i][j] < 0.01) tau[i][j] = 0.01;
      }
    }
    const deposit = Q / iterBestCost;
    for (let i = 0; i < n; i++) {
      const u = iterBestTour[i];
      const v = iterBestTour[i + 1];
      tau[u][v] += deposit;
      tau[v][u] += deposit;
    }

    if (iterBestCost < globalBestCost) {
      globalBestCost = iterBestCost;
      globalBestTour = iterBestTour.map(idx => points[idx]);
    }
  }

  return { path: globalBestTour, cost: globalBestCost };
};

// Held-Karp Dynamic Programming Benchmark (exact for n <= 16)
export const runHeldKarpDP = points => {
  const n = points.length;
  if (n <= 2) {
    const p = n === 2 ? [points[0], points[1], points[0]] : [...points];
    return { path: p, cost: pathCost(p) };
  }
  const activeN = Math.min(n, 16);
  const activePoints = points.slice(0, activeN);
  const dist = Array.from({ length: activeN }, () => new Float64Array(activeN));
  for (let i = 0; i < activeN; i++) {
    for (let j = 0; j < activeN; j++) {
      dist[i][j] = i === j ? 0 : distance(activePoints[i], activePoints[j]);
    }
  }

  const numSubsets = 1 << activeN;
  const memo = new Map();
  const parent = new Map();
  const getKey = (mask, u) => (mask * activeN) + u;

  for (let i = 1; i < activeN; i++) {
    const mask = (1 << 0) | (1 << i);
    memo.set(getKey(mask, i), dist[0][i]);
    parent.set(getKey(mask, i), 0);
  }

  for (let size = 3; size <= activeN; size++) {
    for (let mask = 1; mask < numSubsets; mask += 2) {
      let count = 0;
      for (let b = 0; b < activeN; b++) {
        if ((mask & (1 << b)) !== 0) count++;
      }
      if (count !== size) continue;

      for (let u = 1; u < activeN; u++) {
        if ((mask & (1 << u)) === 0) continue;
        const prevMask = mask ^ (1 << u);
        let minPrevCost = Infinity;
        let bestPrev = -1;

        for (let v = 0; v < activeN; v++) {
          if (v === u || (prevMask & (1 << v)) === 0) continue;
          const prevCost = memo.get(getKey(prevMask, v));
          if (prevCost !== undefined) {
            const total = prevCost + dist[v][u];
            if (total < minPrevCost) {
              minPrevCost = total;
              bestPrev = v;
            }
          }
        }
        if (bestPrev !== -1) {
          memo.set(getKey(mask, u), minPrevCost);
          parent.set(getKey(mask, u), bestPrev);
        }
      }
    }
  }

  const fullMask = (1 << activeN) - 1;
  let optCost = Infinity;
  let optLast = -1;
  for (let u = 1; u < activeN; u++) {
    const subCost = memo.get(getKey(fullMask, u));
    if (subCost !== undefined) {
      const tourCost = subCost + dist[u][0];
      if (tourCost < optCost) {
        optCost = tourCost;
        optLast = u;
      }
    }
  }

  const tour = [activePoints[optLast]];
  let currMask = fullMask;
  let curr = optLast;
  while (curr !== 0) {
    const p = parent.get(getKey(currMask, curr));
    if (p === undefined) break;
    currMask ^= (1 << curr);
    curr = p;
    tour.unshift(activePoints[curr]);
  }
  tour.push(activePoints[0]);

  if (n > activeN) {
    tour.pop();
    for (let i = activeN; i < n; i++) tour.push(points[i]);
    tour.push(points[0]);
    optCost = pathCost(tour);
  }

  return { path: tour, cost: optCost };
};

// Branch and Bound (Pruning metric check)
export const runBranchAndBound = points => {
  const n = points.length;
  const activeN = Math.min(n, 12);
  const activePts = points.slice(0, activeN);
  let bestPath = null;
  let bestCost = Infinity;
  let statesExplored = 0;
  let branchesPruned = 0;

  const search = (currentPath, visited, currentCost) => {
    statesExplored++;
    if (currentCost >= bestCost) {
      branchesPruned++;
      return;
    }
    if (currentPath.length === activeN) {
      const totalCost = currentCost + distance(currentPath[currentPath.length - 1], currentPath[0]);
      if (totalCost < bestCost) {
        bestCost = totalCost;
        bestPath = [...currentPath, currentPath[0]];
      }
      return;
    }

    for (let i = 0; i < activeN; i++) {
      if (!visited[i]) {
        visited[i] = true;
        const nextPt = activePts[i];
        const stepCost = distance(currentPath[currentPath.length - 1], nextPt);
        search([...currentPath, nextPt], visited, currentCost + stepCost);
        visited[i] = false;
      }
    }
  };

  const visited = new Array(activeN).fill(false);
  visited[0] = true;
  search([activePts[0]], visited, 0);

  return { path: bestPath || activePts, cost: bestCost, statesExplored, branchesPruned };
};

export const ALGORITHM_REGISTRY = [
  {
    key: "nearestNeighbor",
    name: "Nearest Neighbor",
    category: "Greedy Heuristic",
    complexity: "O(V²)",
    spaceComplexity: "O(V)",
    description: "Repeatedly visits closest unvisited city.",
    runner: runNearestNeighbor,
    canRun: n => true
  },
  {
    key: "mstApproximation",
    name: "MST 2-Approximation",
    category: "Approximation (Factor 2)",
    complexity: "O(V²)",
    spaceComplexity: "O(V)",
    description: "Builds MST and walks with preorder shortcuts. Guaranteed <= 2 * OPT.",
    runner: runMSTApproximation,
    canRun: n => true
  },
  {
    key: "twoOpt",
    name: "2-Opt Local Search",
    category: "Heuristic Improvement",
    complexity: "O(V² per pass)",
    spaceComplexity: "O(V)",
    description: "Eliminates crossing edges by iteratively reversing subsegments.",
    runner: run2OptInversion,
    canRun: n => true
  },
  {
    key: "simulatedAnnealing",
    name: "Simulated Annealing",
    category: "Probabilistic Metaheuristic",
    complexity: "O(k · V)",
    spaceComplexity: "O(V)",
    description: "Accepts worse solutions with decreasing probability to escape local minima.",
    runner: runSimulatedAnnealing,
    canRun: n => true
  },
  {
    key: "antColony",
    name: "Ant Colony Optimization",
    category: "Swarm Intelligence",
    complexity: "O(I · m · V²)",
    spaceComplexity: "O(V²)",
    description: "Simulates foraging ants depositing pheromone trails on good edges.",
    runner: runAntColony,
    canRun: n => true
  },
  {
    key: "heldKarp",
    name: "Held-Karp Dynamic Programming",
    category: "Exact (Dynamic Programming)",
    complexity: "O(V² · 2^V)",
    spaceComplexity: "O(V · 2^V)",
    description: "Classic exact algorithm using subset memoization. Optimal solution.",
    runner: runHeldKarpDP,
    canRun: n => n <= 16
  },
  {
    key: "branchAndBound",
    name: "Branch & Bound (Cost)",
    category: "Exact (State Space Tree)",
    complexity: "O(V!) worst-case",
    spaceComplexity: "O(V)",
    description: "Prunes branches when partial tour exceeds current best upper bound.",
    runner: runBranchAndBound,
    canRun: n => n <= 12
  }
];
