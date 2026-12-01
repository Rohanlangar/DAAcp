import { createStepRecorder } from "../../types/pluginContract";

const MAX_MERGE_SORT_SIZE = 24;

const mergeSortPlugin = {
  meta: {
    id: "merge-sort",
    name: "Merge Sort",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "sorting",
    route: "/lab/dc/merge-sort",
    visualizer: "array+recursion",
    heavy: false,
    minSize: 2,
    defaultSize: 8,
    maxInputSize: MAX_MERGE_SORT_SIZE,
    recurrence: "T(n) = 2T(n/2) + Θ(n)",
    complexity: {
      best: "Ω(n log n)",
      average: "Θ(n log n)",
      worst: "O(n log n)",
      space: "O(n)"
    },
    overview:
      "Divides the array into two halves, recursively sorts each half, and merges the two sorted halves in linear time.",
    correctness:
      "By strong induction on subarray length m = right - left + 1: base case m = 1 is trivially sorted; inductive step merges two sorted subarrays of size <= ceil(m/2) into a single sorted subarray of length m.",
    pseudocode: [
      "function MergeSort(arr, left, right):",
      "  if left >= right: return",
      "  mid = floor((left + right) / 2)",
      "  MergeSort(arr, left, mid)      // sort left half",
      "  MergeSort(arr, mid + 1, right) // sort right half",
      "  L = arr[left..mid]; R = arr[mid+1..right]",
      "  i = 0; j = 0; k = left",
      "  while i < L.length and j < R.length:",
      "    if L[i] <= R[j]: arr[k++] = L[i++]",
      "    else: arr[k++] = R[j++]",
      "  copy remaining elements of L and R into arr"
    ],
    presets: [
      {
        id: "ms-standard",
        label: "Mixed 8 Elements",
        description: "Balanced array showing full 3-level recursion tree",
        input: { array: [38, 27, 43, 3, 9, 82, 10, 19] }
      },
      {
        id: "ms-reverse",
        label: "Reverse Sorted (Worst Work)",
        description: "Every merge interleaves elements cleanly",
        input: { array: [64, 52, 45, 37, 29, 21, 14, 8] }
      },
      {
        id: "ms-already-sorted",
        label: "Already Sorted",
        description: "Minimum comparisons during merge steps",
        input: { array: [5, 12, 18, 24, 31, 40, 55, 67] }
      },
      {
        id: "ms-duplicates",
        label: "Duplicates & Negatives",
        description: "Tests stability and negative values",
        input: { array: [12, -4, 7, 12, 0, -9, 7, 3] }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Array Length (n)",
    customPlaceholder: "Comma-separated integers (e.g. 38, 27, 43, 3, 9, 82, 10)",
    customHelp: `Enter 2 to ${MAX_MERGE_SORT_SIZE} comma-separated numbers.`,
    formatInput: input => (input && Array.isArray(input.array) ? input.array.join(", ") : ""),
    parseCustom: text => {
      const nums = String(text || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
        .map(Number);

      if (nums.length < 2 || nums.some(Number.isNaN)) {
        return { valid: false, error: "Provide at least 2 valid comma-separated numbers." };
      }
      if (nums.length > MAX_MERGE_SORT_SIZE) {
        return {
          valid: false,
          error: `Maximum ${MAX_MERGE_SORT_SIZE} elements allowed for readable recursion tree.`
        };
      }
      return { valid: true, value: { array: nums } };
    }
  },

  generateInput: ({ size = 8 } = {}) => {
    const clamped = Math.max(2, Math.min(size, MAX_MERGE_SORT_SIZE));
    const array = Array.from({ length: clamped }, () => Math.floor(Math.random() * 90) + 5);
    return { array };
  },

  validateInput: input => {
    if (!input || !Array.isArray(input.array) || input.array.length < 2) {
      return { valid: false, error: "Array must contain at least 2 numbers." };
    }
    if (input.array.length > MAX_MERGE_SORT_SIZE) {
      return {
        valid: false,
        error: `Merge Sort simulation capped at ${MAX_MERGE_SORT_SIZE} elements.`
      };
    }
    if (input.array.some(v => typeof v !== "number" || Number.isNaN(v))) {
      return { valid: false, error: "All elements must be valid numbers." };
    }
    return { valid: true, normalized: { array: [...input.array] } };
  },

  run: input => {
    const original = [...input.array];
    const arr = [...input.array];
    const rec = createStepRecorder();

    let comparisons = 0;
    let writes = 0;
    let recursiveCalls = 0;
    let maxDepth = 0;
    let nodeCounter = 0;

    const callStack = [];
    const treeNodes = [];

    const cloneStack = () => callStack.map(frame => ({ ...frame }));
    const cloneTree = activeNodeId => ({
      nodes: treeNodes.map(node => ({ ...node })),
      activeNodeId
    });

    const buildRoles = (left, right, extras = {}) => {
      const roles = {};
      for (let idx = 0; idx < arr.length; idx++) {
        if (extras[idx]) {
          roles[idx] = extras[idx];
        } else if (idx >= left && idx <= right) {
          roles[idx] = "active";
        } else {
          roles[idx] = "discarded";
        }
      }
      return roles;
    };

    rec.push({
      type: "init",
      payload: {
        array: [...arr],
        range: [0, arr.length - 1],
        roles: buildRoles(0, arr.length - 1)
      },
      pseudocodeLine: 0,
      explanation: `Start MergeSort on array of length ${arr.length}: [${arr.join(", ")}].`,
      variables: { left: 0, right: arr.length - 1, mid: "—", depth: 0 },
      stats: { comparisons, writes, recursiveCalls, maxDepth },
      callStack: [],
      recursionTree: { nodes: [], activeNodeId: null }
    });

    const mergeSortRecursive = (left, right, depth, parentId) => {
      recursiveCalls += 1;
      if (depth > maxDepth) maxDepth = depth;

      const nodeId = `node-${++nodeCounter}`;
      const label = `[${left}..${right}]`;
      const slicePreview = arr.slice(left, right + 1).join(",");
      const frame = {
        id: nodeId,
        label: `MergeSort(${left}, ${right})`,
        args: slicePreview,
        depth
      };
      callStack.push(frame);
      treeNodes.push({
        id: nodeId,
        parentId,
        label: `${label}`,
        sublabel: `[${slicePreview}]`,
        depth,
        status: "active"
      });

      const treeObj = treeNodes.find(n => n.id === nodeId);

      rec.push({
        type: "call",
        payload: {
          array: [...arr],
          range: [left, right],
          roles: buildRoles(left, right)
        },
        pseudocodeLine: 0,
        explanation: `Call MergeSort(left=${left}, right=${right}) at recursion depth ${depth}.`,
        variables: { left, right, mid: "—", depth },
        stats: { comparisons, writes, recursiveCalls, maxDepth },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      if (left >= right) {
        treeObj.status = "done";
        treeObj.sublabel = `${arr[left]}`;
        rec.push({
          type: "base-case",
          payload: {
            array: [...arr],
            range: [left, right],
            roles: buildRoles(left, right, { [left]: "sorted" })
          },
          pseudocodeLine: 1,
          explanation: `Base case reached: subarray [${left}..${right}] has 1 element (${arr[left]}), already sorted.`,
          variables: { left, right, mid: "—", depth },
          stats: { comparisons, writes, recursiveCalls, maxDepth },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        callStack.pop();
        return;
      }

      const mid = Math.floor((left + right) / 2);

      rec.push({
        type: "split",
        payload: {
          array: [...arr],
          range: [left, right],
          mid,
          roles: buildRoles(left, right, { [mid]: "pivot" })
        },
        pseudocodeLine: 2,
        explanation: `Divide [${left}..${right}] at mid = ${mid} into [${left}..${mid}] and [${mid + 1}..${right}].`,
        variables: { left, mid, right, depth },
        stats: { comparisons, writes, recursiveCalls, maxDepth },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      rec.push({
        type: "recurse-left",
        payload: {
          array: [...arr],
          range: [left, mid],
          roles: buildRoles(left, mid)
        },
        pseudocodeLine: 3,
        explanation: `Recurse into left half [${left}..${mid}].`,
        variables: { left, mid, right, depth },
        stats: { comparisons, writes, recursiveCalls, maxDepth },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });
      mergeSortRecursive(left, mid, depth + 1, nodeId);

      rec.push({
        type: "recurse-right",
        payload: {
          array: [...arr],
          range: [mid + 1, right],
          roles: buildRoles(mid + 1, right)
        },
        pseudocodeLine: 4,
        explanation: `Recurse into right half [${mid + 1}..${right}].`,
        variables: { left, mid, right, depth },
        stats: { comparisons, writes, recursiveCalls, maxDepth },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });
      mergeSortRecursive(mid + 1, right, depth + 1, nodeId);

      // Merge step
      const leftBuf = arr.slice(left, mid + 1);
      const rightBuf = arr.slice(mid + 1, right + 1);

      rec.push({
        type: "merge-init",
        payload: {
          array: [...arr],
          range: [left, right],
          mid,
          leftBuf: [...leftBuf],
          rightBuf: [...rightBuf],
          roles: buildRoles(left, right)
        },
        pseudocodeLine: 5,
        explanation: `Merge sorted halves L=[${leftBuf.join(", ")}] and R=[${rightBuf.join(", ")}] back into [${left}..${right}].`,
        variables: { left, mid, right, i: 0, j: 0, k: left, depth },
        stats: { comparisons, writes, recursiveCalls, maxDepth },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      let i = 0;
      let j = 0;
      let k = left;

      while (i < leftBuf.length && j < rightBuf.length) {
        comparisons += 1;
        const takeLeft = leftBuf[i] <= rightBuf[j];

        rec.push({
          type: "compare",
          payload: {
            array: [...arr],
            range: [left, right],
            mid,
            leftBuf: [...leftBuf],
            rightBuf: [...rightBuf],
            roles: buildRoles(left, right, {
              [left + i]: "comparing",
              [mid + 1 + j]: "comparing"
            })
          },
          pseudocodeLine: 8,
          explanation: `Compare L[${i}] (${leftBuf[i]}) and R[${j}] (${rightBuf[j]}): choose ${takeLeft ? leftBuf[i] : rightBuf[j]}.`,
          variables: { left, mid, right, i, j, k, "L[i]": leftBuf[i], "R[j]": rightBuf[j], depth },
          stats: { comparisons, writes, recursiveCalls, maxDepth },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });

        if (takeLeft) {
          arr[k] = leftBuf[i];
          i += 1;
        } else {
          arr[k] = rightBuf[j];
          j += 1;
        }
        writes += 1;

        rec.push({
          type: "write",
          payload: {
            array: [...arr],
            range: [left, right],
            mid,
            roles: buildRoles(left, right, { [k]: "swapping" })
          },
          pseudocodeLine: takeLeft ? 8 : 9,
          explanation: `Write ${arr[k]} into arr[${k}].`,
          variables: { left, mid, right, i, j, k, depth },
          stats: { comparisons, writes, recursiveCalls, maxDepth },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });

        k += 1;
      }

      while (i < leftBuf.length) {
        arr[k] = leftBuf[i];
        writes += 1;
        rec.push({
          type: "write",
          payload: {
            array: [...arr],
            range: [left, right],
            mid,
            roles: buildRoles(left, right, { [k]: "swapping" })
          },
          pseudocodeLine: 10,
          explanation: `Copy remaining element L[${i}] (${leftBuf[i]}) into arr[${k}].`,
          variables: { left, mid, right, i, j, k, depth },
          stats: { comparisons, writes, recursiveCalls, maxDepth },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        i += 1;
        k += 1;
      }

      while (j < rightBuf.length) {
        arr[k] = rightBuf[j];
        writes += 1;
        rec.push({
          type: "write",
          payload: {
            array: [...arr],
            range: [left, right],
            mid,
            roles: buildRoles(left, right, { [k]: "swapping" })
          },
          pseudocodeLine: 10,
          explanation: `Copy remaining element R[${j}] (${rightBuf[j]}) into arr[${k}].`,
          variables: { left, mid, right, i, j, k, depth },
          stats: { comparisons, writes, recursiveCalls, maxDepth },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        j += 1;
        k += 1;
      }

      treeObj.status = "done";
      treeObj.sublabel = `[${arr.slice(left, right + 1).join(",")}]`;

      const mergedRoles = buildRoles(left, right);
      for (let x = left; x <= right; x++) mergedRoles[x] = "sorted";

      rec.push({
        type: "return",
        payload: {
          array: [...arr],
          range: [left, right],
          roles: mergedRoles
        },
        pseudocodeLine: 10,
        explanation: `Merged [${left}..${right}] -> [${arr.slice(left, right + 1).join(", ")}]. Returning to parent.`,
        variables: { left, mid, right, depth },
        stats: { comparisons, writes, recursiveCalls, maxDepth },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      callStack.pop();
    };

    mergeSortRecursive(0, arr.length - 1, 0, null);

    const finalRoles = {};
    arr.forEach((_, idx) => {
      finalRoles[idx] = "sorted";
    });

    rec.push({
      type: "done",
      payload: {
        array: [...arr],
        range: [0, arr.length - 1],
        roles: finalRoles
      },
      pseudocodeLine: 0,
      explanation: `Merge Sort complete! Sorted array: [${arr.join(", ")}].`,
      variables: { left: 0, right: arr.length - 1, mid: "—", depth: 0 },
      stats: { comparisons, writes, recursiveCalls, maxDepth },
      callStack: [],
      recursionTree: cloneTree(null)
    });

    // Correctness check: sorted non-decreasing + exact multiset preservation
    const expected = [...original].sort((a, b) => a - b);
    const isSorted = arr.every((v, idx) => idx === 0 || arr[idx - 1] <= v);
    const sameElements =
      arr.length === expected.length && arr.every((v, idx) => v === expected[idx]);

    return rec.finalize(
      { sortedArray: [...arr] },
      {
        passed: isSorted && sameElements,
        details:
          isSorted && sameElements
            ? `Verified: output of length ${arr.length} is sorted in non-decreasing order with exact elements preserved.`
            : "Verification failed: output does not match sorted permutation."
      }
    );
  }
};

export default mergeSortPlugin;
