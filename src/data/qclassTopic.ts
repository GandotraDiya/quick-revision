import type { Topic } from "../types";
import { qclassQuestions } from "./qclass";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qclassTopics: Topic[] = [
  {
    id: "qclass",
    title: "Classification of Numbers",
    summary: "One idea runs through every class: divide, and look at what is left over. Rational and irrational numbers, terminating and repeating decimals, writing a repeating decimal as p/q, prime and composite numbers, and co-prime pairs.",
    counts: { total: 5, foundational: 4, applied: 1, important: 3 },
    concepts: [
      {
        id: "q-cl-rational",
        title: "Rational and irrational numbers",
        summary: "A rational number is p ÷ q for whole numbers p and q, so its long division must stop or repeat. An irrational number is not p ÷ q, so its decimal never ends and never repeats.",
        demo: "q-cl-rational",
        definition: {
          term: "Rational and irrational",
          text: "A rational number can be written as p/q, where p and q are integers and q ≠ 0. Its decimal either terminates or repeats. An irrational number cannot be written as p/q. Its decimal never terminates and never repeats. Why: the remainders of p ÷ q can only be 0 to q − 1, so the division must reach 0 (it stops) or meet an old remainder (it repeats).",
        },
        memory: [
          "Rational: 3/4 = 0.75, 0.36, 4.5, 5/9 = 0.555…",
          "Irrational: √2 = 1.41421…, √11, π.",
          "√ of a number that is not a perfect square is irrational (√11, √20).",
          "√ of a perfect square is rational: √16 = 4 = 4/1.",
          "Why: p ÷ q has only q possible remainders, so they must reach 0 or come back.",
        ],
        syntax: "rational   = p/q   (p, q integers, q ≠ 0)\nirrational = cannot be written as p/q",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "One idea, five questions",
            headers: ["Concept", "What you divide, and what you look at", "Example"],
            rows: [
              ["Rational or irrational", "Can it be written as p ÷ q? Then its remainders must stop or repeat", "5/9 = 0.555… is rational; √11 is not p ÷ q"],
              ["Terminating or repeating", "Remainders of p ÷ q: reach 0 → stops; one comes back → repeats", "3 ÷ 4: 3, 2, 0 → 0.75; 5 ÷ 9: 5, 5, … → 0.555…"],
              ["Repeating decimal to p/q", "Go backwards: subtract so the repeating tail cancels", "100x − x = 45 → x = 45/99 = 5/11"],
              ["Prime, composite or 1", "Count the numbers that divide n with nothing left over", "13: 1, 13 → prime; 15: 1, 3, 5, 15 → composite"],
              ["Co-prime", "Look for a number other than 1 that divides both", "8 = 2³, 9 = 3²: only 1 → HCF 1"],
            ],
            memory: "Every class is a division test: divide, and look at what is left over.",
          },
          {
            title: "Rational vs irrational",
            headers: ["", "Rational", "Irrational"],
            rows: [
              ["Written as p/q?", "Yes (q ≠ 0)", "No"],
              ["Decimal", "Terminates or repeats", "Never terminates, never repeats"],
              ["Examples", "3/4 = 0.75, 0.36, 4.5, 5/9, √16, 22/7", "√2, √11, √20, π"],
            ],
            memory: "Ends or repeats → rational. Goes on with no pattern → irrational.",
          },
        ],
        questionIds: ["qclass-f1", "qclass-f2"],
        searchTerms: ["rational", "irrational", "p/q", "√11", "√2", "0.36", "4.5", "5/9", "perfect square"],
      },
      {
        id: "q-cl-decimals",
        title: "Terminating and repeating decimals",
        summary: "Divide p by q and watch the remainders. Remainder 0 → the decimal stops. An old remainder comes back → a block repeats for ever. Both are rational.",
        demo: "q-cl-decimals",
        definition: {
          term: "Terminating and repeating",
          text: "A terminating decimal stops after a few digits, like 0.36 and 4.5. A repeating decimal has a block of digits that repeats for ever, like 5/9 = 0.555… and 0.4545… Both kinds are rational. A decimal that never ends and never repeats, like π, is irrational. The remainders show which: in 3 ÷ 4 they are 3, 2, 0, so 0.75 stops; in 5 ÷ 9 the remainder 5 comes back every step, so 0.555… repeats.",
        },
        memory: [
          "Terminating: 0.36, 4.5, 3/4 = 0.75.",
          "Repeating: 5/9 = 0.555… (block 5), 0.4545… (block 45).",
          "Never ends, never repeats: √11, π → irrational.",
          "22/7 is rational; it is only an approximation of π.",
          "3 ÷ 4: remainders 3, 2, 0 → stops. 5 ÷ 9: remainder 5 again and again → repeats.",
        ],
        syntax: "terminating → stops        → rational\nrepeating   → block repeats → rational\nneither     → no pattern    → irrational",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Three kinds of decimal",
            headers: ["Kind", "Example", "Rational?"],
            rows: [
              ["Terminating", "0.36, 4.5, 0.75", "Yes"],
              ["Repeating", "0.555…, 0.4545…", "Yes"],
              ["Never ends, never repeats", "√11, √2 = 1.41421…, π", "No"],
            ],
            memory: "Only the third kind is irrational.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["qclass-f1", "qclass-a1"],
        searchTerms: ["terminating", "repeating", "decimal", "0.555", "recurring", "22/7", "π"],
      },
      {
        id: "q-cl-convert",
        title: "Repeating decimal to p/q",
        summary: "Go backwards from the decimal to p ÷ q. Let x be the decimal, multiply by 10, 100 or 1000 (one zero per repeating digit), subtract so the repeating parts cancel, then solve.",
        demo: "q-cl-convert",
        definition: {
          term: "Repeating decimal to fraction",
          text: "Every repeating decimal can be converted to a fraction p/q using algebra. Let x be the decimal, multiply by 100 when the repeating block has 2 digits, and subtract x so the repeating parts cancel.",
        },
        memory: [
          "Let x = 0.4545…",
          "Block has 2 digits → 100x = 45.4545…",
          "100x − x: 99x = 45.",
          "x = 45/99 = 5/11, so 0.4545… is rational.",
        ],
        syntax: "x = 0.4545…\n100x = 45.4545…\n100x − x = 45  →  99x = 45\nx = 45/99 = 5/11",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Multiply by …",
            headers: ["Repeating block", "Example", "Multiply by", "Subtract gives"],
            rows: [
              ["1 digit", "0.555…", "10", "9x = 5 → x = 5/9"],
              ["2 digits", "0.4545…", "100", "99x = 45 → x = 5/11"],
            ],
            memory: "One zero for each repeating digit.",
          },
        ],
        questionIds: ["qclass-a1"],
        searchTerms: ["repeating decimal", "p/q", "0.4545", "5/11", "99x", "100x", "convert"],
      },
      {
        id: "q-cl-prime",
        title: "Prime, composite and the number 1",
        summary: "Test which whole numbers divide n with nothing left over. Exactly two (1 and n) → prime. More than two → composite. 1 has only one factor, so it is neither.",
        demo: "q-cl-prime",
        definition: {
          term: "Prime and composite",
          text: "A prime number is greater than 1 and has exactly two factors, 1 and itself. A composite number is greater than 1 and has more than two factors. 1 is neither, because it has only one factor. A factor divides the number with nothing left over.",
        },
        memory: [
          "13 is prime: factors 1, 13.",
          "15 is composite: factors 1, 3, 5, 15.",
          "1 is neither prime nor composite.",
          "Count the factors: 2 → prime, more than 2 → composite.",
          "13 ÷ 2 and 13 ÷ 3 both leave something over, so 13 is prime.",
        ],
        syntax: "1 factor        → neither (only 1)\n2 factors       → prime\nmore than 2     → composite",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Prime vs composite vs 1",
            headers: ["", "Prime", "Composite", "1"],
            rows: [
              ["Number of factors", "Exactly 2", "More than 2", "Only 1"],
              ["Greater than 1?", "Yes", "Yes", "No"],
              ["Example", "13 (1, 13)", "15 (1, 3, 5, 15)", "1"],
            ],
            memory: "1 is neither prime nor composite.",
          },
        ],
        questionIds: ["qclass-f3"],
        searchTerms: ["prime", "composite", "factors", "13", "15", "1", "neither"],
      },
      {
        id: "q-cl-coprime",
        title: "Co-prime numbers",
        summary: "Test which numbers divide both. If only 1 does, their HCF is 1 and they are co-prime. They can both be composite.",
        demo: "q-cl-coprime",
        definition: {
          term: "Co-prime",
          text: "Co-prime numbers have no common factor other than 1, so their HCF is 1. Break both into primes: if no prime divides both, the HCF is 1.",
        },
        memory: [
          "8 = 2³ and 9 = 3²: no shared prime factor.",
          "HCF(8, 9) = 1, so 8 and 9 are co-prime.",
          "Both 8 and 9 are composite, yet co-prime.",
        ],
        syntax: "a and b are co-prime  ⇔  HCF(a, b) = 1",
        syntaxLabel: FORMULA,
        questionIds: ["qclass-f4"],
        searchTerms: ["co-prime", "coprime", "relatively prime", "hcf 1", "8 and 9"],
      },
    ],
    revision: [
      { label: "Rational", text: "Can be written as p/q (q ≠ 0); decimal terminates or repeats. 3/4 = 0.75.", conceptId: "q-cl-rational" },
      { label: "Irrational", text: "Cannot be written as p/q; decimal never ends, never repeats. √2, √11, π.", conceptId: "q-cl-rational" },
      { label: "Square roots", text: "√16 = 4 is rational; √11 and √20 = 2√5 are irrational (not perfect squares).", conceptId: "q-cl-rational" },
      { label: "Decimals", text: "0.36 and 4.5 terminate; 5/9 = 0.555… repeats; both rational. 22/7 is rational.", conceptId: "q-cl-decimals" },
      { label: "Convert", text: "x = 0.4545…, 100x = 45.4545…, 99x = 45, x = 5/11.", conceptId: "q-cl-convert" },
      { label: "Prime / composite", text: "Prime: exactly 2 factors (13). Composite: more than 2 (15). 1 is neither.", conceptId: "q-cl-prime" },
      { label: "Co-prime", text: "HCF = 1. 8 = 2³ and 9 = 3² are both composite but co-prime.", conceptId: "q-cl-coprime" },
    ],
    quickCheck: [
      { id: "qclass-q1", prompt: "Which of these is irrational?", options: ["√11", "5/9", "0.36"], answer: 0, explanation: "11 is not a perfect square, so √11 never ends and never repeats." },
      { id: "qclass-q2", prompt: "√16 is…", options: ["rational", "irrational"], answer: 0, explanation: "√16 = 4 = 4/1." },
      { id: "qclass-q3", prompt: "0.4545… as p/q is…", options: ["5/11", "45/100", "4/9"], answer: 0, explanation: "99x = 45, so x = 45/99 = 5/11." },
      { id: "qclass-q4", prompt: "22/7 is…", options: ["rational", "irrational"], answer: 0, explanation: "It is a ratio of integers; it is only an approximation of π." },
      { id: "qclass-q5", prompt: "The number 1 is…", options: ["neither prime nor composite", "prime", "composite"], answer: 0, explanation: "It has only one factor." },
      { id: "qclass-q6", prompt: "15 is composite because…", options: ["it has more than two factors", "it is odd"], answer: 0, explanation: "Factors 1, 3, 5, 15." },
      { id: "qclass-q7", prompt: "8 and 9 are co-prime because…", options: ["HCF(8, 9) = 1", "both are prime"], answer: 0, explanation: "8 = 2³ and 9 = 3² share no prime factor." },
    ],
  },
];

checkTopics(qclassTopics, qclassQuestions);
