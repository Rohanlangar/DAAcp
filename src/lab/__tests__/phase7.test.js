import { solveMasterTheorem } from "../tools/masterTheorem";
import { runEmpiricalFit } from "../tools/complexityFitter";
import { recommendStrategy } from "../tools/strategyAdvisor";
import { generateQuizQuestions } from "../tools/quizGenerator";
import { getSameProblemPlugins, LAB_TOOLS } from "../registry/algorithmRegistry";

describe("Phase 7 — Tools & Compare Integration", () => {
  test("Master Theorem Calculator handles Case 1, Case 2, Extended Case 2, and Case 3", () => {
    const merge = solveMasterTheorem({ a: 2, b: 2, k: 1, p: 0 });
    expect(merge.valid).toBe(true);
    expect(merge.solution).toContain("n log n");

    const karatsuba = solveMasterTheorem({ a: 3, b: 2, k: 1, p: 0 });
    expect(karatsuba.caseName).toContain("Case 1");

    const extCase2 = solveMasterTheorem({ a: 2, b: 2, k: 1, p: 1 });
    expect(extCase2.solution).toContain("log^2 n");

    const case3 = solveMasterTheorem({ a: 2, b: 2, k: 2, p: 0 });
    expect(case3.caseName).toContain("Case 3");
    expect(case3.solution).toContain("n^2");
  });

  test("Empirical Complexity Fitter runs measurements and computes R² fits", () => {
    const res = runEmpiricalFit("insertion-sort");
    expect(res.measurements.length).toBeGreaterThanOrEqual(4);
    expect(res.bestFit).toBeTruthy();
    expect(res.bestFit.r2).toBeGreaterThan(0.7);
  });

  test("Strategy Advisor recommends right paradigms and links valid routes", () => {
    expect(recommendStrategy(["overlappingSubproblems"]).strategy).toContain("Dynamic Programming");
    expect(recommendStrategy(["flowCapacity"]).strategy).toContain("Network Flow");
    expect(recommendStrategy(["greedyChoice"]).strategy).toContain("Greedy");
    expect(recommendStrategy(["constraintBacktrack"]).strategy).toContain("Backtracking");
    expect(recommendStrategy(["divideIndependent"]).strategy).toContain("Divide & Conquer");
  });

  test("Quiz Generator creates valid syllabus-backed questions", () => {
    const qs = generateQuizQuestions();
    expect(qs.length).toBeGreaterThanOrEqual(6);
    qs.forEach(q => {
      expect(q.options.length).toBeGreaterThanOrEqual(3);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.length);
    });
  });

  test("Compare mode peers and all 4 Tools are wired cleanly", () => {
    expect(LAB_TOOLS.every(t => t.implemented)).toBe(true);
    expect(getSameProblemPlugins("sorting").length).toBe(5);
    expect(getSameProblemPlugins("searching").length).toBe(2);
    expect(getSameProblemPlugins("mst").length).toBe(2);
    expect(getSameProblemPlugins("max-flow").length).toBe(2);
  });
});
