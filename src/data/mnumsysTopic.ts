import type { Topic } from "../types";
import { mnumsysQuestions } from "./mnumsys";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const mnumsysTopics: Topic[] = [
  {
    id: "mnumsys",
    title: "Number Systems and Place Value",
    summary: "What a number system is, base and symbols, place and face value, bits, nibbles and bytes, the largest n-digit value, and binary, octal, decimal and hexadecimal compared.",
    counts: { total: 9, foundational: 5, applied: 4, important: 4 },
    concepts: [
      {
        id: "m-ns-what",
        title: "What a number system is",
        summary: "A fixed set of symbols (digits). A digit’s value depends on the base and on its position.",
        demo: "m-ns-what",
        definition: {
          term: "Number system",
          text: "A number system is a method of representing numbers using a fixed set of symbols called digits. The value of a digit depends on two factors: (i) the base (radix) of the system and (ii) the position of the digit in the number.",
        },
        memory: [
          "Decimal uses the ten digits 0 to 9; binary uses only 0 and 1.",
          "A digit’s value depends on the base and on its position.",
          "In decimal 352 the digit 3 is worth 3 × 10^2 = 300.",
          "In octal (352)₈ the same 3 is worth 3 × 8^2 = 192.",
        ],
        syntax: "value of a digit = digit × base^position\n3 in (352)₁₀ → 3 × 10^2 = 300\n3 in (352)₈  → 3 × 8^2  = 192",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "The digit 3 in 352",
            headers: ["Number", "Base", "Position of 3", "Worth"],
            rows: [
              ["(352)₁₀", "10", "2", "3 × 10^2 = 300"],
              ["(352)₈", "8", "2", "3 × 8^2 = 192"],
            ],
            memory: "Same digit, same place, different base → different value.",
          },
        ],
        questionIds: ["mnumsys-f1"],
        searchTerms: ["number system", "digits", "symbols", "base", "position", "352"],
      },
      {
        id: "m-ns-base",
        title: "Base (radix) and symbols",
        summary: "The base is the number of symbols. The largest symbol is always base − 1.",
        demo: "m-ns-base",
        definition: {
          term: "Base (radix)",
          text: "The base (radix) is the number of different symbols a number system uses. The largest symbol is always base − 1 (for example, 7 in octal).",
        },
        memory: [
          "Binary (base 2): 0, 1.",
          "Octal (base 8): 0 to 7.",
          "Decimal (base 10): 0 to 9.",
          "Hexadecimal (base 16): 0 to 9 and A to F, where A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.",
        ],
        syntax: "number of symbols = base\nlargest symbol = base − 1",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "The four number systems",
            headers: ["System", "Base", "Symbols", "Largest symbol"],
            rows: [
              ["Binary", "2", "0, 1", "1"],
              ["Octal", "8", "0, 1, 2, 3, 4, 5, 6, 7", "7"],
              ["Decimal", "10", "0, 1, 2, 3, 4, 5, 6, 7, 8, 9", "9"],
              ["Hexadecimal", "16", "0 to 9, A, B, C, D, E, F", "F (15)"],
            ],
            memory: "Largest symbol = base − 1.",
          },
        ],
        questionIds: ["mnumsys-f2"],
        searchTerms: ["base", "radix", "symbols", "binary", "octal", "decimal", "hexadecimal", "a = 10", "f = 15"],
      },
      {
        id: "m-ns-place",
        title: "Place value and face value",
        summary: "Face value is the digit itself. Place value is the digit × the weight of its position.",
        demo: "m-ns-place",
        definition: {
          term: "Place value",
          text: "Place value is the value a digit gets because of its position in a number. Each position has a weight that is a power of the base; in decimal the weights from the right are 1, 10, 100 and 1000. The face value is simply the digit itself.",
        },
        memory: [
          "Face value = the digit itself.",
          "Place value = digit × weight of its position.",
          "Decimal weights from the right: 1, 10, 100, 1000.",
          "In 4725 the 7 is in the hundreds position: face value 7, place value 7 × 100 = 700.",
        ],
        syntax: "place value = face value × base^position\n7 in 4725 → 7 × 10^2 = 700",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Each digit of 4725",
            headers: ["Digit", "Weight", "Face value", "Place value"],
            rows: [
              ["4", "1000", "4", "4000"],
              ["7", "100", "7", "700"],
              ["2", "10", "2", "20"],
              ["5", "1", "5", "5"],
            ],
            memory: "Face value never changes; place value depends on the place.",
          },
        ],
        questionIds: ["mnumsys-f3"],
        searchTerms: ["place value", "face value", "weight", "4725", "hundreds"],
      },
      {
        id: "m-ns-bits",
        title: "Bit, nibble, byte, MSB and LSB",
        summary: "A bit is one binary digit; a nibble is 4 bits; a byte is 8 bits. The MSB is the leftmost bit, the LSB the rightmost.",
        demo: "m-ns-bits",
        definition: {
          term: "Bit, nibble, byte",
          text: "Bit: a single binary digit, 0 or 1. It is the smallest unit of data in a computer. Nibble: a group of 4 bits. Byte: a group of 8 bits.",
        },
        memory: [
          "Bit = 0 or 1, the smallest unit of data.",
          "Nibble = 4 bits, for example 1011.",
          "Byte = 8 bits, for example 10110010.",
          "MSB: leftmost bit, highest weight. In 10110010 the MSB is 1 (weight 2^7 = 128).",
          "LSB: rightmost bit, weight 2^0 = 1. In 10110010 the LSB is 0.",
        ],
        syntax: "byte  = 1011 0010\n        ↑         ↑\n       MSB       LSB\n   (2^7 = 128) (2^0 = 1)",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Units of binary data",
            headers: ["Unit", "Size", "Example"],
            rows: [
              ["Bit", "1 binary digit", "0 or 1"],
              ["Nibble", "4 bits", "1011"],
              ["Byte", "8 bits", "10110010"],
            ],
            memory: "1 byte = 2 nibbles = 8 bits.",
          },
        ],
        questionIds: ["mnumsys-f4"],
        searchTerms: ["bit", "nibble", "byte", "msb", "lsb", "most significant bit", "least significant bit", "10110010"],
      },
      {
        id: "m-ns-largest",
        title: "Largest value with n digits",
        summary: "n digits in base b give b^n patterns, from 0 to b^n − 1. The largest is all largest symbols.",
        demo: "m-ns-largest",
        definition: {
          term: "Largest n-digit value",
          text: "With n digits in base b there are b^n different patterns, running from 0 up to b^n − 1. So the largest value is b^n − 1, and it is written by putting the largest symbol (b − 1) in every place.",
        },
        memory: [
          "Number of patterns = b^n.",
          "Largest value = b^n − 1.",
          "Written with the largest symbol (b − 1) in every place.",
          "4 binary digits: 2^4 − 1 = 15, written 1111.",
          "3 decimal digits: 10^3 − 1 = 999.",
        ],
        syntax: "largest value = b^n − 1\n2^4 − 1 = 15 → 1111\n10^3 − 1 = 999",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "b^n − 1 examples",
            headers: ["Digits", "Base", "b^n − 1", "Written"],
            rows: [
              ["4 binary", "2", "2^4 − 1 = 15", "1111"],
              ["3 decimal", "10", "10^3 − 1 = 999", "999"],
            ],
            memory: "All places hold the largest symbol.",
          },
        ],
        questionIds: ["mnumsys-f5"],
        searchTerms: ["largest value", "b^n - 1", "n digits", "1111", "999", "patterns"],
      },
      {
        id: "m-ns-components",
        title: "Components of a number system",
        summary: "Symbols, base, place value and representation. The string “25” has no fixed value until the base is known.",
        demo: "m-ns-components",
        definition: {
          term: "Four components",
          text: "A number system is a way of representing numbers using a set of symbols (digits), where the value of each digit depends on the base and on its position. So the string “25” has no fixed value until we know which system it belongs to.",
        },
        memory: [
          "Symbols: the set of digits allowed; “25” cannot be written in binary.",
          "Base (radix): the number of symbols, which also fixes the weights.",
          "Place value: each position has weight base^position; in (25)₈ the 2 is worth 2 × 8 = 16.",
          "Representation: decimal 25 is 11001 in binary, 31 in octal and 19 in hexadecimal.",
          "“25” means 25, 21 or 37 depending on the base.",
        ],
        syntax: "(25)₁₀ = 2 × 10 + 5 = 25\n(25)₈  = 2 × 8 + 5  = 21\n(25)₁₆ = 2 × 16 + 5 = 37",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Value of the same string “25” in different bases",
            headers: ["Written as", "Calculation", "Decimal value"],
            rows: [
              ["(25)₁₀", "2 × 10 + 5", "25"],
              ["(25)₈", "2 × 8 + 5", "21"],
              ["(25)₁₆", "2 × 16 + 5", "37"],
            ],
            memory: "Always state the base.",
          },
        ],
        questionIds: ["mnumsys-a1"],
        searchTerms: ["components", "symbols", "representation", "25", "11001", "31", "19"],
      },
      {
        id: "m-ns-same",
        title: "Same digits in different bases",
        summary: "value = sum of (digit × base^position). The same digits give different values in different bases.",
        demo: "m-ns-same",
        definition: {
          term: "Positional value",
          text: "In any positional number system, value = sum of (digit × base^position), with positions counted 0, 1, 2 from the right.",
        },
        memory: [
          "Positions are counted 0, 1, 2 from the right.",
          "101 = 1 × b^2 + 0 × b^1 + 1 × b^0 = b^2 + 1.",
          "(101)₂ = 5, (101)₈ = 65, (101)₁₀ = 101, (101)₁₆ = 257.",
          "The base sets the place values, so write the base as a subscript.",
        ],
        syntax: "value = Σ digit × base^position\n(101)_b = b^2 + 1",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "101 in four bases",
            headers: ["Base", "Weights (b^2, b^1, b^0)", "Calculation", "Decimal value"],
            rows: [
              ["2", "4, 2, 1", "1 × 4 + 0 × 2 + 1 × 1", "5"],
              ["8", "64, 8, 1", "1 × 64 + 0 × 8 + 1 × 1", "65"],
              ["10", "100, 10, 1", "1 × 100 + 0 × 10 + 1 × 1", "101"],
              ["16", "256, 16, 1", "1 × 256 + 0 × 16 + 1 × 1", "257"],
            ],
            memory: "Same digits, bigger base, bigger value.",
          },
        ],
        questionIds: ["mnumsys-a2"],
        searchTerms: ["same digits", "101", "positional", "weights", "subscript"],
      },
      {
        id: "m-ns-compare",
        title: "Comparing binary, octal, decimal and hexadecimal",
        summary: "All are positional; the base decides how many symbols there are and how fast place values grow. Larger bases need fewer digits.",
        demo: "m-ns-compare",
        definition: {
          term: "The four systems",
          text: "All four are positional number systems: each digit is multiplied by a power of the base. They differ in the base, which decides how many symbols are used and how fast the place values grow. Computers work in binary, while octal and hexadecimal are short forms of binary for humans.",
        },
        memory: [
          "Weight of the 3rd position from the right = base^2: 4, 64, 100, 256.",
          "Decimal 100 = 1100100 (binary) = 144 (octal) = 64 (hexadecimal).",
          "The larger the base, the fewer digits are needed: 7 binary digits vs 2 hex digits for 100.",
        ],
        syntax: "100 = (1100100)₂ = (144)₈ = (100)₁₀ = (64)₁₆",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "The four number systems compared",
            headers: ["Feature", "Binary", "Octal", "Decimal", "Hexadecimal"],
            rows: [
              ["Base", "2", "8", "10", "16"],
              ["Symbols", "0, 1", "0 to 7", "0 to 9", "0 to 9, A to F"],
              ["Weight of 3rd position (base^2)", "4", "64", "100", "256"],
              ["Common use", "Computer hardware and memory", "Unix file permissions", "Everyday counting and money", "Memory addresses and colour codes"],
            ],
            memory: "Bigger base, fewer digits.",
          },
        ],
        questionIds: ["mnumsys-a3"],
        searchTerms: ["compare", "binary", "octal", "decimal", "hexadecimal", "100", "1100100", "144", "64"],
      },
      {
        id: "m-ns-binary",
        title: "The binary number system in full",
        summary: "Base 2, symbols 0 and 1. Weights double to the left; adding a 0 on the right doubles the value.",
        demo: "m-ns-binary",
        definition: {
          term: "Binary",
          text: "The binary number system is the base-2 system used inside every computer. Because it has only two symbols, it matches two-state hardware such as a switch that is either off or on. The value of a binary number is found by adding the place values (powers of 2) of the bits that are 1.",
        },
        memory: [
          "Base 2, symbols 0 and 1; each binary digit is a bit.",
          "Weights from the right: 1, 2, 4, 8, 16, 32 …",
          "Adding a 0 at the right end doubles the value: 101 = 5, 1010 = 10.",
          "1101 = 13, 10011 = 19, 111001 = 57.",
          "Used in digital electronics, logic gates, machine language, data storage and data communication.",
        ],
        syntax: "value = sum of the weights of the 1 bits\n10011 = 16 + 0 + 0 + 2 + 1 = 19",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Bits, powers and weights of 1101",
            headers: ["Position", "Bit", "Power", "Weight", "Bit × Weight"],
            rows: [
              ["3", "1", "2^3", "8", "8"],
              ["2", "1", "2^2", "4", "4"],
              ["1", "0", "2^1", "2", "0"],
              ["0", "1", "2^0", "1", "1"],
            ],
            memory: "1101 = 8 + 4 + 0 + 1 = 13.",
          },
        ],
        questionIds: ["mnumsys-a4"],
        searchTerms: ["binary", "base 2", "bit", "weights", "doubles", "1101", "10011", "111001", "applications"],
      },
    ],
    revision: [
      { label: "Number system", text: "A fixed set of symbols (digits); a digit’s value depends on the base and its position.", conceptId: "m-ns-what" },
      { label: "Base", text: "The number of symbols; the largest symbol is base − 1.", conceptId: "m-ns-base" },
      { label: "Place value", text: "Digit × weight of its position: the 7 in 4725 is worth 700 (face value 7).", conceptId: "m-ns-place" },
      { label: "Bit / nibble / byte", text: "1 bit, 4 bits, 8 bits. MSB = leftmost (highest weight), LSB = rightmost (weight 1).", conceptId: "m-ns-bits" },
      { label: "Largest value", text: "b^n − 1: 4 binary digits → 15 (1111); 3 decimal digits → 999.", conceptId: "m-ns-largest" },
      { label: "“25”", text: "(25)₁₀ = 25, (25)₈ = 21, (25)₁₆ = 37: the base must always be stated.", conceptId: "m-ns-components" },
      { label: "101", text: "(101)₂ = 5, (101)₈ = 65, (101)₁₀ = 101, (101)₁₆ = 257.", conceptId: "m-ns-same" },
      { label: "100 four ways", text: "1100100, 144, 100, 64: bigger base, fewer digits.", conceptId: "m-ns-compare" },
      { label: "Binary", text: "Adding a 0 on the right doubles the value. 10011 = 19, 111001 = 57.", conceptId: "m-ns-binary" },
    ],
    quickCheck: [
      { id: "mnumsys-q1", prompt: "What is (25)₈ in decimal?", options: ["25", "21", "37"], answer: 1, explanation: "2 × 8 + 5 = 21." },
      { id: "mnumsys-q2", prompt: "The largest symbol in octal is…", options: ["8", "7", "F"], answer: 1, explanation: "The largest symbol is always base − 1." },
      { id: "mnumsys-q3", prompt: "Place value of 7 in 4725?", options: ["7", "70", "700"], answer: 2, explanation: "7 × 100 = 700." },
      { id: "mnumsys-q4", prompt: "A nibble is…", options: ["4 bits", "8 bits", "1 bit"], answer: 0, explanation: "Nibble: a group of 4 bits." },
      { id: "mnumsys-q5", prompt: "Largest value with 4 binary digits?", options: ["16", "15", "4"], answer: 1, explanation: "2^4 − 1 = 15, written 1111." },
      { id: "mnumsys-q6", prompt: "What is (101)₁₆ in decimal?", options: ["257", "65", "5"], answer: 0, explanation: "1 × 256 + 0 × 16 + 1 × 1 = 257." },
      { id: "mnumsys-q7", prompt: "Binary 111001 in decimal?", options: ["57", "56", "41"], answer: 0, explanation: "32 + 16 + 8 + 0 + 0 + 1 = 57." },
      { id: "mnumsys-q8", prompt: "Adding a 0 at the right end of a binary number…", options: ["doubles the value", "adds 1", "halves the value"], answer: 0, explanation: "Every bit moves one place left, so the value doubles: 101 = 5, 1010 = 10." },
    ],
  },
];

checkTopics(mnumsysTopics, mnumsysQuestions);
