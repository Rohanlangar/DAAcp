import { createStepRecorder } from "../../types/pluginContract";
import {
  createArrayInputConfig,
  validateArrayInput,
  generateRandomArray,
  verifySortedPermutation,
  STANDARD_SORT_PRESETS
} from "../shared/arrayHelpers";

const MAX_SIZE = 24;

const bubbleSortPlugin = {
  meta: {
    id: "bubble-sort",
    name: "Bubble Sort",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Iterative",
    problemType: "sorting",
    route: "/lab/unit1/bubble-sort",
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
      "Repeatedly steps through adjacent pairs and swaps out-of-order elements so the largest values bubble to the end, stopping early if a pass performs zero swaps.",
    correctness:
      "After pass i, the largest i + 1 elements are placed in their final sorted positions at the tail of the array.",
    pseudocode: [
      "function BubbleSort(arr):",
      "  for i = 0 to arr.length - 2:",
      "    swapped = false",
      "    for j = 0 to arr.length - i - 2:",
      "      if arr[j] > arr[j + 1]:",
      "        swap(arr[j], arr[j + 1]); swapped = true",
      "    if not swapped: break  // already sorted"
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
    let swaps = 0;

    const roles = (tailStart, extras = {}) => {
      const r = {};
      arr.forEach((_, idx) => {
        if (extras[idx]) r[idx] = extras[idx];
        else if (idx >= tailStart) r[idx] = "sorted";
        else r[idx] = "active";
      });
      return r;
    };

    rec.push({
      type: "init",
      payload: { array: [...arr], roles: roles(arr.length) },
      pseudocodeLine: 0,
      explanation: `Begin Bubble Sort on ${arr.length} elements.`,
      variables: { i: 0, j: 0, swapped: false },
      stats: { comparisons, swaps }
    });

    for (let i = 0; i < arr.length - 1; i++) {
      let swapped = false;
      const tailStart = arr.length - i;

      for (let j = 0; j < arr.length - i - 1; j++) {
        comparisons += 1;
        const doSwap = arr[j] > arr[j + 1];

        rec.push({
          type: "compare",
          payload: {
            array: [...arr],
            low: j,
            high: j + 1,
            roles: roles(tailStart, { [j]: "comparing", [j + 1]: "comparing" })
          },
          pseudocodeLine: 4,
          explanation: doSwap
            ? `arr[${j}] (${arr[j]}) > arr[${j + 1}] (${arr[j + 1]}): swap adjacent elements.`
            : `arr[${j}] (${arr[j]}) <= arr[${j + 1}] (${arr[j + 1]}): keep order.`,
          variables: { i, j, swapped, "arr[j]": arr[j], "arr[j+1]": arr[j + 1] },
          stats: { comparisons, swaps }
        });

        if (doSwap) {
          const t = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = t;
          swapped = true;
          swaps += 1;

          rec.push({
            type: "swap",
            payload: {
              array: [...arr],
              roles: roles(tailStart, { [j]: "swapping", [j + 1]: "swapping" })
            },
            pseudocodeLine: 5,
            explanation: `Swapped -> arr[${j}]=${arr[j]}, arr[${j + 1}]=${arr[j + 1]}.`,
            variables: { i, j, swapped },
            stats: { comparisons, swaps }
          });
        }
      }

      if (!swapped) {
        rec.push({
          type: "early-exit",
          payload: { array: [...arr], roles: roles(0) },
          pseudocodeLine: 6,
          explanation: `No swaps in pass ${i}; array is sorted! Early exit (Best Case Ω(n)).`,
          variables: { i, swapped: false },
          stats: { comparisons, swaps }
        });
        break;
      }
    }

    const doneRoles = {};
    arr.forEach((_, idx) => {
      doneRoles[idx] = "sorted";
    });
    rec.push({
      type: "done",
      payload: { array: [...arr], roles: doneRoles },
      pseudocodeLine: 0,
      explanation: `Bubble Sort complete! Sorted: [${arr.join(", ")}].`,
      variables: {},
      stats: { comparisons, swaps }
    });

    return rec.finalize({ sortedArray: [...arr] }, verifySortedPermutation(original, arr));
  }
};

export default bubbleSortPlugin;
