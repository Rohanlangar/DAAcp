import { ALGORITHM_CATALOG, getImplementedPlugins } from "../registry/algorithmRegistry";

describe("Phase 3 — Unit I & Unit II Complete Catalog Verification", () => {
  test("every Unit I and Unit II catalog entry is implemented and linked", () => {
    const unit1And2 = ALGORITHM_CATALOG.filter(
      item => item.unit === "unit1" || item.unit === "unit2"
    );
    expect(unit1And2.length).toBe(26);
    unit1And2.forEach(item => {
      expect(item.implemented).toBe(true);
      expect(item.plugin).toBeTruthy();
      expect(item.plugin.meta.id).toBe(item.id);
      expect(item.plugin.meta.route).toBe(item.route);
    });
  });

  test("all 26 Unit I & Unit II plugins run cleanly across all presets and pass correctnessCheck", () => {
    const plugins = getImplementedPlugins().filter(
      p => p.meta.unit === "unit1" || p.meta.unit === "unit2"
    );
    expect(plugins.length).toBe(26);

    plugins.forEach(plugin => {
      const presets = plugin.meta.presets || [];
      expect(presets.length).toBeGreaterThanOrEqual(1);

      presets.forEach(preset => {
        const validation = plugin.validateInput(preset.input);
        expect(validation.valid).toBe(true);

        const out = plugin.run(validation.normalized || preset.input);
        expect(Array.isArray(out.steps)).toBe(true);
        expect(out.steps.length).toBeGreaterThan(0);
        expect({
          plugin: plugin.meta.id,
          preset: preset.id,
          passed: out.correctnessCheck.passed,
          details: out.correctnessCheck.details
        }).toMatchObject({ passed: true });
      });
    });
  });

  test("specific Unit II correctness checks (Inversions, Euclid, Karatsuba, ModExp, Hanoi, Josephus, MoM5)", () => {
    const byId = id => getImplementedPlugins().find(p => p.meta.id === id);

    expect(byId("counting-inversions").run({ array: [2, 4, 1, 3, 5] }).result.inversions).toBe(3);
    expect(byId("euclid-gcd").run({ a: 252, b: 105 }).result.gcd).toBe(21);
    expect(byId("karatsuba").run({ x: 1234, y: 5678 }).result.product).toBe(7006652);
    expect(byId("fast-mod-exp").run({ base: 3, exp: 13, mod: 7 }).result.result).toBe(3);
    expect(byId("tower-of-hanoi").run({ n: 4 }).result.moves).toBe(15);
    expect(byId("josephus").run({ n: 7, k: 3 }).result.survivor).toBe(4);
    expect(
      byId("order-statistics").run({
        array: [23, 17, 31, 8, 45, 12, 54, 19, 3, 28, 37, 11],
        k: 5,
        mode: "mom"
      }).result.kthSmallest
    ).toBe(17);
  });
});
