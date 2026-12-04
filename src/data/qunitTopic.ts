import type { Topic } from "../types";
import { qunitQuestions } from "./qunit";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qunitTopics: Topic[] = [
  {
    id: "qunit",
    title: "Unit Digit and Cyclicity",
    summary: "One idea runs through the topic: only the units digit decides the units digit, and its powers repeat in a cycle. The cycles of 0 to 9, cyclicity 1, 2 and 4, and the units digit of large powers, sums and products.",
    counts: { total: 8, foundational: 4, applied: 4, important: 4 },
    concepts: [
      {
        id: "q-un-cycles",
        title: "Units-digit cycles of 0 to 9",
        summary: "Only the units digit of the base matters: each new units digit is the last one × the base digit. So the units digits repeat in a cycle; the number of terms before it repeats is the cyclicity.",
        demo: "q-un-cycles",
        definition: {
          term: "Cycle and cyclicity",
          text: "The units digits of powers repeat in a fixed pattern called the cycle. The number of terms before it repeats is the cyclicity. Why: each units digit is the one before × the base’s units digit (keep only the last digit), so once a digit comes back, the same digits follow.",
        },
        memory: [
          "Cyclicity 1: 0, 1, 5 and 6.",
          "Cyclicity 2: 4 (cycle 4, 6) and 9 (cycle 9, 1).",
          "Cyclicity 4: 2, 3, 7 and 8.",
          "Only the units digit of the base matters.",
          "Why 7 cycles: 7 × 7 = 49 → 9, 9 × 7 = 63 → 3, 3 × 7 = 21 → 1, 1 × 7 = 7 → back to 7.",
        ],
        syntax: "cyclicity 1 → 0, 1, 5, 6\ncyclicity 2 → 4, 9\ncyclicity 4 → 2, 3, 7, 8",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "One idea, six questions",
            headers: ["Concept", "What you do with the units digit", "Example"],
            rows: [
              ["Units-digit cycles", "Multiply the last units digit by the base digit; it soon repeats", "7, 9, 3, 1, 7, …"],
              ["Cyclicity 4: 2, 3, 7, 8", "Drop full laps of 4; the remainder picks the place", "7³⁹: 39 ÷ 4 r 3 → 3"],
              ["Cyclicity 2: 4, 9", "Laps of 2: odd or even picks the place", "4⁹⁹ → 4; 4¹⁰⁰ → 6"],
              ["Cyclicity 1: 0, 1, 5, 6", "A one-place cycle: the digit never changes", "6³ = 216 → 6; 85¹⁹ → 5"],
              ["Units digit of a sum", "Shrink each term to its units digit, add, keep the last digit", "3 + 6 + 5 = 14 → 4"],
              ["Units digit of a product", "Shrink each term to its units digit, multiply, keep the last digit", "2 × 9 × 3 = 54 → 4"],
            ],
            memory: "Throw away everything except the units digit, then use its cycle.",
          },
          {
            title: "All ten units-digit cycles",
            headers: ["Units digit", "Cycle", "Cyclicity"],
            rows: [
              ["0", "0", "1"],
              ["1", "1", "1"],
              ["2", "2, 4, 8, 6", "4"],
              ["3", "3, 9, 7, 1", "4"],
              ["4", "4, 6", "2"],
              ["5", "5", "1"],
              ["6", "6", "1"],
              ["7", "7, 9, 3, 1", "4"],
              ["8", "8, 4, 2, 6", "4"],
              ["9", "9, 1", "2"],
            ],
            memory: "1, 2 or 4: every cycle length divides 4.",
          },
        ],
        questionIds: ["qunit-f3"],
        searchTerms: ["cycle", "cyclicity", "units digit", "unit digit", "last digit", "pattern"],
      },
      {
        id: "q-un-four",
        title: "Cyclicity 4: 2, 3, 7 and 8",
        summary: "The cycle has 4 places, and every full lap of 4 brings you back to the start. So divide the exponent by 4 and use the remainder to pick the term; remainder 0 means the 4th term.",
        demo: "q-un-four",
        definition: {
          term: "Cyclicity 4",
          text: "The digits 2, 3, 7 and 8 have cyclicity 4. For bases with cyclicity 4, divide the exponent by 4 and use the remainder (remainder 0 means the 4th term). Full laps of 4 change nothing, so only the remainder matters.",
        },
        memory: [
          "7: 7, 9, 3, 1. 7³⁹: 39 ÷ 4 leaves 3 → 3.",
          "8: 8, 4, 2, 6. 8⁵⁵: 55 ÷ 4 leaves 3 → 2.",
          "2: 2, 4, 8, 6. 3: 3, 9, 7, 1.",
          "Remainder 0 → the 4th (last) term.",
        ],
        syntax: "r = exponent mod 4\nr = 1, 2, 3 → that term of the cycle\nr = 0       → the 4th term",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Remainder → position in the cycle",
            headers: ["Remainder", "Term", "Cycle of 7", "Cycle of 8"],
            rows: [
              ["1", "1st", "7", "8"],
              ["2", "2nd", "9", "4"],
              ["3", "3rd", "3", "2"],
              ["0", "4th", "1", "6"],
            ],
            memory: "Remainder 0 points to the last position.",
          },
        ],
        questionIds: ["qunit-f1", "qunit-a3"],
        alsoShowQuestionIds: ["qunit-a2"],
        searchTerms: ["cyclicity 4", "7³⁹", "8⁵⁵", "remainder 0", "4th term", "2, 3, 7, 8"],
      },
      {
        id: "q-un-two",
        title: "Cyclicity 2: 4 and 9",
        summary: "4 and 9 have a 2-place cycle, so they alternate: odd powers give 4 or 9, even powers give 6 or 1. Odd or even is just the remainder on ÷ 2.",
        demo: "q-un-two",
        definition: {
          term: "Cyclicity 2",
          text: "Powers of 4 alternate between units digits 4 (odd powers) and 6 (even powers). Powers of 9 alternate between 9 (odd powers) and 1 (even powers).",
        },
        memory: ["4⁹⁹ ends in 4; 4¹⁰⁰ ends in 6.", "9⁷⁰: 70 is even → 1.", "Only odd or even matters."],
        syntax: "4^odd → 4    4^even → 6\n9^odd → 9    9^even → 1",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Odd vs even powers",
            headers: ["Base", "Odd power", "Even power"],
            rows: [
              ["4", "4 (4⁹⁹)", "6 (4¹⁰⁰)"],
              ["9", "9 (9⁷)", "1 (9⁷⁰)"],
            ],
            memory: "Odd keeps the digit; even flips it.",
          },
        ],
        questionIds: ["qunit-f4"],
        alsoShowQuestionIds: ["qunit-a3"],
        searchTerms: ["cyclicity 2", "4⁹⁹", "4¹⁰⁰", "9⁷⁰", "odd power", "even power"],
      },
      {
        id: "q-un-one",
        title: "Cyclicity 1: 0, 1, 5 and 6",
        summary: "Every power of 0, 1, 5 or 6 ends in that same digit, because d × d ends in d again (6 × 6 = 36). The cycle has one place, so its length is 1.",
        demo: "q-un-one",
        definition: {
          term: "Cyclicity 1",
          text: "Every power of 0, 1, 5 and 6 ends in the same digit. Since the units digit never changes, the cycle length is 1.",
        },
        memory: ["6¹ = 6, 6² = 36, 6³ = 216: always 6.", "6 × 6 = 36 and 5 × 5 = 25 end in the same digit again.", "Every power of 5 ends in 5 (85¹⁹ → 5).", "No division needed."],
        syntax: "0^n → 0   1^n → 1   5^n → 5   6^n → 6",
        syntaxLabel: FORMULA,
        questionIds: ["qunit-f2"],
        searchTerms: ["cyclicity 1", "power of 6", "power of 5", "216", "36"],
      },
      {
        id: "q-un-sum",
        title: "Units digit of a sum",
        summary: "Each term is a multiple of 10 plus its units digit, and multiples of 10 never change the units place. Find each term's units digit from its cycle, add them, and keep only the last digit.",
        demo: "q-un-sum",
        definition: {
          term: "Units digit of a sum",
          text: "The units digit of a power depends only on the units digit of the base and the position of the exponent in its cycle. Find each term's units digit, add them, and the units digit of that total is the answer.",
        },
        memory: ["23³⁷ → 3³⁷ → 3.", "64²⁸ → 4²⁸ → 6 (even power).", "85¹⁹ → 5.", "3 + 6 + 5 = 14 → 4."],
        syntax: "1. reduce each base to its units digit\n2. use the cycle to get each term's units digit\n3. add\n4. keep the last digit",
        syntaxLabel: METHOD,
        questionIds: ["qunit-a1"],
        searchTerms: ["sum", "ones place", "23³⁷", "64²⁸", "85¹⁹", "14"],
      },
      {
        id: "q-un-product",
        title: "Units digit of a product",
        summary: "Multiples of 10 never change the units place, so multiply only the units digits of the factors, then keep the last digit.",
        demo: "q-un-product",
        definition: {
          term: "Units digit of a product",
          text: "The units digit of a product depends only on the units digits of its factors, and each of these can be found using the cyclicity of the base.",
        },
        memory: ["2⁶¹ → 2, 3⁴² → 9, 7²³ → 3: 2 × 9 × 3 = 54 → 4.", "17⁴ → 1, 23⁵ → 3, 9⁷ → 9: 27 → 7.", "4 ÷ 4 leaves 0 → the 4th term."],
        syntax: "units digit of (a × b × c)\n  = last digit of (u(a) × u(b) × u(c))",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Sum vs product",
            headers: ["", "Sum (A1)", "Product (A2)"],
            rows: [
              ["Terms", "23³⁷ + 64²⁸ + 85¹⁹", "2⁶¹ × 3⁴² × 7²³"],
              ["Units digits", "3, 6, 5", "2, 9, 3"],
              ["Combine", "3 + 6 + 5 = 14", "2 × 9 × 3 = 54"],
              ["Answer", "4", "4"],
            ],
            memory: "Combine the units digits only, then keep the last digit.",
          },
        ],
        questionIds: ["qunit-a2", "qunit-a4"],
        searchTerms: ["product", "2⁶¹", "3⁴²", "7²³", "17⁴", "23⁵", "9⁷", "54", "27"],
      },
    ],
    revision: [
      { label: "Cycles", text: "Cyclicity 1: 0, 1, 5, 6. Cyclicity 2: 4, 9. Cyclicity 4: 2, 3, 7, 8.", conceptId: "q-un-cycles" },
      { label: "Cyclicity 4", text: "Divide the exponent by 4; remainder 0 means the 4th term. 7³⁹ → 3.", conceptId: "q-un-four" },
      { label: "8 and 9", text: "8: 8, 4, 2, 6 → 8⁵⁵ ends in 2. 9: 9, 1 → 9⁷⁰ ends in 1.", conceptId: "q-un-four" },
      { label: "Cyclicity 2", text: "4⁹⁹ ends in 4; 4¹⁰⁰ ends in 6.", conceptId: "q-un-two" },
      { label: "Cyclicity 1", text: "Every power of 6 ends in 6: 6, 36, 216.", conceptId: "q-un-one" },
      { label: "Sum", text: "23³⁷ + 64²⁸ + 85¹⁹: 3 + 6 + 5 = 14 → 4.", conceptId: "q-un-sum" },
      { label: "Product", text: "2⁶¹ × 3⁴² × 7²³: 2 × 9 × 3 = 54 → 4. 17⁴ × 23⁵ × 9⁷ → 7.", conceptId: "q-un-product" },
    ],
    quickCheck: [
      { id: "qunit-q1", prompt: "Units digit of 7³⁹?", options: ["3", "7", "9", "1"], answer: 0, explanation: "39 ÷ 4 leaves 3 → the 3rd term of 7, 9, 3, 1." },
      { id: "qunit-q2", prompt: "Cyclicity of 6?", options: ["1", "2", "4"], answer: 0, explanation: "Every power of 6 ends in 6." },
      { id: "qunit-q3", prompt: "Which digits have cyclicity 2?", options: ["4 and 9", "2 and 8", "5 and 6"], answer: 0, explanation: "4: 4, 6 and 9: 9, 1." },
      { id: "qunit-q4", prompt: "Units digit of 4¹⁰⁰?", options: ["6", "4"], answer: 0, explanation: "Even powers of 4 end in 6." },
      { id: "qunit-q5", prompt: "17⁴: 4 ÷ 4 leaves remainder 0, so take…", options: ["the 4th term, 1", "the 1st term, 7"], answer: 0, explanation: "Remainder 0 means the 4th term." },
      { id: "qunit-q6", prompt: "Units digit of 23³⁷ + 64²⁸ + 85¹⁹?", options: ["4", "14", "3"], answer: 0, explanation: "3 + 6 + 5 = 14, units digit 4." },
      { id: "qunit-q7", prompt: "Units digit of 2⁶¹ × 3⁴² × 7²³?", options: ["4", "54", "2"], answer: 0, explanation: "2 × 9 × 3 = 54 → 4." },
    ],
  },
];

checkTopics(qunitTopics, qunitQuestions);
