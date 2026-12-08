import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mcseqQuestions } from "./mcseq";

const WORK = { heading: "Working", panel: "Working" };

export const mcseqTopics: Topic[] = [
  {
    id: "mcseq",
    title: "HP, AM, GM, HM and AGP Series",
    summary: "The inequality AM ≥ GM ≥ HM, a 3-term harmonic progression, the sum of four AGP terms, and when an infinite AGP converges.",
    counts: { total: 8, foundational: 4, applied: 4, important: 4 },
    concepts: [
      {
        id: "mc-means",
        title: "AM, GM and HM",
        summary: "For 5 and 20 the three means are 12.5, 10 and 8, and the inequality is strict.",
        demo: "mc-means",
        definition: {
          term: "AM, GM and HM",
          text: "AM = (a + b) / 2, GM = √(ab), HM = 2ab / (a + b). For 5 and 20 these are 12.5, 10 and 8, and 12.5 ≥ 10 ≥ 8.",
        },
        memory: [
          "AM = (5 + 20) / 2 = 12.5.",
          "GM = √(5 × 20) = √100 = 10.",
          "HM = 2 × 5 × 20 / (5 + 20) = 200 / 25 = 8.",
          "12.5 ≥ 10 ≥ 8, strict because 5 ≠ 20.",
        ],
        syntax: "AM = (a + b) / 2 = 12.5\nGM = √(ab) = 10\nHM = 2ab / (a + b) = 8",
        syntaxLabel: WORK,
        comparisons: [
          {
            title: "The three means of 5 and 20",
            headers: ["", "Formula", "Value"],
            rows: [
              ["AM", "(a + b) / 2", "12.5"],
              ["GM", "√(ab)", "10"],
              ["HM", "2ab / (a + b)", "8"],
            ],
            memory: "AM ≥ GM ≥ HM, and the inequality is strict when the two numbers differ.",
          },
        ],
        questionIds: ["mcseq-f1", "mcseq-a1"],
        searchTerms: ["AM", "GM", "HM", "12.5", "arithmetic mean", "geometric mean", "harmonic mean"],
      },
      {
        id: "mc-hp",
        title: "A 3-term harmonic progression",
        summary: "The harmonic mean of 3 and 6 is 4, and the reciprocals 1/3, 1/4, 1/6 are in AP.",
        demo: "mc-hp",
        definition: {
          term: "Harmonic mean between two numbers",
          text: "H = 2ab / (a + b). Between 3 and 6, H = 4, so 3, 4, 6 is a 3-term HP because the reciprocals have common difference −1/12.",
        },
        memory: [
          "H = 2 × 3 × 6 / (3 + 6) = 36 / 9 = 4.",
          "Reciprocals: 1/3, 1/4, 1/6.",
          "1/4 − 1/3 = −1/12 and 1/6 − 1/4 = −1/12.",
          "The common difference is constant, so 3, 4, 6 is a 3-term HP.",
        ],
        syntax: "H = 2×3×6 / (3+6) = 4\n1/3, 1/4, 1/6 differ by −1/12",
        syntaxLabel: WORK,
        questionIds: ["mcseq-f2", "mcseq-a2"],
        searchTerms: ["HP", "harmonic progression", "reciprocal", "H = 4"],
      },
      {
        id: "mc-agpsum",
        title: "Sum of the first four AGP terms",
        summary: "The terms are 1, 9, 45 and 189. Direct addition and multiply-and-subtract both give 244.",
        demo: "mc-agpsum",
        definition: {
          term: "Arithmetico-geometric series",
          text: "With a = 1, d = 2, b = 1 and r = 3, the terms are 1, 9, 45 and 189. Both the direct sum and the multiply-and-subtract method give S = 244.",
        },
        memory: [
          "T₁ = 1×1 = 1, T₂ = 3×3 = 9, T₃ = 5×9 = 45, T₄ = 7×27 = 189.",
          "Direct sum = 244.",
          "S − 3S = −2S = −488, so S = 244.",
          "The middle coefficients collapse to the difference d = 2: 6, 18, 54.",
        ],
        syntax: "S = 1 + 9 + 45 + 189 = 244\n3S = 3 + 27 + 135 + 567\n−2S = −488, so S = 244",
        syntaxLabel: WORK,
        questionIds: ["mcseq-f3", "mcseq-a3"],
        searchTerms: ["AGP", "244", "multiply and subtract", "r = 3"],
      },
      {
        id: "mc-agpconv",
        title: "Convergence of an infinite AGP",
        summary: "The series converges when |r| < 1. Of the four given ratios, 0.9 and −1/2 converge.",
        demo: "mc-agpconv",
        definition: {
          term: "Infinite AGP",
          text: "Compare |r| with 1. r = 0.9 and r = −1/2 converge because |r| < 1. r = 1 and r = 5/4 diverge because |r| is not less than 1.",
        },
        memory: [
          "r = 0.9: |r| = 0.9 < 1, converges.",
          "r = 1: |r| = 1, diverges.",
          "r = −1/2: |r| = 1/2 < 1, converges.",
          "r = 5/4: |r| = 1.25 ≥ 1, diverges.",
        ],
        syntax: "|r| < 1 → converges\n|r| ≥ 1 → diverges",
        syntaxLabel: WORK,
        questionIds: ["mcseq-f4", "mcseq-a4"],
        searchTerms: ["converge", "diverge", "|r|", "0.9", "5/4"],
      },
    ],
    revision: [
      { label: "Means", text: "AM 12.5, GM 10, HM 8. Strict because 5 ≠ 20.", conceptId: "mc-means" },
      { label: "HP", text: "3, 4, 6. Reciprocals differ by −1/12.", conceptId: "mc-hp" },
      { label: "AGP sum", text: "1 + 9 + 45 + 189 = 244, by both methods.", conceptId: "mc-agpsum" },
      { label: "Convergence", text: "Converges only when |r| < 1: here 0.9 and −1/2.", conceptId: "mc-agpconv" },
    ],
    quickCheck: [
      {
        id: "mcseq-q1",
        prompt: "For 5 and 20, which order is correct?",
        options: ["HM ≥ GM ≥ AM", "AM ≥ GM ≥ HM", "GM ≥ AM ≥ HM", "AM ≥ HM ≥ GM"],
        answer: 1,
        explanation: "AM = 25/2 = 12.5, GM = √100 = 10, HM = 200/25 = 8. 12.5 ≥ 10 ≥ 8, so AM ≥ GM ≥ HM.",
        context: "For two numbers a and b: arithmetic mean AM = (a + b)/2, geometric mean GM = √(ab), harmonic mean HM = 2ab/(a + b).",
      },
      {
        id: "mcseq-q2",
        prompt: "What is the harmonic mean inserted between 3 and 6?",
        options: ["4.5", "4", "9", "2"],
        answer: 1,
        explanation: "H = 2 × 3 × 6 / (3 + 6) = 36 / 9 = 4. Check: 1/3, 1/4, 1/6 each go down by 1/12, so 3, 4, 6 is an HP.",
        context: "Numbers form a harmonic progression (HP) when their reciprocals (1/x) go up or down by the same amount each step. The harmonic mean of a and b is 2ab/(a + b).",
      },
      {
        id: "mcseq-q3",
        prompt: "Which of these infinite AGPs diverges?",
        options: ["r = 0.9", "r = −1/2", "r = 5/4", "both r = 0.9 and r = −1/2"],
        answer: 2,
        explanation: "An infinite AGP converges only when |r| < 1. |5/4| = 1.25 ≥ 1, so that AGP diverges. The other two have |r| < 1.",
        context: "An AGP (arithmetic-geometric progression) multiplies the terms of an arithmetic progression by 1, r, r^2, r^3, … in turn. Diverges means the infinite sum has no finite value.",
      },
    ],
  },
];

checkTopics(mcseqTopics, mcseqQuestions);
