---
type: heuristic-construction
order: 8
solverKey: antColony
friendlyName: Ant Colony Optimization (ACO)
syllabus: extra
defaults:
  evaluatingDetailLevel: 1
  maxEvaluatingDetailLevel: 2
---

# Ant Colony Optimization (ACO)

**Ant Colony Optimization (ACO)** is a probabilistic metaheuristic technique inspired by the foraging behavior of real ants, originally introduced by Marco Dorigo in 1992.

Ants deposit chemical pheromone trails when searching for food. Shorter paths take less time to traverse, causing pheromone to accumulate faster on efficient routes. Over multiple iterations, positive feedback leads the entire colony to converge toward near-optimal tours.

## Mathematical Formulation

1. **State Transition Probability:**
   The probability $P_{ij}^k$ that ant $k$ currently at city $i$ chooses to move to unvisited city $j$ is given by:
   $$P_{ij}^k = \frac{[\tau_{ij}]^\alpha \cdot [\eta_{ij}]^\beta}{\sum_{l \in \text{allowed}} [\tau_{il}]^\alpha \cdot [\eta_{il}]^\beta}$$
   where:
   - $\tau_{ij}$ is the pheromone level on edge $(i, j)$
   - $\eta_{ij} = \frac{1}{d_{ij}}$ is the heuristic desirability (visibility)
   - $\alpha$ controls pheromone influence ($\alpha = 1.0$)
   - $\beta$ controls heuristic visibility influence ($\beta = 2.5$)

2. **Pheromone Evaporation:**
   To prevent premature convergence on local optima, pheromone evaporates over time:
   $$\tau_{ij} \leftarrow (1 - \rho) \cdot \tau_{ij}$$
   where $\rho \in (0, 1]$ is the evaporation rate.

3. **Pheromone Deposit (Elitist Strategy):**
   The best ant of each iteration deposits pheromone inversely proportional to its tour length $L_k$:
   $$\Delta \tau_{ij}^k = \frac{Q}{L_k}$$
   $$\tau_{ij} \leftarrow \tau_{ij} + \Delta \tau_{ij}$$
