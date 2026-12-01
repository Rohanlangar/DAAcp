import { createStepRecorder } from "../../types/pluginContract";
import {
  createArrayInputConfig,
  validateArrayInput,
  generateRandomArray
} from "../shared/arrayHelpers";

const MAX_SIZE = 32;

const linearSearchPlugin = {
  meta: {
    id: "linear-search",
    name: "Linear Search",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Iterative",
    problemType: "searching",
    route: "/lab/unit1/linear-search",
    visualizer: "array",
    heavy: false,
    minSize: 2,
    defaultSize: 10,
    maxInputSize: MAX_SIZE,
    complexity: {
      best: "O(1)",
      average: "O(n)",
      worst: "O(n)",
      space: "O(1)"
    },
    overview:
      "Sequentially inspects each array element from index 0 to n - 1 until the target is found or the array ends.",
    correctness:
      "Loop Invariant: At the start of iteration i, target does not appear in arr[0..i-1]. Upon termination, either arr[i] == target or i == n (absent).",
    pseudocode: [
      "function LinearSearch(arr, target):",
      "  for i = 0 to arr.length - 1:",
      "    if arr[i] == target:",
      "      return i  // found target",
      "  return -1  // not found"
    ],
    presets: [
      {
        id: "ls-middle",
        label: "Average Case (Middle Hit)",
        description: "Finds target halfway through unsorted array",
        input: { array: [14, 7, 29, 3, 42, 18, 5, 31], target: 42 }
      },
      {
        id: "ls-first",
        label: "Best Case (Index 0)",
        description: "Immediate match on first comparison (O(1))",
        input: { array: [25, 11, 8, 19, 34, 6], target: 25 }
      },
      {
        id: "ls-missing",
        label: "Worst Case (Not Found)",
        description: "Scans all n elements before returning -1",
        input: { array: [12, 45, 7, 23, 61, 19, 8], target: 99 }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE, minSize: 2, withParam: "target" }),

  generateInput: ({ size = 10 } = {}) => {
    const arr = generateRandomArray(size, 2, MAX_SIZE);
    const pick = Math.random() < 0.8 ? arr[Math.floor(Math.random() * arr.length)] : 999;
    return { array: arr, target: pick };
  },

  validateInput: input => validateArrayInput(input, { minSize: 2, maxSize: MAX_SIZE, withParam: "target" }),

  run: input => {
    const arr = [...input.array];
    const target = input.target;
    const rec = createStepRecorder();
    let comparisons = 0;
    let foundIndex = -1;

    const roles = (cur, found = -1) => {
      const r = {};
      arr.forEach((_, idx) => {
        if (idx === found) r[idx] = "found";
        else if (idx === cur) r[idx] = "comparing";
        else if (idx < cur) r[idx] = "discarded";
        else r[idx] = "active";
      });
      return r;
    };

    rec.push({
      type: "init",
      payload: { array: arr, target, roles: roles(-1) },
      pseudocodeLine: 0,
      explanation: `Begin Linear Search for target = ${target} across ${arr.length} elements.`,
      variables: { i: 0, target, "arr[i]": "—" },
      stats: { comparisons }
    });

    for (let i = 0; i < arr.length; i++) {
      comparisons += 1;
      rec.push({
        type: "compare",
        payload: { array: arr, target, low: i, roles: roles(i) },
        pseudocodeLine: 2,
        explanation: `Compare arr[${i}] (${arr[i]}) with target (${target}).`,
        variables: { i, target, "arr[i]": arr[i] },
        stats: { comparisons }
      });

      if (arr[i] === target) {
        foundIndex = i;
        rec.push({
          type: "found",
          payload: { array: arr, target, foundIndex: i, roles: roles(i, i) },
          pseudocodeLine: 3,
          explanation: `Match found! arr[${i}] == ${target}. Return ${i}.`,
          variables: { i, target, "arr[i]": arr[i], result: i },
          stats: { comparisons }
        });
        break;
      }
    }

    if (foundIndex === -1) {
      rec.push({
        type: "not-found",
        payload: { array: arr, target, foundIndex: -1, roles: roles(arr.length) },
        pseudocodeLine: 4,
        explanation: `Scanned all ${arr.length} items without finding ${target}. Return -1.`,
        variables: { i: arr.length, target, result: -1 },
        stats: { comparisons }
      });
    }

    const expectedIdx = arr.indexOf(target);
    const passed = foundIndex === expectedIdx;
    return rec.finalize(
      { foundIndex, target, found: foundIndex !== -1 },
      {
        passed,
        details: passed
          ? foundIndex !== -1
            ? `Verified: first occurrence of ${target} is at index ${foundIndex}.`
            : `Verified: ${target} is not present in the array.`
          : "Verification failed."
      }
    );
  }
};

export default linearSearchPlugin;
