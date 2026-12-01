/**
 * DAA Algorithm Lab — Playback & Step-History Engine
 *
 * Responsibilities:
 *   1. Execute light plugins synchronously on the main thread, or delegate heavy
 *      plugins (`meta.heavy === true`) to `labHeavy.worker.js` (when Web Workers
 *      are available in the browser).
 *   2. Support both full-snapshot `payload` steps and memory-efficient `delta`
 *      steps (building periodic keyframes every `KEYFRAME_INTERVAL` steps so
 *      step-back and timeline scrubbing stay instant without O(N*steps) bloat).
 *   3. Enforce the MAX_STEPS (20,000) safety cap consistently.
 */

import { MAX_STEPS } from "../types/pluginContract";

export const KEYFRAME_INTERVAL = 50;

/**
 * Shallow-clones arrays / nested objects selectively when applying deltas.
 */
export const applyDelta = (baseState, delta) => {
  if (!delta) return baseState;
  const next = { ...(baseState || {}) };

  Object.keys(delta).forEach(key => {
    const patch = delta[key];
    if (key === "tableCells" && Array.isArray(patch) && Array.isArray(next.table)) {
      const clonedTable = next.table.map(row => (Array.isArray(row) ? [...row] : row));
      patch.forEach(({ row, col, value }) => {
        if (clonedTable[row]) {
          clonedTable[row][col] = value;
        }
      });
      next.table = clonedTable;
    } else if (Array.isArray(patch)) {
      next[key] = [...patch];
    } else if (patch && typeof patch === "object") {
      next[key] = { ...(next[key] || {}), ...patch };
    } else {
      next[key] = patch;
    }
  });

  return next;
};

/**
 * Precomputes periodic keyframes for delta-based traces so scrubbing to any
 * index `t` resolves in <= KEYFRAME_INTERVAL delta applications.
 */
export const buildKeyframes = steps => {
  const keyframes = {};
  if (!Array.isArray(steps) || steps.length === 0) return keyframes;

  let current = {};
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (step.payload) {
      current = step.payload;
    } else if (step.delta) {
      current = applyDelta(current, step.delta);
    }
    if (i % KEYFRAME_INTERVAL === 0) {
      keyframes[i] = current;
    }
  }
  return keyframes;
};

/**
 * Resolves the complete visual payload at `stepIndex`, handling both direct
 * `payload` snapshots and `delta` reconstruction via `keyframes`.
 */
export const resolveStepPayload = (steps, stepIndex, keyframes = null) => {
  if (!Array.isArray(steps) || steps.length === 0) return null;
  const idx = Math.max(0, Math.min(stepIndex, steps.length - 1));
  const step = steps[idx];

  // Fast path: full snapshot stored on the step itself
  if (step && step.payload && !step.delta) {
    return step.payload;
  }

  // Reconstruct from nearest preceding keyframe (or nearest preceding payload)
  let startIdx = Math.floor(idx / KEYFRAME_INTERVAL) * KEYFRAME_INTERVAL;
  let state = keyframes && keyframes[startIdx] ? keyframes[startIdx] : null;

  if (!state) {
    startIdx = idx;
    while (startIdx > 0 && !steps[startIdx].payload) {
      startIdx -= 1;
    }
    state = steps[startIdx] && steps[startIdx].payload ? steps[startIdx].payload : {};
  }

  for (let i = startIdx; i <= idx; i++) {
    const s = steps[i];
    if (i === startIdx && keyframes && keyframes[startIdx]) continue;
    if (s.payload) state = s.payload;
    if (s.delta) state = applyDelta(state, s.delta);
  }

  return state;
};

/**
 * Normalizes any plugin `run()` result to ensure steps never exceed MAX_STEPS
 * and always attaches keyframes if any delta steps exist.
 */
export const normalizeRunOutput = rawOutput => {
  const rawSteps = Array.isArray(rawOutput && rawOutput.steps) ? rawOutput.steps : [];
  const truncated = Boolean(rawOutput && rawOutput.truncated) || rawSteps.length > MAX_STEPS;
  const steps = rawSteps.length > MAX_STEPS ? rawSteps.slice(0, MAX_STEPS) : rawSteps;
  const hasDeltas = steps.some(s => Boolean(s.delta));
  const keyframes = hasDeltas ? buildKeyframes(steps) : null;

  return {
    steps,
    keyframes,
    result: rawOutput ? rawOutput.result : null,
    correctnessCheck:
      (rawOutput && rawOutput.correctnessCheck) || { passed: true, details: "Completed." },
    truncated,
    totalGeneratedSteps: (rawOutput && rawOutput.totalGeneratedSteps) || rawSteps.length
  };
};
