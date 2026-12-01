import { createStepRecorder } from "../../types/pluginContract";

const MAX_CITIES = 6;

const heldKarpDpPlugin = {
  meta: {
    id: "held-karp-dp",
    name: "TSP: Held-Karp Subset DP",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "tsp",
    route: "/lab/dp/held-karp",
    visualizer: "dp-table",
    tspLinked: true,
    heavy: false,
    minSize: 3,
    defaultSize: 4,
    maxInputSize: MAX_CITIES,
    complexity: {
      best: "Θ(n² · 2ⁿ)",
      average: "Θ(n² · 2ⁿ)",
      worst: "O(n² · 2ⁿ)",
      space: "O(n · 2ⁿ)"
    },
    overview:
      "Solves Traveling Salesman Problem exactly via bitmask DP: dp[mask][u] = shortest path starting at 0, visiting subset `mask`, and ending at vertex u. Cross-linked with TSP Lab's map solver.",
    correctness:
      "Every tour visiting subset S ending at u removes u to yield an optimal sub-path visiting S \\ {u} ending at some v ∈ S \\ {u}.",
    pseudocode: [
      "function HeldKarp(dist):",
      "  dp[1][0] = 0; all other dp[mask][u] = ∞",
      "  for mask = 1 to (1 << n) - 1 (with bit 0 set):",
      "    for u = 1 to n - 1 (if u in mask):",
      "      prevMask = mask ^ (1 << u)",
      "      dp[mask][u] = min_{v in prevMask}(dp[prevMask][v] + dist[v][u])",
      "  ans = min_{u > 0}(dp[ALL][u] + dist[u][0]); backtrace tour"
    ],
    presets: [
      {
        id: "hk-4",
        label: "4-City Asymmetric Cost Matrix (OPT = 80)",
        description: "16 bitmasks × 4 cities showing full bitmask DP table",
        input: {
          matrix: [
            [0, 10, 15, 20],
            [10, 0, 35, 25],
            [15, 35, 0, 30],
            [20, 25, 30, 0]
          ]
        }
      },
      {
        id: "hk-5",
        label: "5-City Distance Matrix",
        description: "32 bitmask states with memory-efficient delta steps",
        input: {
          matrix: [
            [0, 12, 10, 19, 8],
            [12, 0, 3, 7, 6],
            [10, 3, 0, 2, 20],
            [19, 7, 2, 0, 4],
            [8, 6, 20, 4, 0]
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Cities (n <= 6 for readable mask table)",
    customPlaceholder: "0,10,15,20; 10,0,35,25; 15,35,0,30; 20,25,30,0",
    customHelp: `Semicolon-separated rows of n×n distance matrix (3 <= n <= ${MAX_CITIES}).`,
    formatInput: inp => (inp.matrix || []).map(r => r.join(",")).join("; "),
    parseCustom: text => {
      const rows = String(text || "")
        .split(";")
        .map(r => r.split(",").map(v => Number(v.trim())));
      const n = rows.length;
      if (n < 3 || n > MAX_CITIES || rows.some(r => r.length !== n || r.some(Number.isNaN))) {
        return { valid: false, error: `Provide a valid ${3}..${MAX_CITIES} square numeric matrix.` };
      }
      return { valid: true, value: { matrix: rows } };
    }
  },

  generateInput: ({ size = 4 } = {}) => {
    const n = Math.max(3, Math.min(size, MAX_CITIES));
    const matrix = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const w = Math.floor(Math.random() * 25) + 5;
        matrix[i][j] = w;
        matrix[j][i] = w;
      }
    }
    return { matrix };
  },

  validateInput: input =>
    input && Array.isArray(input.matrix) && input.matrix.length >= 3 && input.matrix.length <= MAX_CITIES
      ? { valid: true, normalized: input }
      : { valid: false, error: `Cities must be between 3 and ${MAX_CITIES}.` },

  run: input => {
    const dist = input.matrix;
    const n = dist.length;
    const numMasks = 1 << n;
    const rec = createStepRecorder();

    const dp = Array.from({ length: numMasks }, () => new Array(n).fill(Infinity));
    const parent = Array.from({ length: numMasks }, () => new Array(n).fill(-1));
    dp[1][0] = 0;

    const rowHeaders = Array.from({ length: numMasks }, (_, m) => m.toString(2).padStart(n, "0"));
    const colHeaders = Array.from({ length: n }, (_, u) => `End ${u}`);
    const initTable = dp.map(r => [...r]);

    let transitions = 0;
    rec.push({
      type: "init",
      payload: {
        tableTitle: `Held-Karp Bitmask DP Table (2^${n} × ${n})`,
        rowHeaders,
        colHeaders,
        table: initTable,
        activeCell: { row: 1, col: 0 }
      },
      pseudocodeLine: 1,
      explanation: `Base state: dp[mask=0001][0] = 0 (start at city 0).`,
      variables: { n, numMasks, mask: rowHeaders[1] },
      stats: { statesComputed: 1 }
    });

    for (let mask = 1; mask < numMasks; mask++) {
      if ((mask & 1) === 0) continue;
      for (let u = 1; u < n; u++) {
        if ((mask & (1 << u)) === 0) continue;
        const prevMask = mask ^ (1 << u);
        let best = Infinity;
        let bestV = -1;
        const deps = [];

        for (let v = 0; v < n; v++) {
          if ((prevMask & (1 << v)) === 0 || dp[prevMask][v] === Infinity) continue;
          const cand = dp[prevMask][v] + dist[v][u];
          deps.push({ row: prevMask, col: v });
          if (cand < best) {
            best = cand;
            bestV = v;
          }
        }

        if (best < Infinity) {
          dp[mask][u] = best;
          parent[mask][u] = bestV;
          transitions += 1;

          // Store delta patch instead of cloning full 2^n x n matrix on every step
          rec.push({
            type: "table-cell",
            delta: {
              tableCells: [{ row: mask, col: u, value: best }],
              activeCell: { row: mask, col: u },
              dependencies: deps
            },
            pseudocodeLine: 5,
            explanation: `dp[${rowHeaders[mask]}][${u}] = min over prevMask ${rowHeaders[prevMask]} via v=${bestV} = ${best}.`,
            variables: { mask: rowHeaders[mask], u, prevCity: bestV, cost: best },
            stats: { statesComputed: transitions }
          });
        }
      }
    }

    const fullMask = numMasks - 1;
    let optCost = Infinity;
    let lastCity = -1;
    for (let u = 1; u < n; u++) {
      if (dp[fullMask][u] < Infinity) {
        const total = dp[fullMask][u] + dist[u][0];
        if (total < optCost) {
          optCost = total;
          lastCity = u;
        }
      }
    }

    // Reconstruct tour
    const tour = [0];
    const rev = [];
    const traceCells = [];
    let curMask = fullMask;
    let cur = lastCity;
    while (cur > 0 && curMask > 0) {
      traceCells.push({ row: curMask, col: cur });
      rev.push(cur);
      const p = parent[curMask][cur];
      curMask ^= 1 << cur;
      cur = p;
    }
    rev.reverse().forEach(c => tour.push(c));
    tour.push(0);

    rec.push({
      type: "backtrace",
      delta: {
        activeCell: null,
        dependencies: [],
        backtraceCells: traceCells,
        reconstructedAnswer: `Tour: ${tour.join(" → ")} (Cost: ${optCost})`
      },
      pseudocodeLine: 6,
      explanation: `Optimal Hamiltonian tour reconstructed: ${tour.join(" → ")} with total cost ${optCost}.`,
      variables: { optCost, tour: tour.join(" → ") },
      stats: { statesComputed: transitions }
    });

    // Exact brute-force verification for n <= 6
    let bruteBest = Infinity;
    const perm = Array.from({ length: n - 1 }, (_, i) => i + 1);
    const permute = idx => {
      if (idx === perm.length) {
        let c = dist[0][perm[0]];
        for (let i = 0; i < perm.length - 1; i++) c += dist[perm[i]][perm[i + 1]];
        c += dist[perm[perm.length - 1]][0];
        if (c < bruteBest) bruteBest = c;
        return;
      }
      for (let i = idx; i < perm.length; i++) {
        [perm[idx], perm[i]] = [perm[i], perm[idx]];
        permute(idx + 1);
        [perm[idx], perm[i]] = [perm[i], perm[idx]];
      }
    };
    permute(0);

    return rec.finalize(
      { optimalCost: optCost, tour },
      {
        passed: optCost === bruteBest && tour.length === n + 1,
        details: `Verified: Held-Karp cost (${optCost}) matches exact brute-force OPT (${bruteBest}) for ${n} cities.`
      }
    );
  }
};

export default heldKarpDpPlugin;
