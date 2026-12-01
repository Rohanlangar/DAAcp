---
type: exhaustive
order: 5
solverKey: heldKarp
friendlyName: Held-Karp (Dynamic Programming)
syllabus: core
syllabusUnit: "Unit III"
syllabusTag: "Dynamic Programming"
strategy: "Dynamic Programming with Bitmask Subsets"
defaults:
  evaluatingDetailLevel: 1
  maxEvaluatingDetailLevel: 2
---

# Held-Karp Algorithm (Dynamic Programming)

The **Held-Karp algorithm** (also known as the Bellman-Held-Karp algorithm) is the definitive exact algorithm for the Traveling Salesperson Problem using **Dynamic Programming**. 

While a brute-force search takes $O(n!)$ time, Held-Karp solves TSP in:
- **Time Complexity:** $O(n^2 \cdot 2^n)$
- **Space Complexity:** $O(n \cdot 2^n)$

This represents an exponential speedup over brute-force factorial search. For instance, for $N = 20$, $20! \approx 2.43 \times 10^{18}$ operations, whereas $20^2 \cdot 2^{20} \approx 4.19 \times 10^8$ operations.

## Dynamic Programming Recurrence

Let $C(S, j)$ denote the minimum cost of a path starting at vertex $0$, visiting every vertex in the subset $S \subseteq V$ exactly once, and terminating at vertex $j \in S$:

1. **Base Case:**
   $$C(\{0, j\}, j) = \text{dist}(0, j) \quad \forall j \neq 0$$

2. **Recursive Step:**
   For all subsets $S$ of size $\ge 3$ containing $0$ and ending at $j \in S \setminus \{0\}$:
   $$C(S, j) = \min_{i \in S, i \neq j} \{ C(S \setminus \{j\}, i) + \text{dist}(i, j) \}$$

3. **Optimal Tour Cost:**
   $$\text{OPT} = \min_{j \neq 0} \{ C(V, j) + \text{dist}(j, 0) \}$$

The optimal tour is reconstructed by backtracking through stored optimal predecessor pointers.
