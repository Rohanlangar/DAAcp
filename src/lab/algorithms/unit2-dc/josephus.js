import { createStepRecorder } from "../../types/pluginContract";
import { layoutCircleNodes } from "../shared/graphHelpers";

const MAX_PEOPLE = 14;

const josephusPlugin = {
  meta: {
    id: "josephus",
    name: "Josephus Problem",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Recursion",
    problemType: "josephus",
    route: "/lab/dc/josephus",
    visualizer: "graph",
    heavy: false,
    minSize: 3,
    defaultSize: 7,
    maxInputSize: MAX_PEOPLE,
    recurrence: "J(n, k) = (J(n - 1, k) + k) mod n",
    complexity: {
      best: "O(n)",
      average: "O(n)",
      worst: "O(n)",
      space: "O(n) ring"
    },
    overview:
      "Places n people in a circle and eliminates every k-th remaining person until one survivor remains, demonstrating the recurrence J(n, k) = (J(n - 1, k) + k) mod n.",
    correctness:
      "After eliminating position k, re-indexing the remaining n - 1 people starts from k + 1, shifting the recursive survivor index by +k modulo n.",
    pseudocode: [
      "function Josephus(n, k):",
      "  circle = [1, 2, ..., n]; idx = 0",
      "  while circle.length > 1:",
      "    idx = (idx + k - 1) mod circle.length",
      "    eliminate(circle[idx])",
      "  return circle[0]  // matches J(n, k) + 1"
    ],
    presets: [
      {
        id: "jos-7-3",
        label: "n = 7, step k = 3 (Survivor = #4)",
        description: "Classic textbook instance: eliminates 3, 6, 2, 7, 5, 1 -> #4 survives",
        input: { n: 7, k: 3 }
      },
      {
        id: "jos-8-2",
        label: "n = 8, step k = 2 (Power of 2 -> #1)",
        description: "For k = 2 and n = 2^m, person #1 always survives",
        input: { n: 8, k: 2 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "People in Circle (n)",
    customPlaceholder: "7, 3   (n, k)",
    customHelp: `Format: n, k (3 <= n <= ${MAX_PEOPLE}, k >= 1).`,
    formatInput: inp => `${inp.n}, ${inp.k}`,
    parseCustom: text => {
      const [n, k] = String(text || "").split(",").map(s => parseInt(s.trim(), 10));
      if (Number.isNaN(n) || Number.isNaN(k) || n < 3 || n > MAX_PEOPLE || k < 1) {
        return { valid: false, error: `Enter n between 3..${MAX_PEOPLE} and k >= 1.` };
      }
      return { valid: true, value: { n, k } };
    }
  },

  generateInput: ({ size = 7 } = {}) => ({
    n: Math.max(3, Math.min(size, MAX_PEOPLE)),
    k: 3
  }),

  validateInput: input =>
    input && input.n >= 3 && input.n <= MAX_PEOPLE && input.k >= 1
      ? { valid: true, normalized: input }
      : { valid: false, error: `n must be 3..${MAX_PEOPLE} and k >= 1.` },

  run: input => {
    const { n, k } = input;
    const rec = createStepRecorder();
    const ids = Array.from({ length: n }, (_, i) => String(i + 1));
    const baseNodes = layoutCircleNodes(ids, 640, 360, 130);
    const circleEdges = ids.map((id, i) => ({ from: id, to: ids[(i + 1) % n] }));

    let alive = [...ids];
    const eliminated = [];
    let idx = 0;

    const snapshot = (targetId = null) => ({
      title: `Josephus Circle (n=${n}, k=${k})`,
      directed: true,
      nodes: baseNodes.map(node => ({
        ...node,
        role:
          node.id === targetId
            ? "target"
            : alive.length === 1 && alive[0] === node.id
            ? "visited"
            : alive.includes(node.id)
            ? "inQueue"
            : "rejected"
      })),
      edges: circleEdges.map(e => ({
        ...e,
        role: alive.includes(e.from) && alive.includes(e.to) ? "default" : "rejected"
      })),
      auxiliary: {
        queue: [...alive]
      }
    });

    rec.push({
      type: "init",
      payload: snapshot(),
      pseudocodeLine: 1,
      explanation: `Initialized circle of ${n} people; eliminate every ${k}-th person.`,
      variables: { n, k, remaining: n, idx: 0 },
      stats: { eliminated: 0, remaining: n }
    });

    while (alive.length > 1) {
      idx = (idx + k - 1) % alive.length;
      const out = alive.splice(idx, 1)[0];
      eliminated.push(out);

      rec.push({
        type: "eliminate",
        payload: snapshot(out),
        pseudocodeLine: 4,
        explanation: `Count ${k} steps -> eliminate #${out}. Eliminated order: [${eliminated.join(", ")}].`,
        variables: { eliminated: out, nextIdx: idx % Math.max(alive.length, 1), remaining: alive.length },
        stats: { eliminated: eliminated.length, remaining: alive.length }
      });

      if (idx >= alive.length) idx = 0;
    }

    const survivor = Number(alive[0]);
    // Compute mathematical recurrence J(n, k) (0-indexed)
    let j = 0;
    for (let m = 2; m <= n; m++) j = (j + k) % m;
    const expected = j + 1;

    rec.push({
      type: "done",
      payload: snapshot(),
      pseudocodeLine: 5,
      explanation: `Last survivor is #${survivor}! Recurrence J(${n}, ${k}) + 1 = ${expected}.`,
      variables: { survivor, recurrenceAnswer: expected },
      stats: { eliminated: eliminated.length, remaining: 1 }
    });

    return rec.finalize(
      { survivor, eliminationOrder: eliminated },
      {
        passed: survivor === expected,
        details: `Verified: simulation survivor (#${survivor}) matches closed recurrence J(${n},${k})+1 = #${expected}.`
      }
    );
  }
};

export default josephusPlugin;
