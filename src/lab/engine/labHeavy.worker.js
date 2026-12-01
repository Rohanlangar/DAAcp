/* eslint-disable no-restricted-globals */
/**
 * Dedicated Web Worker for heavy DAA Algorithm Lab plugins (`meta.heavy === true`).
 * Light algorithms run synchronously on the main thread via `stepWorkerHost.js`.
 *
 * Bundled automatically by `gatsby-node.js` (`*.worker.js` -> `worker-loader`).
 */

import { normalizeRunOutput } from "./playbackEngine";
import heldKarpDpPlugin from "../algorithms/unit3-dp/heldKarpDp";
import nQueensPlugin from "../algorithms/unit4-greedy-backtracking/nQueens";
import subsetSumPlugin from "../algorithms/unit4-greedy-backtracking/subsetSum";
import sudokuSolverPlugin from "../algorithms/unit4-greedy-backtracking/sudokuSolver";

const HEAVY_PLUGIN_RUNNERS = {
  "held-karp-dp": heldKarpDpPlugin.run,
  "n-queens": nQueensPlugin.run,
  "subset-sum": subsetSumPlugin.run,
  "sudoku-solver": sudokuSolverPlugin.run
};

export const registerHeavyRunner = (id, runner) => {
  HEAVY_PLUGIN_RUNNERS[id] = runner;
};

if (typeof self !== "undefined") {
  self.onmessage = ({ data }) => {
    const { requestId, pluginId, input } = data || {};
    try {
      const runner = HEAVY_PLUGIN_RUNNERS[pluginId];
      if (!runner) {
        throw new Error(`No heavy worker runner registered for plugin "${pluginId}".`);
      }
      const rawOutput = runner(input);
      const normalized = normalizeRunOutput(rawOutput);
      self.postMessage({ requestId, ok: true, output: normalized });
    } catch (err) {
      self.postMessage({
        requestId,
        ok: false,
        error: err && err.message ? err.message : "Worker execution failed"
      });
    }
  };
}
