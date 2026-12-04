import type { Topic } from "../types";
import { qhcfQuestions } from "./qhcf";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const qhcfTopics: Topic[] = [
  {
    id: "qhcf",
    title: "HCF and LCM",
    summary: "One idea behind every question: write each number as prime powers; the HCF takes the lowest power of each prime, the LCM the highest. HCF × LCM = a × b, bells, tiles and ribbons, fractions and decimals, common multiples, and the largest number that leaves the same remainder.",
    counts: { total: 10, foundational: 2, applied: 8, important: 5 },
    concepts: [
      {
        id: "q-hc-prime",
        title: "HCF and LCM by prime factorisation",
        summary: "The HCF takes the lowest power of each common prime; the LCM takes the highest power of every prime that appears.",
        demo: "q-hc-prime",
        definition: {
          term: "HCF and LCM",
          text: "Using prime factorisation, the HCF takes the lowest power of each common prime, and the LCM takes the highest power of every prime that appears. The LCM is the smallest number that both numbers divide exactly.",
        },
        memory: ["18 = 2 × 3², 24 = 2³ × 3 → LCM = 2³ × 3² = 72.", "84 = 2² × 3 × 7, 120 = 2³ × 3 × 5.", "HCF = 2² × 3 = 12; LCM = 2³ × 3 × 5 × 7 = 840."],
        syntax: "HCF → lowest power of each common prime\nLCM → highest power of every prime that appears",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "One idea, seven questions",
            headers: ["Concept", "Lowest power (HCF) or highest power (LCM)?", "Example"],
            rows: [
              ["HCF and LCM by prime factorisation", "Both: lowest → HCF, highest → LCM", "84, 120 → 12 and 840"],
              ["HCF × LCM = product", "Both: each prime's lower power to the HCF, higher to the LCM, nothing lost", "60 × 72 = 12 × 360 = 4320"],
              ["Bells ringing together", "Highest: the time must be a multiple of every interval", "15, 20, 24 → 2³ × 3 × 5 = 120 min"],
              ["Tiles and ribbons", "Lowest: the piece must go into every length", "360, 480 → 2³ × 3 × 5 = 120 cm"],
              ["Fractions and decimals", "HCF on top, LCM below (and the opposite for the LCM)", "2/9, 4/15, 8/21 → 2/315 and 8/3"],
              ["Common multiples vs product", "Highest, not added: a × b adds the powers of a shared prime", "4 × 6 = 2³ × 3 = 24, LCM = 2² × 3 = 12"],
              ["Same remainder", "Lowest, after taking the remainder off", "240 = 2⁴ × 3 × 5, 1024 = 2¹⁰ → 16"],
            ],
            memory: "Factorise each number. Must go INTO all of them → lowest powers (HCF). Must be a multiple OF all of them → highest powers (LCM).",
          },
          {
            title: "Lowest vs highest powers: 84 and 120",
            headers: ["Prime", "84", "120", "HCF (lowest)", "LCM (highest)"],
            rows: [
              ["2", "2²", "2³", "2²", "2³"],
              ["3", "3", "3", "3", "3"],
              ["5", "—", "5", "—", "5"],
              ["7", "7", "—", "—", "7"],
              ["Result", "", "", "12", "840"],
            ],
            memory: "HCF: common primes only, lowest power. LCM: every prime, highest power.",
          },
        ],
        questionIds: ["qhcf-f1", "qhcf-a5"],
        searchTerms: ["hcf", "lcm", "prime factorisation", "lowest power", "highest power", "18", "24", "72", "84", "120", "840"],
      },
      {
        id: "q-hc-product",
        title: "HCF × LCM = product",
        summary: "For each prime, one number has the lower power and the other the higher. The HCF gets the lower, the LCM the higher, so nothing is lost: a × b = HCF × LCM. Use it to check an answer or to find the other number.",
        demo: "q-hc-product",
        definition: {
          term: "HCF × LCM = a × b",
          text: "For any two positive integers, the product of the numbers equals the product of their HCF and LCM: a × b = HCF × LCM. For each prime, the lowest power goes to the HCF and the highest to the LCM, so together they use exactly the powers in a × b.",
        },
        memory: ["60 = 2² × 3 × 5, 72 = 2³ × 3²: 2² goes to the HCF, 2³ to the LCM.", "12 × 840 = 10,080 = 84 × 120.", "HCF 12, LCM 360, one number 60.", "60 × b = 12 × 360 = 4320 → b = 72."],
        syntax: "a × b = HCF × LCM\nb = (HCF × LCM) / a",
        syntaxLabel: FORMULA,
        questionIds: ["qhcf-a8"],
        alsoShowQuestionIds: ["qhcf-a5"],
        searchTerms: ["hcf × lcm", "product", "other number", "4320", "72", "10,080"],
      },
      {
        id: "q-hc-bells",
        title: "LCM word problems: bells",
        summary: "Things that repeat meet again after a common multiple of their intervals. The first meeting is the LCM: the highest power of each prime, so every interval fits into it.",
        demo: "q-hc-bells",
        definition: {
          term: "Bells ringing together",
          text: "The bells ring together again after a time that is a multiple of all three intervals. The first such time is the LCM of the intervals.",
        },
        memory: ["15 = 3 × 5, 20 = 2² × 5, 24 = 2³ × 3.", "LCM = 2³ × 3 × 5 = 120 minutes = 2 hours.", "9:00 a.m. + 2 hours = 11:00 a.m."],
        syntax: "1. factorise each interval\n2. LCM = highest power of every prime\n3. add the LCM to the start time",
        syntaxLabel: METHOD,
        questionIds: ["qhcf-a1"],
        searchTerms: ["bells", "ring together", "15, 20, 24", "120 minutes", "11:00"],
      },
      {
        id: "q-hc-tiles",
        title: "HCF word problems: tiles and ribbons",
        summary: "The largest equal piece or tile must go into every length exactly, so it can only use the lowest power of each prime: the HCF of the lengths.",
        demo: "q-hc-tiles",
        definition: {
          term: "Largest equal piece",
          text: "The largest square tile that fits both sides exactly must divide both lengths, so its side is the HCF of the two lengths. In the same way, the greatest equal piece length for ribbons is the HCF of their lengths.",
        },
        memory: ["360 = 2³ × 3² × 5, 480 = 2⁵ × 3 × 5.", "HCF = 2³ × 3 × 5 = 120 cm.", "3 × 4 = 12 tiles.", "Ribbons 0.6, 1.5, 2.4 m → 0.3 m pieces."],
        syntax: "largest tile side = HCF(length, width)\nnumber of tiles = (length / side) × (width / side)",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "HCF or LCM?",
            headers: ["The question asks for…", "Use", "Bank example"],
            rows: [
              ["The largest piece that divides every length", "HCF", "Tile 120 cm; ribbon 0.3 m"],
              ["The first time repeating events meet", "LCM", "Bells at 11:00 a.m."],
              ["The shortest length every length divides", "LCM", "Ribbons: 12 m"],
            ],
            memory: "Largest piece → HCF (lowest powers). First meeting or shortest common length → LCM (highest powers).",
          },
        ],
        questionIds: ["qhcf-a6"],
        alsoShowQuestionIds: ["qhcf-a2"],
        searchTerms: ["tiles", "floor", "360", "480", "120 cm", "12 tiles", "ribbons", "largest square"],
      },
      {
        id: "q-hc-fractions",
        title: "HCF and LCM of fractions and decimals",
        summary: "The same two rules run on the tops and the bottoms. HCF = HCF of numerators ÷ LCM of denominators; LCM = LCM of numerators ÷ HCF of denominators. Write decimals as fractions in lowest terms first.",
        demo: "q-hc-fractions",
        definition: {
          term: "Fractions",
          text: "HCF of fractions = HCF of numerators ÷ LCM of denominators. LCM of fractions = LCM of numerators ÷ HCF of denominators. The fractions must be in their lowest terms first.",
        },
        memory: ["2/9, 4/15, 8/21 → HCF = 2/315, LCM = 8/3.", "0.6 = 3/5, 1.5 = 3/2, 2.4 = 12/5.", "HCF = 3/10 = 0.3 m; LCM = 12/1 = 12 m."],
        syntax: "HCF of fractions = HCF(numerators) / LCM(denominators)\nLCM of fractions = LCM(numerators) / HCF(denominators)",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Fraction HCF vs LCM",
            headers: ["", "Numerators", "Denominators", "2/9, 4/15, 8/21"],
            rows: [
              ["HCF", "HCF", "LCM", "2 / 315"],
              ["LCM", "LCM", "HCF", "8 / 3"],
            ],
            memory: "The denominator always takes the opposite operation.",
          },
        ],
        questionIds: ["qhcf-f2", "qhcf-a2", "qhcf-a3"],
        searchTerms: ["fractions", "decimals", "numerators", "denominators", "2/9", "4/15", "8/21", "2/315", "8/3", "0.3", "ribbons"],
      },
      {
        id: "q-hc-common",
        title: "Common multiples vs product",
        summary: "The LCM takes the highest power of each prime, but a × b adds the powers, so a shared prime is counted twice. A common multiple must be a multiple of LCM(a, b), not necessarily of a × b. They are equal only when a and b are co-prime.",
        demo: "q-hc-common",
        definition: {
          term: "Common multiples",
          text: "A number that is a multiple of both a and b must be a multiple of LCM(a, b), but not necessarily of the product a × b. The product is the LCM only when a and b are co-prime.",
        },
        memory: ["4 = 2², 6 = 2 × 3: they share 2, not co-prime.", "LCM takes 2² × 3 = 12; 4 × 6 adds to 2³ × 3 = 24.", "LCM(4, 6) = 12, not 24.", "12 is a multiple of 4 and 6 but not of 24."],
        syntax: "common multiples of a and b = multiples of LCM(a, b)\nLCM = a × b only when HCF(a, b) = 1",
        syntaxLabel: METHOD,
        questionIds: ["qhcf-a4"],
        searchTerms: ["common multiple", "product", "4 and 6", "24", "12", "co-prime", "counter-example", "Riya"],
      },
      {
        id: "q-hc-remainder",
        title: "Largest number leaving the same remainder",
        summary: "If a number leaves remainder r in each case, it divides (number − r) exactly. So take the remainder off first, then the HCF (lowest powers) of the reduced numbers.",
        demo: "q-hc-remainder",
        definition: {
          term: "Same remainder",
          text: "If a number leaves remainder 5 when it divides both numbers, then it divides (number − 5) exactly. So the answer is the HCF of the reduced numbers.",
        },
        memory: ["245 − 5 = 240; 1029 − 5 = 1024.", "240 = 2⁴ × 3 × 5; 1024 = 2¹⁰ → HCF = 16.", "245 = 16 × 15 + 5; 1029 = 16 × 64 + 5."],
        syntax: "largest divisor leaving remainder r = HCF(a − r, b − r)",
        syntaxLabel: FORMULA,
        questionIds: ["qhcf-a7"],
        searchTerms: ["remainder", "same remainder", "245", "1029", "240", "1024", "16"],
      },
    ],
    revision: [
      { label: "Powers", text: "HCF: lowest power of common primes. LCM: highest power of every prime. 84, 120 → 12, 840.", conceptId: "q-hc-prime" },
      { label: "18 and 24", text: "LCM = 2³ × 3² = 72.", conceptId: "q-hc-prime" },
      { label: "Product", text: "a × b = HCF × LCM. 60 × b = 12 × 360 → b = 72.", conceptId: "q-hc-product" },
      { label: "Bells", text: "LCM(15, 20, 24) = 120 min → 11:00 a.m.", conceptId: "q-hc-bells" },
      { label: "Tiles", text: "HCF(360, 480) = 120 cm → 3 × 4 = 12 tiles.", conceptId: "q-hc-tiles" },
      { label: "Fractions", text: "HCF = HCF(num) / LCM(den); LCM = LCM(num) / HCF(den). 2/315 and 8/3.", conceptId: "q-hc-fractions" },
      { label: "Ribbons", text: "3/5, 3/2, 12/5 → 0.3 m pieces, 12 m common length.", conceptId: "q-hc-fractions" },
      { label: "4 and 6", text: "Common multiples are multiples of LCM 12, not of 24.", conceptId: "q-hc-common" },
      { label: "Remainder 5", text: "HCF(245 − 5, 1029 − 5) = HCF(240, 1024) = 16.", conceptId: "q-hc-remainder" },
    ],
    quickCheck: [
      { id: "qhcf-q1", prompt: "Smallest number that both 18 and 24 divide exactly?", options: ["72", "6", "432"], answer: 0, explanation: "LCM = 2³ × 3² = 72." },
      { id: "qhcf-q2", prompt: "The HCF takes, for each common prime, the…", options: ["lowest power", "highest power", "sum of powers"], answer: 0, explanation: "84, 120: HCF = 2² × 3 = 12." },
      { id: "qhcf-q3", prompt: "HCF 12, LCM 360, one number 60. The other?", options: ["72", "30", "6"], answer: 0, explanation: "60 × b = 4320 → b = 72." },
      { id: "qhcf-q4", prompt: "Bells every 15, 20, 24 min ring together at 9:00 a.m. Next time?", options: ["11:00 a.m.", "10:00 a.m.", "3:00 p.m."], answer: 0, explanation: "LCM = 120 minutes." },
      { id: "qhcf-q5", prompt: "Largest square tile for a 360 × 480 cm floor?", options: ["120 cm", "60 cm", "240 cm"], answer: 0, explanation: "HCF(360, 480) = 120." },
      { id: "qhcf-q6", prompt: "HCF of fractions = HCF of numerators ÷ …", options: ["LCM of denominators", "HCF of denominators", "product of denominators"], answer: 0, explanation: "The denominator takes the opposite operation." },
      { id: "qhcf-q7", prompt: "Every common multiple of 4 and 6 is a multiple of…", options: ["12", "24", "10"], answer: 0, explanation: "LCM(4, 6) = 12; 12 is not a multiple of 24." },
      { id: "qhcf-q8", prompt: "Largest number dividing 245 and 1029 with remainder 5?", options: ["16", "5", "8"], answer: 0, explanation: "HCF(240, 1024) = 16." },
    ],
  },
];

checkTopics(qhcfTopics, qhcfQuestions);
