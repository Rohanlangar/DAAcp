import { createStepRecorder } from "../../types/pluginContract";
import { createArrayInputConfig, validateArrayInput, generateRandomArray } from "../shared/arrayHelpers";

const MAX_SIZE = 20;

const countingInversionsPlugin = {
  meta: {
    id: "counting-inversions",
    name: "Counting Inversions (D&C)",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "inversions",
    route: "/lab/dc/counting-inversions",
    visualizer: "array+recursion",
    heavy: false,
    minSize: 2,
    defaultSize: 7,
    maxInputSize: MAX_SIZE,
    recurrence: "T(n) = 2T(n/2) + Θ(n)",
    complexity: {
      best: "Ω(n log n)",
      average: "Θ(n log n)",
      worst: "O(n log n)",
      space: "O(n)"
    },
    overview:
      "Counts all pairs (i, j) with i < j and arr[i] > arr[j] in O(n log n) time by summing split inversions during Merge Sort.",
    correctness:
      "Every inversion (i, j) is either wholly in left half, wholly in right half, or crosses mid. When R[j] < L[i], all remaining elements L[i..end] form inversions with R[j].",
    pseudocode: [
      "function CountInversions(arr, left, right):",
      "  if left >= right: return 0",
      "  mid = floor((left + right) / 2)",
      "  inv = CountInversions(arr, left, mid)",
      "      + CountInversions(arr, mid + 1, right)",
      "  while merging L and R:",
      "    if L[i] <= R[j]: arr[k++] = L[i++]",
      "    else: arr[k++] = R[j++]; inv += (L.length - i)",
      "  return inv"
    ],
    presets: [
      {
        id: "inv-mixed",
        label: "Classic Example [2, 4, 1, 3, 5] (3 inversions)",
        description: "Inversions: (2,1), (4,1), (4,3)",
        input: { array: [2, 4, 1, 3, 5] }
      },
      {
        id: "inv-reverse",
        label: "Maximum Inversions [6, 5, 4, 3, 2, 1] (15 inversions)",
        description: "Reverse sorted array yields n(n-1)/2 inversions",
        input: { array: [6, 5, 4, 3, 2, 1] }
      },
      {
        id: "inv-sorted",
        label: "Zero Inversions [3, 7, 11, 18, 25]",
        description: "Already sorted array has 0 inversions",
        input: { array: [3, 7, 11, 18, 25] }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE }),
  generateInput: ({ size = 7 } = {}) => ({ array: generateRandomArray(size, 2, MAX_SIZE) }),
  validateInput: input => validateArrayInput(input, { maxSize: MAX_SIZE }),

  run: input => {
    const orig = [...input.array];
    const arr = [...input.array];
    const rec = createStepRecorder();
    let totalInversions = 0;
    let comparisons = 0;
    let nodeCounter = 0;

    const callStack = [];
    const treeNodes = [];
    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = activeId => ({ nodes: treeNodes.map(n => ({ ...n })), activeNodeId: activeId });

    const countSplit = (left, right, depth, parentId) => {
      const nodeId = `inv-${++nodeCounter}`;
      const nodeObj = {
        id: nodeId,
        parentId,
        label: `[${left}..${right}]`,
        sublabel: "inv=0",
        depth,
        status: "active"
      };
      treeNodes.push(nodeObj);
      callStack.push({ id: nodeId, label: `CountInv(${left}, ${right})`, depth });

      if (left >= right) {
        nodeObj.status = "done";
        callStack.pop();
        return 0;
      }

      const mid = Math.floor((left + right) / 2);
      const leftInv = countSplit(left, mid, depth + 1, nodeId);
      const rightInv = countSplit(mid + 1, right, depth + 1, nodeId);

      const L = arr.slice(left, mid + 1);
      const R = arr.slice(mid + 1, right + 1);
      let i = 0, j = 0, k = left, splitInv = 0;

      while (i < L.length && j < R.length) {
        comparisons += 1;
        if (L[i] <= R[j]) {
          arr[k++] = L[i++];
        } else {
          const added = L.length - i;
          splitInv += added;
          totalInversions += added;
          arr[k] = R[j];
          rec.push({
            type: "split-inversion",
            payload: {
              array: [...arr],
              range: [left, right],
              leftBuf: [...L],
              rightBuf: [...R],
              inversions: totalInversions,
              roles: { [k]: "swapping" }
            },
            pseudocodeLine: 7,
            explanation: `R[${j}] (${R[j]}) < L[${i}] (${L[i]}): adds ${added} split inversion(s) -> total = ${totalInversions}.`,
            variables: { left, mid, right, "addedInv": added, totalInversions },
            stats: { comparisons, totalInversions },
            callStack: cloneStack(),
            recursionTree: cloneTree(nodeId)
          });
          j += 1;
          k += 1;
        }
      }
      while (i < L.length) arr[k++] = L[i++];
      while (j < R.length) arr[k++] = R[j++];

      const subTotal = leftInv + rightInv + splitInv;
      nodeObj.status = "done";
      nodeObj.sublabel = `inv=${subTotal}`;
      rec.push({
        type: "return",
        payload: { array: [...arr], range: [left, right], inversions: totalInversions, roles: {} },
        pseudocodeLine: 8,
        explanation: `Range [${left}..${right}] yielded ${subTotal} inversion(s) (${leftInv} L + ${rightInv} R + ${splitInv} split).`,
        variables: { left, right, subTotal, totalInversions },
        stats: { comparisons, totalInversions },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      callStack.pop();
      return subTotal;
    };

    const resultInv = countSplit(0, arr.length - 1, 0, null);
    let brute = 0;
    for (let x = 0; x < orig.length; x++) {
      for (let y = x + 1; y < orig.length; y++) {
        if (orig[x] > orig[y]) brute += 1;
      }
    }

    return rec.finalize(
      { inversions: resultInv, sortedArray: arr },
      {
        passed: resultInv === brute,
        details: `Verified: D&C count (${resultInv}) matches exact O(n²) pair count (${brute}).`
      }
    );
  }
};

export default countingInversionsPlugin;
