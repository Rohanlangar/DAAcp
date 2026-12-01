import { createStepRecorder } from "../../types/pluginContract";

const polyVerifierPlugin = {
  meta: {
    id: "poly-verifier",
    name: "Polynomial-Time Verifier (Class NP Demo)",
    unit: "unit6",
    unitLabel: "Unit VI: NP-Completeness",
    strategy: "NP-Completeness",
    problemType: "np-verifier",
    route: "/lab/np/poly-verifier",
    visualizer: "logic",
    heavy: false,
    minSize: 3,
    defaultSize: 4,
    maxInputSize: 10,
    complexity: {
      best: "O(V² + E) / O(m)",
      average: "Polynomial O(n^k)",
      worst: "Polynomial O(n^k)",
      space: "O(n)"
    },
    overview:
      "Demonstrates the definition of complexity class NP: given a candidate certificate (truth assignment, k-clique, or vertex cover), a deterministic verifier checks validity in polynomial time.",
    correctness:
      "A language L is in NP iff there exists a polynomial-time verifier V(x, c) that accepts x iff some polynomial-size certificate c exists.",
    pseudocode: [
      "function VerifyCertificate(instance, certificate):",
      "  // Check size & structural constraints in O(n^k)",
      "  for each constraint C_i in instance:",
      "    verify C_i against certificate",
      "    if violated: return REJECT (FALSE)",
      "  return ACCEPT (TRUE)"
    ],
    presets: [
      {
        id: "ver-clique-yes",
        label: "Verify 3-Clique Certificate {A, B, C} (ACCEPT)",
        description: "Checks subset size == 3 and all 3 pairs have edges in O(k²)",
        input: {
          mode: "clique",
          k: 3,
          certificate: ["A", "B", "C"],
          edges: [["A", "B"], ["B", "C"], ["A", "C"], ["C", "D"]]
        }
      },
      {
        id: "ver-clique-no",
        label: "Verify Invalid Clique {A, B, D} (REJECT)",
        description: "Missing edge (A, D) caught immediately in polynomial time",
        input: {
          mode: "clique",
          k: 3,
          certificate: ["A", "B", "D"],
          edges: [["A", "B"], ["B", "C"], ["A", "C"], ["C", "D"]]
        }
      },
      {
        id: "ver-vc-yes",
        label: "Verify 2-Vertex Cover {B, C} (ACCEPT)",
        description: "Checks every edge has >= 1 endpoint in {B, C} in O(E) time",
        input: {
          mode: "vertex-cover",
          k: 2,
          certificate: ["B", "C"],
          edges: [["A", "B"], ["B", "C"], ["C", "D"], ["B", "D"]]
        }
      },
      {
        id: "ver-sat-yes",
        label: "Verify SAT Assignment Certificate (ACCEPT)",
        description: "Checks all clauses in O(m) linear time",
        input: {
          mode: "sat",
          certificate: { x1: true, x2: false, x3: true },
          clauses: [
            [{ var: "x1", negated: false }, { var: "x2", negated: false }],
            [{ var: "x1", negated: true }, { var: "x3", negated: false }]
          ]
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Constraints",
    customPlaceholder: "clique | 3 | A,B,C | A-B,B-C,A-C,C-D",
    customHelp: "Format: clique/vertex-cover | k | cert vertices | edge list.",
    formatInput: inp =>
      inp.mode === "sat"
        ? `sat | ${JSON.stringify(inp.certificate)}`
        : `${inp.mode} | ${inp.k} | ${(inp.certificate || []).join(",")} | ${(inp.edges || []).map(e => `${e[0]}-${e[1]}`).join(",")}`,
    parseCustom: text => {
      const parts = String(text || "").split("|").map(s => s.trim());
      if (parts[0] === "clique" || parts[0] === "vertex-cover") {
        const k = parseInt(parts[1] || "3", 10);
        const certificate = (parts[2] || "").split(",").map(s => s.trim()).filter(Boolean);
        const edges = (parts[3] || "").split(",").map(t => t.split("-").map(x => x.trim())).filter(e => e.length === 2);
        if (certificate.length && edges.length) {
          return { valid: true, value: { mode: parts[0], k, certificate, edges } };
        }
      }
      return { valid: true, value: polyVerifierPlugin.meta.presets[0].input };
    }
  },

  generateInput: () => polyVerifierPlugin.meta.presets[0].input,
  validateInput: input => (input && input.mode ? { valid: true, normalized: input } : { valid: false, error: "Invalid verifier input." }),

  run: input => {
    const rec = createStepRecorder();
    const checks = [];
    let accepted = true;

    if (input.mode === "clique") {
      const { k, certificate, edges } = input;
      const hasEdge = (u, v) => edges.some(([a, b]) => (a === u && b === v) || (a === v && b === u));
      const sizeOk = certificate.length >= k && new Set(certificate).size === certificate.length;
      checks.push({ label: `|Certificate| (${certificate.length}) >= k (${k}) & distinct`, passed: sizeOk });
      if (!sizeOk) accepted = false;

      rec.push({
        type: "check-size",
        payload: { title: "Polynomial Clique Verifier", certificate: { valid: accepted, checks: [...checks] } },
        pseudocodeLine: 1,
        explanation: `Check certificate size >= ${k}: ${sizeOk ? "PASS" : "FAIL"}.`,
        variables: { mode: "Clique", k, cert: `{${certificate.join(",")}}` },
        stats: { checksRun: checks.length }
      });

      for (let i = 0; i < certificate.length; i++) {
        for (let j = i + 1; j < certificate.length; j++) {
          const ok = hasEdge(certificate[i], certificate[j]);
          if (!ok) accepted = false;
          checks.push({ label: `Edge (${certificate[i]}, ${certificate[j]}) ∈ E`, passed: ok });
          rec.push({
            type: "check-edge",
            payload: { title: "Polynomial Clique Verifier", certificate: { valid: accepted, checks: [...checks] } },
            pseudocodeLine: ok ? 3 : 4,
            explanation: `Verify edge (${certificate[i]}, ${certificate[j]}): ${ok ? "PRESENT" : "MISSING (REJECT)"}.`,
            variables: { pair: `${certificate[i]}-${certificate[j]}`, ok },
            stats: { checksRun: checks.length }
          });
        }
      }
    } else if (input.mode === "vertex-cover") {
      const { k, certificate, edges } = input;
      const certSet = new Set(certificate);
      const sizeOk = certSet.size <= k;
      checks.push({ label: `|Cover| (${certSet.size}) <= k (${k})`, passed: sizeOk });
      if (!sizeOk) accepted = false;

      for (const [u, v] of edges) {
        const ok = certSet.has(u) || certSet.has(v);
        if (!ok) accepted = false;
        checks.push({ label: `Edge (${u}, ${v}) covered by {${certificate.join(",")}}`, passed: ok });
        rec.push({
          type: "check-edge",
          payload: { title: "Polynomial Vertex Cover Verifier", certificate: { valid: accepted, checks: [...checks] } },
          pseudocodeLine: ok ? 3 : 4,
          explanation: `Edge (${u}, ${v}): ${ok ? "COVERED" : "UNCOVERED (REJECT)"}.`,
          variables: { edge: `${u}-${v}`, covered: ok },
          stats: { checksRun: checks.length }
        });
      }
    } else {
      const assignment = input.certificate;
      const evaluated = input.clauses.map((lits, idx) => {
        const sat = lits.some(l => (l.negated ? !assignment[l.var] : Boolean(assignment[l.var])));
        if (!sat) accepted = false;
        checks.push({ label: `Clause C${idx + 1} satisfied`, passed: sat });
        return { id: `C${idx + 1}`, literals: lits, satisfied: sat };
      });
      rec.push({
        type: "verify-sat",
        payload: {
          title: "Polynomial SAT Verifier",
          variables: assignment,
          clauses: evaluated,
          certificate: { valid: accepted, checks }
        },
        pseudocodeLine: 5,
        explanation: `Verified all ${evaluated.length} clauses in linear O(m) time -> ${accepted ? "ACCEPT" : "REJECT"}.`,
        variables: { accepted },
        stats: { checksRun: checks.length }
      });
    }

    return rec.finalize(
      { accepted, checksPassed: checks.filter(c => c.passed).length, totalChecks: checks.length },
      {
        passed: true,
        details: `Polynomial verifier completed ${checks.length} check(s) and returned ${accepted ? "ACCEPT" : "REJECT"}.`
      }
    );
  }
};

export default polyVerifierPlugin;
