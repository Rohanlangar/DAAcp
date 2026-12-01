import { createStepRecorder } from "../../types/pluginContract";
import {
  createArrayInputConfig,
  validateArrayInput,
  generateRandomArray,
  verifySortedPermutation,
  STANDARD_SORT_PRESETS
} from "../shared/arrayHelpers";

const MAX_SIZE = 24;

const selectionSortPlugin = {
  meta: {
    id: "selection-sort",
    name: "Selection Sort",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Iterative",
    problemType: "sorting",
    route: "/lab/unit1/selection-sort",
    visualizer: "array",
    heavy: false,
    minSize: 2,
    defaultSize: 8,
    maxInputSize: MAX_SIZE,
    complexity: {
      best: "Ω(n²)",
      average: "Θ(n²)",
      worst: "O(n²)",
      space: "O(1)"
    },
    overview:
      "Repeatedly scans the unsorted suffix to find the minimum element and swaps it into the next sorted slot.",
    correctness:
      "Loop Invariant: Before iteration i, arr[0..i-1] holds the i smallest elements in sorted order.",
    pseudocode: [
      "function SelectionSort(arr):",
      "  for i = 0 to arr.length - 2:",
      "    minIdx = i",
      "    for j = i + 1 to arr.length - 1:",
      "      if arr[j] < arr[minIdx]:",
      "        minIdx = j",
      "    swap(arr[i], arr[minIdx])"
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

    const roles = (sortedCount, extras = {}) => {
      const r = {};
      arr.forEach((_, idx) => {
        if (extras[idx]) r[idx] = extras[idx];
        else if (idx < sortedCount) r[idx] = "sorted";
        else r[idx] = "active";
      });
      return r;
    };

    rec.push({
      type: "init",
      payload: { array: [...arr], roles: roles(0) },
      pseudocodeLine: 0,
      explanation: `Begin Selection Sort on ${arr.length} elements.`,
      variables: { i: 0, minIdx: 0, j: "—" },
      stats: { comparisons, swaps }
    });

    for (let i = 0; i < arr.length - 1; i++) {
      let minIdx = i;
      rec.push({
        type: "select-start",
        payload: { array: [...arr], low: i, roles: roles(i, { [minIdx]: "pivot" }) },
        pseudocodeLine: 2,
        explanation: `Assume minimum in [${i}..${arr.length - 1}] is at minIdx = ${minIdx} (${arr[minIdx]}).`,
        variables: { i, minIdx, "arr[minIdx]": arr[minIdx] },
        stats: { comparisons, swaps }
      });

      for (let j = i + 1; j < arr.length; j++) {
        comparisons += 1;
        const isSmaller = arr[j] < arr[minIdx];
        rec.push({
          type: "compare",
          payload: {
            array: [...arr],
            low: i,
            mid: minIdx,
            high: j,
            roles: roles(i, { [minIdx]: "pivot", [j]: "comparing" })
          },
          pseudocodeLine: 4,
          explanation: isSmaller
            ? `arr[${j}] (${arr[j]}) < arr[${minIdx}] (${arr[minIdx]}): new minIdx = ${j}.`
            : `arr[${j}] (${arr[j]}) >= arr[${minIdx}] (${arr[minIdx]}): keep minIdx = ${minIdx}.`,
          variables: { i, j, minIdx, "arr[j]": arr[j], "arr[minIdx]": arr[minIdx] },
          stats: { comparisons, swaps }
        });

        if (isSmaller) {
          minIdx = j;
        }
      }

      if (minIdx !== i) {
        const tmp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = tmp;
        swaps += 1;
        rec.push({
          type: "swap",
          payload: { array: [...arr], roles: roles(i + 1, { [i]: "swapping", [minIdx]: "swapping" }) },
          pseudocodeLine: 6,
          explanation: `Swap arr[${i}] and arr[${minIdx}] -> ${arr[i]} placed in sorted position ${i}.`,
          variables: { i, minIdx },
          stats: { comparisons, swaps }
        });
      } else {
        rec.push({
          type: "keep",
          payload: { array: [...arr], roles: roles(i + 1, { [i]: "found" }) },
          pseudocodeLine: 6,
          explanation: `arr[${i}] (${arr[i]}) is already the minimum; no swap needed.`,
          variables: { i, minIdx },
          stats: { comparisons, swaps }
        });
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
      explanation: `Selection Sort complete! Sorted: [${arr.join(", ")}].`,
      variables: { i: arr.length - 1 },
      stats: { comparisons, swaps }
    });

    return rec.finalize({ sortedArray: [...arr] }, verifySortedPermutation(original, arr));
  }
};

export default selectionSortPlugin;
