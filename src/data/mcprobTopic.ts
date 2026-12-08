import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mcprobQuestions } from "./mcprob";

const WORK = { heading: "Working", panel: "Working" };

export const mcprobTopics: Topic[] = [
  {
    id: "mcprob",
    title: "Conditional Probability, Bayes' Theorem and Expected Value",
    summary: "The definition P(A | B) = P(A ∩ B) / P(B), the disease-test calculation, and the expected value of a discrete random variable.",
    counts: { total: 9, foundational: 7, applied: 2, important: 2 },
    concepts: [
      {
        id: "mc-cond",
        title: "Conditional probability",
        summary: "Given that B has occurred, the probability of A is the overlap divided by P(B).",
        demo: "mc-cond",
        definition: {
          term: "Conditional probability",
          text: "P(A | B) is the probability that A occurs given that B has already occurred. P(A | B) = P(A ∩ B) / P(B), provided P(B) ≠ 0. The condition restricts the outcomes to those in B.",
        },
        memory: [
          "The bar is read 'given'. The denominator is the condition.",
          "Of 50 students, 30 play cricket, 20 play football and 12 play both.",
          "P(cricket | football) = 12/20 = 0.6.",
          "P(football | cricket) = 12/30 = 0.4.",
        ],
        syntax: "P(A | B) = P(A ∩ B) / P(B),  P(B) ≠ 0\nP(cricket | football) = 12/20 = 0.6\nP(football | cricket) = 12/30 = 0.4",
        syntaxLabel: WORK,
        comparisons: [
          {
            title: "Given football versus given cricket",
            headers: ["", "Given football", "Given cricket"],
            rows: [
              ["Outcomes kept", "20", "30"],
              ["Overlap kept", "12", "12"],
              ["Conditional probability", "12/20 = 0.6", "12/30 = 0.4"],
            ],
            memory: "Swap the condition and the denominator changes. The overlap stays 12.",
          },
        ],
        questionIds: ["mcprob-f3", "mcprob-f4"],
        searchTerms: ["conditional probability", "P(A | B)", "given", "12/20", "0.6"],
      },
      {
        id: "mc-marginal",
        title: "P(B) from the two conditional paths",
        summary: "A positive test comes from the disease path or the no-disease path. Add those two products.",
        demo: "mc-marginal",
        definition: {
          term: "Marginal probability P(B)",
          text: "P(B) = (0.95 × 0.01) + (0.10 × 0.99) = 0.0095 + 0.0990 = 0.1085. The factors 0.95 and 0.10 are the conditional probabilities P(B | A) and P(B | A').",
        },
        memory: [
          "P(A) = 0.01 and P(A') = 0.99.",
          "Sensitivity P(B | A) = 0.95. False positive rate P(B | A') = 0.10.",
          "Disease path: 0.95 × 0.01 = 0.0095.",
          "No-disease path: 0.10 × 0.99 = 0.0990. Sum P(B) = 0.1085.",
        ],
        syntax: "P(B) = P(B | A) P(A) + P(B | A') P(A')\n= (0.95 × 0.01) + (0.10 × 0.99)\n= 0.0095 + 0.0990 = 0.1085",
        syntaxLabel: WORK,
        questionIds: ["mcprob-f1", "mcprob-a1"],
        searchTerms: ["conditional", "P(B | A)", "marginal", "0.1085", "sensitivity", "false positive"],
      },
      {
        id: "mc-bayes",
        title: "Bayes' theorem: disease given a positive test",
        summary: "Divide the disease path 0.0095 by P(B) = 0.1085. About 8.76% of positive tests are true disease.",
        demo: "mc-bayes",
        definition: {
          term: "P(disease | positive)",
          text: "P(disease | positive) = (0.95 × 0.01) / 0.1085 = 0.0095 / 0.1085 = 0.0876, about 8.76%.",
        },
        memory: [
          "First find P(B) = 0.1085.",
          "Numerator is the disease path: 0.95 × 0.01 = 0.0095.",
          "0.0095 / 0.1085 = 0.0876.",
          "As a percentage: about 8.76%.",
        ],
        syntax: "P(B) = 0.1085\nP(disease | positive) = 0.0095 / 0.1085 = 0.0876 ≈ 8.76%",
        syntaxLabel: WORK,
        questionIds: ["mcprob-f2", "mcprob-a2"],
        alsoShowQuestionIds: ["mcprob-a1"],
        searchTerms: ["bayes", "disease given positive", "8.76%", "0.0876"],
      },
      {
        id: "mc-expect",
        title: "Expected value",
        summary: "Multiply each value by its probability and add. A fair die has expected value 3.5.",
        demo: "mc-expect",
        definition: {
          term: "Expected value",
          text: "For a discrete random variable X, the expected value is the probability-weighted average of its values: E(X) = Σ x P(X = x).",
        },
        memory: [
          "Each value is multiplied by its own probability.",
          "A fair die: each face has probability 1/6.",
          "E(X) = (1 + 2 + 3 + 4 + 5 + 6) / 6 = 21/6 = 3.5.",
          "3.5 need not be a value the die can show.",
        ],
        syntax: "E(X) = Σ x P(X = x)\nE(die) = 21/6 = 3.5\nE(0, 1, 4) = 0×(1/2) + 1×(1/4) + 4×(1/4) = 5/4",
        syntaxLabel: WORK,
        questionIds: ["mcprob-f5", "mcprob-f6", "mcprob-f7"],
        searchTerms: ["expected value", "E(X)", "3.5", "21/6", "weighted average"],
      },
    ],
    revision: [
      { label: "P(A | B)", text: "P(A ∩ B) / P(B), when P(B) ≠ 0.", conceptId: "mc-cond" },
      { label: "Given football", text: "12 of 20 also play cricket, so the probability is 0.6.", conceptId: "mc-cond" },
      { label: "P(B | A)", text: "Sensitivity 0.95: positive given the disease.", conceptId: "mc-marginal" },
      { label: "P(B | A')", text: "False positive rate 0.10: positive given no disease.", conceptId: "mc-marginal" },
      { label: "P(B)", text: "0.0095 + 0.0990 = 0.1085.", conceptId: "mc-marginal" },
      { label: "Bayes", text: "0.0095 / 0.1085 = 0.0876, about 8.76%.", conceptId: "mc-bayes" },
      { label: "E(X)", text: "Sum of value times probability. A fair die gives 3.5.", conceptId: "mc-expect" },
    ],
    quickCheck: [
      {
        id: "mcprob-q1",
        prompt: "What is P(B), the probability of testing positive?",
        options: ["0.0095", "0.0990", "0.1085", "0.95"],
        answer: 2,
        explanation: "Disease path 0.95 × 0.01 = 0.0095; no-disease path 0.10 × 0.99 = 0.0990. P(B) = 0.0095 + 0.0990 = 0.1085.",
        context: "1% of people have a disease (event A), so P(A) = 0.01. The test is positive (event B) for 95% of people who have the disease and for 10% of people who do not.",
      },
      {
        id: "mcprob-q2",
        prompt: "About what percentage of positive tests are true disease?",
        options: ["95%", "10%", "8.76%", "1%"],
        answer: 2,
        explanation: "True-disease positives 0.95 × 0.01 = 0.0095, all positives P(B) = 0.0095 + 0.0990 = 0.1085. 0.0095 / 0.1085 = 0.0876, about 8.76%.",
        context: "1% of people have a disease (event A), so P(A) = 0.01. The test is positive (event B) for 95% of people who have the disease and for 10% of people who do not.",
      },
      {
        id: "mcprob-q3",
        prompt: "To find P(disease | positive), which product (the disease path) goes on top of the fraction?",
        options: ["0.10 × 0.99", "0.95 × 0.01", "0.95 × 0.99", "0.10 × 0.01"],
        answer: 1,
        explanation: "The disease path is P(positive | disease) × P(disease) = 0.95 × 0.01 = 0.0095.",
        context: "1% of people have a disease (event A), so P(A) = 0.01. The test is positive (event B) for 95% of people who have the disease and for 10% of people who do not.",
      },
      {
        id: "mcprob-q4",
        prompt: "Which formula is P(A | B)?",
        options: ["P(A ∩ B) / P(B)", "P(A) / P(B)", "P(A) P(B)", "P(B) / P(A ∩ B)"],
        answer: 0,
        explanation: "Conditional probability divides the overlap by the probability of the condition.",
      },
      {
        id: "mcprob-q5",
        prompt: "Of 20 football players, 12 also play cricket. What is P(cricket | football)?",
        options: ["12/30", "12/20", "20/50", "30/50"],
        answer: 1,
        explanation: "The condition keeps the 20 football players, and 12 of them play cricket.",
      },
      {
        id: "mcprob-q6",
        prompt: "What is the expected value of a fair six-sided die?",
        options: ["3", "3.5", "6", "21"],
        answer: 1,
        explanation: "(1 + 2 + 3 + 4 + 5 + 6) / 6 = 21/6 = 3.5.",
      },
    ],
  },
];

checkTopics(mcprobTopics, mcprobQuestions);
