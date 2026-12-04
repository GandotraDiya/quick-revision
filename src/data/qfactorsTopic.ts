import type { Topic } from "../types";
import { qfactorsQuestions } from "./qfactors";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qfactorsTopics: Topic[] = [
  {
    id: "qfactors",
    title: "Factors and Prime Factorisation",
    summary: "One idea behind every question: a factor of N picks one power of each prime of N, from 0 up to the power in N. Prime factorisation, the only even prime, counting factors with (a + 1)(b + 1)(c + 1), odd and even factors, and the product, sum and perfect-square factors.",
    counts: { total: 8, foundational: 4, applied: 4, important: 3 },
    concepts: [
      {
        id: "q-fc-prime",
        title: "Prime factorisation",
        summary: "Keep dividing by the smallest prime until only primes are left, then group equal primes as powers. This list of prime powers is the menu every other question reads from.",
        demo: "q-fc-prime",
        definition: {
          term: "Prime factorisation",
          text: "Prime factorisation writes a number as a product of primes, with equal primes grouped as powers. For example, 1260 = 2² × 3² × 5 × 7. Every factor of 1260 picks a power of 2 (0 to 2), of 3 (0 to 2), of 5 (0 or 1) and of 7 (0 or 1).",
        },
        memory: [
          "1260 = 2 × 630 = 2 × 2 × 315 = 2² × 3² × 35 = 2² × 3² × 5 × 7.",
          "630 = 2 × 3² × 5 × 7.",
          "630 has 4 distinct prime factors: 2, 3, 5, 7.",
        ],
        syntax: "1. divide by the smallest prime that fits\n2. repeat on the quotient\n3. stop when the quotient is prime\n4. group equal primes as powers",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "One idea, seven questions",
            headers: ["Concept", "What you do with the picks of prime powers", "Example"],
            rows: [
              ["Prime factorisation", "Find the menu: each prime and its highest power", "1260 = 2² × 3² × 5 × 7"],
              ["The only even prime", "2 = 2¹ has just two picks, 2⁰ and 2¹", "4 = 2²: picks 1, 2, 4 → composite"],
              ["Number of factors", "Count the picks: (a + 1)(b + 1)(c + 1)", "360: 4 × 3 × 2 = 24"],
              ["Odd and even factors", "Fix the power of 2: 0 for odd, 1 upwards for even", "1200: odd 6, even 24"],
              ["Product of all factors", "Pair each pick with the one that takes the rest", "72: 6 pairs → 72⁶"],
              ["Sum of all factors", "Add the picks: one bracket per prime", "60: 7 × 4 × 6 = 168"],
              ["Perfect-square factors", "Allow only even powers", "3600: 3 × 2 × 2 = 12"],
            ],
            memory: "Factorise once. Then every question is: which powers may each prime pick?",
          },
        ],
        questionIds: ["qfactors-f1", "qfactors-f2"],
        searchTerms: ["prime factorisation", "factor tree", "1260", "630", "distinct prime factors"],
      },
      {
        id: "q-fc-two",
        title: "Why 2 is the only even prime",
        summary: "An even number has 2 among its primes, so 2⁰ = 1 and 2¹ = 2 are factors. For 2 = 2¹ that is all: prime. Any even number greater than 2 also has itself, at least three factors, so it is composite.",
        demo: "q-fc-two",
        definition: {
          term: "The only even prime",
          text: "Every even number is divisible by 2. So any even number greater than 2 has at least three factors (1, 2 and itself), which makes it composite. 2 itself has exactly two factors, 1 and 2, so it is prime, and it is the only even prime.",
        },
        memory: ["2 = 2¹: picks 2⁰ or 2¹ → factors 1, 2 → prime.", "4 = 2²: picks 1, 2, 4 → composite.", "Any even n > 2: at least 1, 2 and n."],
        syntax: "even n > 2  →  factors include 1, 2, n  →  composite",
        syntaxLabel: METHOD,
        questionIds: ["qfactors-f3"],
        searchTerms: ["2", "even prime", "only even prime", "composite"],
      },
      {
        id: "q-fc-count",
        title: "Number of factors",
        summary: "Count the picks. If N = pᵃ × qᵇ × rᶜ, the power of p has a + 1 choices (0 to a), and so on, so the number of factors is (a + 1)(b + 1)(c + 1).",
        demo: "q-fc-count",
        definition: {
          term: "Number of factors",
          text: "If N = pᵃ × qᵇ × rᶜ, the number of factors is (a + 1)(b + 1)(c + 1). Each factor picks a power of p from 0 to a, of q from 0 to b and of r from 0 to c.",
        },
        memory: ["360 = 2³ × 3² × 5.", "Picks: 2⁰ to 2³ (4), 3⁰ to 3² (3), 5⁰ or 5¹ (2).", "(3 + 1)(2 + 1)(1 + 1) = 4 × 3 × 2 = 24.", "1200 = 2⁴ × 3 × 5² → 30 factors."],
        syntax: "N = pᵃ × qᵇ × rᶜ\nnumber of factors = (a + 1)(b + 1)(c + 1)",
        syntaxLabel: FORMULA,
        questionIds: ["qfactors-f4"],
        alsoShowQuestionIds: ["qfactors-a1"],
        searchTerms: ["number of factors", "divisors", "(a + 1)(b + 1)(c + 1)", "360", "24"],
      },
      {
        id: "q-fc-oddeven",
        title: "Odd and even factors",
        summary: "Same picks, one rule on the power of 2: odd factors pick 2⁰ only; even factors pick 2¹ upwards. The other primes keep all their choices.",
        demo: "q-fc-oddeven",
        definition: {
          term: "Odd and even factors",
          text: "Even factors must contain at least one 2, and odd factors contain no 2. So for odd factors take the power of 2 as 0 only; for even factors the power of 2 runs from 1 up to its highest power.",
        },
        memory: ["1200 = 2⁴ × 3 × 5².", "Odd: 1 × (1 + 1)(2 + 1) = 6.", "Even: 4 × 2 × 3 = 24.", "Check: 24 + 6 = 30."],
        syntax: "N = 2ᵃ × qᵇ × rᶜ\nodd factors  = (b + 1)(c + 1)\neven factors = a × (b + 1)(c + 1)",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Odd vs even factors of 1200",
            headers: ["", "Power of 2", "Choices", "Count"],
            rows: [
              ["Odd", "0 only", "1 × 2 × 3", "6"],
              ["Even", "1 to 4", "4 × 2 × 3", "24"],
              ["All", "0 to 4", "5 × 2 × 3", "30"],
            ],
            memory: "Odd + even = all.",
          },
        ],
        questionIds: ["qfactors-a1"],
        searchTerms: ["odd factors", "even factors", "1200", "30", "24", "6"],
      },
      {
        id: "q-fc-product",
        title: "Product of all factors",
        summary: "Each pick f has a partner N/f that picks the rest of every power, so each pair multiplies to N. d factors make d/2 pairs, so the product of all factors is N^(d/2).",
        demo: "q-fc-product",
        definition: {
          term: "Product of factors",
          text: "For a number N with d factors, the factors pair up as (f, N/f), and each pair multiplies to N. So the product of all factors is N^(d/2).",
        },
        memory: ["72 = 2³ × 3², d = 12.", "8 × 9 = 72: 8 takes all the 2s, 9 all the 3s.", "Product = 72^(12/2) = 72⁶.", "72⁶ = 139,314,069,504."],
        syntax: "product of all factors = N^(d/2)",
        syntaxLabel: FORMULA,
        questionIds: ["qfactors-a2"],
        searchTerms: ["product of factors", "72", "72⁶", "N^(d/2)", "pairs", "139,314,069,504"],
      },
      {
        id: "q-fc-sum",
        title: "Sum of all factors",
        summary: "Add the picks. One bracket per prime holds its choices: (1 + p + … + pᵃ)(1 + q + … + qᵇ)(1 + r + … + rᶜ). Multiplying out takes one term from each bracket, which makes every factor exactly once.",
        demo: "q-fc-sum",
        definition: {
          term: "Sum of factors",
          text: "For N = pᵃ × qᵇ × rᶜ, the sum of factors is (1 + p + … + pᵃ)(1 + q + … + qᵇ)(1 + r + … + rᶜ). Each bracket lists the choices for one prime; each term of the expanded product is one factor.",
        },
        memory: ["60 = 2² × 3 × 5.", "(1 + 2 + 4)(1 + 3)(1 + 5) = 7 × 4 × 6 = 168.", "Check: 21 + 57 + 90 = 168."],
        syntax: "sum = (1 + p + … + pᵃ)(1 + q + … + qᵇ)(1 + r + … + rᶜ)",
        syntaxLabel: FORMULA,
        questionIds: ["qfactors-a3"],
        searchTerms: ["sum of factors", "60", "168"],
      },
      {
        id: "q-fc-square",
        title: "Perfect-square factors",
        summary: "Same picks, one rule: a perfect square has every prime to an even power, so each prime may pick only its even powers (0, 2, 4, …). Count those choices and multiply.",
        demo: "q-fc-square",
        definition: {
          term: "Perfect-square factors",
          text: "A factor is a perfect square only if every prime in it has an even power. So for each prime, we count only the even exponents that are allowed.",
        },
        memory: ["3600 = 2⁴ × 3² × 5².", "2: 0, 2, 4 (3 choices); 3: 0, 2; 5: 0, 2.", "3 × 2 × 2 = 12 square factors."],
        syntax: "count = product of (number of even exponents from 0 to e) for each prime",
        syntaxLabel: METHOD,
        questionIds: ["qfactors-a4"],
        searchTerms: ["perfect square", "square factors", "3600", "even exponents", "12"],
      },
    ],
    revision: [
      { label: "Factorise", text: "1260 = 2² × 3² × 5 × 7. 630 = 2 × 3² × 5 × 7 (4 distinct primes).", conceptId: "q-fc-prime" },
      { label: "Even prime", text: "Even n > 2 has factors 1, 2 and n → composite. 2 is the only even prime.", conceptId: "q-fc-two" },
      { label: "Count", text: "(a + 1)(b + 1)(c + 1). 360 = 2³ × 3² × 5 → 24.", conceptId: "q-fc-count" },
      { label: "Odd / even", text: "1200 = 2⁴ × 3 × 5²: 30 in all, 6 odd, 24 even.", conceptId: "q-fc-oddeven" },
      { label: "Product", text: "N^(d/2). 72: d = 12 → 72⁶ = 139,314,069,504.", conceptId: "q-fc-product" },
      { label: "Sum", text: "60: (1 + 2 + 4)(1 + 3)(1 + 5) = 168.", conceptId: "q-fc-sum" },
      { label: "Squares", text: "Even exponents only. 3600 = 2⁴ × 3² × 5² → 3 × 2 × 2 = 12.", conceptId: "q-fc-square" },
    ],
    quickCheck: [
      { id: "qfactors-q1", prompt: "How many distinct prime factors does 630 have?", options: ["4", "5", "3"], answer: 0, explanation: "2, 3, 5 and 7." },
      { id: "qfactors-q2", prompt: "1260 = ?", options: ["2² × 3² × 5 × 7", "2 × 3² × 5 × 7", "2² × 3 × 5 × 7"], answer: 0, explanation: "1260 = 2 × 630 = 2 × 2 × 315 …" },
      { id: "qfactors-q3", prompt: "Why is 4 not prime?", options: ["It has three factors: 1, 2, 4", "It is a square"], answer: 0, explanation: "Any even number above 2 has at least 1, 2 and itself." },
      { id: "qfactors-q4", prompt: "Number of factors of 360?", options: ["24", "12", "30"], answer: 0, explanation: "(3 + 1)(2 + 1)(1 + 1) = 24." },
      { id: "qfactors-q5", prompt: "Odd factors of 1200?", options: ["6", "24", "30"], answer: 0, explanation: "Power of 2 = 0 only: 1 × 2 × 3 = 6." },
      { id: "qfactors-q6", prompt: "Product of all factors of 72?", options: ["72⁶", "72¹²", "72³"], answer: 0, explanation: "d = 12, so 72^(12/2)." },
      { id: "qfactors-q7", prompt: "Sum of all factors of 60?", options: ["168", "120", "60"], answer: 0, explanation: "7 × 4 × 6 = 168." },
      { id: "qfactors-q8", prompt: "Perfect-square factors of 3600?", options: ["12", "45", "6"], answer: 0, explanation: "3 × 2 × 2 = 12." },
    ],
  },
];

checkTopics(qfactorsTopics, qfactorsQuestions);
