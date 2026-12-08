import type { Question, Topic } from "../types";
import { pynestedQuestions } from "./pynested";

const PROGRAM = { heading: "Program", panel: "Python" };

export const pynestedTopics: Topic[] = [
  {
    id: "pynested",
    title: "Nested Conditional Statements",
    summary: "An if/else inside another if/else: how the inner check runs only when the outer one passes, how to trace it, and when nesting beats and.",
    counts: { total: 5, foundational: 1, applied: 4, important: 2 },
    concepts: [
      {
        id: "py-ns-block",
        title: "Nested conditional block",
        summary: "An if inside an if: a second question asked only after the first.",
        demo: "py-ns-block",
        definition: {
          term: "Nested conditional block",
          text: "A nested conditional block is an if/else block written inside another if/else block. The inner condition is called a nested conditional statement; it is indented one level more than the outer block. The inner condition is checked only when the program enters the outer block, so it allows more specific checks.",
        },
        memory: [
          "A nested block is an if/else inside another if/else.",
          "The inner condition is a nested conditional statement.",
          "It is indented one level more than the outer block.",
          "The inner condition is checked only when the program enters the outer block.",
          "age = 20: 20 >= 18 is True, 20 >= 60 is False → Adult.",
        ],
        syntax: 'age = 20\nif age >= 18:\n    if age >= 60:\n        print("Senior")\n    else:\n        print("Adult")',
        syntaxLabel: { heading: "Example", panel: "Python" },
        comparisons: [
          {
            title: "Indentation levels in the example",
            headers: ["Line", "Level", "Belongs to"],
            rows: [
              ["if age >= 18:", "0 spaces", "The outer block"],
              ["if age >= 60:", "4 spaces", "Inside the outer if"],
              ['print("Senior") / print("Adult")', "8 spaces", "Inside the inner if or its else"],
            ],
            memory: "One more level of indentation for each nested block.",
          },
        ],
        questionIds: ["pynested-f1"],
        searchTerms: ["nested", "nested if", "inner", "outer", "indented", "senior", "adult"],
      },
      {
        id: "py-ns-sign",
        title: "Nested if for sign and parity",
        summary: "First ask “positive?”, then ask “even?” only for positive numbers.",
        demo: "py-ns-sign",
        definition: {
          term: "Outer and inner decisions",
          text: "A nested conditional places one if–else inside another. The outer condition makes the first decision (is the number positive?), and the inner condition makes a second decision only for numbers that passed the first check (is it even?).",
        },
        memory: [
          "Outer condition: num > 0.",
          "Inner condition: num % 2 == 0, checked only when num > 0 is True.",
          "If the outer condition is False, print Not Positive; the inner check is never done.",
          "14 → Positive Even, 9 → Positive Odd, -4 → Not Positive.",
        ],
        syntax: 'num = int(input())      # user types 14\nif num > 0:\n    if num % 2 == 0:\n        print("Positive Even")\n    else:\n        print("Positive Odd")\nelse:\n    print("Not Positive")',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Inputs 14, 9 and -4",
            headers: ["num", "num > 0", "num % 2 == 0", "Output"],
            rows: [
              ["14", "True", "True", "Positive Even"],
              ["9", "True", "False", "Positive Odd"],
              ["-4", "False", "Not checked", "Not Positive"],
            ],
            memory: "The inner check is done only for positive numbers.",
          },
        ],
        questionIds: ["pynested-a1"],
        searchTerms: ["positive even", "positive odd", "not positive", "sign", "parity", "even"],
      },
      {
        id: "py-ns-trace",
        title: "Tracing nested conditionals",
        summary: "If the outer question says no, the inner one is never asked.",
        demo: "py-ns-trace",
        definition: {
          term: "Tracing",
          text: 'In a nested conditional, Python checks the outer condition first. Only if it is True does Python enter the outer block and check the inner condition. If the outer condition is False, the whole inner if–else is skipped and the outer else block runs. The last print("Done") is not indented, so it always runs.',
        },
        memory: [
          "The outer condition is checked first.",
          "Only if it is True is the inner condition checked.",
          "If it is False, the whole inner if–else is skipped and the outer else runs.",
          'print("Done") is not indented, so it always runs.',
          "x = 7, y = 3 → B, Done. x = 4, y = 8 → C, Done.",
        ],
        syntax: 'x = 7\ny = 3\nif x > 5:\n    if y > 5:\n        print("A")\n    else:\n        print("B")\nelse:\n    print("C")\nprint("Done")',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "The two cases",
            headers: ["Case", "x > 5", "y > 5", "Output"],
            rows: [
              ["x = 7, y = 3", "True", "False", "B, Done"],
              ["x = 4, y = 8", "False", "Not checked", "C, Done"],
            ],
            memory: "Outer False: the value of y does not matter.",
          },
        ],
        questionIds: ["pynested-a2"],
        searchTerms: ["trace", "tracing", "done", "outer condition", "x > 5"],
      },
      {
        id: "py-ns-and",
        title: "Nested if vs the and operator",
        summary: "Nested ifs can say what went wrong; and just says “failed”.",
        demo: "py-ns-and",
        definition: {
          term: "Nested if or and",
          text: "Two conditions that must both be true can be checked either by nesting one if inside another, or by joining them with and in a single if. Both give \"Login successful\" for correct details, but they differ in how much information they give when something is wrong.",
        },
        memory: [
          "Nested: the outer if checks the username; the inner if checks the password only when the username is correct.",
          "Each condition has its own else: Wrong password or Unknown user.",
          'and: user == "admin" and pwd == "1234" checks both together.',
          "and is shorter and easier to read, but can only say Login failed.",
          "Advantage of nested: specific error messages. Advantage of and: less code and one simple condition.",
        ],
        syntax: 'user = input()\npwd = input()\nif user == "admin" and pwd == "1234":\n    print("Login successful")\nelse:\n    print("Login failed")',
        syntaxLabel: { heading: "The and way", panel: "Python" },
        comparisons: [
          {
            title: "Nested if versus and",
            headers: ["", "Nested if", "and operator"],
            rows: [
              ["Conditions", "One inside the other", "Joined in a single if"],
              ["Correct details", "Login successful", "Login successful"],
              ["admin, 999", "Wrong password", "Login failed"],
              ["Advantage", "Specific error messages", "Less code and one simple condition"],
            ],
            memory: "Nested tells you why; and is shorter.",
          },
        ],
        questionIds: ["pynested-a3"],
        searchTerms: ["login", "admin", "password", "and", "wrong password", "unknown user"],
      },
      {
        id: "py-ns-leap",
        title: "Leap year with nested conditionals",
        summary: "Divisible by 4? Then check 100. Then check 400.",
        demo: "py-ns-leap",
        definition: {
          term: "Leap year rules",
          text: "A leap year has 366 days. If the year is not divisible by 4, it is not a leap year. If it is divisible by 4 but not by 100, it is a leap year. If it is divisible by 100, it is a leap year only if it is also divisible by 400.",
        },
        memory: [
          "Not divisible by 4 → not a leap year.",
          "Divisible by 4 but not by 100 → leap year.",
          "Divisible by 100 → leap year only if also divisible by 400.",
          "The checks depend on each other, so they are nested.",
          "1900 → Not a leap year; 2000 → Leap year; 2024 → Leap year; 2023 → Not a leap year.",
          "% 4 → % 100 → % 400",
        ],
        syntax:
          'year = int(input())     # user types 1900\nif year % 4 == 0:\n    if year % 100 == 0:\n        if year % 400 == 0:\n            print("Leap year")\n        else:\n            print("Not a leap year")\n    else:\n        print("Leap year")\nelse:\n    print("Not a leap year")',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Outputs for four years",
            headers: ["Input", "Output"],
            rows: [
              ["1900", "Not a leap year"],
              ["2000", "Leap year"],
              ["2024", "Leap year"],
              ["2023", "Not a leap year"],
            ],
            memory: "Divisibility by 100 and 400 is checked only when needed.",
          },
        ],
        questionIds: ["pynested-a4"],
        searchTerms: ["leap year", "366", "1900", "2000", "2024", "divisible", "400"],
      },
    ],
    revision: [
      { label: "Nested", text: "An if/else inside another if/else, indented one level more. age = 20 → Adult.", conceptId: "py-ns-block" },
      { label: "Sign and parity", text: "Outer num > 0, inner num % 2 == 0. 14, 9, -4 → Positive Even, Positive Odd, Not Positive.", conceptId: "py-ns-sign" },
      { label: "Tracing", text: "Outer first. 7, 3 → B, Done; 4, 8 → C, Done. Done always runs.", conceptId: "py-ns-trace" },
      { label: "Nested vs and", text: "admin, 999: nested says Wrong password; and says Login failed.", conceptId: "py-ns-and" },
      { label: "Leap year", text: "% 4, then % 100, then % 400. 1900 no, 2000 yes, 2024 yes, 2023 no.", conceptId: "py-ns-leap" },
    ],
    quickCheck: [
      { id: "pynested-q1", prompt: "When is the inner condition of a nested if checked?", options: ["Always", "Only when the program enters the outer block", "Only when the outer condition is False", "Before the outer condition"], answer: 1, explanation: "The inner condition is checked only when the program enters the outer block." },
      { id: "pynested-q2", prompt: "The user types 9 in this program. What prints?", options: ["Positive Even", "Positive Odd", "Not Positive", "Nothing"], answer: 1, explanation: "9 > 0 is True, so the inner check runs; 9 % 2 = 1, so num % 2 == 0 is False and Positive Odd prints.", context: "Program: if num > 0: (inside it: if num % 2 == 0: print(\"Positive Even\"), else: print(\"Positive Odd\")). Outer else: print(\"Not Positive\"). % gives the remainder." },
      { id: "pynested-q3", prompt: "In this program with x = 4 and y = 8, what prints?", options: ["A and Done", "B and Done", "C and Done", "Only Done"], answer: 2, explanation: "4 > 5 is False, so the inner if is skipped and the outer else prints C. print(\"Done\") is not inside any block, so Done prints too.", context: "Program: if x > 5: (inside it: if y > 5: print(\"A\"), else: print(\"B\")). Outer else: print(\"C\"). Last line, not indented: print(\"Done\")." },
      { id: "pynested-q4", prompt: "Inputs admin and 999. What does the and version print?", options: ["Login successful", "Wrong password", "Unknown user", "Login failed"], answer: 3, explanation: "pwd == \"1234\" is False, so the whole and condition is False and the else prints Login failed. It cannot tell which part was wrong.", context: "The and version: if user == \"admin\" and pwd == \"1234\": print(\"Login successful\"), else: print(\"Login failed\"). The user types admin, then 999." },
      { id: "pynested-q5", prompt: "Is 1900 a leap year?", options: ["Yes", "No"], answer: 1, explanation: "1900 is divisible by 4 and by 100, so the 400 check decides: 1900 % 400 = 300, so it is not a leap year.", context: "Leap year program: if year % 4 == 0, then if year % 100 == 0, then if year % 400 == 0 → Leap year (else Not a leap year). Divisible by 4 but not by 100 → Leap year. Not divisible by 4 → Not a leap year." },
      { id: "pynested-q6", prompt: "Is 2024 a leap year?", options: ["Yes", "No"], answer: 0, explanation: "2024 % 4 = 0 but 2024 % 100 = 24, so it is divisible by 4 but not by 100: Leap year.", context: "Leap year program: if year % 4 == 0, then if year % 100 == 0, then if year % 400 == 0 → Leap year (else Not a leap year). Divisible by 4 but not by 100 → Leap year. Not divisible by 4 → Not a leap year." },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pynestedQuestions.map((question) => [question.id, question]));

for (const topic of pynestedTopics) {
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
  for (const question of pynestedQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
