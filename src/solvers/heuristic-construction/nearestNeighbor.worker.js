/* eslint-disable no-restricted-globals */
import makeSolver from "../makeSolver";
import { pathCost, distance } from "../cost";

const nearestNeighbor = async points => {
  const path = [points.shift()];
  let stepNumber = 0;
  const totalCities = points.length + 1;

  self.setSolverStep(0, `Initialize with starting city: ${path[0]}`);
  self.setExplanation({
    stepNumber: stepNumber++,
    phase: "Initialize",
    line: 0,
    what: `Starting from first city at position (${path[0][0].toFixed(2)}, ${path[0][1].toFixed(2)})`,
    why: "Every tour must start somewhere; we arbitrarily choose the first city.",
    variables: {
      current: "City 0",
      visited: 1,
      remaining: points.length,
      pathSoFar: `[0]`
    },
    counters: {
      "Cities visited": 1,
      "Cities remaining": points.length
    }
  });
  await self.sleep();

  self.setSolverStep(1, "Initialize path with first city");
  self.setSolverStep(2, "Mark all other cities as unvisited");
  await self.sleep();

  while (points.length > 0) {
    const current = path[path.length - 1];
    self.setSolverStep(3, `${points.length} cities remaining`);

    // Calculate distances to all unvisited cities
    const candidates = points.map(p => ({
      point: p,
      dist: distance(current, p)
    }));

    // Sort to find nearest
    self.setSolverStep(4, "Looking at current city");
    self.setSolverStep(5, "Finding nearest unvisited city");
    
    candidates.sort((a, b) => a.dist - b.dist);
    const nearest = candidates[0];

    // Build explanation with candidate table
    const candidateTable = candidates.slice(0, Math.min(5, candidates.length)).map((c, idx) => ({
      label: `City at (${c.point[0].toFixed(1)}, ${c.point[1].toFixed(1)})`,
      value: c.dist,
      status: idx === 0 ? "chosen" : "rejected",
      reason: idx === 0 ? "Smallest distance (greedy choice)" : `Distance ${c.dist.toFixed(2)} > ${nearest.dist.toFixed(2)}`
    }));

    self.setExplanation({
      stepNumber: stepNumber++,
      phase: "Select Nearest",
      line: 5,
      what: `From current city, evaluate ${candidates.length} unvisited cities and choose the nearest one at distance ${nearest.dist.toFixed(2)}`,
      why: "Greedy rule: always pick the smallest outgoing edge. This is a locally optimal choice but does NOT guarantee a globally optimal tour.",
      variables: {
        current: `City ${totalCities - points.length - 1}`,
        visited: totalCities - points.length,
        remaining: points.length,
        nearestDistance: nearest.dist.toFixed(2)
      },
      candidates: candidateTable,
      counters: {
        "Cities visited": totalCities - points.length,
        "Cities remaining": points.length,
        "Comparisons": candidates.length
      }
    });

    // Remove nearest from points and find its index for removal
    const nearestIdx = points.findIndex(p => p === nearest.point);
    points.splice(nearestIdx, 1);

    self.setSolverStep(6, "Moving to nearest city");
    path.push(nearest.point);
    self.setSolverStep(7, "Removed from unvisited");

    self.setEvaluatingPaths(() => ({
      paths: [{ path }],
      cost: pathCost(path)
    }));

    await self.sleep();
  }

  // return to start after visiting all other points
  self.setSolverStep(8, "Returning to starting city");
  path.push(path[0]);
  const cost = pathCost(path);

  self.setEvaluatingPaths(() => ({
    paths: [{ path }],
    cost
  }));

  self.setExplanation({
    stepNumber: stepNumber++,
    phase: "Complete Tour",
    line: 8,
    what: `Closing the tour by returning to the starting city. Final cost: ${cost.toFixed(2)}`,
    why: "A valid TSP tour must return to the start. The greedy nearest-neighbor heuristic completes in O(n²) time.",
    variables: {
      totalCities,
      tourCost: cost.toFixed(2),
      pathLength: path.length
    },
    counters: {
      "Total cities": totalCities,
      "Total steps": stepNumber,
      "Final cost": cost.toFixed(2)
    }
  });
  await self.sleep();

  self.setSolverStep(9, `Tour complete! Cost: ${Math.round(cost)}`);
  self.setBestPath(path, cost);
};

makeSolver(nearestNeighbor);
