import type { Topic } from "../types";
import { mbitwiseQuestions } from "./mbitwise";
import { checkTopics } from "./ennounsTopic";

const PY = { heading: "Method", panel: "Python" };

export const mbitwiseTopics: Topic[] = [
  {
    id: "mbitwise",
    title: "Bitwise Operations",
    summary: "AND, OR, XOR and NOT, left and right shifts, masks to test, set and toggle a bit, counting set bits, and swapping with XOR.",
    counts: { total: 10, foundational: 4, applied: 6, important: 4 },
    concepts: [
      {
        id: "m-bw-logic",
        title: "AND, OR and XOR",
        summary: "They compare two numbers one bit position at a time. AND: both 1. OR: at least one 1. XOR: the bits differ.",
        demo: "m-bw-logic",
        definition: {
          term: "AND, OR, XOR",
          text: "AND, OR and XOR are bitwise operators: they compare two numbers one bit position at a time. Each has a different rule for producing 1, and that rule decides what it is used for.",
        },
        memory: [
          "AND gives 1 only when A = 1 and B = 1. Use: masking or testing a bit (x & 1 tells whether x is odd).",
          "OR gives 1 in every row except A = 0, B = 0. Use: setting a bit to 1.",
          "XOR gives 1 only where A and B differ. Use: toggling bits or checking whether two values differ.",
          "1100 & 1010 = 1000, 1100 | 1010 = 1110, 1100 ^ 1010 = 0110.",
          "OR = AND + XOR in values: 14 = 8 + 6.",
        ],
        syntax: "a & b    # AND\na | b    # OR\na ^ b    # XOR",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Truth tables side by side",
            headers: ["A, B", "A AND B", "A OR B", "A XOR B"],
            rows: [
              ["0, 0", "0", "0", "0"],
              ["0, 1", "0", "1", "1"],
              ["1, 0", "0", "1", "1"],
              ["1, 1", "1", "1", "0"],
            ],
            memory: "AND both, OR either, XOR exactly one.",
          },
        ],
        questionIds: ["mbitwise-a1", "mbitwise-a2"],
        searchTerms: ["and", "or", "xor", "truth table", "bitwise", "&", "|", "^", "1100", "1010"],
      },
      {
        id: "m-bw-not",
        title: "NOT",
        summary: "NOT flips every bit. For n bits, NOT x = (2^n − 1) − x. Python’s ~x = −x − 1.",
        demo: "m-bw-not",
        definition: {
          term: "Bitwise NOT",
          text: "NOT is a unary operator (it works on one number) that flips every bit: 0 becomes 1 and 1 becomes 0.",
        },
        memory: ["In 4 bits, NOT 1010 = 0101, that is NOT 10 = 5.", "For n bits, NOT x = (2^n − 1) − x; here 15 − 10 = 5.", "In Python, ~ works on two’s complement numbers, so ~10 gives −11 (rule: ~x = −x − 1)."],
        syntax: "NOT x = (2^n − 1) − x\n~x = −x − 1   # Python",
        syntaxLabel: { heading: "Formula", panel: "Formula" },
        questionIds: ["mbitwise-f2"],
        searchTerms: ["not", "~", "unary", "flip", "1010", "0101", "~10", "−11"],
      },
      {
        id: "m-bw-shift",
        title: "Left shift and right shift",
        summary: "x << k = x × 2^k; x >> k = floor(x ÷ 2^k). Bits that fall off the right are lost.",
        demo: "m-bw-shift",
        definition: {
          term: "Shifts",
          text: "A left shift by k moves every bit k places to the left and fills the empty places on the right with 0. A right shift by k moves every bit k places to the right; the rightmost k bits are dropped and 0s enter on the left.",
        },
        memory: [
          "x << k = x × 2^k (as long as no 1 bit is lost off the left end).",
          "x >> k = floor(x ÷ 2^k).",
          "13 << 2 = 110100 = 52 = 13 × 4.",
          "45 >> 2 = 1011 = 11 = floor(11.25).",
          "92 >> 3 drops the remainder, so it gives 11, not 11.5.",
        ],
        syntax: "x << k   # x × 2^k\nx >> k   # floor(x ÷ 2^k)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Shifts as multiply and divide",
            headers: ["Expression", "Binary working", "Result", "Relation"],
            rows: [
              ["23 << 1", "10111 → 101110", "46", "23 × 2"],
              ["23 << 3", "10111 → 10111000", "184", "23 × 8"],
              ["92 >> 2", "1011100 → 10111", "23", "92 ÷ 4 = 23"],
              ["92 >> 3", "1011100 → 1011", "11", "floor(92 ÷ 8) = floor(11.5) = 11"],
            ],
            memory: "Left doubles, right halves and drops the remainder.",
          },
        ],
        questionIds: ["mbitwise-f3", "mbitwise-f4", "mbitwise-a5"],
        searchTerms: ["shift", "left shift", "right shift", "<<", ">>", "13 << 2", "45 >> 2", "multiply", "divide"],
      },
      {
        id: "m-bw-mask",
        title: "Test, set and toggle a bit with masks",
        summary: "A mask 1 << k has a single 1. AND tests the bit, OR sets it, XOR flips it.",
        demo: "m-bw-mask",
        definition: {
          term: "Mask",
          text: "A mask is a number with a 1 only in the position we care about, made with 1 << k. AND with the mask tests a bit, OR with the mask sets it to 1, and XOR with the mask flips it.",
        },
        memory: [
          "77 = 64 + 8 + 4 + 1 = 1001101.",
          "Test bit 2: x & (1 << 2); non-zero means set → 77 & 4 = 4.",
          "Set bit 1: x | (1 << 1) → 79.",
          "Toggle bit 0: x ^ (1 << 0) → 76.",
        ],
        syntax: "x & (1 << k)   # test\nx | (1 << k)   # set\nx ^ (1 << k)   # toggle",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "x = 77",
            headers: ["Operation", "Working", "Result"],
            rows: [
              ["(i) 77 & 4", "1001101 AND 0000100", "0000100 = 4 (not 0, so bit 2 is set)"],
              ["(ii) 77 | 2", "1001101 OR 0000010", "1001111 = 79"],
              ["(iii) 77 ^ 1", "1001101 XOR 0000001", "1001100 = 76"],
            ],
            memory: "AND tests, OR sets, XOR toggles.",
          },
        ],
        questionIds: ["mbitwise-a4"],
        searchTerms: ["mask", "test bit", "set bit", "toggle bit", "1 << k", "77", "79", "76"],
      },
      {
        id: "m-bw-count",
        title: "Counting set bits",
        summary: "Add num & 1 to a count, shift num right by one, and stop when num becomes 0.",
        demo: "m-bw-count",
        definition: {
          term: "Set-bit counting loop",
          text: "A set bit is a bit that is 1. The method checks the last bit with num & 1 (1 if the LSB is set, else 0), adds it to a count, then shifts the number right by one so the next bit becomes the LSB. The loop stops when num becomes 0.",
        },
        memory: [
          "The loop terminates when num becomes 0.",
          "Every bit has then been shifted into the LSB position and checked.",
          "num = 6 (110): runs 3 times (110 → 11 → 1 → 0), count = 2.",
          "45 = 101101 has 4 set bits (6 steps).",
        ],
        syntax: "num = 45\ncount = 0\nwhile num > 0:\n    count += num & 1\n    num >>= 1\nprint(count)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Trace for 45",
            headers: ["Step", "num (binary)", "num & 1", "count", "num >> 1"],
            rows: [
              ["1", "101101", "1", "1", "10110"],
              ["2", "10110", "0", "1", "1011"],
              ["3", "1011", "1", "2", "101"],
              ["4", "101", "1", "3", "10"],
              ["5", "10", "0", "3", "1"],
              ["6", "1", "1", "4", "0"],
            ],
            memory: "Check the LSB, add, shift, repeat until 0.",
          },
        ],
        questionIds: ["mbitwise-f1", "mbitwise-a3"],
        searchTerms: ["set bits", "count", "popcount", "num & 1", "num >>= 1", "45", "termination"],
      },
      {
        id: "m-bw-swap",
        title: "Swapping with XOR",
        summary: "a ^= b, b ^= a … three XOR lines swap two values with no third variable, because x ^ x = 0 and x ^ 0 = x.",
        demo: "m-bw-swap",
        definition: {
          term: "XOR swap",
          text: "XOR has two useful rules: x ^ x = 0 and x ^ 0 = x. So if we XOR a value in and then XOR it in again, it cancels out. This lets two variables swap their values without a temporary variable.",
        },
        memory: ["a = a ^ b: a holds the “difference” of both.", "b = a ^ b = (a ^ b) ^ b = old a.", "a = a ^ b = (a ^ b) ^ a = old b.", "a = 12, b = 9 → a = 9, b = 12."],
        syntax: "a = a ^ b\nb = a ^ b\na = a ^ b",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Trace for a = 12, b = 9",
            headers: ["Step", "Operation", "Working", "a", "b"],
            rows: [
              ["Start", "", "", "1100 (12)", "1001 (9)"],
              ["1", "a = a ^ b", "1100 XOR 1001 = 0101", "0101 (5)", "1001 (9)"],
              ["2", "b = a ^ b", "0101 XOR 1001 = 1100", "0101 (5)", "1100 (12)"],
              ["3", "a = a ^ b", "0101 XOR 1100 = 1001", "1001 (9)", "1100 (12)"],
            ],
            memory: "XOR in, XOR out.",
          },
        ],
        questionIds: ["mbitwise-a6"],
        searchTerms: ["swap", "xor swap", "no third variable", "12", "9"],
      },
    ],
    revision: [
      { label: "AND / OR / XOR", text: "AND: both 1. OR: at least one 1. XOR: bits differ. 1100 & 1010 = 1000, | = 1110, ^ = 0110.", conceptId: "m-bw-logic" },
      { label: "OR = AND + XOR", text: "In values: 14 = 8 + 6.", conceptId: "m-bw-logic" },
      { label: "NOT", text: "Flips every bit: NOT 1010 = 0101. (2^n − 1) − x. Python ~10 = −11.", conceptId: "m-bw-not" },
      { label: "Shifts", text: "x << k = x × 2^k; x >> k = floor(x ÷ 2^k). 13 << 2 = 52, 45 >> 2 = 11.", conceptId: "m-bw-shift" },
      { label: "Masks", text: "1 << k: AND tests, OR sets, XOR toggles. 77 → 4, 79, 76.", conceptId: "m-bw-mask" },
      { label: "Set bits", text: "count += num & 1; num >>= 1; stop when num becomes 0. 45 has 4.", conceptId: "m-bw-count" },
      { label: "XOR swap", text: "a ^= b; b = a ^ b; a = a ^ b swaps 12 and 9.", conceptId: "m-bw-swap" },
    ],
    quickCheck: [
      { id: "mbitwise-q1", prompt: "1100 & 1010 = ?", options: ["1000", "1110", "0110"], answer: 0, explanation: "AND gives 1 where both bits are 1: only the leftmost position has 1 in both, so 1000.", context: "In code, & means bitwise AND, | means OR and ^ means XOR: the two numbers are compared one bit position at a time." },
      { id: "mbitwise-q2", prompt: "1100 ^ 1010 = ?", options: ["0110", "1110", "1000"], answer: 0, explanation: "XOR gives 1 where the bits differ: the middle two positions differ, so 0110.", context: "In code, & means bitwise AND, | means OR and ^ means XOR: the two numbers are compared one bit position at a time." },
      { id: "mbitwise-q3", prompt: "NOT of 4-bit 1010?", options: ["0101", "1011", "−11"], answer: 0, explanation: "Flip every bit: 15 − 10 = 5." },
      { id: "mbitwise-q4", prompt: "13 << 2 = ?", options: ["52", "26", "3"], answer: 0, explanation: "Shifting left by 2 places multiplies by 2^2 = 4: 13 × 4 = 52.", context: "In code, x << k moves the bits of x k places to the left, and x >> k moves them k places to the right." },
      { id: "mbitwise-q5", prompt: "45 >> 2 = ?", options: ["11", "11.25", "180"], answer: 0, explanation: "Shifting right by 2 places divides by 2^2 = 4 and drops the remainder: floor(45 ÷ 4) = 11.", context: "In code, x << k moves the bits of x k places to the left, and x >> k moves them k places to the right." },
      { id: "mbitwise-q6", prompt: "Which operator sets a bit to 1?", options: ["OR", "AND", "XOR"], answer: 0, explanation: "x | (1 << k)." },
      { id: "mbitwise-q7", prompt: "When does the set-bit loop stop?", options: ["When num becomes 0", "After 8 steps"], answer: 0, explanation: "Each step shifts num right, so it gets smaller; the loop terminates when num becomes 0 (no 1 bits left to count).", context: "A set bit is a bit that is 1. A Python loop counts them: count += num & 1, then num >>= 1 (shift num right by one place), repeated." },
      { id: "mbitwise-q8", prompt: "x ^ x = ?", options: ["0", "x", "1"], answer: 0, explanation: "XOR gives 1 only where bits differ; a value never differs from itself, so x ^ x = 0.", context: "In code, ^ means bitwise XOR: two numbers are compared one bit position at a time." },
    ],
  },
];

checkTopics(mbitwiseTopics, mbitwiseQuestions);
