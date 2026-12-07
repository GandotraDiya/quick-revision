import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrloopctlQuestions } from "./mrloopctl";
import { PY, qc } from "./mrShared";

export const mrloopctlTopics: Topic[] = [
  {
    id: "mrloopctl",
    title: "Loop Control Statements",
    summary: "break stops the loop completely, continue skips the rest of the current pass, and pass does nothing: it is a placeholder where Python needs a statement.",
    counts: { total: 3, foundational: 3, applied: 0, important: 1 },
    concepts: [
      {
        id: "mr-ctl-three",
        title: "break, continue and pass",
        summary: "break stops the loop; continue skips just this turn; pass does nothing.",
        demo: "mr-ctl-three",
        definition: {
          term: "Loop control statements",
          text: "break stops the loop completely and jumps to the first statement after the loop. continue skips the rest of the current pass and goes to the next value of the loop. pass does nothing: it is a placeholder used where Python needs a statement but no action is wanted.",
        },
        memory: [
          "break → the whole loop ends; the loop does not run again.",
          "continue → only this pass ends; the loop goes on with the next value.",
          "pass → nothing happens; it only fills a place where a statement is needed.",
          "break at n == 4 in range(1, 6) prints 1, 2, 3.",
          "continue at n == 3 in range(1, 6) prints 1, 2, 4, 5.",
          "Typical use: break to stop searching once the item is found; continue to skip values you don’t want.",
        ],
        syntax: 'for n in range(1, 6):\n    if n == 4:\n        break\n    print("break demo:", n)',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "break vs continue",
            headers: ["Point", "break", "continue"],
            rows: [
              ["What it does", "Ends the whole loop", "Ends only the current pass"],
              ["Where control goes", "First statement after the loop", "Next value of the loop"],
              ["Loop runs again?", "No", "Yes"],
              ["Typical use", "Stop searching once the item is found", "Skip values you don’t want (e.g. even numbers)"],
            ],
            memory: "break = leave the loop; continue = leave this pass.",
          },
        ],
        questionIds: ["mrloopctl-f1", "mrloopctl-f3"],
        searchTerms: ["break", "continue", "pass", "loop control", "placeholder", "skip", "stop the loop"],
      },
      {
        id: "mr-ctl-trace",
        title: "Tracing continue and break together",
        summary: "continue skips the even numbers; break stops everything at 7.",
        demo: "mr-ctl-trace",
        definition: {
          term: "pass statement",
          text: "pass is a null statement; it is a placeholder used where a statement is syntactically required but no action is needed (e.g. an empty loop, function or class body).",
        },
        memory: [
          "Output of the Set 1 Q1(b) program: 1 3 5 (each followed by a space).",
          "Even numbers are skipped by continue; the loop stops at 7 by break.",
          "7, 8 and 9 are never reached.",
          "The check order matters: the even test runs first, then the i == 7 test, then print.",
          "pass",
        ],
        syntax: 'for i in range(1, 10):\n    if i % 2 == 0:\n        continue\n    if i == 7:\n        break\n    print(i, end=" ")',
        syntaxLabel: PY,
        questionIds: ["mrloopctl-f2"],
        searchTerms: ["trace", "predict the output", "i % 2 == 0", "1 3 5", "null statement", "pass"],
      },
    ],
    revision: [
      { label: "break", text: "Ends the whole loop; control goes to the first statement after the loop.", conceptId: "mr-ctl-three" },
      { label: "continue", text: "Ends only the current pass; the loop goes on with the next value.", conceptId: "mr-ctl-three" },
      { label: "pass", text: "Does nothing: a placeholder where a statement is needed.", conceptId: "mr-ctl-three" },
      { label: "Examples", text: "break at 4 → 1 2 3; continue at 3 → 1 2 4 5.", conceptId: "mr-ctl-three" },
      { label: "Trace", text: "range(1, 10), skip evens, break at 7 → 1 3 5.", conceptId: "mr-ctl-trace" },
    ],
    quickCheck: [
      qc("mrloopctl-qc1", "Which statement ends only the current pass and goes on with the next value?", ["continue", "break", "pass", "return"], 0, "continue skips the rest of this pass; the loop keeps running."),
      qc("mrloopctl-qc2", "for i in range(1, 10): skip even i with continue, break when i == 7, else print(i, end=\" \"). The output is:", ["1 3 5 ", "1 3 5 7 ", "1 3 5 7 9 ", "2 4 6 "], 0, "Evens are skipped and the loop stops at 7 before printing it."),
      qc("mrloopctl-qc3", "What is pass used for?", ["A placeholder where a statement is needed but no action is wanted", "To stop the loop", "To skip one pass", "To print a blank line"], 0, "pass is a null statement: it does nothing."),
    ],
    examTip: "In a trace question, write the output and one line for each statement: “even numbers are skipped by continue; the loop stops at 7 by break” earns the mark.",
  },
];

checkTopics(mrloopctlTopics, mrloopctlQuestions);
