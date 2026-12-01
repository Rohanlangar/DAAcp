# DAA Algorithm Lab & TSP Visualizer

> **Course Project — Design & Analysis of Algorithms (DAA)**  
> A syllabus-aligned interactive **DAA Algorithm Lab** (Units I–VI + 4 analytical tools) built around the flagship **TSP Algorithm Visualizer & Performance Analyzer**.

---

## Project Overview

This application pairs step-by-step interactive algorithm simulations with the full-featured geographic **TSP Lab**:

1. **Flagship TSP Lab (`/`)**:
   - Real-time map visualizations using **Deck.gl**, **React-Map-GL**, and concurrent **Web Workers** (`Held-Karp DP`, `Branch & Bound`, `MST 2-Approximation`, `Nearest Neighbor`, `2-Opt`, `Simulated Annealing`, `Ant Colony Optimization`, `Convex Hull`).
   - **3-Way Parallel Race Split Map**, **Performance Analyzer & Benchmark Modal**, **MST Lower Bound**, **Branch & Bound Pruning Inspector**, city presets, and `"Syllabus-linked"` badges bridging directly to Units III, IV & VI.
2. **DAA Algorithm Lab (`/lab`)**:
   - **63 syllabus-aligned algorithm simulations and interactive explainers** across **Units I–VI**, each implementing one uniform plugin contract (`src/lab/types/pluginContract.js`) with:
     - Granular forward/backward step history (`MAX_STEPS = 20,000`, plus delta reconstruction for large tables).
     - Live synchronized pseudocode highlighting and plain-English step narration.
     - Live variable watch panel, operation counters, automated post-run correctness verification, and keyboard shortcuts (`Space`, `Left`/`Right` arrows).
     - **Random / Preset / Custom** validated inputs.
     - Shared visualizers: Array bars, Call Stack + Live Recursion Tree, DP Table with dependency arrows + backtrace, Interactive Draggable Graph (+ Queue/Stack/PQ/Union-Find/Distances), Flow Network + Residual Graph + Min-Cut, Chessboard/Sudoku/Hanoi Pegs, Tree, 2D Euclidean Plane, Logic/SAT/Circuit/ILP, and Empirical/Asymptotic Plots.
3. **4 Analytical Tools (`/lab/tools/*`)**:
   - **Master Theorem Calculator** (`/lab/tools/master-theorem`): Solves $T(n) = aT(n/b) + \Theta(n^k \log^p n)$ with recursion tree & per-level cost table.
   - **Empirical Complexity Fitter** (`/lab/tools/complexity-fitter`): Benchmarks operation counts across increasing $n$ and fits $n$, $n\log n$, $n^2$, $n^3$, $2^n$ with $R^2$.
   - **Strategy Advisor** (`/lab/tools/strategy-advisor`): Maps problem traits to DAA paradigms and linked simulations.
   - **Quiz Mode** (`/lab/tools/quiz`): Auto-generates syllabus & step-trace questions from the central registry.

---

## Syllabus Catalog Coverage

| Unit | Topics Implemented | Route Prefix |
|---|---|---|
| **Unit I: Basics & Analysis** | Linear/Binary Search, Insertion/Selection/Bubble Sort, BFS, DFS ($d/f$ & edge types), Topological Sort (Kahn & DFS), Asymptotic Notation Plotter, Best/Avg/Worst Runner, Recursive vs Iterative, Adversary Lower Bound, Loop Invariant | `/lab/unit1/*` |
| **Unit II: Divide & Conquer** | Merge Sort, Quick Sort (4 pivot strategies), Randomized Quick Sort 1000-Trial Analysis, Counting Inversions, Majority Element, Order Statistics (Select & Median of Medians groups of 5), Closest Pair, Euclid & Extended GCD, Karatsuba, Fast ModExp, Recursive Enumeration, Josephus, Tower of Hanoi | `/lab/dc/*` |
| **Unit III: Dynamic Programming** | Fibonacci (Naive vs Memo vs Tab), Binomial Coefficients, Matrix Chain Multiplication, Coin Change, TSP Held-Karp Subset DP (TSP-linked), OBST, DAG Shortest Paths, Floyd-Warshall, LIS, LCS, Largest Independent Set in Trees | `/lab/dp/*` |
| **Unit IV: Greedy & Backtracking** | Kruskal, Prim, Dijkstra, Fractional Knapsack, Conflict-Free Scheduling, Huffman Coding, Greedy-vs-DP Counterexamples, N-Queens, Graph Coloring, Hamiltonian Cycle (TSP-linked), Subset Sum, Sudoku Solver | `/lab/greedy/*`, `/lab/backtracking/*` |
| **Unit V: Network Flow** | Ford-Fulkerson (DFS) & Edmonds-Karp (BFS), Max-Flow Min-Cut Theorem, Bipartite Matching via Flow | `/lab/flow/*` |
| **Unit VI: NP-Completeness** | SAT Checker, 3-CNF SAT, Circuit-SAT, Polynomial-Time Verifier, k-Clique, Vertex Cover, Polynomial Reductions (3SAT→Clique, Clique→VC, HC→TSP), P/NP/coNP/NPC/NP-Hard Map, Cook-Levin, Halting Problem, ILP Modeling (VC/Knapsack/TSP-MTZ) | `/lab/np/*` |

---

## Tech Stack

- **Framework:** React `16.13`, Gatsby `2.32`
- **State Management:** Redux, Redux-Thunk, Reselect (`src/store/reducer.js` + `src/store/labReducer.js`)
- **UI & Visualization:** Material-UI v4, FontAwesome 5, `react-vis`, Deck.gl, React-Map-GL
- **Workers & Testing:** `worker-loader` (`*.worker.js`), Jest (`npm test`)

---

## Getting Started

```bash
# Install dependencies
npm install --legacy-peer-deps

# Run all Jest unit & acceptance tests (63 algorithms + 4 tools + playback/Redux)
npm test

# Start development server at http://localhost:8000
npm start

# Create production Gatsby build
npm run build
```

See [docs/ARCHITECTURE_NOTES.md](docs/ARCHITECTURE_NOTES.md) for the detailed breakdown of Redux organization, Gatsby routing, worker-loader setup, and how to add new algorithms via `pluginContract.js`.
