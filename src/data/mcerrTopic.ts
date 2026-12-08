import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mcerrQuestions } from "./mcerr";

const WORK = { heading: "Working", panel: "Working" };

export const mcerrTopics: Topic[] = [
  {
    id: "mcerr",
    title: "Error Detection Techniques",
    summary: "Even and odd parity on 1010111, and the one's-complement checksum of two 8-bit blocks.",
    counts: { total: 5, foundational: 3, applied: 2, important: 2 },
    concepts: [
      {
        id: "mc-parity",
        title: "Even and odd parity",
        summary: "A parity bit makes the number of 1s even, or odd. Neither scheme detects an even number of bit flips.",
        demo: "mc-parity",
        definition: {
          term: "Parity bit",
          text: "1010111 has five 1s, which is odd. Even parity adds a 1 so the codeword is 10101111. Odd parity adds a 0 so the codeword is 10101110.",
        },
        memory: [
          "Five 1s is an odd count.",
          "Even parity codeword: 10101111. Odd parity codeword: 10101110.",
          "Neither detects an even number of simultaneous bit flips (2, 4, ...).",
          "Neither can locate or correct an error.",
        ],
        syntax: "1010111 has five 1s (odd)\neven parity bit = 1 → 10101111\nodd parity bit = 0 → 10101110",
        syntaxLabel: WORK,
        comparisons: [
          {
            title: "Even parity versus odd parity",
            headers: ["", "Even parity", "Odd parity"],
            rows: [
              ["Parity bit for 1010111", "1", "0"],
              ["Codeword", "10101111", "10101110"],
              ["Even number of flips", "Not detected", "Not detected"],
            ],
            memory: "The parity bit is chosen so the 1s match the scheme. An even number of flips keeps that match.",
          },
        ],
        questionIds: ["mcerr-f1", "mcerr-f2", "mcerr-a1"],
        searchTerms: ["parity", "even parity", "odd parity", "1010111", "10101111", "10101110"],
      },
      {
        id: "mc-checksum",
        title: "One's complement checksum",
        summary: "Add the blocks, wrap the carry, then take the one's complement. The receiver should get all 1s.",
        demo: "mc-checksum",
        definition: {
          term: "Checksum",
          text: "The checksum is the one's complement of the wrap-around sum. For 10110011 and 01100101 the checksum is 11100110, and the receiver's wrap-around sum is 11111111.",
        },
        memory: [
          "10110011 + 01100101 = 1 00011000.",
          "Wrap the carry: 00011000 + 00000001 = 00011001.",
          "One's complement: checksum 11100110.",
          "Receiver wrap-around sum is 11111111, so the data is accepted.",
        ],
        syntax: "10110011 + 01100101 = 1 00011000\n00011000 + 1 = 00011001\nchecksum = 11100110\nreceiver → 11111111",
        syntaxLabel: WORK,
        questionIds: ["mcerr-f3", "mcerr-a2"],
        searchTerms: ["checksum", "one's complement", "wrap-around", "11100110", "11111111"],
      },
    ],
    revision: [
      { label: "Even parity", text: "1010111 has five 1s, so the parity bit is 1 and the codeword is 10101111.", conceptId: "mc-parity" },
      { label: "Odd parity", text: "The count is already odd, so the parity bit is 0 and the codeword is 10101110.", conceptId: "mc-parity" },
      { label: "Undetected", text: "An even number of simultaneous bit flips is not detected, and the bit is not located.", conceptId: "mc-parity" },
      { label: "Checksum", text: "Wrap-around sum 00011001, one's complement 11100110.", conceptId: "mc-checksum" },
      { label: "Receiver", text: "The three blocks sum, with wrap-around, to 11111111, so the data is accepted.", conceptId: "mc-checksum" },
    ],
    quickCheck: [
      {
        id: "mcerr-q1",
        prompt: "What is the even-parity codeword for 1010111?",
        options: ["10101110", "10101111", "0101000", "11100110"],
        answer: 1,
        explanation: "1010111 has five 1s, which is odd, so even parity adds a 1 to make six: 10101111.",
        context: "A parity bit is one extra bit added after the data. Even parity makes the total number of 1s even; odd parity makes it odd.",
      },
      {
        id: "mcerr-q2",
        prompt: "Which error does neither parity scheme detect?",
        options: ["One bit flip", "An even number of simultaneous bit flips", "A single 0 changed to 1", "The parity bit itself being 1"],
        answer: 1,
        explanation: "Two flips change the count of 1s by an even number, so it stays even (or odd) and the parity bit still looks right. Neither scheme can detect an even number of simultaneous bit flips (2, 4, ...).",
        context: "A parity bit is one extra bit added after the data. Even parity makes the total number of 1s even; odd parity makes it odd.",
      },
      {
        id: "mcerr-q3",
        prompt: "What is the checksum of 10110011 and 01100101?",
        options: ["00011001", "11100110", "11111111", "10110011"],
        answer: 1,
        explanation: "10110011 + 01100101 = 1 00011000; wrapping the carry 1 back gives 00011001. Flipping every bit (one's complement) gives 11100110.",
        context: "A checksum adds the 8-bit blocks. Any carry out of the leftmost bit is added back at the right end (wrap-around). Then every bit of the sum is flipped (one's complement).",
      },
    ],
  },
];

checkTopics(mcerrTopics, mcerrQuestions);
