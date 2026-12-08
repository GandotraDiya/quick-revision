import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrnestedQuestions } from "./mrnested";
import { PY, qc } from "./mrShared";

export const mrnestedTopics: Topic[] = [
  {
    id: "mrnested",
    title: "Nested Loops",
    summary: "A loop inside another loop: for every pass of the outer loop, the inner loop runs completely. Used to print number and star patterns row by row.",
    counts: { total: 4, foundational: 2, applied: 2, important: 3 },
    concepts: [
      {
        id: "mr-nest-runs",
        title: "How a nested loop runs",
        summary: "Like a clock: the minute hand goes all the way round for every hour.",
        demo: "mr-nest-runs",
        definition: {
          term: "Nested loop",
          text: "A nested loop is a loop written inside another loop. For every single pass of the outer loop, the inner loop runs completely from start to end. So the inner body runs n × m times in total.",
        },
        memory: [
          "Outer loop = rows, inner loop = the work done on each row.",
          "range(1, 4) gives 1, 2, 3: it stops before 4.",
          "Outer 3 times × inner 2 times = 6 prints.",
          "print(x, end=\" \") stays on the same line; print() alone moves to a new line.",
          "i × j table for i in 1..3, j in 1..2 → 1 2 / 2 4 / 3 6.",
          "inner body runs n × m times",
        ],
        syntax: "for i in range(1, 4):\n    for j in range(1, 3):\n        print(i, j)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "print(..., end=\" \") vs print()",
            headers: ["", "print(x, end=\" \")", "print()"],
            rows: [
              ["What it prints", "x followed by a space", "Nothing"],
              ["Line after it", "Stays on the same line", "Moves to a new line"],
              ["Where it goes", "Inside the inner loop", "After the inner loop, inside the outer loop"],
            ],
            memory: "end=\" \" builds a row; print() ends the row.",
          },
        ],
        questionIds: ["mrnested-f1", "mrnested-f2"],
        searchTerms: ["nested loop", "loop inside a loop", "n × m", "inner loop", "outer loop", "end=\" \"", "range(1, 4)"],
      },
      {
        id: "mr-nest-pattern",
        title: "Printing patterns",
        summary: "The outer loop picks the row; the inner loop fills that row.",
        demo: "mr-nest-pattern",
        definition: {
          term: "Pattern with nested loops",
          text: "The outer loop decides the row number i. The inner loop prints the items on that row. print() after the inner loop starts the next row. For a right-aligned pattern, row i has n − i spaces and then i stars: one inner loop prints the spaces and a second inner loop prints the stars.",
        },
        memory: [
          "Number pattern: inner loop range(1, i + 1) prints 1 to i on row i.",
          "Right-aligned stars: row i has 5 − i spaces and i stars.",
          "Row 1: 4 spaces + 1 star; row 5: 0 spaces + 5 stars.",
          "print(\" \", end=\"\") and print(\"*\", end=\"\") keep everything on one row.",
          "Marks: outer loop for rows, inner loop range(1, i+1), print(end=\" \") and print() for the new line.",
          "row i → n − i spaces, then i stars",
        ],
        syntax: 'for i in range(1, 6):\n    for j in range(1, i + 1):\n        print(j, end=" ")\n    print()',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Two patterns, side by side",
            headers: ["", "Number pattern", "Right-aligned stars"],
            rows: [
              ["Outer loop", "for i in range(1, 6)", "for i in range(1, n + 1)"],
              ["Inner loop(s)", "One: range(1, i + 1) prints j", "Two: range(n − i) prints spaces, range(i) prints stars"],
              ["Row 3", "1 2 3", "  *** (2 spaces, 3 stars)"],
            ],
            memory: "Count what goes on row i, then write one inner loop for each kind of item.",
          },
        ],
        questionIds: ["mrnested-a1", "mrnested-a2"],
        searchTerms: ["pattern", "number pattern", "star pattern", "right-aligned", "range(1, i + 1)", "n − i spaces", "print()"],
      },
    ],
    revision: [
      { label: "Nested loop", text: "A loop inside another loop; the inner loop runs completely for every outer pass.", conceptId: "mr-nest-runs" },
      { label: "Count", text: "Outer n times × inner m times = n × m runs of the inner body.", conceptId: "mr-nest-runs" },
      { label: "end=\" \"", text: "Stays on the same line; print() moves to a new line.", conceptId: "mr-nest-runs" },
      { label: "i × j", text: "i in 1..3, j in 1..2 → 1 2 / 2 4 / 3 6.", conceptId: "mr-nest-runs" },
      { label: "Numbers", text: "Row i prints 1 to i: inner loop range(1, i + 1).", conceptId: "mr-nest-pattern" },
      { label: "Stars", text: "Row i: n − i spaces, then i stars (two inner loops).", conceptId: "mr-nest-pattern" },
    ],
    quickCheck: [
      qc("mrnested-qc1", "The outer loop runs 3 times and the inner loop runs 2 times for each outer pass. How many times does the inner body run?", ["5", "6", "3", "2"], 1, "The inner loop runs completely for every outer pass: 3 × 2 = 6."),
      qc("mrnested-qc2", "In the number pattern 1 / 1 2 / 1 2 3 …, which inner loop prints row i?", ["range(1, i + 1)", "range(1, i)", "range(i)", "range(1, 6)"], 0, "range(1, i + 1) gives 1 to i; it stops before i + 1."),
      qc("mrnested-qc3", "In the right-aligned star pattern with n = 5, how many spaces come before the stars on row 2?", ["2", "3", "5", "1"], 1, "Row 2 has 2 stars. For it to end in the same column as row 5 (5 stars), it needs n − i = 5 − 2 = 3 spaces.", "A right-aligned star pattern with n = 5 rows: row 1 has 1 star and row 5 has 5 stars. Spaces before the stars push them right, so every row ends in the same column."),
    ],
    examTip: "For a pattern program, marks go to the outer loop for rows, the inner loop range(1, i+1), and print(end=\" \") with print() for the new line: write all three.",
  },
];

checkTopics(mrnestedTopics, mrnestedQuestions);
