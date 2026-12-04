import type { Topic } from "../types";
import { qdivQuestions } from "./qdiv";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qdivTopics: Topic[] = [
  {
    id: "qdiv",
    title: "Divisibility Rules",
    summary: "One idea behind every rule: split the number into a part that is surely a multiple of d and a small leftover; only the leftover decides. Rules for 2, 3, 4, 8, 9 and 11, combined rules for 6 and 12, missing digits, the 1001 trick, and the least number to add or subtract.",
    counts: { total: 9, foundational: 4, applied: 5, important: 5 },
    concepts: [
      {
        id: "q-dv-rules",
        title: "Rules for 2, 3, 4, 8 and 9",
        summary: "Split the number into a part that is surely a multiple of d and a small leftover. For 2, 4, 8 the leftover is the last 1, 2, 3 digits; for 3 and 9 it is the digit sum. Test only the leftover.",
        demo: "q-dv-rules",
        definition: {
          term: "Divisibility rules",
          text: "A divisibility rule splits a number into a part that is surely a multiple of d and a small leftover. 73,416 = 73,000 + 416, and 1000 = 8 × 125, so only 416 decides for 8. Each place value is 99…9 + 1, so for 3 and 9 the leftover is the digit sum.",
        },
        memory: [
          "100 = 4 × 25 and 1000 = 8 × 125: only the last 2 or 3 digits are left over.",
          "4: last two digits divisible by 4 (3,716: 16 ÷ 4 = 4).",
          "8: last three digits divisible by 8 (5,120: 120 ÷ 8 = 15).",
          "3 and 9: digit sum divisible by 3 or 9.",
          "73,416: digit sum 21 → divisible by 3, not by 9 (remainder 3).",
        ],
        syntax: "2 → last digit even\n3 → digit sum ÷ 3\n4 → last two digits ÷ 4\n8 → last three digits ÷ 8\n9 → digit sum ÷ 9",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "One idea, six questions",
            headers: ["Concept", "What you do with the leftover", "Example"],
            rows: [
              ["Rules for 2, 3, 4, 8, 9", "Find it: last 1, 2 or 3 digits, or the digit sum", "73,416 = 73,000 + 416; 416 ÷ 8 = 52"],
              ["Rule for 11", "Find it: odd-place sum − even-place sum", "2,728: 15 − 4 = 11 → yes"],
              ["Combined rules: 6, 12", "Split d into co-prime parts; both leftovers must be 0", "5,12,632: even, but sum 19 → not by 6"],
              ["Missing digits", "Choose digits that make the leftovers 0", "2y = 20, 24, 28; 16 + x + y = 18 or 27"],
              ["The 1001 trick", "No leftover at all: abcabc = abc × 1001", "347347 = 347 × 7 × 11 × 13"],
              ["Least number to add or subtract", "The leftover is not 0: remove it or fill it up", "7,894: r 1 → subtract 1 or add 8"],
            ],
            memory: "Throw away the part that is surely a multiple of d. Look only at what is left.",
          },
          {
            title: "Table of rules",
            headers: ["Divisor", "Leftover to look at", "Test", "73,416"],
            rows: [
              ["2", "Last digit", "Even?", "6 → yes"],
              ["3", "Digit sum", "Divisible by 3?", "21 → yes"],
              ["4", "Last two digits", "Divisible by 4?", "16 → yes"],
              ["8", "Last three digits", "Divisible by 8?", "416 → yes"],
              ["9", "Digit sum", "Divisible by 9?", "21 → no"],
            ],
            memory: "Leftover = last digits for 2, 4, 8; digit sum for 3, 9.",
          },
        ],
        questionIds: ["qdiv-f1", "qdiv-f4", "qdiv-a1"],
        searchTerms: ["divisibility", "rule", "digit sum", "last two digits", "last three digits", "73,416", "54d2", "3,716", "5,120"],
      },
      {
        id: "q-dv-eleven",
        title: "Rule for 11",
        summary: "10 = 11 − 1, 100 = 99 + 1, 1000 = 1001 − 1: place values sit just above or below multiples of 11. So the leftover is (odd-position sum) − (even-position sum), counted from the right. It must be 0 or a multiple of 11.",
        demo: "q-dv-eleven",
        definition: {
          term: "Rule for 11",
          text: "A number is divisible by 11 if the difference between the sum of its digits in odd positions and the sum in even positions is 0 or a multiple of 11. This difference is the leftover: 2,728 = (multiple of 11) + 8 − 2 + 7 − 2.",
        },
        memory: ["10 = 11 − 1, 100 = 99 + 1: signs alternate.", "2,728: (8 + 7) − (2 + 2) = 15 − 4 = 11 → yes.", "5,12,632: 9 − 10 = −1 → no.", "Count positions from the right."],
        syntax: "(sum of odd-position digits) − (sum of even-position digits)\n= 0 or a multiple of 11  →  divisible by 11",
        syntaxLabel: FORMULA,
        questionIds: ["qdiv-f2"],
        alsoShowQuestionIds: ["qdiv-a2"],
        searchTerms: ["11", "eleven", "alternating sum", "odd positions", "even positions", "2,728"],
      },
      {
        id: "q-dv-combined",
        title: "Combined rules: 6, 12 and the LCM",
        summary: "Split the divisor too: 6 = 2 × 3 and 12 = 3 × 4 (co-prime parts), so both leftovers must be 0. A multiple of two numbers must be a multiple of their LCM.",
        demo: "q-dv-combined",
        definition: {
          term: "Combined rules",
          text: "Write the divisor as co-prime parts and test each part with its own leftover. 6 = 2 × 3 needs both. 12 = 3 × 4 needs both (3 and 4 are co-prime). A number that is a multiple of 4 and of 10 must certainly be a multiple of LCM(4, 10) = 20, but not necessarily of anything larger.",
        },
        memory: ["5,12,632 is even but digit sum 19 → not divisible by 6.", "73,416 is divisible by 3 and 4 → divisible by 12.", "Multiple of 4 and 10 → multiple of 20 (not necessarily 40)."],
        syntax: "6  = 2 × 3   → test 2 and 3\n12 = 3 × 4   → test 3 and 4 (co-prime)\nmultiple of a and b → multiple of LCM(a, b)",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Combined rules",
            headers: ["Divisor", "Needs", "5,12,632", "73,416"],
            rows: [
              ["6", "2 and 3", "even, sum 19 → no", "even, sum 21 → yes"],
              ["12", "3 and 4", "sum 19 → no", "21 and 16 → yes"],
            ],
            memory: "Both parts must pass.",
          },
        ],
        questionIds: ["qdiv-f3", "qdiv-a2"],
        alsoShowQuestionIds: ["qdiv-a1"],
        searchTerms: ["6", "12", "combined", "lcm", "4 and 10", "20", "5,12,632", "co-prime"],
      },
      {
        id: "q-dv-missing",
        title: "Finding missing digits",
        summary: "Each rule names a leftover that must be 0: for 4 the last two digits, for 9 the digit sum. Write each as a condition on the unknown digits and keep the pairs that pass both.",
        demo: "q-dv-missing",
        definition: {
          term: "Missing digits",
          text: "A number is divisible by 4 if its last two digits form a multiple of 4, and by 9 if its digit sum is a multiple of 9. Both leftovers must be 0 together.",
        },
        memory: ["6x82y by 4: 2y = 20, 24 or 28 → y = 0, 4, 8.", "By 9: 16 + x + y = 18 or 27 → x + y = 2 or 11.", "(x, y) = (2, 0), (7, 4), (3, 8)."],
        syntax: "1. use the 4-rule on the last two digits → possible y\n2. use the 9-rule on the digit sum → x + y\n3. pair them up and check",
        syntaxLabel: METHOD,
        questionIds: ["qdiv-a3"],
        searchTerms: ["missing digits", "6x82y", "x and y", "62820", "67824", "63828"],
      },
      {
        id: "q-dv-1001",
        title: "The 1001 trick: abcabc",
        summary: "Here there is no leftover at all: abcabc = abc × 1001, and 1001 = 7 × 11 × 13, so every such number is divisible by 7, 11 and 13.",
        demo: "q-dv-1001",
        definition: {
          term: "abcabc",
          text: "If a number can be written as another number multiplied by 1001, it is divisible by every factor of 1001. A number abcabc = abc × 1000 + abc = abc × 1001, and 1001 = 7 × 11 × 13.",
        },
        memory: ["1001 = 7 × 143 = 7 × 11 × 13.", "347347 = 347 × 1000 + 347 = 347 × 1001: leftover 0.", "347347 ÷ 7 = 49621, ÷ 11 = 31577, ÷ 13 = 26719."],
        syntax: "abcabc = abc × 1000 + abc = abc × 1001\n1001 = 7 × 11 × 13",
        syntaxLabel: FORMULA,
        questionIds: ["qdiv-a4"],
        searchTerms: ["1001", "abcabc", "347347", "7, 11 and 13", "143"],
      },
      {
        id: "q-dv-least",
        title: "Least number to add or subtract",
        summary: "Here the leftover is not 0. 7,894 = 7,866 + 28: the first part is a multiple of 9, so the digit sum 28 gives the remainder 1. Subtract the remainder, or add 9 − remainder.",
        demo: "q-dv-least",
        definition: {
          term: "Least number to add or subtract",
          text: "A number is divisible by 9 if the sum of its digits is divisible by 9. The remainder on dividing by 9 equals the remainder of the digit sum, so subtract that remainder, or add 9 minus the remainder.",
        },
        memory: ["7,894 = 7,866 + 28: digit sum 28, remainder 1.", "Subtract 1 → 7,893 (digit sum 27).", "Add 9 − 1 = 8 → 7,902 (digit sum 18)."],
        syntax: "r = digit sum mod 9\nsubtract r      → multiple of 9 below\nadd 9 − r       → multiple of 9 above",
        syntaxLabel: FORMULA,
        questionIds: ["qdiv-a5"],
        searchTerms: ["least number", "add", "subtract", "7,894", "7,893", "7,902", "remainder"],
      },
    ],
    revision: [
      { label: "4 and 8", text: "4: last two digits; 8: last three digits. 3,716 and 5,120.", conceptId: "q-dv-rules" },
      { label: "3 and 9", text: "Digit sum. 73,416 → 21: yes for 3, no for 9 (remainder 3).", conceptId: "q-dv-rules" },
      { label: "54d2", text: "11 + d divisible by 3 → smallest d = 1 → 5412.", conceptId: "q-dv-rules" },
      { label: "11", text: "Odd-position sum − even-position sum = 0 or a multiple of 11. 2,728: 15 − 4 = 11.", conceptId: "q-dv-eleven" },
      { label: "6 and 12", text: "6 needs 2 and 3; 12 needs 3 and 4. 5,12,632 → divisible by 8 only.", conceptId: "q-dv-combined" },
      { label: "4 and 10", text: "Must be a multiple of LCM(4, 10) = 20, not necessarily 40.", conceptId: "q-dv-combined" },
      { label: "6x82y", text: "(x, y) = (2, 0), (7, 4), (3, 8).", conceptId: "q-dv-missing" },
      { label: "abcabc", text: "abc × 1001 = abc × 7 × 11 × 13.", conceptId: "q-dv-1001" },
      { label: "7,894", text: "Remainder 1 on ÷ 9: subtract 1 or add 8.", conceptId: "q-dv-least" },
    ],
    quickCheck: [
      { id: "qdiv-q1", prompt: "The rule for 8 looks at…", options: ["the last three digits", "the last two digits", "the digit sum"], answer: 0, explanation: "5,120: 120 ÷ 8 = 15." },
      { id: "qdiv-q2", prompt: "Is 73,416 divisible by 9?", options: ["No", "Yes"], answer: 0, explanation: "Digit sum 21 is not divisible by 9." },
      { id: "qdiv-q3", prompt: "Smallest digit d with 54d2 divisible by 3?", options: ["1", "0", "4"], answer: 0, explanation: "11 + d = 12." },
      { id: "qdiv-q4", prompt: "2,728 by the 11-rule: (8 + 7) − (2 + 2) = ?", options: ["11", "4", "15"], answer: 0, explanation: "11 is a multiple of 11, so yes." },
      { id: "qdiv-q5", prompt: "A multiple of 4 and of 10 must be a multiple of…", options: ["20", "40", "14"], answer: 0, explanation: "LCM(4, 10) = 20." },
      { id: "qdiv-q6", prompt: "Is 5,12,632 divisible by 6?", options: ["No", "Yes"], answer: 0, explanation: "Even, but digit sum 19 is not divisible by 3." },
      { id: "qdiv-q7", prompt: "347347 = 347 × ?", options: ["1001", "1000", "101"], answer: 0, explanation: "abcabc = abc × 1001." },
      { id: "qdiv-q8", prompt: "Least number to add to 7,894 to make it divisible by 9?", options: ["8", "1", "9"], answer: 0, explanation: "Remainder 1, so add 9 − 1 = 8." },
    ],
  },
];

checkTopics(qdivTopics, qdivQuestions);
