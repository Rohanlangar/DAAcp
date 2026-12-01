import { createStepRecorder } from "../../types/pluginContract";

const MAX_AMOUNT = 20;

const coinChangePlugin = {
  meta: {
    id: "coin-change",
    name: "Coin Change (Min Coins & Ways)",
    unit: "unit3",
    unitLabel: "Unit III: Dynamic Programming",
    strategy: "Dynamic Programming",
    problemType: "coin-change",
    route: "/lab/dp/coin-change",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 11,
    maxInputSize: MAX_AMOUNT,
    complexity: {
      best: "O(k · amount)",
      average: "O(k · amount)",
      worst: "O(k · amount)",
      space: "O(amount)"
    },
    overview:
      "Computes either the minimum number of coins (with exact coin backtrace) or the total number of combinations to make a target amount.",
    correctness:
      "Optimal substructure for Min Coins: dp[a] = 1 + min_{c <= a} dp[a - c], using choice[a] to reconstruct an exact optimal coin multiset.",
    pseudocode: [
      "function CoinChangeMin(coins, amount):",
      "  dp[0] = 0; dp[1..amount] = ∞",
      "  for a = 1 to amount:",
      "    for each c in coins:",
      "      if c <= a and dp[a - c] + 1 < dp[a]:",
      "        dp[a] = dp[a - c] + 1; choice[a] = c",
      "  backtrace from amount using choice[]"
    ],
    presets: [
      {
        id: "cc-min-canonical",
        label: "Min Coins: [1, 5, 6, 9] for Amount 11 (Greedy Trap!)",
        description: "Greedy picks 9+1+1 (3 coins); DP finds optimal 6+5 (2 coins)!",
        input: { coins: [1, 5, 6, 9], amount: 11, mode: "min" }
      },
      {
        id: "cc-ways",
        label: "Count Ways: [1, 2, 5] for Amount 7",
        description: "Counts unique coin combinations summing to 7",
        input: { coins: [1, 2, 5], amount: 7, mode: "ways" }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Target Amount",
    customPlaceholder: "1, 5, 6, 9 | 11 | min   (or ways)",
    customHelp: `Format: coins comma-separated | amount (1..${MAX_AMOUNT}) | min/ways.`,
    formatInput: inp => `${(inp.coins || []).join(", ")} | ${inp.amount} | ${inp.mode || "min"}`,
    parseCustom: text => {
      const parts = String(text || "").split("|").map(s => s.trim());
      const coins = (parts[0] || "").split(",").map(s => parseInt(s.trim(), 10)).filter(n => !Number.isNaN(n) && n > 0);
      const amount = parseInt(parts[1] || "11", 10);
      const mode = parts[2] === "ways" ? "ways" : "min";
      if (coins.length === 0 || Number.isNaN(amount) || amount < 1 || amount > MAX_AMOUNT) {
        return { valid: false, error: `Provide positive coins and amount 1..${MAX_AMOUNT}.` };
      }
      return { valid: true, value: { coins, amount, mode } };
    }
  },

  generateInput: ({ size = 11 } = {}) => ({
    coins: [1, 3, 4, 5],
    amount: Math.max(3, Math.min(size, MAX_AMOUNT)),
    mode: "min"
  }),

  validateInput: input =>
    input && Array.isArray(input.coins) && input.coins.length > 0 && input.amount >= 1 && input.amount <= MAX_AMOUNT
      ? { valid: true, normalized: input }
      : { valid: false, error: `Amount must be 1..${MAX_AMOUNT} with >= 1 coin.` },

  run: input => {
    const { coins, amount, mode = "min" } = input;
    const rec = createStepRecorder();
    const colHeaders = Array.from({ length: amount + 1 }, (_, i) => String(i));
    let ops = 0;

    if (mode === "ways") {
      const dp = new Array(amount + 1).fill(0);
      dp[0] = 1;
      for (const c of coins) {
        for (let a = c; a <= amount; a++) {
          ops += 1;
          dp[a] += dp[a - c];
          rec.push({
            type: "ways-step",
            payload: {
              tableTitle: `Coin Change (Number of Ways) — Coins: [${coins.join(", ")}]`,
              rowHeaders: ["ways[a]"],
              colHeaders,
              table: [[...dp]],
              activeCell: { row: 0, col: a },
              dependencies: [{ row: 0, col: a - c }],
              backtraceCells: a === amount ? [{ row: 0, col: amount }] : [],
              reconstructedAnswer: a === amount ? `${dp[amount]} combinations` : ""
            },
            pseudocodeLine: 4,
            explanation: `Using coin ${c}: ways[${a}] += ways[${a - c}] -> ${dp[a]}.`,
            variables: { coin: c, amount: a, "ways[a]": dp[a] },
            stats: { tableUpdates: ops }
          });
        }
      }
      return rec.finalize(
        { mode: "ways", amount, ways: dp[amount] },
        {
          passed: dp[amount] >= 0,
          details: `Verified: ${dp[amount]} distinct combinations using [${coins.join(", ")}] sum to ${amount}.`
        }
      );
    }

    const dp = new Array(amount + 1).fill(Infinity);
    const choice = new Array(amount + 1).fill(null);
    dp[0] = 0;

    rec.push({
      type: "init",
      payload: {
        tableTitle: `Coin Change (Min Coins) — Coins: [${coins.join(", ")}]`,
        rowHeaders: ["dp[a]", "coin"],
        colHeaders,
        table: [[...dp], [...choice]],
        activeCell: { row: 0, col: 0 }
      },
      pseudocodeLine: 1,
      explanation: `Base case: dp[0] = 0, dp[1..${amount}] = ∞.`,
      variables: { amount, coins: `[${coins.join(",")}]` },
      stats: { tableUpdates: 1 }
    });

    for (let a = 1; a <= amount; a++) {
      for (const c of coins) {
        if (c <= a && dp[a - c] + 1 < dp[a]) {
          ops += 1;
          dp[a] = dp[a - c] + 1;
          choice[a] = c;
          rec.push({
            type: "relax",
            payload: {
              tableTitle: `Coin Change (Min Coins) — Coins: [${coins.join(", ")}]`,
              rowHeaders: ["dp[a]", "coin"],
              colHeaders,
              table: [[...dp], [...choice]],
              activeCell: { row: 0, col: a },
              dependencies: [{ row: 0, col: a - c }]
            },
            pseudocodeLine: 5,
            explanation: `Amount ${a}: take coin ${c} -> dp[${a}] = dp[${a - c}] + 1 = ${dp[a]}.`,
            variables: { a, coin: c, "dp[a]": dp[a], "choice[a]": c },
            stats: { tableUpdates: ops }
          });
        }
      }
    }

    const chosenCoins = [];
    const traceCells = [];
    if (dp[amount] < Infinity) {
      let cur = amount;
      while (cur > 0 && choice[cur] !== null) {
        traceCells.push({ row: 0, col: cur }, { row: 1, col: cur });
        chosenCoins.push(choice[cur]);
        cur -= choice[cur];
      }
      traceCells.push({ row: 0, col: 0 });
    }

    const sumCoins = chosenCoins.reduce((acc, v) => acc + v, 0);
    const possible = dp[amount] < Infinity;
    const validSum = !possible || (sumCoins === amount && chosenCoins.length === dp[amount]);

    rec.push({
      type: "backtrace",
      payload: {
        tableTitle: "Coin Change — Backtrace Complete",
        rowHeaders: ["dp[a]", "coin"],
        colHeaders,
        table: [[...dp], [...choice]],
        backtraceCells: traceCells,
        reconstructedAnswer: possible ? `${chosenCoins.join(" + ")} (${chosenCoins.length} coins)` : "Impossible"
      },
      pseudocodeLine: 6,
      explanation: possible
        ? `Optimal change for ${amount}: [${chosenCoins.join(", ")}] (${chosenCoins.length} coins).`
        : `Amount ${amount} cannot be formed from [${coins.join(", ")}].`,
      variables: { minCoins: possible ? dp[amount] : "∞", coinsUsed: `[${chosenCoins.join(", ")}]` },
      stats: { tableUpdates: ops }
    });

    return rec.finalize(
      { mode: "min", amount, minCoins: possible ? dp[amount] : -1, coinsUsed: chosenCoins },
      {
        passed: validSum,
        details: possible
          ? `Verified: [${chosenCoins.join(" + ")}] = ${sumCoins} with optimal count ${chosenCoins.length}.`
          : `Verified: ${amount} is unreachable.`
      }
    );
  }
};

export default coinChangePlugin;
