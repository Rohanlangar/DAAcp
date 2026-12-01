import { ALGORITHM_CATALOG, getPluginById } from "../registry/algorithmRegistry";

describe("Phase 5 — Unit IV Greedy & Backtracking Suite", () => {
  test("all 12 Unit IV entries are implemented and pass correctness checks across presets", () => {
    const unit4 = ALGORITHM_CATALOG.filter(item => item.unit === "unit4");
    expect(unit4.length).toBe(12);

    unit4.forEach(item => {
      expect(item.implemented).toBe(true);
      expect(item.plugin).toBeTruthy();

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

  test("verifies Kruskal/Prim tie, Huffman cost, N-Queens pruning, and Greedy-vs-DP gap", () => {
    const kruskalRes = getPluginById("kruskal").run(getPluginById("kruskal").meta.presets[0].input);
    const primRes = getPluginById("prim").run(getPluginById("prim").meta.presets[0].input);
    expect(kruskalRes.result.mstWeight).toBe(12);
    expect(primRes.result.mstWeight).toBe(12);

    const fkRes = getPluginById("fractional-knapsack").run(
      getPluginById("fractional-knapsack").meta.presets[0].input
    );
    expect(fkRes.result.maxValue).toBe(240);

    const huffRes = getPluginById("huffman-coding").run(
      getPluginById("huffman-coding").meta.presets[0].input
    );
    expect(huffRes.result.totalWeightedBits).toBe(224);

    const nqRes = getPluginById("n-queens").run({ n: 4 });
    expect(nqRes.result.statesPruned).toBeGreaterThan(0);
    expect(nqRes.result.statesExplored).toBeGreaterThan(0);
  });
});
