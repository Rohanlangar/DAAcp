/**
 * Runs a plugin either on the main thread (default for light algorithms) or
 * inside `labHeavy.worker.js` (only when `plugin.meta.heavy === true`).
 */

import { normalizeRunOutput } from "./playbackEngine";
import LabHeavyWorker from "./labHeavy.worker";

let activeWorker = null;
let requestCounter = 0;

export const runPluginSimulation = (plugin, input) => {
  if (!plugin || typeof plugin.run !== "function") {
    return Promise.reject(new Error("Invalid algorithm plugin."));
  }

  // Light algorithms run directly on the main thread
  if (!plugin.meta || !plugin.meta.heavy || typeof Worker === "undefined") {
    try {
      const rawOutput = plugin.run(input);
      return Promise.resolve(normalizeRunOutput(rawOutput));
    } catch (err) {
      return Promise.reject(err);
    }
  }

  // Heavy algorithms run in Web Worker
  return new Promise((resolve, reject) => {
    try {
      if (activeWorker) {
        activeWorker.terminate();
      }
      activeWorker = new LabHeavyWorker();
      const requestId = ++requestCounter;

      activeWorker.onmessage = ({ data }) => {
        if (!data || data.requestId !== requestId) return;
        if (data.ok) {
          resolve(data.output);
        } else {
          reject(new Error(data.error || "Heavy worker execution failed."));
        }
      };

      activeWorker.onerror = err => {
        reject(new Error((err && err.message) || "Worker runtime error."));
      };

      activeWorker.postMessage({
        requestId,
        pluginId: plugin.meta.id,
        input
      });
    } catch (err) {
      // Safe fallback to main thread if worker instantiation fails
      try {
        resolve(normalizeRunOutput(plugin.run(input)));
      } catch (syncErr) {
        reject(syncErr);
      }
    }
  });
};

export const terminateHeavyWorker = () => {
  if (activeWorker) {
    activeWorker.terminate();
    activeWorker = null;
  }
};
