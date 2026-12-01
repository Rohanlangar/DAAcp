import { createStepRecorder } from "../../types/pluginContract";

const greedyVsDpPlugin = {
  meta: {
    id: "greedy-vs-dp",
    name: "Greedy vs DP Comparison Panel",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Interactive Explainer",
    problemType: "strategy-comparison",
    route: "/lab/greedy/greedy-vs-dp",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 3,
    maxInputSize: 6,
    complexity: {
      best: "Greedy O(n log n)",
      average: "DP O(n·W)",
      worst: "DP O(n·W)",
      space: "DP O(W)"
    },
    overview:
      "Demonstrates side-by-side why Greedy works on Fractional Knapsack (or canonical coins) but fails optimality on 0/1 Knapsack and non-canonical Coin Change, where Dynamic Programming finds the true optimum.",
    correctness:
      "Greedy fails when local optimal choices lack the greedy-choice property (e.g., picking a high-ratio item leaves unusable capacity in 0/1 Knapsack).",
    pseudocode: [
      "Compare(Greedy, DP, instance):",
      "  greedySol = pick highest value/weight (or largest coin)",
      "  dpSol = evaluate all subproblems via DP table",
      "  display side-by-side gap: |DP - Greedy|"
    ],
    presets: [
      {
        id: "gvd-knapsack",
        label: "0/1 Knapsack Counterexample (Greedy=160 vs DP=220)",
        description: "Capacity W=50, items (10kg:60, 20kg:100, 30kg:120) — Greedy traps at 160, DP packs 20+30=220!",
        input: {
          mode: "knapsack01",
          capacity: 50,
          items: [
            { name: "Item 1", w: 10, v: 60 },
            { name: "Item 2", w: 20, v: 100 },
            { name: "Item 3", w: 30, v: 120 }
          ]
        }
      },
      {
        id: "gvd-coins",
        label: "Coin Change Counterexample [1, 3, 4] for Target 6 (Greedy=3 vs DP=2)",
        description: "Greedy picks 4+1+1 (3 coins), DP finds optimal 3+3 (2 coins)",
        input: {
          mode: "coin",
          coins: [1, 3, 4],
          amount: 6
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Capacity / Target",
    customPlaceholder: "coin | 1, 3, 4 | 6",
    customHelp: "Choose a preset or enter `coin | c1,c2,... | target`.",
    formatInput: inp =>
      inp.mode === "coin"
        ? `coin | ${inp.coins.join(", ")} | ${inp.amount}`
        : `knapsack01 | ${inp.capacity}`,
    parseCustom: text => {
      const parts = String(text || "").split("|").map(s => s.trim());
      if (parts[0] === "coin") {
        const coins = (parts[1] || "1,3,4").split(",").map(Number).filter(x => x > 0);
        const amount = parseInt(parts[2] || "6", 10);
        if (coins.length && amount > 0 && amount <= 25) return { valid: true, value: { mode: "coin", coins, amount } };
      }
      return { valid: true, value: greedyVsDpPlugin.meta.presets[0].input };
    }
  },

  generateInput: () => greedyVsDpPlugin.meta.presets[0].input,
  validateInput: input => (input ? { valid: true, normalized: input } : { valid: false, error: "Invalid input" }),

  run: input => {
    const rec = createStepRecorder();
    if (input.mode === "coin") {
      const coins = [...input.coins].sort((a, b) => b - a);
      const amt = input.amount;
      let rem = amt;
      const gCoins = [];
      for (const c of coins) {
        while (rem >= c) {
          gCoins.push(c);
          rem -= c;
        }
      }

      const dp = new Array(amt + 1).fill(Infinity);
      const choice = new Array(amt + 1).fill(null);
      dp[0] = 0;
      for (let a = 1; a <= amt; a++) {
        for (const c of coins) {
          if (c <= a && dp[a - c] + 1 < dp[a]) {
            dp[a] = dp[a - c] + 1;
            choice[a] = c;
          }
        }
      }
      const dpCoins = [];
      let cur = amt;
      while (cur > 0 && choice[cur]) {
        dpCoins.push(choice[cur]);
        cur -= choice[cur];
      }

      const table = [
        ["Greedy", gCoins.length, gCoins.join(" + "), rem === 0 ? "Suboptimal" : "Failed"],
        ["Dynamic Programming", dp[amt], dpCoins.join(" + "), "Guaranteed Optimal"]
      ];
      rec.push({
        type: "compare",
        payload: {
          tableTitle: `Coin Change Comparison (Target = ${amt}, Coins = [${input.coins.join(", ")}])`,
          rowHeaders: ["Strategy 1", "Strategy 2"],
          colHeaders: ["Algorithm", "Coin Count", "Coins Chosen", "Verdict"],
          table,
          backtraceCells: [{ row: 1, col: 1 }, { row: 1, col: 2 }],
          reconstructedAnswer: `DP saves ${gCoins.length - dp[amt]} coin(s)`
        },
        pseudocodeLine: 3,
        explanation: `Greedy chose ${gCoins.length} coins (${gCoins.join("+")}) vs DP optimal ${dp[amt]} coins (${dpCoins.join("+")}).`,
        variables: { greedyCount: gCoins.length, dpCount: dp[amt] },
        stats: { greedyCount: gCoins.length, dpCount: dp[amt] }
      });

      return rec.finalize(
        { greedy: gCoins.length, dp: dp[amt] },
        {
          passed: dp[amt] <= gCoins.length,
          details: `Verified: DP (${dp[amt]} coins) <= Greedy (${gCoins.length} coins).`
        }
      );
    }

    // 0/1 Knapsack comparison
    const { items, capacity: W } = input;
    const byRatio = [...items].sort((a, b) => b.v / b.w - a.v / a.w);
    let gW = 0, gVal = 0;
    const gPicked = [];
    for (const it of byRatio) {
      if (gW + it.w <= W) {
        gW += it.w;
        gVal += it.v;
        gPicked.push(it.name);
      }
    }

    const n = items.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));
    for (let i = 1; i <= n; i++) {
      for (let w = 0; w <= W; w++) {
        dp[i][w] = dp[i - 1][w];
        if (items[i - 1].w <= w) {
          dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - items[i - 1].w] + items[i - 1].v);
        }
      }
    }
    const dpVal = dp[n][W];

    rec.push({
      type: "compare",
      payload: {
        tableTitle: `0/1 Knapsack Comparison (Capacity W = ${W})`,
        rowHeaders: ["Strategy 1", "Strategy 2"],
        colHeaders: ["Algorithm", "Total Value", "Items", "Optimality"],
        table: [
          ["Greedy (Ratio)", gVal, gPicked.join(", "), gVal < dpVal ? `Missed +${dpVal - gVal}` : "Tied"],
          ["DP (0/1 Knapsack)", dpVal, "Optimal subset", "Guaranteed Optimal"]
        ],
        backtraceCells: [{ row: 1, col: 1 }, { row: 1, col: 3 }],
        reconstructedAnswer: `DP = ${dpVal} vs Greedy = ${gVal}`
      },
      pseudocodeLine: 3,
      explanation: `Greedy value = ${gVal} (${gPicked.join(", ")}) vs 0/1 DP optimal value = ${dpVal}.`,
      variables: { greedyValue: gVal, dpOptimal: dpVal, gap: dpVal - gVal },
      stats: { greedyValue: gVal, dpOptimal: dpVal }
    });

    return rec.finalize(
      { greedy: gVal, dp: dpVal },
      {
        passed: dpVal >= gVal,
        details: `Verified: 0/1 Knapsack DP (${dpVal}) >= Greedy (${gVal}), proving why 0/1 requires DP.`
      }
    );
  }
};

export default greedyVsDpPlugin;
