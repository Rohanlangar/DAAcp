import { createStepRecorder } from "../../types/pluginContract";

const MAX_DISKS = 5;

const towerOfHanoiPlugin = {
  meta: {
    id: "tower-of-hanoi",
    name: "Tower of Hanoi",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Recursion",
    problemType: "hanoi",
    route: "/lab/dc/tower-of-hanoi",
    visualizer: "board+recursion",
    heavy: false,
    minSize: 1,
    defaultSize: 3,
    maxInputSize: MAX_DISKS,
    recurrence: "T(n) = 2T(n - 1) + 1",
    complexity: {
      best: "Ω(2^n)",
      average: "Θ(2^n)",
      worst: "O(2^n)",
      space: "O(n) stack"
    },
    overview:
      "Moves n disks from peg A to peg C via auxiliary peg B in exact minimum 2^n - 1 moves without placing a larger disk onto a smaller one.",
    correctness:
      "By induction on n: moving n-1 disks A->B, moving disk n A->C, then moving n-1 disks B->C yields 2(2^(n-1)-1)+1 = 2^n - 1 valid moves.",
    pseudocode: [
      "function Hanoi(n, from, to, aux):",
      "  if n == 0: return",
      "  Hanoi(n - 1, from, aux, to)",
      "  moveDisk(from -> to)",
      "  Hanoi(n - 1, aux, to, from)"
    ],
    presets: [
      {
        id: "hanoi-3",
        label: "3 Disks (7 Moves)",
        description: "Clean 7-move animation with full recursion tree",
        input: { n: 3 }
      },
      {
        id: "hanoi-4",
        label: "4 Disks (15 Moves)",
        description: "Shows 15 recursive moves across pegs A, B, C",
        input: { n: 4 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Disks (n)",
    customPlaceholder: "3 (1 <= n <= 5)",
    customHelp: `Enter number of disks between 1 and ${MAX_DISKS} (2^n - 1 moves).`,
    formatInput: inp => String(inp.n || 3),
    parseCustom: text => {
      const n = parseInt(String(text || "3").trim(), 10);
      if (Number.isNaN(n) || n < 1 || n > MAX_DISKS) {
        return { valid: false, error: `Disk count must be between 1 and ${MAX_DISKS}.` };
      }
      return { valid: true, value: { n } };
    }
  },

  generateInput: ({ size = 3 } = {}) => ({ n: Math.max(1, Math.min(size, MAX_DISKS)) }),
  validateInput: input =>
    input && input.n >= 1 && input.n <= MAX_DISKS
      ? { valid: true, normalized: input }
      : { valid: false, error: `Disk count must be 1..${MAX_DISKS}.` },

  run: input => {
    const n = input.n || 3;
    const rec = createStepRecorder();
    const pegs = {
      A: Array.from({ length: n }, (_, i) => n - i),
      B: [],
      C: []
    };
    const moves = [];
    const callStack = [];
    const treeNodes = [];
    let nodeCounter = 0;

    const clonePegs = () => ({ A: [...pegs.A], B: [...pegs.B], C: [...pegs.C] });
    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.map(x => ({ ...x })), activeNodeId: id });

    let invalidOrder = false;

    rec.push({
      type: "init",
      payload: { boardType: "hanoi", grid: [], pegs: clonePegs(), n, lastMove: null },
      pseudocodeLine: 0,
      explanation: `Start Tower of Hanoi with ${n} disks on Peg A (expected 2^${n} - 1 = ${Math.pow(2, n) - 1} moves).`,
      variables: { n, moveCount: 0, expectedMoves: Math.pow(2, n) - 1 },
      stats: { moves: 0, recursiveCalls: 0 },
      callStack: [],
      recursionTree: { nodes: [], activeNodeId: null }
    });

    const solve = (k, from, to, aux, depth, parentId) => {
      if (k === 0) return;
      const nodeId = `h-${++nodeCounter}`;
      const node = {
        id: nodeId,
        parentId,
        label: `H(${k},${from}→${to})`,
        sublabel: `aux=${aux}`,
        depth,
        status: "active"
      };
      treeNodes.push(node);
      callStack.push({ id: nodeId, label: `Hanoi(${k}, ${from}→${to})`, depth });

      solve(k - 1, from, aux, to, depth + 1, nodeId);

      const disk = pegs[from].pop();
      const destTop = pegs[to][pegs[to].length - 1];
      if (destTop !== undefined && destTop < disk) invalidOrder = true;
      pegs[to].push(disk);
      moves.push({ disk, from, to });

      rec.push({
        type: "move",
        payload: { boardType: "hanoi", grid: [], pegs: clonePegs(), n, lastMove: { disk, from, to } },
        pseudocodeLine: 3,
        explanation: `Move #${moves.length}: Disk ${disk} from Peg ${from} → Peg ${to}.`,
        variables: { disk, from, to, moveCount: moves.length },
        stats: { moves: moves.length, recursiveCalls: nodeCounter },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      solve(k - 1, aux, to, from, depth + 1, nodeId);

      node.status = "done";
      callStack.pop();
    };

    solve(n, "A", "C", "B", 0, null);

    const expected = Math.pow(2, n) - 1;
    const allOnC =
      pegs.A.length === 0 &&
      pegs.B.length === 0 &&
      pegs.C.length === n &&
      pegs.C.every((d, i) => d === n - i);

    return rec.finalize(
      { moves: moves.length, pegs: clonePegs() },
      {
        passed: !invalidOrder && allOnC && moves.length === expected,
        details: `Verified: moved all ${n} disks to Peg C in exact minimum ${moves.length} (= 2^${n}-1) valid moves.`
      }
    );
  }
};

export default towerOfHanoiPlugin;
