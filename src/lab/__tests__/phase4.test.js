import { ALGORITHM_CATALOG, getPluginById } from "../registry/algorithmRegistry";
import { normalizeRunOutput, resolveStepPayload } from "../engine/playbackEngine";

describe("Phase 4 — Unit III Dynamic Programming Suite", () => {
  test("all 11 Unit III catalog entries are implemented and run cleanly across presets", () => {
    const unit3 = ALGORITHM_CATALOG.filter(item => item.unit === "unit3");
    expect(unit3.length).toBe(11);

    unit3.forEach(item => {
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

  test("verifies textbook optimal DP values and Held-Karp delta reconstruction", () => {
    expect(
      getPluginById("matrix-chain").run({ dims: [30, 35, 15, 5, 10, 20, 25] }).result.optimalCost
    ).toBe(15125);

    expect(
      getPluginById("lcs").run({ s1: "ABCBDAB", s2: "BDCABA" }).result.length
    ).toBe(4);

    expect(
      getPluginById("lis").run({ array: [10, 22, 9, 33, 21, 50, 41, 60] }).result.length
    ).toBe(5);

    expect(
      getPluginById("coin-change").run({ coins: [1, 5, 6, 9], amount: 11, mode: "min" }).result
        .minCoins
    ).toBe(2);

    const hkOut = getPluginById("held-karp-dp").run({
      matrix: [
        [0, 10, 15, 20],
        [10, 0, 35, 25],
        [15, 35, 0, 30],
        [20, 25, 30, 0]
      ]
    });
    expect(hkOut.result.optimalCost).toBe(80);
    const normalized = normalizeRunOutput(hkOut);
    const finalPayload = resolveStepPayload(
      normalized.steps,
      normalized.steps.length - 1,
      normalized.keyframes
    );
    expect(finalPayload.backtraceCells.length).toBe(3);
  });
});
