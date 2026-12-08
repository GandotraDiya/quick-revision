import type { Question, Topic } from "../types";
import { pyifQuestions } from "./pyif";

const SYNTAX = { heading: "Syntax", panel: "Python" };
const PROGRAM = { heading: "Program", panel: "Python" };

export const pyifTopics: Topic[] = [
  {
    id: "pyif",
    title: "Conditional Statements",
    summary: "How if, if-else and if-elif-else choose which block runs, why indentation matters, and why the order of conditions matters.",
    counts: { total: 7, foundational: 2, applied: 5, important: 2 },
    concepts: [
      {
        id: "py-if-if",
        title: "The if statement",
        summary: "if is a gate: it opens only when the condition is True.",
        demo: "py-if-if",
        definition: {
          term: "if statement",
          text: "An if statement runs a block of code only when its condition is True. If the condition is False, the block is skipped. The condition is followed by a colon :, and the statements inside the block are indented.",
        },
        memory: [
          "The block runs only when the condition is True.",
          "If the condition is False, the block is skipped.",
          "The condition is followed by a colon :.",
          "The statements inside the block are indented.",
          "marks = 45: 45 >= 35 is True, so Pass is printed.",
          "if condition:  →  indented block",
        ],
        syntax: 'marks = 45\nif marks >= 35:\n    print("Pass")',
        syntaxLabel: SYNTAX,
        comparisons: [
          {
            title: "Condition True or False",
            headers: ["marks", "marks >= 35", "What happens"],
            rows: [
              ["45", "True", "The block runs: Pass is printed"],
              ["20", "False", "The block is skipped: nothing is printed"],
            ],
            memory: "True runs the block, False skips it.",
          },
        ],
        questionIds: ["pyif-f1"],
        searchTerms: ["if", "if statement", "condition", "colon", "block", "pass"],
      },
      {
        id: "py-if-indent",
        title: "Indentation and IndentationError",
        summary: "The spaces at the start of a line show which block it belongs to.",
        demo: "py-if-indent",
        definition: {
          term: "Indentation",
          text: "Indentation means the spaces at the start of a line (usually 4 spaces). It shows which statements belong to the if block and which belong to the else block. If the statement after if condition: is not indented, Python stops with an IndentationError.",
        },
        memory: [
          "Indentation: the spaces at the start of a line, usually 4 spaces.",
          "It shows which statements belong to the if block and which belong to the else block.",
          "No indentation after if condition: → IndentationError.",
          'In if x > 0: followed by print("Positive"), the 4 spaces place print() inside the if block.',
        ],
        syntax: 'if x > 0:\n    print("Positive")    # 4 spaces: inside the if block',
        syntaxLabel: { heading: "Example", panel: "Python" },
        comparisons: [
          {
            title: "With and without the 4 spaces",
            headers: ['Line after if x > 0:', "Result"],
            rows: [
              ['4 spaces, then print("Positive")', "print() is inside the if block"],
              ['No spaces, then print("Positive")', "IndentationError"],
            ],
            memory: "After a colon, indent the next line.",
          },
        ],
        questionIds: ["pyif-f2"],
        searchTerms: ["indentation", "indentationerror", "spaces", "4 spaces", "block"],
      },
      {
        id: "py-if-else",
        title: "if-else",
        summary: "Two roads: True takes the if road, False takes the else road.",
        demo: "py-if-else",
        definition: {
          term: "if-else",
          text: "An if–else statement chooses between two blocks of code. If the condition is True, the if block runs; otherwise, the else block runs.",
        },
        memory: [
          "if–else chooses between two blocks of code.",
          "True → the if block runs; otherwise the else block runs.",
          "Divisible by 5: the remainder after dividing by 5 is 0 (num % 5 == 0).",
          "35 % 5 = 0 → Multiple of 5. 42 % 5 = 2 → Not a multiple of 5.",
          "if condition: → if block   else: → else block",
        ],
        syntax: 'num = int(input())      # user types 35\nif num % 5 == 0:\n    print("Multiple of 5")\nelse:\n    print("Not a multiple of 5")',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Inputs 35 and 42",
            headers: ["num", "num % 5", "num % 5 == 0", "Output"],
            rows: [
              ["35", "0", "True", "Multiple of 5"],
              ["42", "2", "False", "Not a multiple of 5"],
            ],
            memory: "Exactly one of the two blocks runs.",
          },
        ],
        questionIds: ["pyif-a1"],
        searchTerms: ["if else", "else", "multiple of 5", "divisible", "remainder"],
      },
      {
        id: "py-if-elif",
        title: "if-elif-else",
        summary: "Checked top to bottom; the first True one wins, the rest are skipped.",
        demo: "py-if-elif",
        definition: {
          term: "if-elif-else",
          text: "When there are more than two possible outcomes, elif (else if) is used. Python checks the conditions from top to bottom, runs the block of the first condition that is True, and skips the rest. If no condition is True, the else block runs.",
        },
        memory: [
          "elif (else if) is used when there are more than two outcomes.",
          "Conditions are checked from top to bottom.",
          "Only the block of the first True condition runs; the rest are skipped.",
          "If no condition is True, the else block runs.",
          "-8 → Negative, 0 → Zero. 82 → Grade: B, 47 → Grade: Fail.",
          "Writing the highest range first means each later condition only needs a lower limit.",
          "if … elif … elif … else  (first True runs)",
        ],
        syntax: 'num = int(input())      # user types -8\nif num > 0:\n    print("Positive")\nelif num < 0:\n    print("Negative")\nelse:\n    print("Zero")',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Grade calculator for 82 and 47",
            headers: ["Condition", "82", "47"],
            rows: [
              ["marks >= 90", "False", "False"],
              ["marks >= 75", "True → Grade: B", "False"],
              ["marks >= 50", "Skipped", "False"],
              ["else", "Skipped", "Grade: Fail"],
            ],
            memory: "Stop at the first True condition.",
          },
        ],
        questionIds: ["pyif-a2", "pyif-a3"],
        searchTerms: ["elif", "else if", "positive", "negative", "zero", "grade"],
      },
      {
        id: "py-if-vs",
        title: "Separate ifs vs an if-elif chain",
        summary: "Separate ifs can all run; an if-elif chain picks only one.",
        demo: "py-if-vs",
        definition: {
          term: "Separate ifs and elif",
          text: "Separate if statements are independent: Python checks every one of them, so more than one block can run. In an if–elif–else chain, Python stops at the first True condition, so only one block runs.",
        },
        memory: [
          "Separate ifs: every condition is checked, so more than one block can run.",
          "if–elif: Python stops at the first True condition, so only one block runs.",
          "marks = 95: separate ifs print Excellent and Good; if–elif prints only Excellent.",
          "Use elif when only one outcome should happen.",
          "Use separate ifs when every condition must be checked on its own.",
        ],
        syntax: 'marks = 95\nif marks >= 90:\n    print("Excellent")\nif marks >= 75:\n    print("Good")\nprint("---")\nif marks >= 90:\n    print("Excellent")\nelif marks >= 75:\n    print("Good")',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Separate ifs versus if-elif (marks = 95)",
            headers: ["", "Separate ifs", "if–elif chain"],
            rows: [
              ["Conditions checked", "Every one of them", "Until the first True one"],
              ["Blocks that can run", "More than one", "Only one"],
              ["Output for 95", "Excellent, Good", "Excellent"],
              ["Use it when", "Every condition must be checked on its own", "Only one outcome should happen"],
            ],
            memory: "Separate ifs can stack up; elif picks one.",
          },
        ],
        questionIds: ["pyif-a4"],
        searchTerms: ["separate ifs", "elif chain", "excellent", "good", "95"],
      },
      {
        id: "py-if-order",
        title: "Why the order of conditions matters",
        summary: "Check the smallest range first, or numbers land in the wrong group.",
        demo: "py-if-order",
        definition: {
          term: "Order of conditions",
          text: "Python checks the conditions from top to bottom and runs only the first block whose condition is True. The selected block sets the rate, and the bill is then calculated as units × rate. The smallest range must be checked first.",
        },
        memory: [
          "Up to 100 units: ₹5; 101 to 200: ₹7; above 200: ₹10 per unit.",
          "elif units <= 200 is reached only when units are more than 100.",
          "80 → 400, 150 → 1050, 250 → 2500.",
          "If units <= 200 were first, 80 units would be charged ₹7 per unit (560) instead of ₹5.",
          "The smallest range must be checked first.",
        ],
        syntax: 'units = int(input())    # user types 150\nif units <= 100:\n    rate = 5\nelif units <= 200:\n    rate = 7\nelse:\n    rate = 10\nbill = units * rate\nprint("Bill amount:", bill)',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Bills for 80, 150 and 250 units",
            headers: ["Units", "Rate", "Bill"],
            rows: [
              ["80", "₹5", "400"],
              ["150", "₹7", "1050"],
              ["250", "₹10", "2500"],
            ],
            memory: "Smallest range first.",
          },
        ],
        questionIds: ["pyif-a5"],
        searchTerms: ["electricity", "bill", "units", "rate", "order", "560"],
      },
    ],
    revision: [
      { label: "if", text: "Runs the block only when the condition is True. Colon, then an indented block.", conceptId: "py-if-if" },
      { label: "Indentation", text: "Usually 4 spaces. Missing after if condition: → IndentationError.", conceptId: "py-if-indent" },
      { label: "if-else", text: "Two blocks: True runs if, otherwise else. 35 → Multiple of 5; 42 → Not a multiple of 5.", conceptId: "py-if-else" },
      { label: "elif", text: "Top to bottom; first True runs, rest skipped. -8 → Negative; 82 → Grade: B.", conceptId: "py-if-elif" },
      { label: "ifs vs elif", text: "95: separate ifs print Excellent and Good; elif prints only Excellent.", conceptId: "py-if-vs" },
      { label: "Order", text: "80 → 400, 150 → 1050, 250 → 2500. Smallest range first, or 80 units costs 560.", conceptId: "py-if-order" },
    ],
    quickCheck: [
      { id: "pyif-q1", prompt: "When does the block of an if statement run?", options: ["Always", "Only when its condition is True", "Only when its condition is False", "Twice"], answer: 1, explanation: "If the condition is False, the block is skipped." },
      { id: "pyif-q2", prompt: "What happens if the line after if x > 0: is not indented?", options: ["It runs anyway", "IndentationError", "It is skipped", "TypeError"], answer: 1, explanation: "Python stops with an IndentationError." },
      { id: "pyif-q3", prompt: "The user types 42 in this program. What prints?", options: ["Multiple of 5", "Not a multiple of 5", "Nothing", "2"], answer: 1, explanation: "42 % 5 = 2, so num % 5 == 0 is False and the else block runs.", context: "Program: num = int(input()). if num % 5 == 0: print(\"Multiple of 5\"), else: print(\"Not a multiple of 5\"). (% gives the remainder.)" },
      { id: "pyif-q4", prompt: "The user types 0 in this sign program. What prints?", options: ["Positive", "Negative", "Zero", "Nothing"], answer: 2, explanation: "0 > 0 and 0 < 0 are both False, so the else block prints Zero.", context: "Program: num = int(input()). if num > 0: print(\"Positive\"), elif num < 0: print(\"Negative\"), else: print(\"Zero\")." },
      { id: "pyif-q5", prompt: "In the grade program, what does 82 give?", options: ["Grade: A", "Grade: B", "Grade: C", "Grade: Fail"], answer: 1, explanation: "82 >= 90 is False, 82 >= 75 is True, so Grade: B prints and the rest are skipped.", context: "The grade program checks from top to bottom: if marks >= 90 → Grade: A, elif marks >= 75 → Grade: B, elif marks >= 50 → Grade: C, else → Grade: Fail." },
      { id: "pyif-q6", prompt: "With marks = 95, how many messages do the two separate ifs print?", options: ["0", "1", "2", "3"], answer: 2, explanation: "Both 95 >= 90 and 95 >= 75 are True, and separate ifs are all checked, so Excellent and Good both print.", context: "Program: if marks >= 90: print(\"Excellent\"). Then a separate if marks >= 75: print(\"Good\")." },
      { id: "pyif-q7", prompt: "If units <= 200 were checked first, what would 80 units cost?", options: ["400", "560", "800", "1050"], answer: 1, explanation: "80 would match units <= 200 first and be charged ₹7 per unit: 80 × 7 = 560.", context: "Electricity bill: if units <= 100, rate = 5; elif units <= 200, rate = 7; else rate = 10. Then bill = units * rate." },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pyifQuestions.map((question) => [question.id, question]));

for (const topic of pyifTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = questionById[id];
      if (!question) throw new Error(`Missing question ${id}`);
      if (question.conceptId !== concept.id) throw new Error(`${id} is listed on ${concept.id} but belongs to ${question.conceptId}`);
      seen.add(id);
    }
    for (const id of concept.alsoShowQuestionIds ?? []) {
      if (!questionById[id]) throw new Error(`Missing related question ${id}`);
    }
  }
  for (const question of pyifQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
