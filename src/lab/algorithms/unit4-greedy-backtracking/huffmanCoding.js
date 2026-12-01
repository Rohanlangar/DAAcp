import { createStepRecorder } from "../../types/pluginContract";

const huffmanCodingPlugin = {
  meta: {
    id: "huffman-coding",
    name: "Huffman Coding",
    unit: "unit4",
    unitLabel: "Unit IV: Greedy & Backtracking",
    strategy: "Greedy",
    problemType: "compression",
    route: "/lab/greedy/huffman-coding",
    visualizer: "tree",
    heavy: false,
    minSize: 3,
    defaultSize: 6,
    maxInputSize: 10,
    complexity: {
      best: "O(n log n)",
      average: "O(n log n)",
      worst: "O(n log n)",
      space: "O(n)"
    },
    overview:
      "Builds an optimal prefix-free binary code tree by repeatedly extracting the two lowest-frequency nodes from a min-priority queue and merging them.",
    correctness:
      "Optimal Prefix Code: Two lowest-frequency symbols can always be placed as deepest sibling leaves without increasing weighted path length.",
    pseudocode: [
      "function Huffman(freqs):",
      "  PQ = leaf nodes for every (char, freq)",
      "  while |PQ| > 1:",
      "    left = extractMin(PQ)",
      "    right = extractMin(PQ)",
      "    node = merge(left, right, freq = left.f + right.f)",
      "    insert(PQ, node)",
      "  assign '0'/'1' edges to generate prefix-free codes"
    ],
    presets: [
      {
        id: "huff-clrs",
        label: "CLRS 6-Symbol Alphabet (a:45, b:13, c:12, d:16, e:9, f:5)",
        description: "Produces optimal weighted path length 224",
        input: {
          freqs: [
            { symbol: "a", freq: 45 },
            { symbol: "b", freq: 13 },
            { symbol: "c", freq: 12 },
            { symbol: "d", freq: 16 },
            { symbol: "e", freq: 9 },
            { symbol: "f", freq: 5 }
          ],
          sampleText: "abacadef"
        }
      }
    ]
  },

  inputConfig: {
    sizeLabel: "Alphabet Size",
    customPlaceholder: "a:45, b:13, c:12, d:16, e:9, f:5 | abac",
    customHelp: "Format: symbol:frequency pairs | optional text to encode.",
    formatInput: inp =>
      `${(inp.freqs || []).map(f => `${f.symbol}:${f.freq}`).join(", ")}${inp.sampleText ? ` | ${inp.sampleText}` : ""}`,
    parseCustom: text => {
      const [fPart, sPart] = String(text || "").split("|");
      const freqs = (fPart || "").split(",").map(tok => {
        const [sym, val] = tok.split(":").map(x => x.trim());
        return { symbol: sym, freq: Number(val) };
      });
      if (freqs.length < 2 || freqs.length > 10 || freqs.some(f => !f.symbol || !(f.freq > 0))) {
        return { valid: false, error: "Provide 2..10 symbol:freq pairs with positive frequencies." };
      }
      return { valid: true, value: { freqs, sampleText: (sPart && sPart.trim()) || freqs.map(f => f.symbol).join("") } };
    }
  },

  generateInput: () => huffmanCodingPlugin.meta.presets[0].input,
  validateInput: input =>
    input && Array.isArray(input.freqs) && input.freqs.length >= 2
      ? { valid: true, normalized: input }
      : { valid: false, error: "Need at least 2 symbols." },

  run: input => {
    const rec = createStepRecorder();
    let idSeq = 0;

    // Build full Huffman tree bottom-up while recording merge steps
    const buildTreeNodes = root => {
      const flat = [];
      const walk = (node, parentId, depth, edgeLabel) => {
        flat.push({
          id: node.id,
          parentId,
          depth,
          edgeLabel,
          label: node.symbol ? `${node.symbol}:${node.freq}` : String(node.freq),
          sublabel: node.code || "",
          role: node.role || "default"
        });
        if (node.left) walk(node.left, node.id, depth + 1, "0");
        if (node.right) walk(node.right, node.id, depth + 1, "1");
      };
      walk(root, null, 0, null);
      return flat;
    };

    const pq = input.freqs.map(f => ({
      id: `h-${++idSeq}`,
      symbol: f.symbol,
      freq: f.freq,
      left: null,
      right: null
    }));

    let merges = 0;
    while (pq.length > 1) {
      pq.sort((a, b) => a.freq - b.freq);
      const left = pq.shift();
      const right = pq.shift();
      const parent = {
        id: `h-${++idSeq}`,
        symbol: null,
        freq: left.freq + right.freq,
        left,
        right,
        role: "active"
      };
      merges += 1;
      pq.push(parent);

      rec.push({
        type: "merge",
        payload: {
          title: `Huffman Merge #${merges}: (${left.symbol || left.freq}) + (${right.symbol || right.freq}) = ${parent.freq}`,
          nodes: buildTreeNodes(parent),
          activeNodeId: parent.id
        },
        pseudocodeLine: 5,
        explanation: `Extract two minimums (${left.symbol || left.freq}, freq=${left.freq}) and (${right.symbol || right.freq}, freq=${right.freq}) -> merge into node ${parent.freq}.`,
        variables: { leftFreq: left.freq, rightFreq: right.freq, mergedFreq: parent.freq, pqRemaining: pq.length },
        stats: { merges, pqSize: pq.length }
      });
    }

    const root = pq[0];
    const codeTable = [];
    const codeMap = {};
    const assignCodes = (node, prefix) => {
      if (!node.left && !node.right) {
        const c = prefix || "0";
        node.code = c;
        node.role = "selected";
        codeMap[node.symbol] = c;
        codeTable.push({ symbol: node.symbol, freq: node.freq, code: c });
        return;
      }
      node.role = "done";
      if (node.left) assignCodes(node.left, `${prefix}0`);
      if (node.right) assignCodes(node.right, `${prefix}1`);
    };
    assignCodes(root, "");
    codeTable.sort((a, b) => a.code.length - b.code.length);

    const sample = input.sampleText || input.freqs.map(f => f.symbol).join("");
    const encodedOutput = sample
      .split("")
      .map(ch => codeMap[ch] || "?")
      .join(" ");

    const totalBits = codeTable.reduce((acc, row) => acc + row.freq * row.code.length, 0);

    rec.push({
      type: "codes",
      payload: {
        title: `Huffman Prefix Tree Complete (Weighted Cost = ${totalBits})`,
        nodes: buildTreeNodes(root),
        activeNodeId: null,
        codeTable,
        encodedOutput
      },
      pseudocodeLine: 7,
      explanation: `Assigned prefix-free binary codes. Weighted path length = ${totalBits} bits.`,
      variables: { totalWeightedBits: totalBits, sampleEncoded: encodedOutput },
      stats: { merges, totalWeightedBits: totalBits }
    });

    // Prefix-free property check: no code is prefix of another
    const codes = codeTable.map(r => r.code);
    let prefixFree = true;
    for (let i = 0; i < codes.length; i++) {
      for (let j = 0; j < codes.length; j++) {
        if (i !== j && codes[j].startsWith(codes[i])) prefixFree = false;
      }
    }

    return rec.finalize(
      { codeTable, totalWeightedBits: totalBits, encodedOutput },
      {
        passed: prefixFree && codeTable.length === input.freqs.length,
        details: `Verified: ${codeTable.length} codes satisfy prefix-free property with total weighted bits = ${totalBits}.`
      }
    );
  }
};

export default huffmanCodingPlugin;
