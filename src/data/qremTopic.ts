import type { Topic } from "../types";
import { qremQuestions } from "./qrem";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qremTopics: Topic[] = [
  {
    id: "qrem",
    title: "Remainders and Remainder Cycles",
    summary: "One idea runs through the topic: a remainder is what is left after removing whole groups of the divisor, so whole groups can always be thrown away. The 1 and −1 shortcut, a known power ≡ 1, remainder cycles, power cycles vs remainder cycles, and LCM + r.",
    counts: { total: 6, foundational: 2, applied: 4, important: 3 },
    concepts: [
      {
        id: "q-rm-shortcut",
        title: "The 1 and −1 shortcut",
        summary: "Throw away the whole groups of m: if a ≡ r (mod m) then aⁿ ≡ rⁿ (mod m). Write the base as groups of the divisor + 1 or − 1 and the power is easy.",
        demo: "q-rm-shortcut",
        definition: {
          term: "Remainder shortcut",
          text: "If a ≡ r (mod m), then aⁿ ≡ rⁿ (mod m). Choosing r as 1 or −1 makes large powers very easy to reduce. Why: a is whole groups of m plus r, and when you multiply, every part with a group in it is still whole groups of m, so only rⁿ is left over.",
        },
        memory: [
          "7 = 6 + 1, so 7 ≡ 1 (mod 6): 7¹⁰⁰ ≡ 1.",
          "5 = 6 − 1, so 5 ≡ −1 (mod 6): 5⁴⁰ ≡ (−1)⁴⁰ = 1.",
          "Odd power of −1 gives −1: 5⁴¹ ≡ −1 ≡ 5.",
          "2 ≡ −1 (mod 3): 2⁶⁰ ≡ 1, so 2⁶⁰ − 1 is divisible by 3.",
          "Check: 7, 49, 343, 2401 all leave 1 when divided by 6.",
        ],
        syntax: "a ≡ r (mod m)  ⇒  aⁿ ≡ rⁿ (mod m)\n1ⁿ = 1\n(−1)ⁿ = 1 if n is even, −1 if n is odd\n−1 ≡ m − 1 (mod m)",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "One idea, five questions",
            headers: ["Concept", "Which whole groups you throw away", "Example"],
            rows: [
              ["The 1 and −1 shortcut", "The base is groups of m, plus or minus 1, so it acts like 1 or −1", "7 = 6 + 1 → 7¹⁰⁰ ≡ 1 (mod 6)"],
              ["Known power ≡ 1", "That power is groups of m plus 1, so it drops out", "5¹⁰ = 5⁶ × 5⁴ ≡ 5⁴ = 625 → 2"],
              ["Remainder cycles", "Keep only the remainder at each hop; they must repeat", "3 mod 7: 3, 2, 6, 4, 5, 1 → 3¹⁰⁰ ≡ 4"],
              ["Power vs remainder cycle", "Groups of 10 give the units digit; groups of m give another cycle", "3⁴⁵: units digit 3; 3⁴⁵ ≡ 3 (mod 8)"],
              ["LCM + r", "Number − r is whole groups of every divisor", "LCM 60 + 4 = 64"],
            ],
            memory: "Throw away whole groups of the divisor; only what is left over matters.",
          },
          {
            title: "Base ≡ 1 vs base ≡ −1",
            headers: ["", "Base ≡ 1", "Base ≡ −1"],
            rows: [
              ["Example", "7 = 6 + 1", "5 = 6 − 1"],
              ["Even power", "7¹⁰⁰ ≡ 1", "5⁴⁰ ≡ 1"],
              ["Odd power", "always 1", "5⁴¹ ≡ −1 ≡ 5"],
            ],
            memory: "≡ 1: always 1. ≡ −1: even → 1, odd → −1.",
          },
        ],
        questionIds: ["qrem-f2", "qrem-a2"],
        searchTerms: ["mod", "remainder", "−1", "minus one", "7¹⁰⁰", "5⁴⁰", "2⁶⁰", "≡"],
      },
      {
        id: "q-rm-known",
        title: "Using a known power ≡ 1",
        summary: "When some power of the base is whole groups of the divisor plus 1 (≡ 1), it drops out. Split the big power into that power times a small leftover.",
        demo: "q-rm-known",
        definition: {
          term: "Known power ≡ 1",
          text: "If a power such as 5⁶ is ≡ 1 (mod 7), split the large power into 5⁶ times a smaller power. The 5⁶ part is whole groups of 7 plus 1, so it acts like 1, and only the smaller power is left to work out.",
        },
        memory: ["5¹⁰ = 5⁶ × 5⁴ ≡ 1 × 5⁴ (mod 7).", "5⁴ = 625.", "625 = 7 × 89 + 2 → remainder 2."],
        syntax: "5¹⁰ = 5⁶ × 5⁴\n    ≡ 1 × 5⁴ (mod 7)\n    = 625 = 7 × 89 + 2  → 2",
        syntaxLabel: METHOD,
        questionIds: ["qrem-f1"],
        searchTerms: ["5⁶ ≡ 1", "5¹⁰", "625", "mod 7"],
      },
      {
        id: "q-rm-cycles",
        title: "Remainder cycles",
        summary: "Each power’s remainder is the last remainder × the base, with the groups of the divisor thrown away. Only so many remainders exist, so they repeat in a cycle. Divide the exponent by the cycle length and use the remainder.",
        demo: "q-rm-cycles",
        definition: {
          term: "Remainder cycle",
          text: "When a number’s powers are divided by 7, the remainders repeat in a cycle. Finding the cycle length lets us reduce a large exponent. Why it repeats: each remainder is the last one × 3, with the 7s thrown away (2 × 3 = 6, 6 × 3 = 18 = 14 + 4), and there are only 7 possible remainders.",
        },
        memory: ["3 mod 7: 3, 2, 6, 4, 5, 1 (length 6).", "100 ÷ 6 = 16 remainder 4.", "3¹⁰⁰ ≡ 3⁴ ≡ 4 (mod 7)."],
        syntax: "1. list base¹, base², … mod m until it reaches 1\n2. cycle length L\n3. exponent ÷ L → remainder r\n4. answer = base^r mod m",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Powers of 3 divided by 7",
            headers: ["Power", "3¹", "3²", "3³", "3⁴", "3⁵", "3⁶"],
            rows: [["Remainder", "3", "2", "6", "4", "5", "1"]],
            memory: "After 3⁶ ≡ 1 the remainders start again.",
          },
        ],
        questionIds: ["qrem-a4"],
        searchTerms: ["remainder cycle", "3¹⁰⁰", "mod 7", "cycle length 6", "16 remainder 4"],
      },
      {
        id: "q-rm-vs",
        title: "Power cycle vs remainder cycle",
        summary: "Same idea, different group size. Throwing away groups of 10 leaves the units digit (the power cycle). Throwing away groups of another divisor gives a remainder cycle, whose length can differ.",
        demo: "q-rm-vs",
        definition: {
          term: "Power vs remainder cycle",
          text: "A power cycle repeats the units digit of powers, which is the remainder on division by 10. A remainder cycle repeats the remainder on division by some other number, so its length depends on the divisor.",
        },
        memory: ["3 mod 10: 3, 9, 7, 1 (length 4) → 3⁴⁵ ends in 3.", "3 mod 8: 3, 1 (length 2) → 3⁴⁵ ≡ 3.", "Different divisors → different cycle lengths."],
        syntax: "units digit = remainder on ÷ 10\nremainder cycle length depends on the divisor",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "3⁴⁵ with two divisors",
            headers: ["", "Power cycle (mod 10)", "Remainder cycle (mod 8)"],
            rows: [
              ["Cycle", "3, 9, 7, 1", "3, 1"],
              ["Length", "4", "2"],
              ["Position of 45", "45 ÷ 4 leaves remainder 1", "45 is odd"],
              ["Answer", "units digit 3", "remainder 3"],
            ],
            memory: "Same base, different divisor, different cycle length.",
          },
        ],
        questionIds: ["qrem-a1"],
        searchTerms: ["power cycle", "remainder cycle", "3⁴⁵", "mod 8", "mod 10", "units digit"],
      },
      {
        id: "q-rm-lcm",
        title: "Same remainder with several divisors: LCM + r",
        summary: "If a number leaves remainder r with each divisor, number − r is whole groups of every divisor: a common multiple. The smallest such number is LCM + r.",
        demo: "q-rm-lcm",
        definition: {
          term: "LCM + r",
          text: "If a number leaves the same remainder r with several divisors, then (number − r) is a common multiple of all the divisors. The smallest such number is LCM + r.",
        },
        memory: ["12 = 2² × 3, 15 = 3 × 5, 20 = 2² × 5.", "LCM = 2² × 3 × 5 = 60.", "60 + 4 = 64.", "64 = 12 × 5 + 4 = 15 × 4 + 4 = 20 × 3 + 4."],
        syntax: "smallest number = LCM(divisors) + r",
        syntaxLabel: FORMULA,
        questionIds: ["qrem-a3"],
        searchTerms: ["lcm + r", "same remainder", "12, 15, 20", "64", "60"],
      },
    ],
    revision: [
      { label: "Shortcut", text: "a ≡ r (mod m) ⇒ aⁿ ≡ rⁿ. Pick r = 1 or −1.", conceptId: "q-rm-shortcut" },
      { label: "±1 examples", text: "7¹⁰⁰ ≡ 1 (mod 6); 5⁴⁰ ≡ (−1)⁴⁰ = 1; 5⁴¹ ≡ −1 ≡ 5.", conceptId: "q-rm-shortcut" },
      { label: "2⁶⁰ − 1", text: "2 ≡ −1 (mod 3) → 2⁶⁰ ≡ 1 → 2⁶⁰ − 1 ≡ 0, divisible by 3.", conceptId: "q-rm-shortcut" },
      { label: "Known power", text: "5¹⁰ = 5⁶ × 5⁴ ≡ 5⁴ = 625 = 7 × 89 + 2 → 2.", conceptId: "q-rm-known" },
      { label: "Remainder cycle", text: "3 mod 7: 3, 2, 6, 4, 5, 1. 100 ÷ 6 r 4 → 3¹⁰⁰ ≡ 4.", conceptId: "q-rm-cycles" },
      { label: "Two cycles", text: "3⁴⁵: mod 10 cycle length 4 → 3; mod 8 cycle length 2 → 3.", conceptId: "q-rm-vs" },
      { label: "LCM + r", text: "Remainder 4 with 12, 15, 20: LCM 60 + 4 = 64.", conceptId: "q-rm-lcm" },
    ],
    quickCheck: [
      { id: "qrem-q1", prompt: "7 ≡ ? (mod 6)", options: ["1", "−1", "0"], answer: 0, explanation: "7 = 6 + 1." },
      { id: "qrem-q2", prompt: "5⁴⁰ mod 6 = ?", options: ["1", "5", "0"], answer: 0, explanation: "5 ≡ −1 and 40 is even." },
      { id: "qrem-q3", prompt: "5⁴¹ mod 6 = ?", options: ["5", "1", "4"], answer: 0, explanation: "Odd power: −1 ≡ 5." },
      { id: "qrem-q4", prompt: "Is 2⁶⁰ − 1 divisible by 3?", options: ["Yes", "No"], answer: 0, explanation: "2⁶⁰ ≡ (−1)⁶⁰ = 1, so 2⁶⁰ − 1 ≡ 0." },
      { id: "qrem-q5", prompt: "Given 5⁶ ≡ 1 (mod 7), 5¹⁰ mod 7 = ?", options: ["2", "4", "1"], answer: 0, explanation: "5⁴ = 625 = 7 × 89 + 2." },
      { id: "qrem-q6", prompt: "3¹⁰⁰ mod 7 = ?", options: ["4", "3", "1"], answer: 0, explanation: "Cycle length 6; 100 ÷ 6 r 4; 3⁴ ≡ 4." },
      { id: "qrem-q7", prompt: "Remainder cycle of 3 mod 8 has length…", options: ["2", "4", "8"], answer: 0, explanation: "3, 1, 3, 1…" },
      { id: "qrem-q8", prompt: "Smallest number leaving remainder 4 with 12, 15 and 20?", options: ["64", "60", "724"], answer: 0, explanation: "LCM 60 + 4." },
    ],
  },
];

checkTopics(qremTopics, qremQuestions);
