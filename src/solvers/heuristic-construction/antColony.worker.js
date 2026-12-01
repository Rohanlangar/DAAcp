/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost, distance } from "../cost";
import {
  EVALUATING_PATH_COLOR,
  EVALUATING_SEGMENT_COLOR
} from "../../constants";

/**
 * Ant Colony Optimization (ACO) for TSP
 * Metaheuristic mimicking the foraging behavior of ant colonies with pheromone trails.
 */
const antColony = async points => {
  const n = points.length;
  if (n <= 2) {
    const fullPath = n === 2 ? [points[0], points[1], points[0]] : [...points];
    const cost = pathCost(fullPath);
    self.setBestPath(fullPath, cost);
    return;
  }

  // Precompute distances and heuristic visibilities (eta = 1 / dist)
  const dist = Array.from({ length: n }, () => new Float64Array(n));
  const eta = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i === j) {
        dist[i][j] = 0;
        eta[i][j] = 0;
      } else {
        const d = distance(points[i], points[j]);
        dist[i][j] = d;
        eta[i][j] = d > 0 ? 1 / d : 1;
      }
    }
  }

  // ACO Hyperparameters
  const alpha = 1.0; // Pheromone importance
  const beta = 2.5;  // Heuristic visibility importance
  const rho = 0.15;  // Evaporation rate (15%)
  const Q = 100.0;   // Pheromone deposit scaling
  const numAnts = Math.min(Math.max(10, n), 25);
  const maxIterations = 50;

  // Initialize pheromones
  let initialPheromone = 1.0;
  const tau = Array.from({ length: n }, () => new Float64Array(n).fill(initialPheromone));

  let globalBestTour = null;
  let globalBestCost = Infinity;

  for (let iter = 0; iter < maxIterations; iter++) {
    let iterationBestTour = null;
    let iterationBestCost = Infinity;

    // Each ant constructs a complete tour
    for (let k = 0; k < numAnts; k++) {
      const visited = new Uint8Array(n);
      const startNode = Math.floor(Math.random() * n);
      const tour = [startNode];
      visited[startNode] = 1;

      let curr = startNode;
      for (let step = 1; step < n; step++) {
        // Calculate transition probabilities for unvisited neighbors
        const probs = [];
        let probSum = 0.0;

        for (let next = 0; next < n; next++) {
          if (!visited[next]) {
            const p = Math.pow(tau[curr][next], alpha) * Math.pow(eta[curr][next], beta);
            probs.push({ node: next, weight: p });
            probSum += p;
          }
        }

        // Roulette wheel selection
        let selectedNode = -1;
        if (probSum > 0) {
          let rand = Math.random() * probSum;
          for (let p of probs) {
            rand -= p.weight;
            if (rand <= 0) {
              selectedNode = p.node;
              break;
            }
          }
        }

        // Fallback if numerical issues
        if (selectedNode === -1) {
          selectedNode = probs[probs.length - 1].node;
        }

        tour.push(selectedNode);
        visited[selectedNode] = 1;
        curr = selectedNode;
      }

      // Return to start
      tour.push(tour[0]);

      // Calculate tour cost
      let cost = 0;
      for (let i = 0; i < n; i++) {
        cost += dist[tour[i]][tour[i + 1]];
      }

      if (cost < iterationBestCost) {
        iterationBestCost = cost;
        iterationBestTour = tour;
      }
    }

    // Pheromone Evaporation
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        tau[i][j] *= (1.0 - rho);
        if (tau[i][j] < 0.01) tau[i][j] = 0.01; // Minimum pheromone floor
      }
    }

    // Pheromone Deposit for Iteration Best Tour
    const deposit = Q / iterationBestCost;
    for (let i = 0; i < n; i++) {
      const u = iterationBestTour[i];
      const v = iterationBestTour[i + 1];
      tau[u][v] += deposit;
      tau[v][u] += deposit;
    }

    // Check if new global best
    if (iterationBestCost < globalBestCost) {
      globalBestCost = iterationBestCost;
      globalBestTour = iterationBestTour.map(idx => points[idx]);
      self.setBestPath(globalBestTour, globalBestCost);
    }

    // Visualize the current best ant's path in this iteration
    const iterPath = iterationBestTour.map(idx => points[idx]);
    self.setEvaluatingPaths(
      () => ({
        paths: [{ path: iterPath, color: EVALUATING_PATH_COLOR }],
        cost: iterationBestCost
      }),
      1
    );
    await self.sleep();
  }

  if (globalBestTour) {
    self.setBestPath(globalBestTour, globalBestCost);
  }
};

makeSolver(antColony);
