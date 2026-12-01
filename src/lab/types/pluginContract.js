/**
 * ============================================================================
 * DAA ALGORITHM LAB — PLUGIN CONTRACT & WORKED EXAMPLE
 * ============================================================================
 *
 * Every algorithm in the DAA Algorithm Lab implements ONE uniform plugin
 * interface. The central `algorithmRegistry.js`, `AlgorithmPage`, `LabSidebar`,
 * `CompareDialog`, `PlaybackEngine`, `BenchmarkEngine`, and `QuizMode` all
 * read plugins strictly through this contract.
 *
 * HOW TO ADD A NEW ALGORITHM (3-STEP CHECKLIST):
 *   1. Create a plugin file in `src/lab/algorithms/unitX-.../<algoName>.js`
 *      exporting a plugin object matching the shape below.
 *   2. Register it in `src/lab/registry/algorithmRegistry.js`.
 *   3. Add unit tests for its pure `run()` output & `correctnessCheck` in
 *      `src/lab/__tests__/`.
 *   (Gatsby routing in `gatsby-node.js` and the sidebar read the registry
 *    automatically — no manual route wiring needed!)
 *
 * ----------------------------------------------------------------------------
 * TYPE DEFINITIONS (JSDoc Contract)
 * ----------------------------------------------------------------------------
 *
 * @typedef {"unit1"|"unit2"|"unit3"|"unit4"|"unit5"|"unit6"|"tsp"} SyllabusUnitId
 *
 * @typedef {"array"|"recursion"|"array+recursion"|"dp-table"|"graph"|"flow"|"board"|"tree"|"plane2d"|"logic"|"plot"|"interactive"} VisualizerType
 *
 * @typedef {Object} StepEvent
 * @property {string} type
 *   Semantic event tag, e.g. "init", "compare", "swap", "split", "merge",
 *   "write", "call", "return", "found", "not-found", "done", "table-cell".
 * @property {Object} [payload]
 *   Full visual state snapshot at this step (preferred for small structures
 *   like arrays, boards, small graphs).
 * @property {Object} [delta]
 *   Incremental patch over the previous state (preferred for large DP tables
 *   or matrices so step history stays memory-efficient). Example:
 *   `delta: { tableCells: [{ row: 2, col: 3, value: 5 }], highlights: [...] }`.
 *   `playbackEngine.resolveStepState(steps, index)` automatically applies
 *   deltas using keyframes every 50 steps.
 * @property {number} pseudocodeLine
 *   0-based line index into `plugin.meta.pseudocode` to highlight.
 * @property {string} explanation
 *   One-line plain-English narration shown to the student.
 * @property {Object.<string, any>} variables
 *   Key/value pairs shown in the Live Variables panel (e.g. `{ low: 0, high: 7, mid: 3 }`).
 * @property {Object.<string, number>} stats
 *   Cumulative operation counters (e.g. `{ comparisons: 3, swaps: 0, recursiveCalls: 2 }`).
 * @property {Array<Object>} [callStack]
 *   For recursive algorithms: active call frames [{ id, label, args, depth }].
 * @property {Object} [recursionTree]
 *   For recursive algorithms: `{ nodes: [...], activeNodeId: string }` for live tree rendering.
 *
 * @typedef {Object} RunOutput
 * @property {StepEvent[]} steps
 *   Granular trace capped at `MAX_STEPS` (20,000) via `createStepRecorder()`.
 * @property {any} result
 *   Final computed answer.
 * @property {{ passed: boolean, details: string }} correctnessCheck
 *   Automated post-condition check (e.g. verifies array is sorted, index matches target).
 * @property {boolean} [truncated]
 *   Set true automatically if `MAX_STEPS` cap was hit.
 * @property {number} [totalGeneratedSteps]
 *   Total steps emitted before cap truncation.
 */

export const MAX_STEPS = 20000;

/**
 * Helper to record granular steps safely with an automatic 20,000-step cap
 * so large or custom inputs never exhaust browser memory.
 *
 * Usage inside `run(input)`:
 *   const rec = createStepRecorder();
 *   rec.push({ type: "compare", payload: {...}, pseudocodeLine: 4, explanation: "...", variables: {...}, stats: {...} });
 *   return rec.finalize(result, correctnessCheck);
 */
export const createStepRecorder = (maxSteps = MAX_STEPS) => {
  const steps = [];
  let totalGeneratedSteps = 0;
  let truncated = false;

  const push = step => {
    totalGeneratedSteps += 1;
    if (steps.length < maxSteps) {
      steps.push(step);
    } else {
      truncated = true;
    }
  };

  const finalize = (result, correctnessCheck) => ({
    steps,
    result,
    correctnessCheck: correctnessCheck || { passed: true, details: "Completed." },
    truncated,
    totalGeneratedSteps
  });

  return { push, finalize, get count() { return steps.length; }, get isTruncated() { return truncated; } };
};

/**
 * ============================================================================
 * COMPLETE WORKED EXAMPLE — BINARY SEARCH (Copy this template!)
 * ============================================================================
 *
 * Notice every required section:
 *   1. `meta` (unit, strategy, problemType, route, visualizer, heavy, caps,
 *      complexity, overview, correctness, pseudocode, presets)
 *   2. `inputConfig` (custom parser & formatter)
 *   3. `generateInput(options)`
 *   4. `validateInput(input)`
 *   5. `run(input)` returning `{ steps, result, correctnessCheck, truncated }`
 */
export const WORKED_EXAMPLE_BINARY_SEARCH = {
  meta: {
    id: "binary-search",
    name: "Binary Search",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Decrease & Conquer",
    problemType: "searching",
    route: "/lab/unit1/binary-search",
    visualizer: "array",
    heavy: false, // Light algorithm -> runs synchronously on main thread
    minSize: 3,
    defaultSize: 12,
    maxInputSize: 32,
    recurrence: "T(n) = T(n/2) + Θ(1)",
    complexity: {
      best: "O(1)",
      average: "O(log n)",
      worst: "O(log n)",
      space: "O(1)"
    },
    overview:
      "Searches a sorted array by repeatedly halving the active search interval [low..high] around its midpoint.",
    correctness:
      "Loop Invariant: If `target` exists in the array, then `target` is contained within the subarray `arr[low..high]` at the start of every iteration.",
    pseudocode: [
      "function BinarySearch(arr, target):",
      "  low = 0; high = arr.length - 1",
      "  while low <= high:",
      "    mid = floor((low + high) / 2)",
      "    if arr[mid] == target:",
      "      return mid  // target found",
      "    else if arr[mid] < target:",
      "      low = mid + 1  // search right half",
      "    else:",
      "      high = mid - 1  // search left half",
      "  return -1  // target not present"
    ],
    presets: [
      {
        id: "bs-found-middle",
        label: "Target in Right Half",
        description: "Sorted 11-element array searching for 42",
        input: { array: [4, 8, 12, 17, 23, 29, 35, 42, 51, 64, 78], target: 42 }
      },
      {
        id: "bs-first-hit",
        label: "Best Case (Middle Hit)",
        description: "Finds target on the very first comparison",
        input: { array: [10, 20, 30, 40, 50, 60, 70], target: 40 }
      },
      {
        id: "bs-missing",
        label: "Worst Case (Not Found)",
        description: "Target absent — exhausts full O(log n) search depth",
        input: { array: [5, 11, 19, 24, 31, 45, 58, 72], target: 27 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Array Length (n)",
    customPlaceholder: "Sorted numbers | target  (e.g. 3, 7, 12, 19, 25 | 19)",
    customHelp: "Enter comma-separated sorted integers, followed by `| target`. Max 32 items.",
    formatInput: input => `${(input.array || []).join(", ")} | ${input.target}`,
    parseCustom: text => {
      const parts = String(text || "").split("|");
      const rawNums = (parts[0] || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
        .map(Number);

      if (rawNums.length < 1 || rawNums.some(Number.isNaN)) {
        return { valid: false, error: "Provide valid comma-separated numbers before `|`." };
      }
      if (rawNums.length > 32) {
        return { valid: false, error: "Maximum 32 elements allowed to keep visualization readable." };
      }
      const sorted = [...rawNums].sort((a, b) => a - b);
      const target = parts.length > 1 && parts[1].trim() !== "" ? Number(parts[1].trim()) : sorted[Math.floor(sorted.length / 2)];
      if (Number.isNaN(target)) {
        return { valid: false, error: "Target after `|` must be a valid number." };
      }
      return { valid: true, value: { array: sorted, target } };
    }
  },

  generateInput: ({ size = 12 } = {}) => {
    const clamped = Math.max(3, Math.min(size, 32));
    const arr = [];
    let current = Math.floor(Math.random() * 6) + 2;
    for (let i = 0; i < clamped; i++) {
      arr.push(current);
      current += Math.floor(Math.random() * 8) + 2;
    }
    // 80% chance target is in array, 20% missing edge case
    const pickExisting = Math.random() < 0.8;
    const target = pickExisting
      ? arr[Math.floor(Math.random() * arr.length)]
      : arr[Math.floor(arr.length / 2)] + 1;
    return { array: arr, target };
  },

  validateInput: input => {
    if (!input || !Array.isArray(input.array) || input.array.length < 1) {
      return { valid: false, error: "Input must include a non-empty array." };
    }
    if (input.array.length > 32) {
      return { valid: false, error: "Input size capped at 32 elements for Binary Search." };
    }
    if (typeof input.target !== "number" || Number.isNaN(input.target)) {
      return { valid: false, error: "Target must be a valid number." };
    }
    for (let i = 1; i < input.array.length; i++) {
      if (input.array[i] < input.array[i - 1]) {
        return { valid: false, error: "Binary Search requires a sorted (non-decreasing) array." };
      }
    }
    return { valid: true, normalized: { array: [...input.array], target: input.target } };
  },

  run: input => {
    const arr = [...input.array];
    const target = input.target;
    const rec = createStepRecorder();

    let low = 0;
    let high = arr.length - 1;
    let comparisons = 0;
    let iterations = 0;
    let foundIndex = -1;

    const buildRoles = (l, h, midIdx = null, found = null) => {
      const roles = {};
      for (let idx = 0; idx < arr.length; idx++) {
        if (found === idx) roles[idx] = "found";
        else if (midIdx === idx) roles[idx] = "comparing";
        else if (idx < l || idx > h) roles[idx] = "discarded";
        else roles[idx] = "active";
      }
      return roles;
    };

    rec.push({
      type: "init",
      payload: { array: arr, target, low, high, mid: null, roles: buildRoles(low, high) },
      pseudocodeLine: 1,
      explanation: `Initialize search bounds: low = ${low}, high = ${high}, target = ${target}.`,
      variables: { low, high, mid: "—", target, "arr[mid]": "—" },
      stats: { comparisons, iterations }
    });

    while (low <= high) {
      iterations += 1;
      const mid = Math.floor((low + high) / 2);
      const midVal = arr[mid];

      rec.push({
        type: "midpoint",
        payload: { array: arr, target, low, high, mid, roles: buildRoles(low, high, mid) },
        pseudocodeLine: 3,
        explanation: `Compute midpoint mid = floor((${low} + ${high}) / 2) = ${mid} (value ${midVal}).`,
        variables: { low, high, mid, target, "arr[mid]": midVal },
        stats: { comparisons, iterations }
      });

      comparisons += 1;
      if (midVal === target) {
        foundIndex = mid;
        rec.push({
          type: "found",
          payload: { array: arr, target, low, high, mid, foundIndex: mid, roles: buildRoles(low, high, mid, mid) },
          pseudocodeLine: 5,
          explanation: `Compare arr[${mid}] (${midVal}) == ${target}. Match found at index ${mid}!`,
          variables: { low, high, mid, target, "arr[mid]": midVal, result: mid },
          stats: { comparisons, iterations }
        });
        break;
      } else if (midVal < target) {
        rec.push({
          type: "compare",
          payload: { array: arr, target, low, high, mid, roles: buildRoles(low, high, mid) },
          pseudocodeLine: 6,
          explanation: `arr[${mid}] (${midVal}) < ${target}, so discard left half [${low}..${mid}].`,
          variables: { low, high, mid, target, "arr[mid]": midVal },
          stats: { comparisons, iterations }
        });
        low = mid + 1;
        rec.push({
          type: "narrow",
          payload: { array: arr, target, low, high, mid: null, roles: buildRoles(low, high) },
          pseudocodeLine: 7,
          explanation: `Advance low to ${low}. New active window: [${low}..${high}].`,
          variables: { low, high, mid, target, "arr[mid]": "—" },
          stats: { comparisons, iterations }
        });
      } else {
        rec.push({
          type: "compare",
          payload: { array: arr, target, low, high, mid, roles: buildRoles(low, high, mid) },
          pseudocodeLine: 8,
          explanation: `arr[${mid}] (${midVal}) > ${target}, so discard right half [${mid}..${high}].`,
          variables: { low, high, mid, target, "arr[mid]": midVal },
          stats: { comparisons, iterations }
        });
        high = mid - 1;
        rec.push({
          type: "narrow",
          payload: { array: arr, target, low, high, mid: null, roles: buildRoles(low, high) },
          pseudocodeLine: 9,
          explanation: `Move high to ${high}. New active window: [${low}..${high}].`,
          variables: { low, high, mid, target, "arr[mid]": "—" },
          stats: { comparisons, iterations }
        });
      }
    }

    if (foundIndex === -1) {
      rec.push({
        type: "not-found",
        payload: { array: arr, target, low, high, mid: null, foundIndex: -1, roles: buildRoles(low, high) },
        pseudocodeLine: 10,
        explanation: `low (${low}) > high (${high}); target ${target} is not in the array. Return -1.`,
        variables: { low, high, mid: "—", target, result: -1 },
        stats: { comparisons, iterations }
      });
    }

    const existsInArray = arr.includes(target);
    const passed =
      foundIndex === -1 ? !existsInArray : arr[foundIndex] === target;

    return rec.finalize(
      { foundIndex, target, found: foundIndex !== -1 },
      {
        passed,
        details:
          foundIndex !== -1
            ? `Verified: arr[${foundIndex}] === ${target}.`
            : `Verified: ${target} is absent from the sorted array (returned -1).`
      }
    );
  }
};
