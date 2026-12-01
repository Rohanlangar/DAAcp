import { createStepRecorder } from "../../types/pluginContract";
import {
  createArrayInputConfig,
  validateArrayInput,
  generateRandomArray,
  verifySortedPermutation,
  STANDARD_SORT_PRESETS
} from "../shared/arrayHelpers";

const MAX_SIZE = 24;

const insertionSortPlugin = {
  meta: {
    id: "insertion-sort",
    name: "Insertion Sort",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Iterative",
    problemType: "sorting",
    route: "/lab/unit1/insertion-sort",
    visualizer: "array",
    heavy: false,
    minSize: 2,
    defaultSize: 8,
    maxInputSize: MAX_SIZE,
    complexity: {
      best: "Ω(n)",
      average: "Θ(n²)",
      worst: "O(n²)",
      space: "O(1)"
    },
    overview:
      "Builds the final sorted prefix one element at a time by shifting larger sorted elements right and inserting the key.",
    correctness:
      "Loop Invariant: At the start of each iteration i, subarray arr[0..i-1] consists of the elements originally in 0..i-1 in sorted order.",
    pseudocode: [
      "function InsertionSort(arr):",
      "  for i = 1 to arr.length - 1:",
      "    key = arr[i]; j = i - 1",
      "    while j >= 0 and arr[j] > key:",
      "      arr[j + 1] = arr[j]  // shift right",
      "      j = j - 1",
      "    arr[j + 1] = key  // insert key"
    ],
    presets: STANDARD_SORT_PRESETS
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE }),
  generateInput: ({ size = 8 } = {}) => ({ array: generateRandomArray(size, 2, MAX_SIZE) }),
  validateInput: input => validateArrayInput(input, { maxSize: MAX_SIZE }),

  run: input => {
    const original = [...input.array];
    const arr = [...input.array];
    const rec = createStepRecorder();
    let comparisons = 0;
    let shifts = 0;

    const roles = (sortedUntil, extras = {}) => {
      const r = {};
      arr.forEach((_, idx) => {
        if (extras[idx]) r[idx] = extras[idx];
        else if (idx <= sortedUntil) r[idx] = "sorted";
        else r[idx] = "active";
      });
      return r;
    };

    rec.push({
      type: "init",
      payload: { array: [...arr], roles: roles(0) },
      pseudocodeLine: 0,
      explanation: `Initial sorted prefix is arr[0] = ${arr[0]}.`,
      variables: { i: 1, j: "—", key: "—" },
      stats: { comparisons, shifts }
    });

    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;

      rec.push({
        type: "pick-key",
        payload: { array: [...arr], low: i, roles: roles(i - 1, { [i]: "pivot" }) },
        pseudocodeLine: 2,
        explanation: `Pick key = arr[${i}] = ${key} to insert into sorted prefix [0..${i - 1}].`,
        variables: { i, j, key },
        stats: { comparisons, shifts }
      });

      while (j >= 0) {
        comparisons += 1;
        const shouldShift = arr[j] > key;
        rec.push({
          type: "compare",
          payload: {
            array: [...arr],
            low: j,
            high: j + 1,
            roles: roles(i - 1, { [j]: "comparing", [j + 1]: "pivot" })
          },
          pseudocodeLine: 3,
          explanation: shouldShift
            ? `arr[${j}] (${arr[j]}) > key (${key}): shift ${arr[j]} right.`
            : `arr[${j}] (${arr[j]}) <= key (${key}): insertion position found.`,
          variables: { i, j, key, "arr[j]": arr[j] },
          stats: { comparisons, shifts }
        });

        if (!shouldShift) break;

        arr[j + 1] = arr[j];
        shifts += 1;
        rec.push({
          type: "shift",
          payload: { array: [...arr], roles: roles(i, { [j + 1]: "swapping" }) },
          pseudocodeLine: 4,
          explanation: `Shifted ${arr[j + 1]} into arr[${j + 1}].`,
          variables: { i, j, key },
          stats: { comparisons, shifts }
        });
        j -= 1;
      }

      arr[j + 1] = key;
      shifts += 1;
      rec.push({
        type: "insert",
        payload: { array: [...arr], roles: roles(i, { [j + 1]: "found" }) },
        pseudocodeLine: 6,
        explanation: `Inserted key = ${key} at arr[${j + 1}]. Prefix [0..${i}] is now sorted.`,
        variables: { i, j: j + 1, key },
        stats: { comparisons, shifts }
      });
    }

    const doneRoles = {};
    arr.forEach((_, idx) => {
      doneRoles[idx] = "sorted";
    });
    rec.push({
      type: "done",
      payload: { array: [...arr], roles: doneRoles },
      pseudocodeLine: 0,
      explanation: `Insertion Sort complete! Sorted: [${arr.join(", ")}].`,
      variables: { i: arr.length, key: "—" },
      stats: { comparisons, shifts }
    });

    return rec.finalize({ sortedArray: [...arr] }, verifySortedPermutation(original, arr));
  }
};

export default insertionSortPlugin;
