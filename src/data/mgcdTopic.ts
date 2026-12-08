import type { Topic } from "../types";
import { mgcdQuestions } from "./mgcd";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const mgcdTopics: Topic[] = [
  {
    id: "mgcd",
    title: "GCD and LCM",
    summary: "The greatest common divisor and least common multiple, GCD × LCM = a × b, and three ways to find the GCD: listing divisors, prime factorisation and Euclid’s algorithm.",
    counts: { total: 9, foundational: 4, applied: 5, important: 4 },
    concepts: [
      {
        id: "m-gc-gcd",
        title: "GCD (HCF)",
        summary: "The largest positive integer that divides both numbers exactly.",
        demo: "m-gc-gcd",
        definition: {
          term: "GCD",
          text: "The GCD (Greatest Common Divisor) of two integers a and b, also called the HCF (Highest Common Factor), is the largest positive integer that divides both a and b exactly, leaving no remainder.",
        },
        memory: ["Also called HCF (Highest Common Factor).", "Divides both numbers exactly, with no remainder.", "Divisors of 12: 1, 2, 3, 4, 6, 12; of 18: 1, 2, 3, 6, 9, 18.", "Common: 1, 2, 3, 6 → GCD(12, 18) = 6."],
        syntax: "GCD(a, b) = the largest d with a mod d = 0 and b mod d = 0",
        syntaxLabel: FORMULA,
        questionIds: ["mgcd-f1"],
        searchTerms: ["gcd", "hcf", "greatest common divisor", "highest common factor", "12", "18"],
      },
      {
        id: "m-gc-lcm",
        title: "LCM",
        summary: "The smallest positive integer that both numbers divide exactly.",
        demo: "m-gc-lcm",
        definition: {
          term: "LCM",
          text: "The LCM (Least Common Multiple) of two integers a and b is the smallest positive integer that is a multiple of both a and b, that is, both a and b divide it exactly.",
        },
        memory: ["Multiples of 4: 4, 8, 12, 16 …", "Multiples of 6: 6, 12, 18 …", "First common multiple: 12 → LCM(4, 6) = 12."],
        syntax: "LCM(a, b) = the smallest m with m mod a = 0 and m mod b = 0",
        syntaxLabel: FORMULA,
        questionIds: ["mgcd-f2"],
        searchTerms: ["lcm", "least common multiple", "multiples", "4", "6", "12"],
      },
      {
        id: "m-gc-product",
        title: "GCD × LCM = a × b",
        summary: "For two positive integers, GCD × LCM equals their product, so any three values give the fourth.",
        demo: "m-gc-product",
        definition: {
          term: "GCD–LCM relation",
          text: "For any two positive integers a and b: GCD(a, b) × LCM(a, b) = a × b. So if three of these values are known, the fourth can be found.",
        },
        memory: ["8 and 20: 4 × 40 = 160 = 8 × 20.", "Other number = (GCD × LCM) ÷ known number.", "GCD 12, LCM 360, one number 72 → 4320 ÷ 72 = 60."],
        syntax: "GCD(a, b) × LCM(a, b) = a × b\nb = (GCD × LCM) ÷ a",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Checking 72 and 60",
            headers: ["", "Power of 2", "Power of 3", "Power of 5", "Value"],
            rows: [
              ["GCD (lowest powers)", "2^2", "3^1", "5^0", "4 × 3 = 12"],
              ["LCM (highest powers)", "2^3", "3^2", "5^1", "8 × 9 × 5 = 360"],
            ],
            memory: "Lowest powers → GCD; highest powers → LCM.",
          },
        ],
        questionIds: ["mgcd-f3", "mgcd-a4"],
        searchTerms: ["gcd × lcm", "product", "8 and 20", "72", "360", "60"],
      },
      {
        id: "m-gc-list",
        title: "GCD by listing divisors",
        summary: "List every divisor of each number, pick the common ones, take the largest.",
        demo: "m-gc-list",
        definition: {
          term: "Listing divisors",
          text: "In the listing-divisors method we write every number that divides each given number exactly, pick the divisors common to both lists, and take the largest of them. That largest common divisor is the GCD (also called HCF).",
        },
        memory: [
          "Divisors of 72: {1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72}.",
          "Divisors of 90: {1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90}.",
          "Common: {1, 2, 3, 6, 9, 18} → GCD(72, 90) = 18.",
          "Check: 72 ÷ 18 = 4 and 90 ÷ 18 = 5; 4 and 5 share no factor other than 1.",
        ],
        syntax: "1. list divisors of a\n2. list divisors of b\n3. keep the common ones\n4. GCD = the largest",
        syntaxLabel: METHOD,
        questionIds: ["mgcd-a1"],
        searchTerms: ["listing divisors", "divisors", "common divisors", "72", "90", "18"],
      },
      {
        id: "m-gc-prime",
        title: "GCD and LCM by prime factorisation",
        summary: "GCD: common primes with the lowest powers. LCM: all primes with the highest powers.",
        demo: "m-gc-prime",
        definition: {
          term: "Prime factorisation",
          text: "Every integer greater than 1 can be written as a product of primes. The GCD takes each common prime with its lowest power, and the LCM takes every prime with its highest power.",
        },
        memory: ["84 = 2^2 × 3 × 7; 126 = 2 × 3^2 × 7.", "GCD = 2^1 × 3^1 × 7 = 42.", "LCM = 2^2 × 3^2 × 7 = 252.", "Check: 42 × 252 = 10584 = 84 × 126."],
        syntax: "GCD = Π common primes^(lowest power)\nLCM = Π all primes^(highest power)",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "84 and 126",
            headers: ["Prime", "In 84", "In 126", "GCD takes", "LCM takes"],
            rows: [
              ["2", "2^2", "2^1", "2^1", "2^2"],
              ["3", "3^1", "3^2", "3^1", "3^2"],
              ["7", "7^1", "7^1", "7^1", "7^1"],
            ],
            memory: "GCD = 42, LCM = 252.",
          },
        ],
        questionIds: ["mgcd-a2"],
        searchTerms: ["prime factorisation", "prime factors", "84", "126", "42", "252", "lowest power", "highest power"],
      },
      {
        id: "m-gc-euclid",
        title: "Euclid’s algorithm",
        summary: "GCD(a, b) = GCD(b, a mod b). Repeat until the remainder is 0; the last non-zero remainder is the GCD.",
        demo: "m-gc-euclid",
        definition: {
          term: "Euclid’s algorithm",
          text: "Rule: GCD(a, b) = GCD(b, a mod b), where a mod b is the remainder when a is divided by b. Keep replacing (a, b) with (b, a mod b). Stop when the remainder becomes 0; the last non-zero remainder (the current b) is the GCD.",
        },
        memory: ["GCD(35, 15): 35 mod 15 = 5, then 15 mod 5 = 0 → 5.", "GCD(1071, 462): remainders 147, 21, 0 → 21.", "Much faster than listing divisors for large numbers."],
        syntax: "def gcd(a, b):\n    while b != 0:\n        a, b = b, a % b\n    return a",
        syntaxLabel: { heading: "Method", panel: "Python" },
        comparisons: [
          {
            title: "GCD(1071, 462)",
            headers: ["a", "b", "a = q × b + r", "Remainder r"],
            rows: [
              ["1071", "462", "1071 = 2 × 462 + 147", "147"],
              ["462", "147", "462 = 3 × 147 + 21", "21"],
              ["147", "21", "147 = 7 × 21 + 0", "0"],
            ],
            memory: "The divisor when r = 0 is the GCD.",
          },
        ],
        questionIds: ["mgcd-f4", "mgcd-a3"],
        searchTerms: ["euclid", "euclid's algorithm", "a mod b", "1071", "462", "21", "remainder"],
      },
      {
        id: "m-gc-methods",
        title: "Comparing the three methods",
        summary: "Listing is easy for small numbers, prime factors also give the LCM, Euclid is fastest. All give the same GCD.",
        demo: "m-gc-methods",
        definition: {
          term: "Three methods",
          text: "Listing divisors is easy for small numbers, prime factorisation also gives the LCM, and Euclid’s algorithm is the fastest method. All three must give the same GCD, and GCD × LCM always equals the product of the two numbers.",
        },
        memory: ["252 and 198: all three methods give GCD = 18.", "LCM = 2^2 × 3^2 × 7 × 11 = 2772.", "18 × 2772 = 49896 = 252 × 198."],
        syntax: "a, b = 252, 198\ng = gcd(a, b)\nprint(g, a * b // g)   # 18 2772",
        syntaxLabel: { heading: "Method", panel: "Python" },
        comparisons: [
          {
            title: "Three ways to find GCD(252, 198)",
            headers: ["Method", "Working", "Best for"],
            rows: [
              ["Listing divisors", "Common divisors {1, 2, 3, 6, 9, 18} → 18", "Small numbers"],
              ["Prime factorisation", "2^1 × 3^2 = 18; also gives LCM 2772", "Finding the LCM too"],
              ["Euclid’s algorithm", "Remainders 54, 36, 18, 0 → 18", "Large numbers (fastest)"],
            ],
            memory: "Same answer, different amount of work.",
          },
        ],
        questionIds: ["mgcd-a5"],
        searchTerms: ["three methods", "252", "198", "18", "2772", "49896", "compare"],
      },
    ],
    revision: [
      { label: "GCD", text: "Largest number dividing both exactly (HCF). GCD(12, 18) = 6.", conceptId: "m-gc-gcd" },
      { label: "LCM", text: "Smallest number both divide exactly. LCM(4, 6) = 12.", conceptId: "m-gc-lcm" },
      { label: "Relation", text: "GCD × LCM = a × b: 4 × 40 = 8 × 20 = 160.", conceptId: "m-gc-product" },
      { label: "Other number", text: "GCD 12, LCM 360, one number 72 → (12 × 360) ÷ 72 = 60.", conceptId: "m-gc-product" },
      { label: "Listing", text: "GCD(72, 90): common divisors {1, 2, 3, 6, 9, 18} → 18.", conceptId: "m-gc-list" },
      { label: "Prime factors", text: "84 = 2^2 × 3 × 7, 126 = 2 × 3^2 × 7 → GCD 42, LCM 252.", conceptId: "m-gc-prime" },
      { label: "Euclid", text: "GCD(a, b) = GCD(b, a mod b) until r = 0. GCD(1071, 462) = 21.", conceptId: "m-gc-euclid" },
      { label: "252 and 198", text: "GCD 18, LCM 2772; 18 × 2772 = 49896.", conceptId: "m-gc-methods" },
    ],
    quickCheck: [
      { id: "mgcd-q1", prompt: "GCD(12, 18) = ?", options: ["6", "3", "36"], answer: 0, explanation: "Common divisors 1, 2, 3, 6." },
      { id: "mgcd-q2", prompt: "LCM(4, 6) = ?", options: ["12", "24", "2"], answer: 0, explanation: "First common multiple is 12." },
      { id: "mgcd-q3", prompt: "GCD(8, 20) = 4. LCM(8, 20) = ?", options: ["40", "160", "20"], answer: 0, explanation: "8 × 20 ÷ 4 = 40." },
      { id: "mgcd-q4", prompt: "GCD(35, 15) by Euclid?", options: ["5", "15", "3"], answer: 0, explanation: "(35, 15): 35 mod 15 = 5, so the pair becomes (15, 5); 15 mod 5 = 0, so the GCD is 5.", context: "Euclid’s algorithm finds the GCD of a and b by replacing the pair (a, b) with (b, a mod b) again and again, where a mod b is the remainder of a ÷ b. It stops when the remainder is 0." },
      { id: "mgcd-q5", prompt: "GCD(72, 90) = ?", options: ["18", "9", "6"], answer: 0, explanation: "The largest common divisor is 18." },
      { id: "mgcd-q6", prompt: "LCM of 84 and 126?", options: ["252", "42", "10584"], answer: 0, explanation: "2^2 × 3^2 × 7 = 252." },
      { id: "mgcd-q7", prompt: "GCD(1071, 462) = ?", options: ["21", "147", "7"], answer: 0, explanation: "Remainders 147, 21, 0." },
      { id: "mgcd-q8", prompt: "GCD 12, LCM 360, one number 72. Other number?", options: ["60", "30", "5"], answer: 0, explanation: "4320 ÷ 72 = 60." },
    ],
  },
];

checkTopics(mgcdTopics, mgcdQuestions);
