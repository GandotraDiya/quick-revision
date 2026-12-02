import type { Topic } from "../types";
import { qmultQuestions } from "./qmult";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qmultTopics: Topic[] = [
  {
    id: "qmult",
    title: "Multiples",
    summary: "The gap between two multiples, the sum of multiples as an arithmetic series, the smallest n-digit multiple, and counting multiples in a range with ⌊n / k⌋.",
    counts: { total: 4, foundational: 3, applied: 1, important: 2 },
    concepts: [
      {
        id: "q-mu-diff",
        title: "Difference between two multiples",
        summary: "The nth multiple of k is n × k, so the gap between the nth and mth multiples is (n − m) × k.",
        demo: "q-mu-diff",
        definition: {
          term: "Gap between multiples",
          text: "The 25th multiple of 9 is 25 × 9 and the 12th is 12 × 9, so the difference is (25 − 12) × 9: count the steps between them and multiply by the number.",
        },
        memory: ["25th multiple − 12th multiple = (25 − 12) × 9.", "13 × 9 = 117.", "No need to work out 225 and 108 first."],
        syntax: "nth multiple − mth multiple = (n − m) × k",
        syntaxLabel: FORMULA,
        questionIds: ["qmult-f1"],
        searchTerms: ["difference", "multiple", "25th", "12th", "9", "117"],
      },
      {
        id: "q-mu-sum",
        title: "Sum of multiples",
        summary: "Take k out: k + 2k + … + mk = k × (1 + 2 + … + m) = k × m(m + 1)/2.",
        demo: "q-mu-sum",
        definition: {
          term: "Sum of multiples",
          text: "Multiples of k form an arithmetic progression, so their sum is k × (1 + 2 + … + m) = k × m(m + 1)/2.",
        },
        memory: ["8 + 16 + … + 120: 120 = 8 × 15, so m = 15.", "8 × (15 × 16 / 2) = 8 × 120 = 960.", "Multiples of 6 up to 200: 6 × (33 × 34 / 2) = 3,366."],
        syntax: "k + 2k + … + mk = k × m(m + 1)/2",
        syntaxLabel: FORMULA,
        questionIds: ["qmult-f2"],
        alsoShowQuestionIds: ["qmult-a1"],
        searchTerms: ["sum of multiples", "arithmetic progression", "8 + 16", "960", "3,366", "m(m + 1)/2"],
      },
      {
        id: "q-mu-smallest",
        title: "Smallest n-digit multiple",
        summary: "Divide the smallest n-digit number by k. If there is a remainder, move up to the next multiple.",
        demo: "q-mu-smallest",
        definition: {
          term: "Smallest n-digit multiple",
          text: "The smallest 4-digit number is 1000. Divide it by the number; if there is a remainder, the next multiple is the answer.",
        },
        memory: ["1000 ÷ 13 = 76 remainder 12.", "Next multiple: 13 × 77 = 1001.", "1000 + (13 − 12) = 1001."],
        syntax: "1. smallest n-digit number ÷ k → quotient q, remainder r\n2. r = 0 → that number is the answer\n3. r > 0 → k × (q + 1)",
        syntaxLabel: METHOD,
        questionIds: ["qmult-f3"],
        searchTerms: ["smallest", "4-digit", "13", "1000", "1001", "remainder 12"],
      },
      {
        id: "q-mu-count",
        title: "Counting multiples in a range",
        summary: "Multiples of k up to n: ⌊n / k⌋. Between a and b: ⌊b / k⌋ − ⌊(a − 1) / k⌋.",
        demo: "q-mu-count",
        definition: {
          term: "Counting multiples",
          text: "The count of multiples of k up to n is ⌊n / k⌋. To count between 100 and 300, take the count up to 300 and subtract the count up to 99.",
        },
        memory: ["⌊300 / 7⌋ = 42.", "⌊99 / 7⌋ = 14.", "42 − 14 = 28 multiples of 7 between 100 and 300."],
        syntax: "multiples of k up to n = ⌊n / k⌋\nbetween a and b = ⌊b / k⌋ − ⌊(a − 1) / k⌋",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Count or sum?",
            headers: ["Question", "Use", "Bank example"],
            rows: [
              ["How many multiples up to n?", "⌊n / k⌋", "⌊300 / 7⌋ = 42"],
              ["How many between a and b?", "⌊b / k⌋ − ⌊(a − 1) / k⌋", "42 − 14 = 28"],
              ["What do they add up to?", "k × m(m + 1)/2", "6 × 561 = 3,366"],
            ],
            memory: "Count first (m), then the sum uses m.",
          },
        ],
        questionIds: ["qmult-a1"],
        searchTerms: ["count", "floor", "⌊n / k⌋", "7", "100", "300", "28", "42", "14"],
      },
    ],
    revision: [
      { label: "Gap", text: "(25 − 12) × 9 = 13 × 9 = 117.", conceptId: "q-mu-diff" },
      { label: "Sum", text: "8 × (15 × 16 / 2) = 960.", conceptId: "q-mu-sum" },
      { label: "Smallest", text: "1000 ÷ 13 = 76 r 12 → 13 × 77 = 1001.", conceptId: "q-mu-smallest" },
      { label: "Count", text: "⌊300/7⌋ − ⌊99/7⌋ = 42 − 14 = 28.", conceptId: "q-mu-count" },
      { label: "Sum of 6s", text: "⌊200/6⌋ = 33 → 6 × 561 = 3,366.", conceptId: "q-mu-sum" },
    ],
    quickCheck: [
      { id: "qmult-q1", prompt: "25th multiple of 9 − 12th multiple of 9 = ?", options: ["117", "108", "13"], answer: 0, explanation: "(25 − 12) × 9 = 117." },
      { id: "qmult-q2", prompt: "8 + 16 + … + 120 = ?", options: ["960", "1920", "128"], answer: 0, explanation: "8 × (15 × 16 / 2) = 960." },
      { id: "qmult-q3", prompt: "Smallest 4-digit multiple of 13?", options: ["1001", "1000", "1014"], answer: 0, explanation: "1000 ÷ 13 = 76 r 12, so 13 × 77 = 1001." },
      { id: "qmult-q4", prompt: "Multiples of 7 between 100 and 300?", options: ["28", "42", "29"], answer: 0, explanation: "⌊300/7⌋ − ⌊99/7⌋ = 42 − 14." },
      { id: "qmult-q5", prompt: "Sum of all multiples of 6 from 1 to 200?", options: ["3,366", "3,300", "561"], answer: 0, explanation: "⌊200/6⌋ = 33; 6 × (33 × 34 / 2) = 3,366." },
    ],
  },
];

checkTopics(qmultTopics, qmultQuestions);
