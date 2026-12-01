import fs from "fs";
import path from "path";
import { ALGORITHM_CATALOG, LAB_TOOLS, getImplementedPlugins } from "../registry/algorithmRegistry";
import { normalizeRunOutput, resolveStepPayload } from "../engine/playbackEngine";
import store from "../../store/store";
import { loadLabAlgorithm, stepLabForward, stepLabBackward, setLabStepIndex } from "../../store/labActions";

describe("Phase 8 — Final Acceptance Verification Checklist", () => {
  test("all 63 catalog entries and 4 tools exist with valid metadata, routes, and pseudocode", () => {
    expect(ALGORITHM_CATALOG.length).toBe(63);
    expect(LAB_TOOLS.length).toBe(4);
    LAB_TOOLS.forEach(t => {
      expect(t.implemented).toBe(true);
      expect(t.route.startsWith("/lab/tools/")).toBe(true);
    });

    const seenIds = new Set();
    const seenRoutes = new Set();
    getImplementedPlugins().forEach(p => {
      expect(seenIds.has(p.meta.id)).toBe(false);
      expect(seenRoutes.has(p.meta.route)).toBe(false);
      seenIds.add(p.meta.id);
      seenRoutes.add(p.meta.route);

      expect(Array.isArray(p.meta.pseudocode)).toBe(true);
      expect(p.meta.pseudocode.length).toBeGreaterThan(0);
      expect(typeof p.generateInput).toBe("function");
      expect(typeof p.validateInput).toBe("function");
      expect(typeof p.run).toBe("function");
    });
  });

  test("step-forward, step-backward, and scrubber work smoothly on Redux playback engine", async () => {
    await store.dispatch(loadLabAlgorithm("merge-sort"));
    const s0 = store.getState();
    expect(s0.lab.steps.length).toBeGreaterThan(5);
    expect(s0.lab.currentStepIndex).toBe(0);

    store.dispatch(stepLabForward());
    store.dispatch(stepLabForward());
    expect(store.getState().lab.currentStepIndex).toBe(2);

    store.dispatch(stepLabBackward());
    expect(store.getState().lab.currentStepIndex).toBe(1);

    const targetIdx = s0.lab.steps.length - 1;
    store.dispatch(setLabStepIndex(targetIdx));
    expect(store.getState().lab.currentStepIndex).toBe(targetIdx);
  });

  test("no new Lab JSX components contain raw unescaped LaTeX backslashes", () => {
    const jsxDirs = [
      path.resolve(__dirname, "../../components/lab"),
      path.resolve(__dirname, "../../pages/lab")
    ];
    const scanDir = dir => {
      fs.readdirSync(dir, { withFileTypes: true }).forEach(ent => {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) return scanDir(full);
        if (ent.name.endsWith(".jsx") || ent.name.endsWith(".js")) {
          const content = fs.readFileSync(full, "utf8");
          expect(content).not.toMatch(/\\text\{/);
          expect(content).not.toMatch(/\\le\b/);
        }
      });
    };
    jsxDirs.forEach(scanDir);
  });

  test("generateInput() produces valid inputs accepted by validateInput() and run()", () => {
    getImplementedPlugins().forEach(p => {
      const generated = p.generateInput({ size: p.meta.defaultSize });
      const val = p.validateInput(generated);
      expect({ id: p.meta.id, valid: val.valid }).toMatchObject({ valid: true });
      const normalized = normalizeRunOutput(p.run(val.normalized || generated));
      expect(normalized.steps.length).toBeGreaterThan(0);
      const midPayload = resolveStepPayload(
        normalized.steps,
        Math.floor(normalized.steps.length / 2),
        normalized.keyframes
      );
      expect(midPayload).toBeDefined();
    });
  });
});
