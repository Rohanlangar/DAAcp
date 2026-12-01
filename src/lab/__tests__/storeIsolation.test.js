import store from "../../store/store";
import * as tspActions from "../../store/actions";
import { loadLabAlgorithm, stepLabForward } from "../../store/labActions";

describe("Phase 1 & 2 — Redux store TSP isolation", () => {
  test("top-level TSP keys stay intact alongside state.lab", async () => {
    const initial = store.getState();
    expect(Array.isArray(initial.points)).toBe(true);
    expect(initial.algorithm).toBe("convexHull");
    expect(initial.lab).toBeDefined();
    expect(initial.lab.activeAlgorithmId).toBeNull();

    const prevPoints = initial.points;
    await store.dispatch(loadLabAlgorithm("binary-search"));
    store.dispatch(stepLabForward());

    const afterLab = store.getState();
    expect(afterLab.points).toBe(prevPoints);
    expect(afterLab.algorithm).toBe("convexHull");
    expect(afterLab.lab.activeAlgorithmId).toBe("binary-search");
    expect(afterLab.lab.currentStepIndex).toBe(1);

    store.dispatch(tspActions.setDelay(50));
    const afterTsp = store.getState();
    expect(afterTsp.delay).toBe(50);
    expect(afterTsp.lab).toBe(afterLab.lab);
  });
});
