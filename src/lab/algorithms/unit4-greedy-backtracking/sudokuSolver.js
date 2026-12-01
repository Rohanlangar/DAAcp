import { createStepRecorder } from "../../types/pluginContract";

const sudokuSolverPlugin = {
  meta: {
    id: "sudoku-solver",
    name: "Sudoku Solver (Backtracking & Candidate Pruning)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Backtracking",
    problemType: "sudoku",
    route: "/lab/backtracking/sudoku-solver",
    visualizer: "board",
    heavy: false,
    minSize: 9,
    defaultSize: 9,
    maxInputSize: 9,
    complexity: {
      best: "O(1) near-filled",
      average: "Exponential worst, fast with pruning",
      worst: "O(9^k) for k blanks",
      space: "O(k) stack"
    },
    overview:
      "Solves a 9×9 Sudoku grid by choosing empty cells, computing valid candidate digits 1..9 (row/col/3×3 box constraints), placing digits recursively, and backtracking on dead ends.",
    correctness:
      "Every placed digit satisfies row, column, and 3×3 subgrid uniqueness invariants; completion fills all 81 cells cleanly.",
    pseudocode: [
      "function SolveSudoku(grid):",
      "  find next empty cell (r, c); if none: return TRUE",
      "  candidates = validDigits(r, c)  // row, col, 3x3 box",
      "  for d in candidates:",
      "    grid[r][c] = d",
      "    if SolveSudoku(grid): return TRUE",
      "    grid[r][c] = 0  // backtrack",
      "  PRUNE (no valid digits)"
    ],
    presets: [
      {
        id: "sudoku-classic",
        label: "Classic 9×9 Puzzle (~25 Blanks, Fast Trace)",
        description: "Demonstrates candidate selection and backtracking",
        input: {
          grid: [
            [5, 3, 4, 6, 7, 8, 9, 1, 2],
            [6, 7, 2, 1, 9, 5, 3, 4, 8],
            [1, 9, 8, 3, 4, 2, 5, 6, 7],
            [8, 5, 9, 7, 6, 1, 4, 2, 3],
            [4, 2, 6, 8, 5, 3, 7, 9, 1],
            [7, 1, 3, 9, 2, 4, 8, 5, 6],
            [9, 6, 0, 5, 3, 7, 2, 8, 4],
            [2, 8, 7, 4, 1, 9, 0, 3, 5],
            [3, 4, 5, 2, 8, 6, 1, 7, 0]
          ]
        }
      },
      {
        id: "sudoku-medium",
        label: "Backtracking Challenge Puzzle (With Dead-End Backtracks)",
        description: "Forces multiple recursive trials and backtracks",
        input: {
          grid: [
            [5, 3, 0, 0, 7, 0, 0, 0, 0],
            [6, 0, 0, 1, 9, 5, 0, 0, 0],
            [0, 9, 8, 0, 0, 0, 0, 6, 0],
            [8, 0, 0, 0, 6, 0, 0, 0, 3],
            [4, 0, 0, 8, 0, 3, 0, 0, 1],
            [7, 0, 0, 0, 2, 0, 0, 0, 6],
            [0, 6, 0, 0, 0, 0, 2, 8, 0],
            [0, 0, 0, 4, 1, 9, 0, 0, 5],
            [0, 0, 0, 0, 8, 0, 0, 7, 9]
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Grid Dimension (9×9 Fixed)",
    customPlaceholder: "Select preset or enter 81 digits (0 for blank)",
    customHelp: "Enter 81 space/comma-separated digits (0 for empty cells) or pick a preset.",
    formatInput: inp => (inp.grid || []).flat().join(","),
    parseCustom: text => {
      const nums = String(text || "").replace(/\s+/g, ",").split(",").map(s => parseInt(s.trim(), 10)).filter(n => !Number.isNaN(n));
      if (nums.length !== 81 || nums.some(n => n < 0 || n > 9)) {
        return { valid: false, error: "Provide exactly 81 digits (0..9)." };
      }
      const grid = Array.from({ length: 9 }, (_, r) => nums.slice(r * 9, r * 9 + 9));
      return { valid: true, value: { grid } };
    }
  },

  generateInput: () => sudokuSolverPlugin.meta.presets[1].input,
  validateInput: input =>
    input && Array.isArray(input.grid) && input.grid.length === 9 && input.grid.every(r => r.length === 9)
      ? { valid: true, normalized: { grid: input.grid.map(r => [...r]) } }
      : { valid: false, error: "Grid must be 9×9." },

  run: input => {
    const grid = input.grid.map(r => [...r]);
    const rec = createStepRecorder();
    const fixedCells = [];
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] > 0) fixedCells.push({ row: r, col: c });
      }
    }

    let statesExplored = 0;
    let statesPruned = 0;
    const cloneGrid = () => grid.map(r => [...r]);

    const getCandidates = (r, c) => {
      const used = new Set();
      for (let i = 0; i < 9; i++) {
        used.add(grid[r][i]);
        used.add(grid[i][c]);
      }
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          used.add(grid[br + dr][bc + dc]);
        }
      }
      const cands = [];
      for (let d = 1; d <= 9; d++) if (!used.has(d)) cands.push(d);
      return cands;
    };

    const findMRVCell = () => {
      let best = null;
      let bestCands = null;
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (grid[r][c] === 0) {
            const cands = getCandidates(r, c);
            if (best === null || cands.length < bestCands.length) {
              best = { row: r, col: c };
              bestCands = cands;
              if (cands.length === 0) return { cell: best, cands };
            }
          }
        }
      }
      return best ? { cell: best, cands: bestCands } : null;
    };

    rec.push({
      type: "init",
      payload: { boardType: "sudoku", grid: cloneGrid(), fixedCells },
      pseudocodeLine: 0,
      explanation: `Start Sudoku solver with ${81 - fixedCells.length} blank cells.`,
      variables: { blanks: 81 - fixedCells.length },
      stats: { statesExplored: 0, statesPruned: 0 }
    });

    const solve = () => {
      const next = findMRVCell();
      if (!next) return true;
      const { cell, cands } = next;

      if (cands.length === 0) {
        statesPruned += 1;
        rec.push({
          type: "prune",
          payload: { boardType: "sudoku", grid: cloneGrid(), fixedCells, activeCell: cell, conflictCells: [cell], candidates: [] },
          pseudocodeLine: 7,
          explanation: `PRUNE (${cell.row},${cell.col}): 0 legal candidates remaining -> backtrack!`,
          variables: { row: cell.row, col: cell.col, candidates: "[]" },
          stats: { statesExplored, statesPruned }
        });
        return false;
      }

      for (const d of cands) {
        statesExplored += 1;
        grid[cell.row][cell.col] = d;
        rec.push({
          type: "place",
          payload: { boardType: "sudoku", grid: cloneGrid(), fixedCells, activeCell: cell, candidates: cands },
          pseudocodeLine: 4,
          explanation: `Place ${d} at (${cell.row}, ${cell.col}) from candidates [${cands.join(", ")}].`,
          variables: { row: cell.row, col: cell.col, digit: d, candidates: cands.join(",") },
          stats: { statesExplored, statesPruned }
        });

        if (solve()) return true;

        grid[cell.row][cell.col] = 0;
        statesPruned += 1;
        rec.push({
          type: "backtrack",
          payload: { boardType: "sudoku", grid: cloneGrid(), fixedCells, activeCell: cell, prunedCells: [cell] },
          pseudocodeLine: 6,
          explanation: `Backtrack: clear ${d} from (${cell.row}, ${cell.col}).`,
          variables: { row: cell.row, col: cell.col, cleared: d },
          stats: { statesExplored, statesPruned }
        });
      }
      return false;
    };

    const solved = solve();

    // Verify all rows, cols, 3x3 boxes contain 1..9
    let valid = solved;
    const is1to9 = arr => {
      const s = new Set(arr);
      return s.size === 9 && [1, 2, 3, 4, 5, 6, 7, 8, 9].every(d => s.has(d));
    };
    if (valid) {
      for (let i = 0; i < 9; i++) {
        if (!is1to9(grid[i]) || !is1to9(grid.map(r => r[i]))) valid = false;
      }
      for (let br = 0; br < 9; br += 3) {
        for (let bc = 0; bc < 9; bc += 3) {
          const box = [];
          for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) box.push(grid[br + dr][bc + dc]);
          if (!is1to9(box)) valid = false;
        }
      }
    }

    return rec.finalize(
      { solved, grid: cloneGrid(), statesExplored, statesPruned },
      {
        passed: valid,
        details: valid
          ? `Verified: every row, column, and 3×3 subgrid contains digits 1..9 cleanly (${statesExplored} states, ${statesPruned} prunes/backtracks).`
          : "Verification failed."
      }
    );
  }
};

export default sudokuSolverPlugin;
