import type { Question } from "../types";
import { out, py, pyStatement, scheme, table, text } from "./mrShared";

export const mrloopctlQuestions: Question[] = [
  {
    id: "mrloopctl-f1",
    topicId: "mrloopctl",
    conceptId: "mr-ctl-three",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Loop Control Statements",
    marks: 3,
    statement: "What do break, continue and pass do inside a loop? Give one example of each.",
    answer: [
      text("break stops the loop completely and jumps to the first statement after the loop."),
      text("continue skips the rest of the current pass and goes to the next value of the loop."),
      text("pass does nothing. It is a placeholder used where Python needs a statement but no action is wanted."),
      py('for n in range(1, 6):\n    if n == 4:\n        break\n    print("break demo:", n)\n\nfor n in range(1, 6):\n    if n == 3:\n        continue\n    print("continue demo:", n)\n\nfor n in range(1, 3):\n    pass\nprint("pass demo: loop ran with no action")'),
      out("break demo: 1\nbreak demo: 2\nbreak demo: 3\ncontinue demo: 1\ncontinue demo: 2\ncontinue demo: 4\ncontinue demo: 5\npass demo: loop ran with no action"),
    ],
    keywords: ["stops the loop completely", "skips the rest of the current pass", "placeholder"],
  },
  {
    id: "mrloopctl-f2",
    topicId: "mrloopctl",
    conceptId: "mr-ctl-trace",
    code: "F2",
    classification: "F",
    important: true,
    subtopic: "Tracing continue and break",
    marks: 2,
    statement: "Predict the output of the code below and state the purpose of the pass statement.",
    statementCode: pyStatement('for i in range(1, 10):\n    if i % 2 == 0:\n        continue\n    if i == 7:\n        break\n    print(i, end=" ")'),
    source: "Mid-2 Set 1, Q1(b)",
    answer: [
      out("1 3 5 "),
      scheme("Even numbers are skipped by continue; the loop stops at 7 by break – 1M."),
      scheme("pass is a null statement; it is a placeholder used where a statement is syntactically required but no action is needed (e.g. empty loop/function/class body) – 1M."),
      text("Trace: i = 1 printed; 2 skipped; 3 printed; 4 skipped; 5 printed; 6 skipped; 7 → break, so 7, 8 and 9 are never reached."),
    ],
    keywords: ["skipped by continue", "stops at 7 by break", "null statement"],
  },
  {
    id: "mrloopctl-f3",
    topicId: "mrloopctl",
    conceptId: "mr-ctl-three",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "break vs continue",
    marks: 2,
    statement: "Compare break and continue.",
    answer: [
      table(
        ["Point", "break", "continue"],
        [
          ["What it does", "Ends the whole loop", "Ends only the current pass"],
          ["Where control goes", "First statement after the loop", "Next value of the loop"],
          ["Loop runs again?", "No", "Yes"],
          ["Typical use", "Stop searching once the item is found", "Skip values you don’t want (e.g. even numbers)"],
        ],
      ),
    ],
    keywords: [],
  },
];
