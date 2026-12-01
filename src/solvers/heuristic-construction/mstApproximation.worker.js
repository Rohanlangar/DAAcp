/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost, distance } from "../cost";
import {
  EVALUATING_PATH_COLOR,
  EVALUATING_SEGMENT_COLOR
} from "../../constants";

/**
 * 2-Approximation Algorithm for Metric TSP using Minimum Spanning Tree (MST)
 * 1. Compute MST using Prim's algorithm: O(V^2)
 * 2. Form Eulerian multigraph by doubling edges (weight = 2 * MST)
 * 3. Traverse tree in Preorder (DFS) and shortcut previously visited vertices
 * Guaranteed Approximation Ratio: Cost(Tour) <= 2 * OPT
 */
const mstApproximation = async points => {
  const n = points.length;
  if (n <= 2) {
    const fullPath = n === 2 ? [points[0], points[1], points[0]] : [...points];
    const cost = pathCost(fullPath);
    self.setBestPath(fullPath, cost);
    return;
  }

  // Step 1: Prim's Algorithm to find MST
  self.setSolverStep(1, "Building MST using Prim's algorithm");
  const inMST = new Array(n).fill(false);
  const minEdge = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(-1);

  minEdge[0] = 0;
  const mstEdges = [];

  for (let step = 0; step < n; step++) {
    // Find non-MST vertex with minimal edge cost to the current tree
    let u = -1;
    for (let v = 0; v < n; v++) {
      if (!inMST[v] && (u === -1 || minEdge[v] < minEdge[u])) {
        u = v;
      }
    }

    if (u === -1 || minEdge[u] === Infinity) break;
    inMST[u] = true;

    if (parent[u] !== -1) {
      mstEdges.push([points[parent[u]], points[u]]);

      // Visualize MST branch expansion
      self.setEvaluatingPaths(
        () => ({
          paths: mstEdges.map(edge => ({
            path: edge,
            color: EVALUATING_SEGMENT_COLOR
          })),
          cost: mstEdges.reduce((acc, e) => acc + distance(e[0], e[1]), 0)
        }),
        1
      );
      await self.sleep();
    }

    // Update distances from u to remaining vertices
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

  // Step 2: Build Adjacency List for the MST
  self.setSolverStep(5, "MST complete. Building adjacency list");
  const adj = Array.from({ length: n }, () => []);
  for (let i = 1; i < n; i++) {
    const p = parent[i];
    if (p !== -1) {
      adj[p].push(i);
      adj[i].push(p);
    }
  }

  // Step 3: Preorder DFS Traversal with Shortcutting (Triangle Inequality)
  self.setSolverStep(6, "Starting DFS preorder walk on MST");
  const visited = new Array(n).fill(false);
  const tourIndices = [];

  const dfs = async u => {
    visited[u] = true;
    tourIndices.push(u);

    // Visualize the DFS shortcutting walk along the tree
    const currentTourPoints = tourIndices.map(idx => points[idx]);
    self.setEvaluatingPaths(
      () => ({
        paths: [
          ...mstEdges.map(edge => ({ path: edge, color: EVALUATING_SEGMENT_COLOR })),
          { path: currentTourPoints, color: EVALUATING_PATH_COLOR }
        ],
        cost: pathCost(currentTourPoints)
      }),
      1
    );
    await self.sleep();

    for (const v of adj[u]) {
      if (!visited[v]) {
        await dfs(v);
      }
    }
  };

  await dfs(0);

  // Return to starting vertex to complete Hamiltonian cycle
  self.setSolverStep(9, "Shortcutting complete. Closing tour");
  tourIndices.push(0);
  const finalTour = tourIndices.map(idx => points[idx]);
  const finalCost = pathCost(finalTour);

  self.setEvaluatingPaths(
    () => ({
      paths: [{ path: finalTour, color: EVALUATING_PATH_COLOR }],
      cost: finalCost
    }),
    1
  );
  await self.sleep();

  self.setSolverStep(10, `Tour done! Cost <= 2*OPT. Final: ${Math.round(finalCost)}`);
  self.setBestPath(finalTour, finalCost);
};

makeSolver(mstApproximation);
