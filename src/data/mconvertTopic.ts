import type { Topic } from "../types";
import { mconvertQuestions } from "./mconvert";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const mconvertTopics: Topic[] = [
  {
    id: "mconvert",
    title: "Binary, Octal and Hexadecimal Conversion",
    summary: "Where octal and hexadecimal are used, and how to convert between binary, octal, decimal and hexadecimal: weights, repeated division, grouping bits, and fractions.",
    counts: { total: 11, foundational: 3, applied: 8, important: 5 },
    concepts: [
      {
        id: "m-cv-octal",
        title: "Applications of octal",
        summary: "Unix file permissions (chmod 755) and a short form of binary: one octal digit is exactly 3 bits.",
        demo: "m-cv-octal",
        definition: {
          term: "Octal in use",
          text: "Unix and Linux file permissions: the read, write and execute permissions of owner, group and others are written as octal digits. Short form of binary: one octal digit stands for exactly 3 bits, so long binary numbers can be written compactly.",
        },
        memory: [
          "chmod 755: 7 = 111 (read, write, execute) for the owner.",
          "5 = 101 (read, execute) for group and others.",
          "One octal digit = exactly 3 bits.",
          "Binary 110 101 = (65)₈.",
        ],
        syntax: "chmod 755\n7 → 111 → r w x (owner)\n5 → 101 → r - x (group)\n5 → 101 → r - x (others)",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "chmod 755",
            headers: ["Who", "Octal digit", "Bits (r w x)", "Permissions"],
            rows: [
              ["Owner", "7", "111", "read, write, execute"],
              ["Group", "5", "101", "read, execute"],
              ["Others", "5", "101", "read, execute"],
            ],
            memory: "r = 4, w = 2, x = 1 in each 3-bit group.",
          },
        ],
        questionIds: ["mconvert-f1"],
        searchTerms: ["octal", "chmod", "755", "file permissions", "unix", "linux", "3 bits"],
      },
      {
        id: "m-cv-hex",
        title: "Applications of hexadecimal",
        summary: "Memory addresses (0x7FFF) and web colour codes (#FF0000): one hex digit is exactly 4 bits.",
        demo: "m-cv-hex",
        definition: {
          term: "Hexadecimal in use",
          text: "Memory addresses: programmers and debuggers show memory addresses in hexadecimal, for example 0x7FFF, because one hex digit stands for exactly 4 bits and long addresses become short. Colour codes in web pages: a colour such as #FF0000 gives the red, green and blue amounts as two hex digits each.",
        },
        memory: [
          "Memory addresses: 0x7FFF.",
          "One hex digit = exactly 4 bits, so long addresses become short.",
          "#FF0000: FF = 255 (full red), 00 = no green, 00 = no blue → pure red.",
        ],
        syntax: "#RRGGBB\n#FF0000 → R = FF = 255, G = 00 = 0, B = 00 = 0 → pure red",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "#FF0000",
            headers: ["Part", "Hex", "Decimal", "Meaning"],
            rows: [
              ["Red", "FF", "255", "full red"],
              ["Green", "00", "0", "no green"],
              ["Blue", "00", "0", "no blue"],
            ],
            memory: "Two hex digits per colour.",
          },
        ],
        questionIds: ["mconvert-f2"],
        searchTerms: ["hexadecimal", "memory address", "0x7fff", "colour code", "#ff0000", "4 bits"],
      },
      {
        id: "m-cv-hexbits",
        title: "Hex digits 8 to F in binary",
        summary: "Each hex digit is always exactly 4 bits: 8 = 1000 up to F = 1111.",
        demo: "m-cv-hexbits",
        definition: {
          term: "Hex digit → 4 bits",
          text: "Each hex digit is always replaced by exactly 4 bits. Example: (9C)₁₆ = 1001 1100.",
        },
        memory: ["8 = 1000, 9 = 1001", "A (10) = 1010, B (11) = 1011", "C (12) = 1100, D (13) = 1101", "E (14) = 1110, F (15) = 1111"],
        syntax: "hex digit → 8 4 2 1 bits\nC = 12 = 8 + 4 → 1100",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Hex digits 8 to F",
            headers: ["Hex", "Value", "4 bits"],
            rows: [
              ["8", "8", "1000"],
              ["9", "9", "1001"],
              ["A", "10", "1010"],
              ["B", "11", "1011"],
              ["C", "12", "1100"],
              ["D", "13", "1101"],
              ["E", "14", "1110"],
              ["F", "15", "1111"],
            ],
            memory: "The 4-bit weights are 8, 4, 2, 1.",
          },
        ],
        questionIds: ["mconvert-f3"],
        searchTerms: ["hex digits", "4 bits", "1010", "1111", "9c"],
      },
      {
        id: "m-cv-b2d",
        title: "Binary to decimal with weights",
        summary: "Multiply each bit by its power of 2 and add. Positions count from 0 at the right.",
        demo: "m-cv-b2d",
        definition: {
          term: "Binary → decimal",
          text: "To convert binary to decimal, multiply each bit by its place value (a power of 2) and add the results. Positions are counted from 0 at the rightmost bit.",
        },
        memory: ["Weights from the right: 1, 2, 4, 8, 16, 32.", "Multiply each bit by its weight, then add.", "101011 = 32 + 0 + 8 + 0 + 2 + 1 = 43.", "Python: int(“101011”, 2) gives 43."],
        syntax: "decimal = Σ bit × 2^position\n101011 = 32 + 0 + 8 + 0 + 2 + 1 = 43",
        syntaxLabel: FORMULA,
        questionIds: ["mconvert-a1"],
        searchTerms: ["binary to decimal", "weights", "101011", "43", "int(\"101011\", 2)"],
      },
      {
        id: "m-cv-d2b",
        title: "Decimal to binary by repeated division",
        summary: "Divide by 2 until the quotient is 0; read the remainders bottom to top.",
        demo: "m-cv-d2b",
        definition: {
          term: "Repeated division",
          text: "To convert a decimal number to binary, divide it by 2 again and again and note the remainders. The remainders read from bottom to top give the binary number, because each remainder is the next bit from the LSB upwards.",
        },
        memory: ["Divide by 2; write the quotient and the remainder.", "Repeat until the quotient is 0.", "Read the remainders from the last one to the first.", "156 → 10011100; bin(156) gives ‘0b10011100’."],
        syntax: "n ÷ 2 → quotient, remainder (bit)\nrepeat until quotient = 0\nbinary = remainders bottom to top",
        syntaxLabel: METHOD,
        questionIds: ["mconvert-a2"],
        searchTerms: ["decimal to binary", "repeated division", "remainder", "156", "10011100", "bin()"],
      },
      {
        id: "m-cv-octhex",
        title: "Octal and hex to decimal and binary",
        summary: "Multiply by powers of 8 or 16 for decimal; expand each digit into 3 or 4 bits for binary.",
        demo: "m-cv-octhex",
        definition: {
          term: "Octal / hex → decimal and binary",
          text: "Octal is base 8, so each position has weight 8^0 = 1, 8^1 = 8, 8^2 = 64 from the right; each octal digit is replaced by its 3-bit group, because 8 = 2^3. Hexadecimal is base 16, with weights 16^0 = 1, 16^1 = 16, 16^2 = 256; each hex digit is replaced by its 4-bit group, because 16 = 2^4.",
        },
        memory: ["(725)₈ = 448 + 16 + 5 = 469 = 111010101.", "(3B7)₁₆ = 768 + 176 + 7 = 951 = 1110110111.", "B = 11.", "Drop leading zeros after expanding hex digits."],
        syntax: "octal digit → 3 bits (8 = 2^3)\nhex digit → 4 bits (16 = 2^4)",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Octal vs hex conversion",
            headers: ["", "(725)₈", "(3B7)₁₆"],
            rows: [
              ["Weights", "64, 8, 1", "256, 16, 1"],
              ["Decimal", "448 + 16 + 5 = 469", "768 + 176 + 7 = 951"],
              ["Bits per digit", "3", "4"],
              ["Binary", "111 010 101", "0011 1011 0111 → 1110110111"],
            ],
            memory: "3 bits per octal digit, 4 bits per hex digit.",
          },
        ],
        questionIds: ["mconvert-a3", "mconvert-a4"],
        searchTerms: ["octal to decimal", "hex to decimal", "725", "3b7", "469", "951"],
      },
      {
        id: "m-cv-group",
        title: "Binary to octal and hex by grouping",
        summary: "Group bits in threes (octal) or fours (hex) from the right, adding leading zeros. Octal ↔ hex goes through binary.",
        demo: "m-cv-group",
        definition: {
          term: "Grouping method",
          text: "One octal digit equals 3 bits and one hexadecimal digit equals 4 bits. So binary can be converted directly by grouping bits from the right and replacing each group with one digit. No division is needed.",
        },
        memory: [
          "Groups of 3 from the right for octal; groups of 4 for hex.",
          "Add leading zeros to fill the last group.",
          "1101011010 = (1532)₈ = (35A)₁₆ = 858.",
          "Octal ↔ hex: expand to bits, then regroup: (1750)₈ → 001 111 101 000 → 0011 1110 1000 → (3E8)₁₆.",
          "Hex is more compact: a 32-bit value needs up to 11 octal digits but only 8 hex digits.",
        ],
        syntax: "binary → groups of 3 from the right → octal\nbinary → groups of 4 from the right → hex",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Octal vs hexadecimal",
            headers: ["", "Octal", "Hexadecimal"],
            rows: [
              ["Bits per digit", "3 (8 = 2^3)", "4 (16 = 2^4)"],
              ["1000 written as", "1750 (4 digits)", "3E8 (3 digits)"],
              ["32-bit value", "Up to 11 digits", "8 digits"],
            ],
            memory: "Hex is more compact, so memory addresses are written in hex.",
          },
        ],
        questionIds: ["mconvert-a5", "mconvert-a8"],
        searchTerms: ["grouping", "binary to octal", "binary to hex", "1101011010", "1532", "35a", "1750", "3e8"],
      },
      {
        id: "m-cv-frac",
        title: "Fractions: decimal to binary and back",
        summary: "Integer part by repeated division; fraction part by repeated multiplication by 2. Bits after the point weigh 0.5, 0.25, 0.125 …",
        demo: "m-cv-frac",
        definition: {
          term: "Binary fractions",
          text: "A decimal number with a fraction is converted in two parts. The integer part uses repeated division by 2 (remainders read bottom to top). The fraction part uses repeated multiplication by 2 (integer parts read top to bottom). Bits to the right of the point have weights 2^-1 = 0.5, 2^-2 = 0.25, 2^-3 = 0.125 and so on.",
        },
        memory: [
          "13 → 1101 by division; 0.375 → .011 by multiplication.",
          "(13.375)₁₀ = (1101.011)₂.",
          "Stop multiplying when the fraction becomes 0.",
          "(10110.101)₂ = 22 + 0.625 = 22.625.",
        ],
        syntax: "integer part: ÷ 2, remainders bottom to top\nfraction part: × 2, integer parts top to bottom",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "Integer part vs fraction part",
            headers: ["", "Integer part", "Fraction part"],
            rows: [
              ["Operation", "Repeated division by 2", "Repeated multiplication by 2"],
              ["Bit is", "The remainder", "The integer part (0 or 1)"],
              ["Read", "Bottom to top", "Top to bottom"],
              ["Weights", "1, 2, 4, 8 …", "0.5, 0.25, 0.125 …"],
            ],
            memory: "Divide left of the point, multiply right of it.",
          },
        ],
        questionIds: ["mconvert-a6", "mconvert-a7"],
        searchTerms: ["fraction", "binary point", "13.375", "1101.011", "10110.101", "22.625"],
      },
    ],
    revision: [
      { label: "Octal use", text: "chmod 755: 7 = 111 (rwx), 5 = 101 (r-x). One octal digit = 3 bits.", conceptId: "m-cv-octal" },
      { label: "Hex use", text: "Memory addresses (0x7FFF) and colours (#FF0000 = pure red). One hex digit = 4 bits.", conceptId: "m-cv-hex" },
      { label: "8 to F", text: "8 = 1000 … C = 1100 … F = 1111. (9C)₁₆ = 1001 1100.", conceptId: "m-cv-hexbits" },
      { label: "Binary → decimal", text: "Add the weights of the 1 bits: 101011 = 43.", conceptId: "m-cv-b2d" },
      { label: "Decimal → binary", text: "Divide by 2, read remainders bottom to top: 156 = 10011100.", conceptId: "m-cv-d2b" },
      { label: "Octal / hex", text: "(725)₈ = 469 = 111010101; (3B7)₁₆ = 951 = 1110110111.", conceptId: "m-cv-octhex" },
      { label: "Grouping", text: "1101011010: threes → 1532 (octal), fours → 35A (hex).", conceptId: "m-cv-group" },
      { label: "Fractions", text: "13.375 = 1101.011; 10110.101 = 22.625.", conceptId: "m-cv-frac" },
    ],
    quickCheck: [
      { id: "mconvert-q1", prompt: "In chmod 755, what does 5 give to group?", options: ["read, execute", "read, write", "write only"], answer: 0, explanation: "5 = 101 = 4 + 1, so group gets r (4) and x (1): read and execute.", context: "On Linux, chmod sets who may read (r), write (w) or execute (x) a file. Each octal digit is 3 bits: r = 4, w = 2, x = 1. In chmod 755 the digits are for owner, group and others." },
      { id: "mconvert-q2", prompt: "Hex B in 4 bits?", options: ["1011", "1101", "1010"], answer: 0, explanation: "B (11) = 1011." },
      { id: "mconvert-q3", prompt: "Binary 101011 in decimal?", options: ["43", "53", "41"], answer: 0, explanation: "32 + 0 + 8 + 0 + 2 + 1 = 43." },
      { id: "mconvert-q4", prompt: "156 in binary?", options: ["10011100", "11001100", "10011000"], answer: 0, explanation: "Remainders read bottom to top: 10011100." },
      { id: "mconvert-q5", prompt: "What is (101)₈ in decimal?", options: ["65", "5", "257"], answer: 0, explanation: "1 × 64 + 0 × 8 + 1 = 65." },
      { id: "mconvert-q6", prompt: "Binary 1101011010 in hexadecimal?", options: ["35A", "1532", "D5A"], answer: 0, explanation: "Groups of 4 from the right: 0011 0101 1010 = 3, 5, A." },
      { id: "mconvert-q7", prompt: "Weight of the first bit after the binary point?", options: ["0.5", "0.1", "2"], answer: 0, explanation: "2^-1 = 0.5." },
      { id: "mconvert-q8", prompt: "Decimal 1000 in hexadecimal?", options: ["3E8", "1750", "3E0"], answer: 0, explanation: "1000 = (1750)₈ = (3E8)₁₆." },
    ],
  },
];

checkTopics(mconvertTopics, mconvertQuestions);
