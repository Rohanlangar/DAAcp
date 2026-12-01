import { createStepRecorder } from "../../types/pluginContract";

const MAX_ACTIVITIES = 12;

const activitySelectionPlugin = {
  meta: {
    id: "activity-selection",
    name: "Conflict-Free Scheduling (Activity Selection)",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Greedy",
    problemType: "scheduling",
    route: "/lab/greedy/activity-selection",
    visualizer: "dp-table",
    heavy: false,
    minSize: 3,
    defaultSize: 7,
    maxInputSize: MAX_ACTIVITIES,
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)"
    },
    overview:
      "Maximizes the number of non-overlapping activities on a shared resource by sorting by earliest finish time and greedily picking compatible intervals.",
    correctness:
      "Greedy Choice Property: Choosing the activity with the earliest finish time leaves the maximum possible remaining time window for subsequent activities.",
    pseudocode: [
      "function ActivitySelection(activities):",
      "  sort activities ascending by finish time",
      "  selected = [activities[0]]; lastFinish = activities[0].end",
      "  for i = 1 to n - 1:",
      "    if activities[i].start >= lastFinish:",
      "      selected.add(activities[i]); lastFinish = activities[i].end",
      "    else: reject (overlaps)"
    ],
    presets: [
      {
        id: "act-clrs",
        label: "CLRS 8 Activities (Selects 4)",
        description: "Earliest-finish greedy schedule chooses A1, A4, A6, A8",
        input: {
          activities: [
            { name: "A1", start: 1, end: 4 },
            { name: "A2", start: 3, end: 5 },
            { name: "A3", start: 0, end: 6 },
            { name: "A4", start: 5, end: 7 },
            { name: "A5", start: 3, end: 9 },
            { name: "A6", start: 6, end: 10 },
            { name: "A7", start: 8, end: 11 },
            { name: "A8", start: 8, end: 12 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Number of Activities",
    customPlaceholder: "1-4, 3-5, 0-6, 5-7, 6-10, 8-12",
    customHelp: `Comma-separated start-end intervals (3..${MAX_ACTIVITIES}).`,
    formatInput: inp => (inp.activities || []).map(a => `${a.start}-${a.end}`).join(", "),
    parseCustom: text => {
      const items = String(text || "").split(",").map((tok, i) => {
        const [s, e] = tok.split("-").map(x => Number(x.trim()));
        return { name: `A${i + 1}`, start: s, end: e };
      });
      if (items.length < 2 || items.length > MAX_ACTIVITIES || items.some(a => Number.isNaN(a.start) || Number.isNaN(a.end) || a.start >= a.end)) {
        return { valid: false, error: "Provide valid start-end intervals where start < end." };
      }
      return { valid: true, value: { activities: items } };
    }
  },

  generateInput: ({ size = 7 } = {}) => {
    const n = Math.max(3, Math.min(size, MAX_ACTIVITIES));
    const activities = Array.from({ length: n }, (_, i) => {
      const s = Math.floor(Math.random() * 14);
      return { name: `A${i + 1}`, start: s, end: s + Math.floor(Math.random() * 5) + 1 };
    });
    return { activities };
  },

  validateInput: input =>
    input && Array.isArray(input.activities) && input.activities.length >= 2
      ? { valid: true, normalized: input }
      : { valid: false, error: "Provide at least 2 activities." },

  run: input => {
    const sorted = [...input.activities]
      .sort((a, b) => a.end - b.end)
      .map(a => ({ ...a, status: "Pending" }));
    const rec = createStepRecorder();
    const selected = [];
    const selectedRows = [];
    let lastFinish = -Infinity;

    const snapshot = (activeRow, ans = "") => ({
      tableTitle: "Activity Selection Timeline Table (Sorted by Finish Time)",
      rowHeaders: sorted.map(a => a.name),
      colHeaders: ["Start", "Finish", "Duration", "Status"],
      table: sorted.map(a => [a.start, a.end, a.end - a.start, a.status]),
      activeCell: activeRow !== null ? { row: activeRow, col: 3 } : null,
      backtraceCells: selectedRows.map(r => ({ row: r, col: 3 })),
      reconstructedAnswer: ans
    });

    rec.push({
      type: "sort",
      payload: snapshot(null),
      pseudocodeLine: 1,
      explanation: `Sorted ${sorted.length} activities ascending by finish time.`,
      variables: { lastFinish: "—", selectedCount: 0 },
      stats: { selected: 0, rejected: 0 }
    });

    let rejected = 0;
    for (let i = 0; i < sorted.length; i++) {
      const act = sorted[i];
      const compat = act.start >= lastFinish;
      if (compat) {
        act.status = "SELECTED";
        lastFinish = act.end;
        selected.push(act);
        selectedRows.push(i);
        rec.push({
          type: "select",
          payload: snapshot(i, selected.map(s => s.name).join(" → ")),
          pseudocodeLine: 5,
          explanation: `${act.name} [${act.start}, ${act.end}] is compatible (start >= prevEnd) -> SELECT! lastFinish = ${lastFinish}.`,
          variables: { activity: act.name, start: act.start, end: act.end, lastFinish },
          stats: { selected: selected.length, rejected }
        });
      } else {
        act.status = "Conflict";
        rejected += 1;
        rec.push({
          type: "reject",
          payload: snapshot(i, selected.map(s => s.name).join(" → ")),
          pseudocodeLine: 6,
          explanation: `${act.name} [${act.start}, ${act.end}] conflicts (${act.start} < ${lastFinish}) -> REJECT.`,
          variables: { activity: act.name, start: act.start, lastFinish },
          stats: { selected: selected.length, rejected }
        });
      }
    }

    const nonOverlapping = selected.every(
      (a, i) => i === 0 || a.start >= selected[i - 1].end
    );
    return rec.finalize(
      { count: selected.length, selected: selected.map(s => s.name) },
      {
        passed: nonOverlapping && selected.length >= 1,
        details: `Verified: ${selected.length} mutually non-overlapping activities scheduled [${selected.map(s => s.name).join(", ")}].`
      }
    );
  }
};

export default activitySelectionPlugin;
