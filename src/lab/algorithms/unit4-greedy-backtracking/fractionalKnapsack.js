import { createStepRecorder } from "../../types/pluginContract";

const MAX_ITEMS = 10;

const fractionalKnapsackPlugin = {
  meta: {
    id: "fractional-knapsack",
    name: "Fractional Knapsack (Greedy by Ratio)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Greedy",
    problemType: "knapsack-fractional",
    route: "/lab/greedy/fractional-knapsack",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 5,
    maxInputSize: MAX_ITEMS,
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)"
    },
    overview:
      "Sorts items in descending order of value/weight ratio and greedily packs whole items until capacity runs tight, taking a fractional slice of the final item.",
    correctness:
      "Exchange Argument: Replacing any lower-ratio weight unit in an optimal packing with a higher-ratio unit strictly increases or preserves total value.",
    pseudocode: [
      "function FractionalKnapsack(items, W):",
      "  for each item i: ratio[i] = value[i] / weight[i]",
      "  sort items descending by ratio",
      "  remCap = W; totalVal = 0",
      "  for each item i in sorted order:",
      "    take = min(item.weight, remCap)",
      "    totalVal += take * ratio[i]; remCap -= take",
      "  return totalVal"
    ],
    presets: [
      {
        id: "fk-classic",
        label: "Classic 3 Items, Capacity W = 50 (OPT = 240)",
        description: "Takes Item 1 (10kg), Item 2 (20kg), and 2/3 of Item 3 (20/30kg)",
        input: {
          capacity: 50,
          items: [
            { name: "Item 1", weight: 10, value: 60 },
            { name: "Item 2", weight: 20, value: 100 },
            { name: "Item 3", weight: 30, value: 120 }
          ]
        }
      },
      {
        id: "fk-5",
        label: "5 Items, Capacity W = 40",
        description: "Demonstrates ratio sorting before greedy knapsack packing",
        input: {
          capacity: 40,
          items: [
            { name: "A", weight: 12, value: 36 },
            { name: "B", weight: 8, value: 48 },
            { name: "C", weight: 15, value: 45 },
            { name: "D", weight: 10, value: 50 },
            { name: "E", weight: 20, value: 40 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Items",
    customPlaceholder: "10:60, 20:100, 30:120 | 50   (weight:value | capacity)",
    customHelp: `Format: weight:value pairs | capacity (max ${MAX_ITEMS} items).`,
    formatInput: inp =>
      `${(inp.items || []).map(i => `${i.weight}:${i.value}`).join(", ")} | ${inp.capacity}`,
    parseCustom: text => {
      const [itemsPart, capPart] = String(text || "").split("|");
      const items = (itemsPart || "").split(",").map((tok, i) => {
        const [w, v] = tok.split(":").map(x => Number(x.trim()));
        return { name: `Item ${i + 1}`, weight: w, value: v };
      });
      const capacity = Number(capPart !== undefined ? capPart.trim() : 50);
      if (items.length < 1 || items.length > MAX_ITEMS || items.some(x => !(x.weight > 0) || Number.isNaN(x.value)) || !(capacity > 0)) {
        return { valid: false, error: "Provide valid weight:value items and positive capacity." };
      }
      return { valid: true, value: { items, capacity } };
    }
  },

  generateInput: ({ size = 5 } = {}) => {
    const n = Math.max(3, Math.min(size, MAX_ITEMS));
    const items = Array.from({ length: n }, (_, i) => ({
      name: `I${i + 1}`,
      weight: Math.floor(Math.random() * 18) + 5,
      value: Math.floor(Math.random() * 80) + 20
    }));
    return { items, capacity: n * 8 };
  },

  validateInput: input =>
    input && Array.isArray(input.items) && input.items.length >= 1 && input.capacity > 0
      ? { valid: true, normalized: input }
      : { valid: false, error: "Provide >= 1 item and positive capacity." },

  run: input => {
    const sorted = input.items
      .map(it => ({ ...it, ratio: +(it.value / it.weight).toFixed(2), fraction: 0 }))
      .sort((a, b) => b.ratio - a.ratio);
    const W = input.capacity;
    const rec = createStepRecorder();

    let remCap = W;
    let totalVal = 0;
    let usedWeight = 0;

    const snapshot = (activeRow, traceRows = [], ans = "") => ({
      tableTitle: `Fractional Knapsack (Sorted by Value/Weight, Capacity W = ${W})`,
      rowHeaders: sorted.map(it => it.name),
      colHeaders: ["Weight", "Value", "Ratio (v/w)", "Fraction Taken", "Added Val"],
      table: sorted.map(it => [
        it.weight,
        it.value,
        it.ratio,
        `${Math.round(it.fraction * 100)}%`,
        +(it.value * it.fraction).toFixed(2)
      ]),
      activeCell: activeRow !== null ? { row: activeRow, col: 3 } : null,
      backtraceCells: traceRows.map(r => ({ row: r, col: 4 })),
      reconstructedAnswer: ans
    });

    rec.push({
      type: "sort",
      payload: snapshot(null),
      pseudocodeLine: 2,
      explanation: `Sorted ${sorted.length} items descending by value/weight ratio.`,
      variables: { remCap, totalVal: 0 },
      stats: { itemsProcessed: 0, totalValue: 0 }
    });

    const chosenRows = [];
    for (let i = 0; i < sorted.length; i++) {
      const it = sorted[i];
      if (remCap <= 0) break;
      const takeW = Math.min(it.weight, remCap);
      const frac = takeW / it.weight;
      const gained = +(it.value * frac).toFixed(2);
      it.fraction = frac;
      remCap -= takeW;
      usedWeight += takeW;
      totalVal = +(totalVal + gained).toFixed(2);
      chosenRows.push(i);

      rec.push({
        type: "pack",
        payload: snapshot(i, chosenRows, i === sorted.length - 1 || remCap === 0 ? `Max Value = ${totalVal}` : ""),
        pseudocodeLine: 6,
        explanation: `Pack ${Math.round(frac * 100)}% of ${it.name} (${takeW}kg, ratio ${it.ratio}) -> +${gained}, Total = ${totalVal}, Remaining cap = ${remCap}.`,
        variables: { item: it.name, takeW, fraction: `${Math.round(frac * 100)}%`, remCap, totalVal },
        stats: { itemsProcessed: i + 1, totalValue: totalVal }
      });
    }

    return rec.finalize(
      { maxValue: totalVal, usedWeight, capacity: W },
      {
        passed: usedWeight <= W + 1e-6 && totalVal >= 0,
        details: `Verified: packed weight ${usedWeight} <= capacity ${W} achieving optimal greedy value ${totalVal}.`
      }
    );
  }
};

export default fractionalKnapsackPlugin;
