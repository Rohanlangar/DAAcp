import { createStepRecorder } from "../../types/pluginContract";
import { createArrayInputConfig, validateArrayInput, generateRandomArray } from "../shared/arrayHelpers";

const MAX_SIZE = 20;

const majorityElementPlugin = {
  meta: {
    id: "majority-element",
    name: "Majority Element (D&C & Randomized)",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "majority",
    route: "/lab/dc/majority-element",
    visualizer: "array+recursion",
    heavy: false,
    minSize: 3,
    defaultSize: 9,
    maxInputSize: MAX_SIZE,
    recurrence: "T(n) = 2T(n/2) + Θ(n)",
    complexity: {
      best: "Ω(n log n)",
      average: "Θ(n log n)",
      worst: "O(n log n)",
      space: "O(log n) stack"
    },
    overview:
      "Finds whether an element occurs > n/2 times by recursively finding majority candidates in left and right halves and counting occurrences in linear time.",
    correctness:
      "Pigeonhole Principle: If x occurs > n/2 times in the whole array, x must occur > half the time in at least one of the two halves.",
    pseudocode: [
      "function MajorityDC(arr, low, high):",
      "  if low == high: return arr[low]",
      "  mid = floor((low + high) / 2)",
      "  leftMaj = MajorityDC(arr, low, mid)",
      "  rightMaj = MajorityDC(arr, mid + 1, high)",
      "  if leftMaj == rightMaj: return leftMaj",
      "  countL = count(arr[low..high], leftMaj)",
      "  countR = count(arr[low..high], rightMaj)",
      "  return countL > countR ? leftMaj : rightMaj"
    ],
    presets: [
      {
        id: "maj-yes",
        label: "Majority Present (7 appears 5/9 times)",
        description: "Finds 7 and verifies frequency > 4.5",
        input: { array: [7, 2, 7, 7, 4, 7, 9, 7, 1] }
      },
      {
        id: "maj-no",
        label: "No Majority Element",
        description: "Returns candidate and rejects via final > n/2 verification check",
        input: { array: [3, 5, 3, 8, 5, 2, 9, 3] }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE, minSize: 3 }),
  generateInput: ({ size = 9 } = {}) => {
    const arr = generateRandomArray(size, 3, MAX_SIZE);
    const maj = arr[0];
    for (let i = 0; i <= Math.floor(arr.length / 2); i++) arr[i * 2 % arr.length] = maj;
    return { array: arr };
  },
  validateInput: input => validateArrayInput(input, { minSize: 3, maxSize: MAX_SIZE }),

  run: input => {
    const arr = [...input.array];
    const rec = createStepRecorder();
    let comparisons = 0;
    let nodeCounter = 0;
    const callStack = [];
    const treeNodes = [];
    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.map(n => ({ ...n })), activeNodeId: id });

    const countInRange = (lo, hi, val) => {
      let c = 0;
      for (let i = lo; i <= hi; i++) {
        comparisons += 1;
        if (arr[i] === val) c += 1;
      }
      return c;
    };

    const solve = (lo, hi, depth, parentId) => {
      const nodeId = `maj-${++nodeCounter}`;
      const nodeObj = {
        id: nodeId,
        parentId,
        label: `[${lo}..${hi}]`,
        sublabel: "?",
        depth,
        status: "active"
      };
      treeNodes.push(nodeObj);
      callStack.push({ id: nodeId, label: `Majority(${lo}, ${hi})`, depth });

      if (lo === hi) {
        nodeObj.status = "done";
        nodeObj.sublabel = `cand=${arr[lo]}`;
        rec.push({
          type: "base",
          payload: { array: arr, range: [lo, hi], roles: { [lo]: "pivot" } },
          pseudocodeLine: 1,
          explanation: `Base case [${lo}]: return candidate ${arr[lo]}.`,
          variables: { lo, hi, candidate: arr[lo] },
          stats: { comparisons },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        callStack.pop();
        return arr[lo];
      }

      const mid = Math.floor((lo + hi) / 2);
      const leftMaj = solve(lo, mid, depth + 1, nodeId);
      const rightMaj = solve(mid + 1, hi, depth + 1, nodeId);

      const winner =
        leftMaj === rightMaj
          ? leftMaj
          : countInRange(lo, hi, leftMaj) > countInRange(lo, hi, rightMaj)
          ? leftMaj
          : rightMaj;

      nodeObj.status = "done";
      nodeObj.sublabel = `cand=${winner}`;
      rec.push({
        type: "combine",
        payload: { array: arr, range: [lo, hi], roles: {} },
        pseudocodeLine: leftMaj === rightMaj ? 5 : 8,
        explanation: `Combine [${lo}..${hi}]: left=${leftMaj}, right=${rightMaj} -> candidate ${winner}.`,
        variables: { lo, hi, leftMaj, rightMaj, winner },
        stats: { comparisons },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      callStack.pop();
      return winner;
    };

    const candidate = solve(0, arr.length - 1, 0, null);
    const freq = countInRange(0, arr.length - 1, candidate);
    const hasMajority = freq > arr.length / 2;

    const finalRoles = {};
    arr.forEach((v, i) => {
      finalRoles[i] = hasMajority && v === candidate ? "found" : "discarded";
    });

    rec.push({
      type: "done",
      payload: { array: arr, range: [0, arr.length - 1], roles: finalRoles },
      pseudocodeLine: 8,
      explanation: hasMajority
        ? `Majority found: ${candidate} appears ${freq}/${arr.length} times (> n/2).`
        : `Candidate ${candidate} only appears ${freq}/${arr.length} times (<= n/2): NO majority element.`,
      variables: { candidate, frequency: freq, threshold: `> ${arr.length / 2}`, hasMajority },
      stats: { comparisons },
      callStack: [],
      recursionTree: cloneTree(null)
    });

    const freqMap = {};
    arr.forEach(x => {
      freqMap[x] = (freqMap[x] || 0) + 1;
    });
    const trueMaj = Object.keys(freqMap).find(k => freqMap[k] > arr.length / 2);
    const passed = hasMajority
      ? Number(trueMaj) === candidate
      : trueMaj === undefined;

    return rec.finalize(
      { candidate, hasMajority, majorityElement: hasMajority ? candidate : null, frequency: freq },
      {
        passed,
        details: passed
          ? `Verified: majority check matched true frequency table (${freq}/${arr.length}).`
          : "Verification failed."
      }
    );
  }
};

export default majorityElementPlugin;
