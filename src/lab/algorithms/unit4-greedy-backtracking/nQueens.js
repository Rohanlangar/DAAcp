import { createStepRecorder } from "../../types/pluginContract";

const MAX_N = 8;

const nQueensPlugin = {
  meta: {
    id: "n-queens",
    name: "N-Queens (Backtracking & State-Space Tree)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Backtracking",
    problemType: "n-queens",
    route: "/lab/backtracking/n-queens",
    visualizer: "board+recursion",
    heavy: false,
    minSize: 4,
    defaultSize: 4,
    maxInputSize: MAX_N,
    complexity: {
      best: "O(N!)",
      average: "O(N!)",
      worst: "O(N!)",
      space: "O(N) stack"
    },
    overview:
      "Places N queens row by row on an N×N chessboard, immediately pruning column and diagonal conflicts in the state-space tree and backtracking when no safe column remains.",
    correctness:
      "Safety invariant: At row r, no two placed queens share a column (c) or diagonal (r - c == r' - c' or r + c == r' + c').",
    pseudocode: [
      "function SolveQueens(row):",
      "  if row == N: return TRUE  // valid placement!",
      "  for col = 0 to N - 1:",
      "    if isSafe(row, col):",
      "      placeQueen(row, col)",
      "      if SolveQueens(row + 1): return TRUE",
      "      removeQueen(row, col)  // backtrack",
      "    else: PRUNE branch (row, col)"
    ],
    presets: [
      {
        id: "nq-4",
        label: "4-Queens (Classic Compact State-Space Tree)",
        description: "Shows pruned branches and backtracking cleanly in ~25 steps",
        input: { n: 4 }
      },
      {
        id: "nq-5",
        label: "5-Queens",
        description: "Larger chessboard with diagonal conflict pruning",
        input: { n: 5 }
      },
      {
        id: "nq-6",
        label: "6-Queens",
        description: "Demonstrates deep backtracking before finding first valid layout",
        input: { n: 6 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Board Size (N)",
    customPlaceholder: "4 (4 <= N <= 8)",
    customHelp: `Enter N between 4 and ${MAX_N}. (N=2, 3 have no solutions).`,
    formatInput: inp => String(inp.n || 4),
    parseCustom: text => {
      const n = parseInt(String(text || "4").trim(), 10);
      if (Number.isNaN(n) || n < 4 || n > MAX_N) {
        return { valid: false, error: `Enter N between 4 and ${MAX_N}.` };
      }
      return { valid: true, value: { n } };
    }
  },

  generateInput: ({ size = 4 } = {}) => ({ n: Math.max(4, Math.min(size, MAX_N)) }),
  validateInput: input =>
    input && input.n >= 4 && input.n <= MAX_N
      ? { valid: true, normalized: input }
      : { valid: false, error: `Board size N must be between 4 and ${MAX_N}.` },

  run: input => {
    const n = input.n || 4;
    const rec = createStepRecorder();
    const grid = Array.from({ length: n }, () => new Array(n).fill(0));
    const placedCols = new Array(n).fill(-1);
    const callStack = [];
    const treeNodes = [];
    let nodeCounter = 0;
    let statesExplored = 0;
    let statesPruned = 0;
    let solutionFound = false;

    const cloneGrid = () => grid.map(r => [...r]);
    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({
      nodes: treeNodes.slice(-40).map(x => ({ ...x })),
      activeNodeId: id
    });

    const getConflicts = (r, c) => {
      const conflicts = [];
      for (let pr = 0; pr < r; pr++) {
        const pc = placedCols[pr];
        if (pc === c || Math.abs(pr - r) === Math.abs(pc - c)) {
          conflicts.push({ row: pr, col: pc });
        }
      }
      return conflicts;
    };

    const solve = (row, parentId) => {
      if (row === n) {
        solutionFound = true;
        return true;
      }

      for (let col = 0; col < n; col++) {
        statesExplored += 1;
        const id = `q-${++nodeCounter}`;
        const conflicts = getConflicts(row, col);
        const safe = conflicts.length === 0;

        const node = {
          id,
          parentId,
          label: `(${row},${col})`,
          sublabel: safe ? "safe" : "PRUNED",
          depth: row,
          status: safe ? "active" : "pruned"
        };
        treeNodes.push(node);

        if (!safe) {
          statesPruned += 1;
          rec.push({
            type: "prune",
            payload: {
              boardType: "nqueens",
              grid: cloneGrid(),
              activeCell: { row, col },
              conflictCells: conflicts,
              prunedCells: [{ row, col }]
            },
            pseudocodeLine: 7,
            explanation: `PRUNE (${row}, ${col}): attacked by queen at (${conflicts[0].row}, ${conflicts[0].col}).`,
            variables: { row, col, safe: false },
            stats: { statesExplored, statesPruned },
            callStack: cloneStack(),
            recursionTree: cloneTree(id)
          });
          continue;
        }

        grid[row][col] = 1;
        placedCols[row] = col;
        callStack.push({ id, label: `Queen(${row}, ${col})`, depth: row });

        rec.push({
          type: "place",
          payload: {
            boardType: "nqueens",
            grid: cloneGrid(),
            activeCell: { row, col }
          },
          pseudocodeLine: 4,
          explanation: `Place Queen at (${row}, ${col}). Recurse to row ${row + 1}.`,
          variables: { row, col, safe: true },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });

        if (solve(row + 1, id)) {
          node.status = "done";
          callStack.pop();
          return true;
        }

        // Backtrack
        grid[row][col] = 0;
        placedCols[row] = -1;
        node.status = "pruned";
        callStack.pop();

        rec.push({
          type: "backtrack",
          payload: {
            boardType: "nqueens",
            grid: cloneGrid(),
            prunedCells: [{ row, col }]
          },
          pseudocodeLine: 6,
          explanation: `Dead end below (${row}, ${col}) -> Backtrack & remove queen.`,
          variables: { row, col },
          stats: { statesExplored, statesPruned },
          callStack: cloneStack(),
          recursionTree: cloneTree(id)
        });
      }
      return false;
    };

    solve(0, null);

    rec.push({
      type: "done",
      payload: { boardType: "nqueens", grid: cloneGrid() },
      pseudocodeLine: 1,
      explanation: solutionFound
        ? `Solved ${n}-Queens! Explored ${statesExplored} states, pruned ${statesPruned}.`
        : `No solution found.`,
      variables: { solution: `[${placedCols.join(", ")}]` },
      stats: { statesExplored, statesPruned },
      callStack: [],
      recursionTree: cloneTree(null)
    });

    // Verify zero row, col, diagonal conflicts
    let valid = solutionFound && placedCols.every(c => c >= 0);
    for (let r1 = 0; r1 < n; r1++) {
      for (let r2 = r1 + 1; r2 < n; r2++) {
        if (
          placedCols[r1] === placedCols[r2] ||
          Math.abs(r1 - r2) === Math.abs(placedCols[r1] - placedCols[r2])
        ) {
          valid = false;
        }
      }
    }

    return rec.finalize(
      { n, queenCols: placedCols, statesExplored, statesPruned },
      {
        passed: valid,
        details: `Verified: ${n} queens placed at columns [${placedCols.join(", ")}] with zero row, column, or diagonal attacks.`
      }
    );
  }
};

export default nQueensPlugin;
