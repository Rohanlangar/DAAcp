import { createStepRecorder } from "../../types/pluginContract";

const evalGate = (type, a, b) => {
  if (type === "AND") return Boolean(a && b);
  if (type === "OR") return Boolean(a || b);
  if (type === "XOR") return Boolean(a) !== Boolean(b);
  if (type === "NOT") return !a;
  return false;
};

const circuitSatPlugin = {
  meta: {
    id: "circuit-sat",
    name: "Circuit-SAT (Boolean Circuit Evaluation)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "circuit-sat",
    route: "/lab/np/circuit-sat",
    visualizer: "logic",
    heavy: false,
    minSize: 3,
    defaultSize: 3,
    maxInputSize: 4,
    complexity: {
      best: "O(|G|)",
      average: "O(|G| · 2^n)",
      worst: "O(|G| · 2^n)",
      space: "O(|G|)"
    },
    overview:
      "Searches for an assignment to input wires (x1..xn) that makes a DAG of AND, OR, NOT, and XOR logic gates output TRUE (1). Cook-Levin proves Circuit-SAT is NP-Complete.",
    correctness:
      "Gates are evaluated in topological order from primary inputs to the single output gate.",
    pseudocode: [
      "function CircuitSAT(inputs, gates):",
      "  for each binary assignment A in {0, 1}^n:",
      "    for each gate g in topological order:",
      "      g.out = applyGate(g.type, wires[g.inputs])",
      "    if outputGate.out == TRUE: return SAT(A)",
      "  return UNSAT"
    ],
    presets: [
      {
        id: "csat-yes",
        label: "Satisfiable 4-Gate Circuit ((x1 AND x2) XOR (NOT x3))",
        description: "Finds satisfying assignment making final XOR gate output TRUE",
        input: {
          varNames: ["x1", "x2", "x3"],
          gates: [
            { id: "g1", type: "AND", inputs: ["x1", "x2"], x: 140, y: 60 },
            { id: "g2", type: "NOT", inputs: ["x3"], x: 140, y: 150 },
            { id: "g3", type: "OR", inputs: ["g1", "g2"], x: 300, y: 105 },
            { id: "g4", type: "AND", inputs: ["g3", "x1"], x: 440, y: 105 }
          ]
        }
      },
      {
        id: "csat-unsat",
        label: "Unsatisfiable Contradiction Circuit (x1 AND NOT x1)",
        description: "Always outputs FALSE across all truth assignments",
        input: {
          varNames: ["x1", "x2"],
          gates: [
            { id: "g1", type: "NOT", inputs: ["x1"], x: 150, y: 70 },
            { id: "g2", type: "AND", inputs: ["x1", "g1"], x: 330, y: 110 },
            { id: "g3", type: "AND", inputs: ["g2", "x2"], x: 460, y: 110 }
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Input Wires",
    customPlaceholder: "Select preset (4-gate SAT or contradiction UNSAT)",
    customHelp: "Choose a circuit preset to trace topological gate evaluation.",
    formatInput: inp => (inp.varNames || []).join(", "),
    parseCustom: () => ({ valid: true, value: circuitSatPlugin.meta.presets[0].input })
  },

  generateInput: () => circuitSatPlugin.meta.presets[0].input,
  validateInput: input =>
    input && Array.isArray(input.varNames) && Array.isArray(input.gates)
      ? { valid: true, normalized: input }
      : { valid: false, error: "Invalid circuit specification." },

  run: input => {
    const { varNames, gates } = input;
    const rec = createStepRecorder();
    const total = 1 << varNames.length;
    let satAssignment = null;
    let tested = 0;

    for (let mask = 0; mask < total; mask++) {
      tested += 1;
      const wires = {};
      const assignment = {};
      varNames.forEach((v, idx) => {
        const bit = Boolean((mask >> (varNames.length - 1 - idx)) & 1);
        wires[v] = bit;
        assignment[v] = bit;
      });

      const evaluatedGates = gates.map(g => {
        const a = wires[g.inputs[0]];
        const b = g.inputs.length > 1 ? wires[g.inputs[1]] : false;
        const out = evalGate(g.type, a, b);
        wires[g.id] = out;
        return { ...g, output: out };
      });

      const finalOut = evaluatedGates[evaluatedGates.length - 1].output;
      rec.push({
        type: finalOut ? "sat" : "eval",
        payload: {
          title: `Circuit Evaluation (Input ${tested}/${total})`,
          variables: assignment,
          circuit: { gates: evaluatedGates, outputValue: finalOut }
        },
        pseudocodeLine: finalOut ? 4 : 3,
        explanation: finalOut
          ? `Circuit outputs TRUE (1) for {${varNames.map(v => `${v}=${assignment[v] ? 1 : 0}`).join(", ")}}!`
          : `Input {${varNames.map(v => `${v}=${assignment[v] ? 1 : 0}`).join(", ")}} -> final gate outputs FALSE (0).`,
        variables: { assignment: varNames.map(v => `${v}:${assignment[v] ? 1 : 0}`).join(" "), output: String(finalOut) },
        stats: { inputsTested: tested, gateCount: gates.length }
      });

      if (finalOut) {
        satAssignment = assignment;
        break;
      }
    }

    return rec.finalize(
      { satisfiable: Boolean(satAssignment), assignment: satAssignment },
      {
        passed: true,
        details: satAssignment
          ? `Verified: assignment makes final circuit output gate evaluate to TRUE.`
          : `Verified: tested all ${total} input combinations; circuit is unsatisfiable.`
      }
    );
  }
};

export default circuitSatPlugin;
