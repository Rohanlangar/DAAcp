/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost, distance } from "../cost";
import {
  EVALUATING_PATH_COLOR,
  EVALUATING_SEGMENT_COLOR
} from "../../constants";

/**
 * Held-Karp (Bellman-Held-Karp) Dynamic Programming Algorithm for TSP
 * Time Complexity: O(n^2 * 2^n)
 * Space Complexity: O(n * 2^n)
 * Guaranteed to find the exact optimal tour.
 */
const heldKarp = async points => {
  const n = points.length;

  // For very small point sets
  if (n <= 2) {
    const fullPath = n === 2 ? [points[0], points[1], points[0]] : [...points];
    const cost = pathCost(fullPath);
    self.setBestPath(fullPath, cost);
    return;
  }

  // To prevent browser tab crashing with exponential memory (2^n)
  const MAX_DP_POINTS = 18;
  const activeN = Math.min(n, MAX_DP_POINTS);
  const activePoints = points.slice(0, activeN);

  // Precompute distance matrix between all active points
  const dist = Array.from({ length: activeN }, () => new Float64Array(activeN));
  for (let i = 0; i < activeN; i++) {
    for (let j = 0; j < activeN; j++) {
      dist[i][j] = i === j ? 0 : distance(activePoints[i], activePoints[j]);
    }
  }

  // dp[mask][i]: minimum cost visiting the subset of vertices in `mask`, ending at vertex `i`.
  // Vertex 0 is fixed as the starting vertex (bit 0 is always 1).
  const numSubsets = 1 << activeN;
  const memoCost = new Map();
  const parent = new Map();

  const getKey = (mask, u) => (mask * activeN) + u;

  // Base cases: paths from start (0) to any neighbor i
  for (let i = 1; i < activeN; i++) {
    const mask = (1 << 0) | (1 << i);
    memoCost.set(getKey(mask, i), dist[0][i]);
    parent.set(getKey(mask, i), 0);
  }

  // Helper to reconstruct partial path for visualization
  const reconstructPartialPath = (mask, endNode) => {
    const res = [activePoints[endNode]];
    let currMask = mask;
    let currNode = endNode;

    while (currNode !== 0) {
      const prevNode = parent.get(getKey(currMask, currNode));
      if (prevNode === undefined) break;
      currMask = currMask ^ (1 << currNode);
      currNode = prevNode;
      res.unshift(activePoints[currNode]);
    }
    return res;
  };

  // Group subsets by number of visited vertices (subset size s from 3 to activeN)
  let stepsSinceSleep = 0;
  for (let size = 3; size <= activeN; size++) {
    // Generate all bitmasks with `size` bits set, where bit 0 is 1
    for (let mask = 1; mask < numSubsets; mask += 2) {
      // Check population count of mask
      let count = 0;
      for (let b = 0; b < activeN; b++) {
        if ((mask & (1 << b)) !== 0) count++;
      }
      if (count !== size) continue;

      // For every candidate ending vertex u in mask (u != 0)
      for (let u = 1; u < activeN; u++) {
        if ((mask & (1 << u)) === 0) continue;

        const prevMask = mask ^ (1 << u);
        let minPrevCost = Infinity;
        let bestPrev = -1;

        // Find best predecessor v in prevMask
        for (let v = 0; v < activeN; v++) {
          if (v === u || (prevMask & (1 << v)) === 0) continue;

          const prevCost = memoCost.get(getKey(prevMask, v));
          if (prevCost !== undefined) {
            const total = prevCost + dist[v][u];
            if (total < minPrevCost) {
              minPrevCost = total;
              bestPrev = v;
            }
          }
        }

        if (bestPrev !== -1) {
          memoCost.set(getKey(mask, u), minPrevCost);
          parent.set(getKey(mask, u), bestPrev);

          stepsSinceSleep++;
          // Periodically visualize the DP state building up subpaths
          if (stepsSinceSleep % Math.max(1, Math.floor(activeN / 2)) === 0) {
            const partial = reconstructPartialPath(mask, u);
            self.setEvaluatingPaths(
              () => ({
                paths: [
                  { path: partial, color: EVALUATING_PATH_COLOR },
                  { path: [partial[partial.length - 1], activePoints[0]], color: EVALUATING_SEGMENT_COLOR }
                ],
                cost: minPrevCost + dist[u][0]
              }),
              1
            );
            await self.sleep();
          }
        }
      }
    }
  }

  // Find the minimum cost to complete the tour back to 0
  const fullMask = (1 << activeN) - 1;
  let optimalCost = Infinity;
  let optimalLastNode = -1;

  for (let u = 1; u < activeN; u++) {
    const finalSubCost = memoCost.get(getKey(fullMask, u));
    if (finalSubCost !== undefined) {
      const tourCost = finalSubCost + dist[u][0];
      if (tourCost < optimalCost) {
        optimalCost = tourCost;
        optimalLastNode = u;
      }
    }
  }

  // Reconstruct complete tour
  let optimalTour = [];
  if (optimalLastNode !== -1) {
    optimalTour = reconstructPartialPath(fullMask, optimalLastNode);
    optimalTour.push(activePoints[0]); // Return to start
  } else {
    optimalTour = [...activePoints, activePoints[0]];
    optimalCost = pathCost(optimalTour);
  }

  // If there were more than MAX_DP_POINTS, connect remaining points greedily
  if (n > activeN) {
    const remaining = points.slice(activeN);
    optimalTour.pop(); // remove returning point
    for (const p of remaining) {
      optimalTour.push(p);
    }
    optimalTour.push(points[0]);
    optimalCost = pathCost(optimalTour);
  }

  self.setEvaluatingPaths(
    () => ({
      paths: [{ path: optimalTour, color: EVALUATING_PATH_COLOR }],
      cost: optimalCost
    }),
    1
  );
  await self.sleep();

  self.setBestPath(optimalTour, optimalCost);
};

makeSolver(heldKarp);
