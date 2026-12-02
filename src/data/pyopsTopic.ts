import type { Question, Topic } from "../types";
import { pyopsQuestions } from "./pyops";

const EXAMPLE = { heading: "Example", panel: "Python" };
const PROGRAM = { heading: "Program", panel: "Python" };

export const pyopsTopics: Topic[] = [
  {
    id: "pyops",
    title: "Arithmetic and Relational Operators",
    summary: "How /, // and % divide, the order Python follows (BODMAS, then **), and how relational operators compare values and give True or False.",
    counts: { total: 7, foundational: 2, applied: 5, important: 3 },
    concepts: [
      {
        id: "py-op-div",
        title: "The /, // and % operators",
        summary: "/ gives the exact float, // keeps the whole-number part, % gives the remainder.",
        demo: "py-op-div",
        definition: {
          term: "/, // and %",
          text: "/ (division) divides and always gives a float. // (floor division) divides and keeps only the whole-number part. % (modulus) gives the remainder after division.",
          syntax: "7 / 2 → 3.5    7 // 2 → 3    7 % 2 → 1",
        },
        memory: [
          "/ (division) always gives a float: 7 / 2 gives 3.5.",
          "// (floor division) keeps only the whole-number part: 7 // 2 gives 3.",
          "% (modulus) gives the remainder: 7 % 2 gives 1.",
        ],
        syntax: "print(7 / 2)\nprint(7 // 2)\nprint(7 % 2)\n\n# Output\n# 3.5\n# 3\n# 1",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Three ways to divide 7 by 2",
            headers: ["Operator", "Name", "What it gives", "7 and 2"],
            rows: [
              ["/", "Division", "The exact answer, always a float", "3.5"],
              ["//", "Floor division", "Only the whole-number part", "3"],
              ["%", "Modulus", "The remainder after division", "1"],
            ],
            memory: "/ exact, // whole part, % what is left.",
          },
        ],
        questionIds: ["pyops-f1"],
        searchTerms: ["division", "floor division", "modulus", "remainder", "/", "//", "%"],
      },
      {
        id: "py-op-eq",
        title: "= versus ==",
        summary: "= stores a value. == compares two values and gives True or False.",
        demo: "py-op-eq",
        definition: {
          term: "= and ==",
          text: "= is the assignment operator; it stores a value in a variable, as in x = 5. == is a relational operator; it checks whether two values are equal and returns True or False.",
          syntax: "x = 5 (stores)    x == 5 → True (compares)",
        },
        memory: ["= is the assignment operator: it stores a value, as in x = 5.", "== is a relational operator: it checks whether two values are equal.", "== returns True or False.", "After x = 5: print(x == 5) displays True and print(x == 8) displays False."],
        syntax: "x = 5\nprint(x == 5)\nprint(x == 8)\n\n# Output\n# True\n# False",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Assign versus compare",
            headers: ["", "=", "=="],
            rows: [
              ["Name", "Assignment operator", "Relational operator"],
              ["What it does", "Stores a value in a variable", "Checks whether two values are equal"],
              ["Gives back", "Nothing printed; x now holds 5", "True or False"],
              ["Example", "x = 5", "x == 5 → True, x == 8 → False"],
            ],
            memory: "One = stores. Two == compare.",
          },
        ],
        questionIds: ["pyops-f2"],
        searchTerms: ["=", "==", "assignment", "equal", "compare"],
      },
      {
        id: "py-op-bodmas",
        title: "BODMAS and brackets",
        summary: "Brackets first, then / and * left to right, then + and - left to right.",
        demo: "py-op-bodmas",
        definition: {
          term: "BODMAS",
          text: "BODMAS stands for Brackets, Orders (powers), Division and Multiplication, Addition and Subtraction. Python follows this order when it evaluates an expression. Division and multiplication have equal priority and are done from left to right; addition and subtraction are also done from left to right. The / operator always gives a float.",
          syntax: "18 / 3 * 2 + 1 → 13.0     18 / (3 * 2) + 1 → 4.0",
        },
        memory: [
          "Brackets, Orders (powers), Division and Multiplication, Addition and Subtraction.",
          "Division and multiplication: equal priority, left to right.",
          "Addition and subtraction: also left to right.",
          "18 / 3 * 2 + 1: 18 / 3 = 6.0, 6.0 * 2 = 12.0, 12.0 + 1 = 13.0.",
          "18 / (3 * 2) + 1: 3 * 2 = 6, 18 / 6 = 3.0, 3.0 + 1 = 4.0.",
        ],
        syntax: "print(18 / 3 * 2 + 1)\nprint(18 / (3 * 2) + 1)\n\n# Output\n# 13.0\n# 4.0",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Without and with brackets",
            headers: ["Step", "18 / 3 * 2 + 1", "18 / (3 * 2) + 1"],
            rows: [
              ["1", "18 / 3 = 6.0", "3 * 2 = 6 (brackets first)"],
              ["2", "6.0 * 2 = 12.0", "18 / 6 = 3.0"],
              ["3", "12.0 + 1 = 13.0", "3.0 + 1 = 4.0"],
            ],
            memory: "Brackets change the order, so the answer changes.",
          },
        ],
        questionIds: ["pyops-a1"],
        searchTerms: ["bodmas", "brackets", "order", "13.0", "4.0", "left to right"],
      },
      {
        id: "py-op-prec",
        title: "Operator precedence with **, //, %",
        summary: "Brackets, then **, then * / // % left to right, then + - left to right.",
        demo: "py-op-prec",
        definition: {
          term: "Order of operations",
          text: "Python follows a fixed order of operations (like BODMAS): brackets first, then powers **, then *, /, // and % (equal priority, left to right), and finally + and - (left to right).",
          syntax: "( )  →  **  →  * / // %  →  + -",
        },
        memory: [
          "Brackets first, then powers **.",
          "Then *, /, // and %: equal priority, left to right.",
          "Finally + and -: left to right.",
          "2 + 3 ** 2 * 4 // 5 - 1 gives 8.",
          "20 % 6 + 10 / 4 gives 4.5.",
        ],
        syntax: "print(2 + 3 ** 2 * 4 // 5 - 1)\nprint(20 % 6 + 10 / 4)\n\n# Output\n# 8\n# 4.5",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Steps for (a) 2 + 3 ** 2 * 4 // 5 - 1",
            headers: ["Level", "Work", "Expression becomes"],
            rows: [
              ["**", "3 ** 2 = 9", "2 + 9 * 4 // 5 - 1"],
              ["* and // (left to right)", "9 * 4 = 36, then 36 // 5 = 7", "2 + 7 - 1"],
              ["+ and - (left to right)", "2 + 7 = 9, then 9 − 1 = 8", "8"],
            ],
            memory: "Powers, then the * / // % group, then + and -.",
          },
        ],
        questionIds: ["pyops-a4"],
        searchTerms: ["precedence", "**", "power", "order of operations", "8", "4.5"],
      },
      {
        id: "py-op-rel",
        title: "Relational operators",
        summary: "Six operators compare two values. Each one gives True or False.",
        demo: "py-op-rel",
        definition: {
          term: "Relational operators",
          text: "Relational operators compare two values and always return a Boolean result, True or False. They are used to build conditions in programs. An integer and a float with the same value are treated as equal.",
        },
        memory: [
          "Six operators: ==, !=, <, >, <=, >=.",
          "Each one returns True or False.",
          "8 == 8.0 is True: an int and a float with the same value are equal.",
          "15 <= 12 is False; 3.75 > 3.7 is True; 9 != 9 is False.",
          "Inputs are converted with int() so they are compared as numbers.",
        ],
        syntax: "a = int(input())    # user types 15\nb = int(input())    # user types 20\nprint(a == b, a != b, a < b)\nprint(a > b, a <= b, a >= b)",
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "The six relational operators (a = 15, b = 20)",
            headers: ["Operator", "Meaning", "15 and 20"],
            rows: [
              ["==", "Equal to", "False"],
              ["!=", "Not equal to", "True"],
              ["<", "Less than", "True"],
              [">", "Greater than", "False"],
              ["<=", "Less than or equal to", "True"],
              [">=", "Greater than or equal to", "False"],
            ],
            memory: "Every relational operator gives a Boolean result.",
          },
        ],
        questionIds: ["pyops-a2", "pyops-a5"],
        searchTerms: ["relational", "==", "!=", "<=", ">=", "<", ">", "true", "false", "boolean"],
      },
      {
        id: "py-op-bill",
        title: "Bill split with /, // and %",
        summary: "Exact share with /, whole-rupee share with //, left over with %.",
        demo: "py-op-bill",
        definition: {
          term: "Splitting with /, // and %",
          text: "Python has three division-related operators. / gives the exact answer as a float, // (floor division) gives only the whole-number part, and % (modulus) gives the remainder. Together they help split an amount fairly: each person pays the whole-rupee share, and the remainder shows what is left.",
        },
        memory: ["Exact share: 1250 / 4 = 312.5.", "Whole-rupee share: 1250 // 4 = 312.", "Left over: 1250 % 4 = 2, because 312 × 4 = 1248 and 1250 − 1248 = 2.", "Each friend pays ₹312 and ₹2 remains to be paid."],
        syntax: 'bill = int(input())      # user types 1250\nn = int(input())         # user types 4\nprint("Exact share:", bill / n)\nprint("Whole share:", bill // n)\nprint("Left over:", bill % n)',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Bill of 1250 for 4 friends",
            headers: ["Operator", "Code", "Result"],
            rows: [
              ["/", "bill / n", "312.5"],
              ["//", "bill // n", "312"],
              ["%", "bill % n", "2"],
            ],
            memory: "Everyone pays the // share; % shows what is left.",
          },
        ],
        questionIds: ["pyops-a3"],
        searchTerms: ["bill", "split", "share", "1250", "312", "left over"],
      },
    ],
    revision: [
      { label: "/ // %", text: "7 / 2 → 3.5 (float), 7 // 2 → 3 (whole part), 7 % 2 → 1 (remainder).", conceptId: "py-op-div" },
      { label: "= vs ==", text: "= stores (x = 5). == compares and gives True or False.", conceptId: "py-op-eq" },
      { label: "BODMAS", text: "18 / 3 * 2 + 1 → 13.0; 18 / (3 * 2) + 1 → 4.0. Brackets change the order.", conceptId: "py-op-bodmas" },
      { label: "Precedence", text: "( ) → ** → * / // % → + -. (a) 8 and (b) 4.5.", conceptId: "py-op-prec" },
      { label: "Relational", text: "== != < > <= >= give True or False. 8 == 8.0 is True.", conceptId: "py-op-rel" },
      { label: "Bill split", text: "1250 and 4: 312.5, 312 and 2 left over.", conceptId: "py-op-bill" },
    ],
    quickCheck: [
      { id: "pyops-q1", prompt: "What does 7 // 2 give?", options: ["3.5", "3", "1", "4"], answer: 1, explanation: "// keeps only the whole-number part." },
      { id: "pyops-q2", prompt: "What does 7 % 2 give?", options: ["3.5", "3", "1", "0"], answer: 2, explanation: "% gives the remainder after division." },
      { id: "pyops-q3", prompt: "Which operator stores a value in a variable?", options: ["==", "=", "!=", ">="], answer: 1, explanation: "= is the assignment operator." },
      { id: "pyops-q4", prompt: "What does print(18 / 3 * 2 + 1) display?", options: ["4.0", "13", "13.0", "12.0"], answer: 2, explanation: "18 / 3 = 6.0, 6.0 * 2 = 12.0, 12.0 + 1 = 13.0. / always gives a float." },
      { id: "pyops-q5", prompt: "What does print(2 + 3 ** 2 * 4 // 5 - 1) display?", options: ["8", "9", "7", "4.5"], answer: 0, explanation: "3 ** 2 = 9, 9 * 4 = 36, 36 // 5 = 7, 2 + 7 = 9, 9 − 1 = 8." },
      { id: "pyops-q6", prompt: "What does print(8 == 8.0) display?", options: ["True", "False", "8", "Error"], answer: 0, explanation: "An integer and a float with the same value are treated as equal." },
      { id: "pyops-q7", prompt: "A bill of 1250 is split among 4 friends. What is 1250 % 4?", options: ["312.5", "312", "2", "0"], answer: 2, explanation: "312 × 4 = 1248 and 1250 − 1248 = 2." },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pyopsQuestions.map((question) => [question.id, question]));

for (const topic of pyopsTopics) {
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
  for (const question of pyopsQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
