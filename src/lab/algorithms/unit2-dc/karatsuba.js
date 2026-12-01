import { createStepRecorder } from "../../types/pluginContract";

const karatsubaPlugin = {
  meta: {
    id: "karatsuba",
    name: "Karatsuba Multiplication",
    unit: "unit2",
    unitLabel: "Unit II: Divide & Conquer",
    strategy: "Divide & Conquer",
    problemType: "multiplication",
    route: "/lab/dc/karatsuba",
    visualizer: "recursion",
    heavy: false,
    minSize: 2,
    defaultSize: 4,
    maxInputSize: 8,
    recurrence: "T(n) = 3T(n/2) + Θ(n)",
    complexity: {
      best: "Ω(n^1.585)",
      average: "Θ(n^1.585)",
      worst: "O(n^1.585)",
      space: "O(n)"
    },
    overview:
      "Multiplies two n-digit integers using only 3 recursive half-size multiplications (z0, z1, z2) instead of 4, reducing complexity from O(n²) to O(n^(log₂ 3)).",
    correctness:
      "(a1·B + a0)(b1·B + b0) = z2·B² + ((a1+a0)(b1+b0) - z2 - z0)·B + z0 where z2 = a1·b1 and z0 = a0·b0.",
    pseudocode: [
      "function Karatsuba(x, y):",
      "  if x < 10 or y < 10: return x * y",
      "  m = floor(maxDigits(x, y) / 2); B = 10^m",
      "  (x1, x0) = split(x, B); (y1, y0) = split(y, B)",
      "  z0 = Karatsuba(x0, y0)",
      "  z2 = Karatsuba(x1, y1)",
      "  z1 = Karatsuba(x0 + x1, y0 + y1) - z2 - z0",
      "  return z2 * 10^(2m) + z1 * 10^m + z0"
    ],
    presets: [
      {
        id: "kar-4digit",
        label: "4-Digit Pair (1234 × 5678)",
        description: "Produces clean 3-way sub-product recursion tree",
        input: { x: 1234, y: 5678 }
      },
      {
        id: "kar-asymmetric",
        label: "Pair (9876 × 4321)",
        description: "Shows carry propagation in z1 = (x0+x1)(y0+y1) - z2 - z0",
        input: { x: 9876, y: 4321 }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Digits (n)",
    customPlaceholder: "1234, 5678",
    customHelp: "Enter two non-negative integers up to 8 digits each separated by a comma.",
    formatInput: inp => `${inp.x}, ${inp.y}`,
    parseCustom: text => {
      const nums = String(text || "").split(",").map(s => Number(s.trim()));
      if (nums.length !== 2 || nums.some(n => !Number.isInteger(n) || n < 0 || String(n).length > 8)) {
        return { valid: false, error: "Provide two integers (0..99999999) separated by a comma." };
      }
      return { valid: true, value: { x: nums[0], y: nums[1] } };
    }
  },

  generateInput: ({ size = 4 } = {}) => {
    const d = Math.max(2, Math.min(size, 6));
    const min = Math.pow(10, d - 1);
    const max = Math.pow(10, d) - 1;
    return {
      x: Math.floor(Math.random() * (max - min)) + min,
      y: Math.floor(Math.random() * (max - min)) + min
    };
  },

  validateInput: input =>
    input && Number.isInteger(input.x) && Number.isInteger(input.y) && input.x >= 0 && input.y >= 0
      ? { valid: true, normalized: input }
      : { valid: false, error: "x and y must be non-negative integers." },

  run: input => {
    const { x: origX, y: origY } = input;
    const rec = createStepRecorder();
    let baseMults = 0;
    let recursiveCalls = 0;
    let nodeCounter = 0;

    const callStack = [];
    const treeNodes = [];
    const cloneStack = () => callStack.map(f => ({ ...f }));
    const cloneTree = id => ({ nodes: treeNodes.map(n => ({ ...n })), activeNodeId: id });

    const mul = (x, y, depth, parentId, roleTag = "root") => {
      recursiveCalls += 1;
      const nodeId = `kar-${++nodeCounter}`;
      const nodeObj = {
        id: nodeId,
        parentId,
        label: `${x}×${y}`,
        sublabel: roleTag,
        depth,
        status: "active"
      };
      treeNodes.push(nodeObj);
      callStack.push({ id: nodeId, label: `K(${x}, ${y})`, args: roleTag, depth });

      rec.push({
        type: "call",
        payload: {},
        pseudocodeLine: 0,
        explanation: `Call Karatsuba(${x}, ${y}) [${roleTag}] at depth ${depth}.`,
        variables: { x, y, role: roleTag, depth },
        stats: { baseMults, recursiveCalls },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      if (x < 10 || y < 10) {
        const prod = x * y;
        baseMults += 1;
        nodeObj.status = "done";
        nodeObj.sublabel = `=${prod}`;
        rec.push({
          type: "base",
          payload: {},
          pseudocodeLine: 1,
          explanation: `Base case 1-digit multiply: ${x} × ${y} = ${prod}.`,
          variables: { x, y, product: prod },
          stats: { baseMults, recursiveCalls },
          callStack: cloneStack(),
          recursionTree: cloneTree(nodeId)
        });
        callStack.pop();
        return prod;
      }

      const maxLen = Math.max(String(x).length, String(y).length);
      const m = Math.floor(maxLen / 2);
      const B = Math.pow(10, m);

      const x1 = Math.floor(x / B);
      const x0 = x % B;
      const y1 = Math.floor(y / B);
      const y0 = y % B;

      rec.push({
        type: "split",
        payload: {},
        pseudocodeLine: 3,
        explanation: `Split at 10^${m}=${B}: x=(${x1}, ${x0}), y=(${y1}, ${y0}).`,
        variables: { m, B, x1, x0, y1, y0 },
        stats: { baseMults, recursiveCalls },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      const z0 = mul(x0, y0, depth + 1, nodeId, "z0");
      const z2 = mul(x1, y1, depth + 1, nodeId, "z2");
      const zMid = mul(x0 + x1, y0 + y1, depth + 1, nodeId, "z1_raw");
      const z1 = zMid - z2 - z0;
      const combined = z2 * Math.pow(10, 2 * m) + z1 * B + z0;

      nodeObj.status = "done";
      nodeObj.sublabel = `=${combined}`;
      rec.push({
        type: "combine",
        payload: {},
        pseudocodeLine: 7,
        explanation: `Combine (${x}×${y}): z0=${z0}, z2=${z2}, z1=${zMid}-${z2}-${z0}=${z1} -> ${combined}.`,
        variables: { z0, z1, z2, combined },
        stats: { baseMults, recursiveCalls },
        callStack: cloneStack(),
        recursionTree: cloneTree(nodeId)
      });

      callStack.pop();
      return combined;
    };

    const product = mul(origX, origY, 0, null);
    const exact = origX * origY;

    return rec.finalize(
      { product, x: origX, y: origY },
      {
        passed: product === exact,
        details: `Verified: Karatsuba(${origX}, ${origY}) = ${product} matches exact integer product ${exact} using ${baseMults} base multiplications.`
      }
    );
  }
};

export default karatsubaPlugin;
