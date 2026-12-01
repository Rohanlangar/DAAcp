---
type: heuristic-construction
order: 7
solverKey: mstApproximation
friendlyName: MST 2-Approximation
syllabus: core
syllabusUnit: "Unit IV & VI"
syllabusTag: "Approximation Algorithm"
strategy: "MST + DFS preorder + triangle inequality shortcut"
defaults:
  evaluatingDetailLevel: 1
  maxEvaluatingDetailLevel: 2
---

# 2-Approximation Algorithm using MST

The **MST-based 2-Approximation Algorithm** is a fundamental polynomial-time approximation algorithm for **Metric TSP** (graphs where edge weights satisfy the triangle inequality $c_{ij} \le c_{ik} + c_{kj}$).

It mathematically guarantees that the computed tour is at most **twice the optimal tour**:
$$\text{Cost}(T) \le 2 \times \text{OPT}_{\text{TSP}}$$

- **Time Complexity:** $O(V^2)$ using Prim's algorithm
- **Approximation Ratio:** $\rho = 2$

## How It Works

1. **Construct Minimum Spanning Tree (MST):**
   Compute the MST of the metric graph using Prim's algorithm. Because removing any edge from an optimal TSP tour yields a spanning tree:
   $$\text{Weight}(\text{MST}) \le \text{OPT}_{\text{TSP}}$$

2. **Double the Edges (Eulerian Multigraph):**
   Duplicating every edge creates an Eulerian graph where every vertex has an even degree. The Eulerian walk has total length:
   $$\text{Length}(\text{Eulerian Tour}) = 2 \times \text{Weight}(\text{MST})$$

3. **Shortcut Repeated Vertices (DFS Preorder):**
   Traverse the tree in preorder (Depth First Search). When an already-visited vertex is encountered, shortcut directly to the next unvisited vertex. By the **Triangle Inequality**, shortcutting can only reduce or maintain the path cost:
   $$\text{Cost}(\text{Shortcuted Tour}) \le 2 \times \text{Weight}(\text{MST}) \le 2 \times \text{OPT}_{\text{TSP}}$$
