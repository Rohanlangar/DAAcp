import { ALGORITHM_CATALOG, getPluginById } from "../registry/algorithmRegistry";

describe("Phase 6 — Unit V Network Flow & Unit VI NP-Completeness Suite", () => {
  test("every catalog entry (all 63 syllabus algorithms across Units I-VI) is implemented and valid", () => {
    expect(ALGORITHM_CATALOG.length).toBe(63);

    ALGORITHM_CATALOG.forEach(item => {
      expect(item.implemented).toBe(true);
      expect(item.plugin).toBeTruthy();
    });
  });

  test("all Unit V & Unit VI plugins pass presets and correctness checks", () => {
    const unit5And6 = ALGORITHM_CATALOG.filter(
      item => item.unit === "unit5" || item.unit === "unit6"
    );
    expect(unit5And6.length).toBe(14);

    unit5And6.forEach(item => {
      item.plugin.meta.presets.forEach(preset => {
        const val = item.plugin.validateInput(preset.input);
        expect(val.valid).toBe(true);

        const raw = item.plugin.run(val.normalized || preset.input);
        expect(raw.steps.length).toBeGreaterThan(0);
        expect({
          id: item.id,
          preset: preset.id,
          passed: raw.correctnessCheck.passed
        }).toMatchObject({ passed: true });
      });
    });
  });

  test("verifies Max-Flow Min-Cut equality, Bipartite Matching, SAT/UNSAT, Clique & Reductions", () => {
    const mfmc = getPluginById("max-flow-min-cut").run(
      getPluginById("max-flow-min-cut").meta.presets[0].input
    );
    expect(mfmc.result.maxFlow).toBe(23);
    expect(mfmc.result.minCut.cutCapacity).toBe(23);
    expect(mfmc.result.minCut.verified).toBe(true);

    const bm = getPluginById("bipartite-matching").run(
      getPluginById("bipartite-matching").meta.presets[0].input
    );
    expect(bm.result.maxMatching).toBe(4);

    const satYes = getPluginById("sat-checker").run(
      getPluginById("sat-checker").meta.presets[0].input
    );
    const satNo = getPluginById("sat-checker").run(
      getPluginById("sat-checker").meta.presets[1].input
    );
    expect(satYes.result.satisfiable).toBe(true);
    expect(satNo.result.satisfiable).toBe(false);

    const clq = getPluginById("clique-solver").run(
      getPluginById("clique-solver").meta.presets[0].input
    );
    expect(clq.result.found).toBe(true);
    expect(clq.result.clique).toEqual(["A", "B", "C", "D"]);

    const red = getPluginById("reduction-visualizer").run(
      getPluginById("reduction-visualizer").meta.presets[0].input
    );
    expect(red.result.yesMapsToYes).toBe(true);
  });
});
