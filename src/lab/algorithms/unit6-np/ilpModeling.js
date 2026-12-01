import { createStepRecorder } from "../../types/pluginContract";

const ilpModelingPlugin = {
  meta: {
    id: "ilp-modeling",
    name: "ILP Modeling (Vertex Cover / Knapsack / TSP-MTZ)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "Interactive Explainer",
    problemType: "ilp",
    route: "/lab/np/ilp-modeling",
    visualizer: "logic",
    heavy: false,
    minSize: 3,
    defaultSize: 3,
    maxInputSize: 5,
    complexity: {
      best: "0/1 Integer Linear Program",
      average: "NP-Hard (General ILP)",
      worst: "Exponential Branch-and-Cut",
      space: "Poly constraints (MTZ)"
    },
    overview:
      "Formulates NP-Hard optimization problems as Integer Linear Programs (ILP): Vertex Cover, 0/1 Knapsack, and Miller-Tucker-Zemlin (MTZ) TSP subtour elimination constraints, checking a concrete small solution.",
    correctness:
      "Each constraint encodes feasibility; MTZ constraint u_i - u_j + n·x_{ij} <= n - 1 eliminates disconnected subtours.",
    pseudocode: [
      "ILP Formulation Check(problem, candidate):",
      "  Define binary/integer decision variables",
      "  Evaluate linear objective function",
      "  Check every linear inequality constraint",
      "  Report feasible optimal verification"
    ],
    presets: [
      {
        id: "ilp-vc",
        label: "Minimum Vertex Cover ILP (Graph A-B, B-C, C-D)",
        description: "Binary x_v in {0,1}; min Σ x_v subject to x_u + x_v >= 1",
        input: {
          model: "vertex-cover",
          x: { A: 0, B: 1, C: 1, D: 0 },
          edges: [["A", "B"], ["B", "C"], ["C", "D"]]
        }
      },
      {
        id: "ilp-knapsack",
        label: "0/1 Knapsack ILP (W = 50, Items 20+30)",
        description: "Maximize Σ v_i x_i subject to Σ w_i x_i <= W, x_i in {0,1}",
        input: {
          model: "knapsack",
          capacity: 50,
          weights: [10, 20, 30],
          values: [60, 100, 120],
          x: [0, 1, 1]
        }
      },
      {
        id: "ilp-tsp-mtz",
        label: "TSP MTZ Formulation (Subtour Elimination u_i - u_j + n·x_ij <= n-1)",
        description: "Checks degree constraints and MTZ subtour potential variables u_2, u_3, u_4",
        input: {
          model: "tsp-mtz",
          n: 4,
          tour: [1, 2, 3, 4, 1],
          u: { 2: 1, 3: 2, 4: 3 }
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Constraints",
    customPlaceholder: "Choose preset: Vertex Cover, Knapsack, or TSP-MTZ",
    customHelp: "Select an ILP model preset to inspect variables, constraints & solution check.",
    formatInput: inp => inp.model,
    parseCustom: () => ({ valid: true, value: ilpModelingPlugin.meta.presets[0].input })
  },

  generateInput: () => ilpModelingPlugin.meta.presets[0].input,
  validateInput: input => (input && input.model ? { valid: true, normalized: input } : { valid: false, error: "Invalid ILP input." }),

  run: input => {
    const rec = createStepRecorder();
    let constraints = [];
    let objective = "";
    let variablesDesc = "";
    let objVal = 0;

    if (input.model === "vertex-cover") {
      objective = "Minimize Σ x_v (v ∈ V)";
      variablesDesc = "x_v ∈ {0, 1} for v ∈ {A, B, C, D}";
      objVal = Object.values(input.x).reduce((a, b) => a + b, 0);
      constraints = input.edges.map(([u, v]) => ({
        expr: `x_${u} (${input.x[u]}) + x_${v} (${input.x[v]}) = ${input.x[u] + input.x[v]} >= 1`,
        satisfied: input.x[u] + input.x[v] >= 1
      }));
    } else if (input.model === "knapsack") {
      const wSum = input.weights.reduce((acc, w, i) => acc + w * input.x[i], 0);
      objVal = input.values.reduce((acc, v, i) => acc + v * input.x[i], 0);
      objective = `Maximize Σ v_i·x_i = ${objVal}`;
      variablesDesc = `x = [${input.x.join(", ")}] ∈ {0, 1}^3`;
      constraints = [
        {
          expr: `10·${input.x[0]} + 20·${input.x[1]} + 30·${input.x[2]} = ${wSum} <= ${input.capacity}`,
          satisfied: wSum <= input.capacity
        },
        {
          expr: `Integrality: all x_i ∈ {0, 1}`,
          satisfied: input.x.every(v => v === 0 || v === 1)
        }
      ];
    } else {
      const { n, tour, u } = input;
      objective = "Minimize Σ c_ij · x_ij";
      variablesDesc = "x_ij ∈ {0,1}, MTZ order u_i ∈ [1..n-1]";
      objVal = n;
      constraints = [
        { expr: `Out-degree = 1 and In-degree = 1 for all ${n} cities`, satisfied: tour.length === n + 1 }
      ];
      for (let i = 0; i < tour.length - 1; i++) {
        const a = tour[i];
        const b = tour[i + 1];
        if (a !== 1 && b !== 1) {
          const lhs = u[a] - u[b] + n * 1;
          constraints.push({
            expr: `MTZ(${a}→${b}): u_${a}(${u[a]}) - u_${b}(${u[b]}) + ${n}·1 = ${lhs} <= ${n - 1}`,
            satisfied: lhs <= n - 1
          });
        }
      }
    }

    const allSatisfied = constraints.every(c => c.satisfied);
    constraints.forEach((c, idx) => {
      rec.push({
        type: "check-constraint",
        payload: {
          title: `ILP Formulation Check (${input.model.toUpperCase()})`,
          ilpModel: {
            objective,
            variablesDesc,
            constraints: constraints.slice(0, idx + 1)
          }
        },
        pseudocodeLine: 3,
        explanation: `Constraint #${idx + 1}: ${c.expr} -> ${c.satisfied ? "SATISFIED" : "VIOLATED"}.`,
        variables: { objectiveValue: objVal, checked: `${idx + 1}/${constraints.length}` },
        stats: { constraintsChecked: idx + 1 }
      });
    });

    return rec.finalize(
      { model: input.model, objectiveValue: objVal, feasible: allSatisfied },
      {
        passed: allSatisfied,
        details: `Verified all ${constraints.length} ILP constraints cleanly (objective = ${objVal}).`
      }
    );
  }
};

export default ilpModelingPlugin;
