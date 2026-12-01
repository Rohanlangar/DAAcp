/**
 * Shared input generation, parsing, and validation helpers for array-based
 * algorithms (searching, sorting, inversions, majority, order statistics).
 */

export const createArrayInputConfig = ({
  sizeLabel = "Array Length (n)",
  maxSize = 24,
  minSize = 2,
  withParam = null // null | "target" | "k"
} = {}) => ({
  sizeLabel,
  customPlaceholder:
    withParam === "target"
      ? "Numbers | target  (e.g. 14, 7, 23, 5, 19 | 23)"
      : withParam === "k"
      ? "Numbers | k (1-indexed)  (e.g. 14, 7, 23, 5, 19 | 3)"
      : "Comma-separated integers (e.g. 38, 27, 43, 3, 9, 82, 10)",
  customHelp:
    withParam === "target"
      ? `Enter ${minSize}..${maxSize} comma-separated numbers followed by | target.`
      : withParam === "k"
      ? `Enter ${minSize}..${maxSize} comma-separated numbers followed by | k (1 <= k <= n).`
      : `Enter ${minSize} to ${maxSize} comma-separated numbers.`,
  formatInput: input => {
    if (!input || !Array.isArray(input.array)) return "";
    if (withParam === "target") return `${input.array.join(", ")} | ${input.target}`;
    if (withParam === "k") return `${input.array.join(", ")} | ${input.k}`;
    return input.array.join(", ");
  },
  parseCustom: text => {
    const parts = String(text || "").split("|");
    const nums = (parts[0] || "")
      .split(",")
      .map(s => s.trim())
      .filter(Boolean)
      .map(Number);

    if (nums.length < minSize || nums.some(Number.isNaN)) {
      return { valid: false, error: `Provide at least ${minSize} valid comma-separated numbers.` };
    }
    if (nums.length > maxSize) {
      return { valid: false, error: `Maximum ${maxSize} elements allowed.` };
    }
    if (withParam === "target") {
      const target =
        parts.length > 1 && parts[1].trim() !== ""
          ? Number(parts[1].trim())
          : nums[Math.floor(nums.length / 2)];
      if (Number.isNaN(target)) return { valid: false, error: "Target after `|` must be a number." };
      return { valid: true, value: { array: nums, target } };
    }
    if (withParam === "k") {
      const k =
        parts.length > 1 && parts[1].trim() !== ""
          ? parseInt(parts[1].trim(), 10)
          : Math.ceil(nums.length / 2);
      if (Number.isNaN(k) || k < 1 || k > nums.length) {
        return { valid: false, error: `k must be an integer between 1 and ${nums.length}.` };
      }
      return { valid: true, value: { array: nums, k } };
    }
    return { valid: true, value: { array: nums } };
  }
});

export const validateArrayInput = (input, { minSize = 2, maxSize = 24, withParam = null } = {}) => {
  if (!input || !Array.isArray(input.array) || input.array.length < minSize) {
    return { valid: false, error: `Array must contain at least ${minSize} numbers.` };
  }
  if (input.array.length > maxSize) {
    return { valid: false, error: `Input size capped at ${maxSize} elements.` };
  }
  if (input.array.some(v => typeof v !== "number" || Number.isNaN(v))) {
    return { valid: false, error: "All elements must be valid numbers." };
  }
  if (withParam === "target" && (typeof input.target !== "number" || Number.isNaN(input.target))) {
    return { valid: false, error: "Target must be a valid number." };
  }
  if (
    withParam === "k" &&
    (!Number.isInteger(input.k) || input.k < 1 || input.k > input.array.length)
  ) {
    return { valid: false, error: `k must be between 1 and ${input.array.length}.` };
  }
  return {
    valid: true,
    normalized: {
      ...input,
      array: [...input.array]
    }
  };
};

export const generateRandomArray = (size, minSize = 2, maxSize = 24) => {
  const n = Math.max(minSize, Math.min(size, maxSize));
  return Array.from({ length: n }, () => Math.floor(Math.random() * 90) + 5);
};

export const verifySortedPermutation = (original, resultArr) => {
  const expected = [...original].sort((a, b) => a - b);
  const isSorted = resultArr.every((v, idx) => idx === 0 || resultArr[idx - 1] <= v);
  const sameMultiset =
    resultArr.length === expected.length && resultArr.every((v, idx) => v === expected[idx]);
  return {
    passed: isSorted && sameMultiset,
    details:
      isSorted && sameMultiset
        ? `Verified: sorted array of length ${resultArr.length} preserves exact input elements.`
        : "Verification failed: output is not a sorted permutation of the input."
  };
};

export const STANDARD_SORT_PRESETS = [
  {
    id: "mixed-8",
    label: "Average Case (Mixed 8)",
    description: "Unsorted array with typical swaps and comparisons",
    input: { array: [38, 27, 43, 3, 9, 82, 10, 19] }
  },
  {
    id: "sorted-8",
    label: "Best Case (Already Sorted)",
    description: "Tests best-case comparison/early-exit behavior",
    input: { array: [4, 11, 18, 25, 33, 41, 56, 72] }
  },
  {
    id: "reverse-8",
    label: "Worst Case (Reverse Sorted)",
    description: "Maximizes inversions and shifts/swaps",
    input: { array: [80, 68, 55, 44, 31, 22, 13, 5] }
  },
  {
    id: "duplicates-8",
    label: "Duplicates & Negatives",
    description: "Verifies stability and non-positive numbers",
    input: { array: [14, -5, 9, 14, 0, -11, 9, 4] }
  }
];
