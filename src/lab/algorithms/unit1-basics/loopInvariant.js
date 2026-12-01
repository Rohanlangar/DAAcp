import { createStepRecorder } from "../../types/pluginContract";
import { createArrayInputConfig, validateArrayInput, generateRandomArray } from "../shared/arrayHelpers";

const MAX_SIZE = 16;

const loopInvariantPlugin = {
  meta: {
    id: "loop-invariant",
    name: "Correctness & Loop Invariant Demo",
    unit: "unit1",
    unitLabel: "Unit I: Basics & Analysis",
    strategy: "Interactive Explainer",
    problemType: "correctness",
    route: "/lab/unit1/loop-invariant",
    visualizer: "array",
    heavy: false,
    minSize: 3,
    defaultSize: 7,
    maxInputSize: MAX_SIZE,
    complexity: {
      best: "O(n)",
      average: "O(n²)",
      worst: "O(n²)",
      space: "O(1)"
    },
    overview:
      "Demonstrates formal loop-invariant proof (Initialization, Maintenance, Termination) by checking the invariant predicate live on every iteration of Insertion Sort.",
    correctness:
      "Invariant P(i): arr[0..i-1] is sorted AND contains the exact same multiset of elements originally in arr[0..i-1].",
    pseudocode: [
      "// Invariant P(i): arr[0..i-1] sorted & same elements",
      "i = 1  // INIT: arr[0..0] trivially sorted",
      "while i < n:",
      "  key = arr[i]; j = i - 1",
      "  while j >= 0 and arr[j] > key:",
      "    arr[j + 1] = arr[j]; j--",
      "  arr[j + 1] = key  // MAINTENANCE: P(i+1) holds",
      "  i++",
      "// TERMINATION: i == n -> arr[0..n-1] sorted!"
    ],
    presets: [
      {
        id: "li-standard",
        label: "Trace Invariant on [29, 10, 14, 37, 13]",
        description: "Checks P(i) before and after every insertion",
        input: { array: [29, 10, 14, 37, 13] }
      },
      {
        id: "li-reverse",
        label: "Reverse Input [50, 40, 30, 20, 10]",
        description: "Maximal shifting while preserving P(i) at every boundary",
        input: { array: [50, 40, 30, 20, 10] }
      }
    ]
  },

  inputConfig: createArrayInputConfig({ maxSize: MAX_SIZE, minSize: 3 }),
  generateInput: ({ size = 7 } = {}) => ({ array: generateRandomArray(size, 3, MAX_SIZE) }),
  validateInput: input => validateArrayInput(input, { minSize: 3, maxSize: MAX_SIZE }),

  run: input => {
    const orig = [...input.array];
    const arr = [...input.array];
    const rec = createStepRecorder();
    let checksPassed = 0;
    let allHeld = true;

    const checkInvariant = prefixLen => {
      const sub = arr.slice(0, prefixLen);
      const origSub = [...orig.slice(0, prefixLen)].sort((a, b) => a - b);
      const sortedOk = sub.every((v, idx) => idx === 0 || sub[idx - 1] <= v);
      const multisetOk = sub.length === origSub.length && sub.every((v, idx) => v === origSub[idx]);
      const ok = sortedOk && multisetOk;
      if (!ok) allHeld = false;
      checksPassed += 1;
      return ok;
    };

    const roles = (sortedLen, cur = -1) => {
      const r = {};
      arr.forEach((_, idx) => {
        if (idx === cur) r[idx] = "comparing";
        else if (idx < sortedLen) r[idx] = "sorted";
        else r[idx] = "active";
      });
      return r;
    };

    const initOk = checkInvariant(1);
    rec.push({
      type: "init",
      payload: { array: [...arr], range: [0, 0], roles: roles(1) },
      pseudocodeLine: 1,
      explanation: `INITIALIZATION: Prefix arr[0..0] = [${arr[0]}]. Invariant P(1) holds: ${initOk ? "TRUE" : "FALSE"}.`,
      variables: { i: 1, "P(i) Holds": initOk ? "TRUE" : "FALSE", phase: "Initialization" },
      stats: { invariantChecks: checksPassed }
    });

    for (let i = 1; i < arr.length; i++) {
      const key = arr[i];
      let j = i - 1;
      while (j >= 0 && arr[j] > key) {
        arr[j + 1] = arr[j];
        j -= 1;
      }
      arr[j + 1] = key;

      const holds = checkInvariant(i + 1);
      rec.push({
        type: "maintenance",
        payload: { array: [...arr], range: [0, i], roles: roles(i + 1, j + 1) },
        pseudocodeLine: 6,
        explanation: `MAINTENANCE (i=${i}): Inserted ${key} -> prefix arr[0..${i}] = [${arr.slice(0, i + 1).join(", ")}]. P(${i + 1}) holds: ${holds ? "TRUE" : "FALSE"}.`,
        variables: { i: i + 1, insertedKey: key, "P(i+1) Holds": holds ? "TRUE" : "FALSE", phase: "Maintenance" },
        stats: { invariantChecks: checksPassed }
      });
    }

    const termOk = checkInvariant(arr.length);
    rec.push({
      type: "termination",
      payload: { array: [...arr], range: [0, arr.length - 1], roles: roles(arr.length) },
      pseudocodeLine: 8,
      explanation: `TERMINATION (i=${arr.length} == n): Full array arr[0..${arr.length - 1}] satisfies P(n) -> completely sorted!`,
      variables: { i: arr.length, "P(n) Holds": termOk ? "TRUE" : "FALSE", phase: "Termination" },
      stats: { invariantChecks: checksPassed }
    });

    return rec.finalize(
      { sortedArray: [...arr], checksPassed, invariantAlwaysHeld: allHeld },
      {
        passed: allHeld && termOk,
        details: `Verified Initialization, Maintenance (${checksPassed - 2} iterations), and Termination: P(i) held at every single check.`
      }
    );
  }
};

export default loopInvariantPlugin;
