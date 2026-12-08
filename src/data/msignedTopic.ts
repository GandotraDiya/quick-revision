import type { Topic } from "../types";
import { msignedQuestions } from "./msigned";
import { checkTopics } from "./ennounsTopic";

const FORMULA = { heading: "Formula", panel: "Formula" };
const METHOD = { heading: "Method", panel: "Method" };

export const msignedTopics: Topic[] = [
  {
    id: "msigned",
    title: "Signed Number Representation and Overflow",
    summary: "Sign-magnitude, one’s complement and two’s complement, their ranges, subtraction by adding the two’s complement, reading one pattern four ways, and overflow.",
    counts: { total: 11, foundational: 5, applied: 6, important: 3 },
    concepts: [
      {
        id: "m-sg-sm",
        title: "Sign-magnitude",
        summary: "The MSB is the sign (0 = positive, 1 = negative); the other n − 1 bits hold the size.",
        demo: "m-sg-sm",
        definition: {
          term: "Sign-magnitude",
          text: "In sign-magnitude form the MSB is the sign bit (0 = positive, 1 = negative), and the remaining n − 1 bits hold the magnitude (size) in ordinary binary.",
        },
        memory: ["+5 in 8 bits = 0000 0101.", "−5: keep the magnitude and set the sign bit to 1 → 1000 0101.", "Drawback: two zeros, +0 = 0000 0000 and −0 = 1000 0000."],
        syntax: "−x = 1 (sign) + magnitude of x in n − 1 bits\n−5 → 1 | 000 0101",
        syntaxLabel: METHOD,
        questionIds: ["msigned-f2"],
        searchTerms: ["sign-magnitude", "sign bit", "magnitude", "−5", "two zeros"],
      },
      {
        id: "m-sg-ones",
        title: "One’s complement",
        summary: "Positive numbers in ordinary binary; a negative number inverts every bit of its positive form.",
        demo: "m-sg-ones",
        definition: {
          term: "One’s complement",
          text: "In one’s complement form, positive numbers are written in ordinary binary, and a negative number is written by inverting every bit (0 becomes 1, 1 becomes 0) of its positive form.",
        },
        memory: ["+18 in 8 bits = 0001 0010.", "−18 = invert all bits = 1110 1101.", "Drawback: two zeros, 0000 0000 (+0) and 1111 1111 (−0)."],
        syntax: "−x = invert every bit of +x\n+18 = 0001 0010 → −18 = 1110 1101",
        syntaxLabel: METHOD,
        questionIds: ["msigned-f3"],
        searchTerms: ["one's complement", "ones complement", "invert", "−18", "two zeros"],
      },
      {
        id: "m-sg-twos",
        title: "Two’s complement: invert and add 1",
        summary: "Invert every bit, then add 1. The result equals 2^n − x, so x + (−x) = 2^n, which drops to 0.",
        demo: "m-sg-twos",
        definition: {
          term: "Two’s complement",
          text: "Step 1: Invert every bit (this is the one’s complement). Step 2: Add 1 to the result. Two’s complement is the standard way computers store negative integers. It works because the pattern for −x is exactly 2^n − x.",
        },
        memory: [
          "0010 1100 (+44) → invert 1101 0011 → add 1 → 1101 0100 (−44).",
          "Check: 256 − 44 = 212 = 1101 0100.",
          "x + (inverted x) = 2^n − 1, so two’s complement = 2^n − x.",
          "+100 → 1001 1100 (2^8 − 100 = 156).",
          "+100 + (−100) = 1 0000 0000; dropping the carry gives 0.",
        ],
        syntax: "two’s complement of x = (2^n − 1) − x + 1 = 2^n − x",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Two ways to find −100 in 8 bits",
            headers: ["Method", "Working", "Result"],
            rows: [
              ["Invert and add 1", "0110 0100 → 1001 1011 → + 1", "1001 1100"],
              ["2^n − x", "2^8 − 100 = 256 − 100 = 156", "1001 1100"],
            ],
            memory: "Both methods give the same answer.",
          },
        ],
        questionIds: ["msigned-f4", "msigned-a3"],
        searchTerms: ["two's complement", "invert and add 1", "2^n − x", "0010 1100", "1101 0100", "+100"],
      },
      {
        id: "m-sg-range",
        title: "Range of two’s complement",
        summary: "n bits store −2^(n−1) to +(2^(n−1) − 1): 2^n values with one zero.",
        demo: "m-sg-range",
        definition: {
          term: "Two’s complement range",
          text: "Range for n bits: −2^(n−1) to +(2^(n−1) − 1), with 2^n values in total. There is one extra negative value because two’s complement has only one zero.",
        },
        memory: ["8 bits: −128 to +127, which is 256 values.", "16 bits: −32768 to +32767, which is 65536 values.", "In 8 bits 1000 0000 stands for −128, and it has no positive partner."],
        syntax: "−2^(n−1)  to  +(2^(n−1) − 1)\n2^n values",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "Ranges",
            headers: ["Bits", "Two’s complement", "Values"],
            rows: [
              ["4", "−8 to +7", "16"],
              ["8", "−128 to +127", "256"],
              ["16", "−32768 to +32767", "65536"],
            ],
            memory: "One more negative than positive.",
          },
        ],
        questionIds: ["msigned-f5"],
        searchTerms: ["range", "two's complement range", "−128 to +127", "−32768", "65536"],
      },
      {
        id: "m-sg-same",
        title: "Sign-magnitude and one’s complement have the same range",
        summary: "Both use the MSB as the sign and both waste a second zero, so 6 bits store −31 to +31 in both.",
        demo: "m-sg-same",
        definition: {
          term: "Same range",
          text: "The range of a representation depends on how many bit patterns are used for different values, not on how the negative patterns are formed. Sign-magnitude and one’s complement use their patterns in the same way, so they have the same range.",
        },
        memory: [
          "6 bits: 5 bits for the magnitude; largest magnitude 2^5 − 1 = 31.",
          "Two zeros in both: sign-magnitude 000000 / 100000; one’s complement 000000 / 111111.",
          "64 patterns − 1 wasted zero = 63 values: −31 to +31.",
          "Two’s complement differs: −32 to +31.",
        ],
        syntax: "−(2^(n−1) − 1)  to  +(2^(n−1) − 1)\n6 bits → −31 to +31",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "6-bit patterns",
            headers: ["Value", "Sign-magnitude", "One’s complement"],
            rows: [
              ["+31", "011111", "011111"],
              ["−31", "111111", "100000"],
              ["−0", "100000", "111111"],
            ],
            memory: "Same range, different negative patterns.",
          },
        ],
        questionIds: ["msigned-a1"],
        searchTerms: ["same range", "6-bit", "−31 to +31", "63 values", "two zeros"],
      },
      {
        id: "m-sg-three",
        title: "One number three ways: −45",
        summary: "Sign-magnitude sets only the sign bit, one’s complement inverts all bits, two’s complement inverts and adds 1.",
        demo: "m-sg-three",
        definition: {
          term: "Three signed forms",
          text: "All three methods write a positive number in ordinary binary. They differ in how a negative number is formed: sign-magnitude sets only the sign bit, one’s complement inverts all bits, and two’s complement inverts all bits and adds 1.",
        },
        memory: ["+45 = 0010 1101.", "Sign-magnitude −45 = 1010 1101.", "One’s complement −45 = 1101 0010.", "Two’s complement −45 = 1101 0011 (256 − 45 = 211)."],
        syntax: "+45          0010 1101\nSM   −45     1010 1101\n1’s  −45     1101 0010\n2’s  −45     1101 0011",
        syntaxLabel: METHOD,
        comparisons: [
          {
            title: "−45 in 8 bits",
            headers: ["Form", "How it is formed", "−45"],
            rows: [
              ["Sign-magnitude", "Change the MSB to 1", "1010 1101"],
              ["One’s complement", "Invert every bit of +45", "1101 0010"],
              ["Two’s complement", "Add 1 to the one’s complement", "1101 0011"],
            ],
            memory: "Sign only, invert, invert + 1.",
          },
        ],
        questionIds: ["msigned-a2"],
        searchTerms: ["−45", "sign-magnitude", "one's complement", "two's complement", "1101 0011"],
      },
      {
        id: "m-sg-sub",
        title: "Subtraction using two’s complement",
        summary: "A − B = A + (−B). A result with MSB 1 is negative; take its two’s complement to read its size.",
        demo: "m-sg-sub",
        definition: {
          term: "Subtraction by addition",
          text: "In two’s complement, A − B is done as A + (−B), where −B is the two’s complement of B. If the result has MSB = 1, it is negative, and its size is found by taking the two’s complement again.",
        },
        memory: ["25 = 0001 1001, 38 = 0010 0110.", "−38 = 1101 1010.", "0001 1001 + 1101 1010 = 1111 0011 (no carry out).", "MSB 1 → negative; two’s complement → 0000 1101 = 13, so −13."],
        syntax: "A − B = A + (two’s complement of B)",
        syntaxLabel: FORMULA,
        questionIds: ["msigned-a4"],
        searchTerms: ["subtraction", "25 − 38", "−13", "1111 0011", "A + (−B)"],
      },
      {
        id: "m-sg-read",
        title: "Reading one pattern four ways",
        summary: "A bit pattern has no fixed meaning: 1011 0110 is 182, −54, −73 or −74.",
        demo: "m-sg-read",
        definition: {
          term: "Interpreting a pattern",
          text: "A bit pattern has no fixed meaning by itself; its value depends on the representation used.",
        },
        memory: [
          "Unsigned: add the weights of all 1 bits → 182.",
          "Sign-magnitude: MSB is the sign; other 7 bits → −54.",
          "One’s complement: invert all bits → −73.",
          "Two’s complement: unsigned value − 2^8 → 182 − 256 = −74.",
        ],
        syntax: "two’s complement value = unsigned value − 2^n (when MSB = 1)",
        syntaxLabel: FORMULA,
        comparisons: [
          {
            title: "1011 0110 four ways",
            headers: ["Representation", "Value"],
            rows: [
              ["Unsigned", "182"],
              ["Sign-magnitude", "−54"],
              ["One’s complement", "−73"],
              ["Two’s complement", "−74"],
            ],
            memory: "Same bits, four meanings.",
          },
        ],
        questionIds: ["msigned-a5"],
        searchTerms: ["interpret", "1011 0110", "unsigned", "182", "−54", "−73", "−74"],
      },
      {
        id: "m-sg-overflow",
        title: "Overflow rules",
        summary: "Overflow happens only when both inputs have the same sign and the result’s sign is different. A dropped carry is not overflow.",
        demo: "m-sg-overflow",
        definition: {
          term: "Overflow",
          text: "Overflow happens when the true result does not fit in the range of n bits. For 4-bit two’s complement the range is −8 to +7, so any true sum outside this range gives a wrong answer.",
        },
        memory: [
          "Only when both numbers have the same sign.",
          "Two positives give a negative, or two negatives give a positive.",
          "Opposite signs never overflow.",
          "A carry out of the MSB is simply dropped; it is not itself an overflow.",
          "0101 (+5) + 0011 (+3) = 1000 (reads −8): overflow.",
        ],
        syntax: "overflow ⇔ same input signs AND result sign different",
        syntaxLabel: { heading: "Rule", panel: "Rule" },
        comparisons: [
          {
            title: "4-bit sums",
            headers: ["Sum", "4-bit result", "True value", "Overflow?"],
            rows: [
              ["(+5) + (+3)", "1000 (reads −8)", "+8", "Yes"],
              ["(+5) + (+4)", "1001 (reads −7)", "+9", "Yes"],
              ["(−6) + (−3)", "0111 (reads +7, carry dropped)", "−9", "Yes"],
              ["(+7) + (−2)", "0101 (reads +5, carry dropped)", "+5", "No"],
            ],
            memory: "Check the signs, not the carry.",
          },
        ],
        questionIds: ["msigned-f1", "msigned-a6"],
        searchTerms: ["overflow", "msb", "same sign", "carry dropped", "4-bit", "−8 to +7"],
      },
    ],
    revision: [
      { label: "Sign-magnitude", text: "MSB = sign, rest = magnitude. −5 = 1000 0101. Two zeros.", conceptId: "m-sg-sm" },
      { label: "One’s complement", text: "Invert every bit. −18 = 1110 1101. Two zeros.", conceptId: "m-sg-ones" },
      { label: "Two’s complement", text: "Invert and add 1 = 2^n − x. −44 = 1101 0100.", conceptId: "m-sg-twos" },
      { label: "Range", text: "−2^(n−1) to +(2^(n−1) − 1): 8 bits −128 to +127 (256 values).", conceptId: "m-sg-range" },
      { label: "Same range", text: "6-bit sign-magnitude and one’s complement both store −31 to +31.", conceptId: "m-sg-same" },
      { label: "−45", text: "1010 1101 (SM), 1101 0010 (1’s), 1101 0011 (2’s).", conceptId: "m-sg-three" },
      { label: "25 − 38", text: "0001 1001 + 1101 1010 = 1111 0011 = −13.", conceptId: "m-sg-sub" },
      { label: "1011 0110", text: "182 unsigned, −54 SM, −73 1’s, −74 2’s.", conceptId: "m-sg-read" },
      { label: "Overflow", text: "Same signs in, different sign out. Opposite signs never overflow.", conceptId: "m-sg-overflow" },
    ],
    quickCheck: [
      { id: "msigned-q1", prompt: "−5 in 8-bit sign-magnitude?", options: ["1000 0101", "1111 1011", "1111 1010"], answer: 0, explanation: "Keep the magnitude and set the sign bit to 1." },
      { id: "msigned-q2", prompt: "−18 in 8-bit one’s complement?", options: ["1110 1101", "1001 0010", "1110 1110"], answer: 0, explanation: "+18 = 0001 0010; invert all bits." },
      { id: "msigned-q3", prompt: "Two’s complement of 0010 1100?", options: ["1101 0100", "1101 0011", "1010 1100"], answer: 0, explanation: "Invert → 1101 0011, add 1 → 1101 0100." },
      { id: "msigned-q4", prompt: "8-bit two’s complement range?", options: ["−128 to +127", "−127 to +127", "0 to 255"], answer: 0, explanation: "−2^7 to +(2^7 − 1)." },
      { id: "msigned-q5", prompt: "6-bit one’s complement range?", options: ["−31 to +31", "−32 to +31", "−63 to +63"], answer: 0, explanation: "Same as sign-magnitude: −31 to +31." },
      { id: "msigned-q6", prompt: "1011 0110 as two’s complement?", options: ["−74", "−73", "−54"], answer: 0, explanation: "182 − 256 = −74." },
      { id: "msigned-q7", prompt: "(+7) + (−2) in 4 bits: overflow?", options: ["No", "Yes"], answer: 0, explanation: "+7 and −2 have opposite signs, and opposite signs never overflow; the answer +5 fits in −8 to +7.", context: "Numbers are stored in 4-bit two’s complement, which can hold only −8 to +7. Overflow means the true answer does not fit in that range." },
      { id: "msigned-q8", prompt: "25 − 38 in 8-bit two’s complement?", options: ["1111 0011", "0000 1101", "1110 1101"], answer: 0, explanation: "1111 0011 = −13." },
    ],
  },
];

checkTopics(msignedTopics, msignedQuestions);
