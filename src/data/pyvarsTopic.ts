import type { Question, Topic } from "../types";
import { pyvarsQuestions } from "./pyvars";

const EXAMPLE = { heading: "Example", panel: "Python" };
const PROGRAM = { heading: "Program", panel: "Python" };

export const pyvarsTopics: Topic[] = [
  {
    id: "pyvars",
    title: "Variables and Data Types",
    summary: "How variables store values with =, the rules for naming them, and how the four data types (str, int, float, bool) decide how a value can be used.",
    counts: { total: 7, foundational: 3, applied: 4, important: 3 },
    concepts: [
      {
        id: "py-variables",
        title: "Variables and the assignment operator",
        summary: "A variable is a named container in memory. = puts the value on the right into the name on the left.",
        demo: "py-variables",
        definition: {
          term: "Variable",
          text: "A variable is a named container that stores a value in the computer's memory so that it can be used later in the program. A value is stored in a variable using the assignment operator =: the variable name goes on the left and the value on the right.",
          syntax: "name = value",
        },
        memory: [
          "A variable is a named container that stores a value in the computer's memory.",
          "The assignment operator = stores the value on its right in the variable named on its left.",
          "age = 18 creates a variable named age that holds 18; print(age) displays 18.",
          "Python decides the data type automatically from the value.",
        ],
        syntax: "age = 18\nprint(age)\n\n# Output\n# 18",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Left and right of =",
            headers: ["Statement", "Left side (variable name)", "Right side (value)", "Data type"],
            rows: [
              ["age = 18", "age", "18", "int"],
              ['bookTitle = "Wings of Fire"', "bookTitle", '"Wings of Fire"', "str"],
              ["price = 299.5", "price", "299.5", "float"],
              ["inStock = False", "inStock", "False", "bool"],
            ],
            memory: "Name on the left, value on the right.",
          },
        ],
        questionIds: ["pyvars-f2", "pyvars-a1"],
        searchTerms: ["variable", "assignment", "assignment operator", "=", "container", "memory", "age = 18"],
      },
      {
        id: "py-naming",
        title: "Variable naming rules",
        summary: "Start with a letter or _, use only letters, digits and _, no keywords. Case matters.",
        demo: "py-naming",
        definition: {
          term: "Naming rules",
          text: "A name must start with a letter (a–z, A–Z) or an underscore _; it cannot start with a digit. It can contain only letters, digits and underscores. Names are case-sensitive, and Python keywords cannot be used as variable names.",
        },
        memory: [
          "Start with a letter (a–z, A–Z) or an underscore _, never a digit.",
          "Only letters, digits and underscores: no spaces, no @, - or $.",
          "Case-sensitive: Marks and marks are two different variables.",
          "Keywords such as if, else and True cannot be variable names.",
          "Valid: total_marks = 90. Invalid: 2marks = 90 gives a SyntaxError.",
        ],
        syntax: "total_marks = 90    # valid\n2marks = 90         # invalid: SyntaxError",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Valid versus invalid names",
            headers: ["Name", "Valid?", "Rule"],
            rows: [
              ["total_marks", "Valid", "Letters and an underscore"],
              ["2marks", "Invalid", "Starts with a digit (SyntaxError)"],
              ["total marks", "Invalid", "Spaces are not allowed"],
              ["total@marks", "Invalid", "Special characters such as @, - and $ are not allowed"],
              ["if", "Invalid", "Python keywords cannot be used"],
              ["Marks / marks", "Both valid", "Case-sensitive: two different variables"],
            ],
            memory: "Letter or _ first; letters, digits, _ after; no keywords.",
          },
        ],
        questionIds: ["pyvars-f3"],
        searchTerms: ["naming rules", "variable name", "valid", "invalid", "keyword", "case-sensitive", "2marks", "total_marks", "syntaxerror"],
      },
      {
        id: "py-why",
        title: "Data types and why they matter",
        summary: "Every value has a data type, and the data type decides how the value can be used.",
        demo: "py-why",
        definition: {
          term: "Data type",
          text: "A data type tells Python what kind of value is stored: text (str), whole number (int), decimal number (float) or True/False (bool). Every value in Python has an associated data type, and the data type decides how the value can be used in a program.",
          syntax: '5 + 3 → 8     "5" + 3 → TypeError',
        },
        memory: [
          "A data type tells Python what kind of value is stored.",
          "str: text. int: whole number. float: decimal number. bool: True/False.",
          "Every value has an associated data type.",
          "Mathematical operations work on Integer and Float values, but not directly on Strings.",
          '5 + 3 gives 8, but "5" + 3 gives a TypeError.',
        ],
        syntax: 'print(5 + 3)     # 8\nprint("5" + 3)   # TypeError',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Same + symbol, different data types",
            headers: ["Code", "Data types", "Result"],
            rows: [
              ["5 + 3", "int + int", "8"],
              ['"5" + 3', "str + int", "TypeError: a string cannot be added to a number"],
            ],
            memory: "The data type decides what a value can do.",
          },
        ],
        questionIds: ["pyvars-f1"],
        alsoShowQuestionIds: ["pyvars-a4"],
        searchTerms: ["data type", "data types", "why", "importance", "typeerror", "5 + 3"],
      },
      {
        id: "py-four",
        title: "The four common data types",
        summary: "String, Integer, Float and Boolean: what each stores and how it is written.",
        demo: "py-four",
        definition: {
          term: "str, int, float, bool",
          text: "The four most commonly used data types are String (str), Integer (int), Float (float) and Boolean (bool). Python decides the data type automatically from the value: text in quotes is a String, a number with a decimal point is a Float, a whole number is an Integer, and True/False is a Boolean.",
        },
        memory: [
          "str: characters in single or double quotes. Even \"1234\" is a string.",
          "int: whole numbers, positive, negative and zero, with no fractional part.",
          "float: any number that contains a decimal point.",
          "bool: only True and False, both starting with a capital letter.",
          "Strings store text; integers count; floats measure and price; Booleans decide.",
        ],
        syntax:
          'bookTitle = "Wings of Fire"\nprice = 299.5\npages = 180\ninStock = False\nprint(bookTitle, price, pages, inStock)\nprint(type(bookTitle), type(price))\nprint(type(pages), type(inStock))',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "The four data types",
            headers: ["Type", "What it stores", "How it is written", "Examples", "What you can do with it"],
            rows: [
              ["str", "A stream of characters: letters, digits, special characters and spaces", "In single or double quotes", '"Hello World!", \'some@example.com\', "1234"', "Store text such as names and addresses; + joins two strings"],
              ["int", "Whole numbers: positive, negative and zero", "No fractional part", "-3, 0, 250", "Counts; mathematical operations"],
              ["float", "Any number that contains a decimal point", "With a decimal point", "24.3, 345.210, -321.86", "Measurements and prices; mathematical operations"],
              ["bool", "Only two values: True and False", "Capital first letter, no quotes", "True, False", "States such as Yes/No or On/Off; decision making in if conditions"],
            ],
            memory: "Quotes → str. Whole → int. Decimal point → float. True/False → bool.",
          },
        ],
        questionIds: ["pyvars-a4"],
        alsoShowQuestionIds: ["pyvars-a1"],
        searchTerms: ["string", "integer", "float", "boolean", "str", "int", "bool", "true", "false", "wings of fire"],
      },
      {
        id: "py-typeof",
        title: "Identifying data types with type()",
        summary: "Python decides the type from how a value is written. type() shows it.",
        demo: "py-typeof",
        definition: {
          term: "type()",
          text: "Python decides the data type of a value from the way it is written. Quotes make a value a string, even if it looks like a number or a Boolean. The type() function shows the data type of any value.",
          syntax: "print(type(45))  →  <class 'int'>",
        },
        memory: [
          '"45" is str: it is enclosed in quotes.',
          "45 is int: a whole number without quotes.",
          "45.0 is float: it has a decimal point, even though the decimal part is 0.",
          "True is bool; \"True\" is str because the quotes make it text.",
          "-7 is int: negative whole numbers are also integers.",
        ],
        syntax: 'print(type("45"))\nprint(type(45))\nprint(type(45.0))\nprint(type(True))\nprint(type("True"))\nprint(type(-7))',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Six values and their types",
            headers: ["Value", "type() shows", "Reason"],
            rows: [
              ['"45"', "<class 'str'>", "Enclosed in quotes"],
              ["45", "<class 'int'>", "A whole number without quotes"],
              ["45.0", "<class 'float'>", "Has a decimal point (even though the decimal part is 0)"],
              ["True", "<class 'bool'>", "One of the two Boolean values, without quotes"],
              ['"True"', "<class 'str'>", "The quotes make it text, not a Boolean"],
              ["-7", "<class 'int'>", "Negative whole numbers are also integers"],
            ],
            memory: "Look at how it is written: quotes win.",
          },
        ],
        questionIds: ["pyvars-a2"],
        searchTerms: ["type()", "identify", "class", '"45"', "45.0", '"true"', "-7"],
      },
      {
        id: "py-reassign",
        title: "Reassigning variables",
        summary: "A new value replaces the old one. The right side is worked out first.",
        demo: "py-reassign",
        definition: {
          term: "Reassignment",
          text: "A variable can be given a new value at any time using =. When this happens, the old value is replaced and is no longer stored in that variable. In a statement like score = score + 10, Python first calculates the right side using the current value and then stores the result back in score.",
        },
        memory: [
          "A variable can be given a new value at any time using =.",
          "The old value is replaced and is no longer stored.",
          "score = score + 10: the right side is calculated first with the current value.",
          "Trace: 40 → 55 → 65; bonus = 65 × 2 = 130.",
          "Final output: 65 130.",
        ],
        syntax: "score = 40\nscore = 55\nscore = score + 10\nbonus = score * 2\nprint(score, bonus)",
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Trace table",
            headers: ["Line", "score", "bonus"],
            rows: [
              ["1", "40", "–"],
              ["2", "55", "–"],
              ["3", "65", "–"],
              ["4", "65", "130"],
            ],
            memory: "New value in, old value out. Right side first.",
          },
        ],
        questionIds: ["pyvars-a3"],
        searchTerms: ["reassign", "reassigning", "trace", "old value", "score", "bonus", "65 130"],
      },
      {
        id: "py-usage",
        title: "How the data type decides usage",
        summary: "The same + adds numbers but joins strings. Mixing a string and a number gives a TypeError.",
        demo: "py-usage",
        definition: {
          term: "+ and data types",
          text: "int and float values can be added, subtracted, multiplied and divided. A str value cannot be added to a number; with two strings, the + operator joins them instead of adding. So the same + symbol behaves differently depending on the data type, and using a value with the wrong type causes an error such as TypeError.",
          syntax: '"10" + "5" → 105    10 + 5 → 15    "10" + 5 → TypeError',
        },
        memory: [
          "int and float values can be added, subtracted, multiplied and divided.",
          '"10" + "5" gives 105: two strings are joined.',
          "10 + 5 gives 15: two numbers are added.",
          '"10" + 5 stops the program with a TypeError.',
          "age + 2 gives 20 and height * 2 gives 10.8: numbers support arithmetic.",
        ],
        syntax: 'print("10" + "5", 10 + 5)\n\n# Output\n# 105 15',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "What + does with each data type",
            headers: ["Code", "Data types", "What + does", "Result"],
            rows: [
              ['"10" + "5"', "str + str", "Joins", "105"],
              ["10 + 5", "int + int", "Adds", "15"],
              ['"10" + 5', "str + int", "Cannot work", "TypeError"],
            ],
            memory: "Strings join, numbers add, mixing stops.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["pyvars-f1", "pyvars-a4"],
        searchTerms: ["join", "concatenate", "105", "typeerror", "+ operator", "usage"],
      },
    ],
    revision: [
      { label: "Variable", text: "A named container in memory. age = 18 stores 18; print(age) displays 18.", conceptId: "py-variables" },
      { label: "Names", text: "Letter or _ first; only letters, digits, _; no keywords; case-sensitive. 2marks → SyntaxError.", conceptId: "py-naming" },
      { label: "Data type", text: "Tells Python what kind of value is stored and decides how it can be used.", conceptId: "py-why" },
      { label: "Four types", text: "str in quotes, int whole, float with a decimal point, bool True/False.", conceptId: "py-four" },
      { label: "type()", text: '"45" str, 45 int, 45.0 float, True bool, "True" str, -7 int.', conceptId: "py-typeof" },
      { label: "Reassign", text: "The old value is replaced. score: 40 → 55 → 65; bonus 130. Output 65 130.", conceptId: "py-reassign" },
      { label: "+", text: '"10" + "5" → 105, 10 + 5 → 15, "10" + 5 → TypeError.', conceptId: "py-usage" },
    ],
    quickCheck: [
      {
        id: "pyvars-q1",
        prompt: "In age = 18, what is age?",
        options: ["A value", "A variable name", "A data type", "A keyword"],
        answer: 1,
        explanation: "The variable name goes on the left of =, and the value on the right.",
      },
      {
        id: "pyvars-q2",
        prompt: "Which is a valid variable name?",
        options: ["2marks", "total marks", "total_marks", "if"],
        answer: 2,
        explanation: "A name starts with a letter or _, and contains only letters, digits and underscores.",
      },
      {
        id: "pyvars-q3",
        prompt: "What is the data type of 45.0?",
        options: ["int", "float", "str", "bool"],
        answer: 1,
        explanation: "It has a decimal point, even though the decimal part is 0.",
      },
      {
        id: "pyvars-q4",
        prompt: 'What is the data type of "True"?',
        options: ["bool", "str", "int", "float"],
        answer: 1,
        explanation: "The quotes make it text, not a Boolean.",
      },
      {
        id: "pyvars-q5",
        prompt: "score = 40, then score = 55, then score = score + 10. What is score?",
        options: ["40", "55", "65", "105"],
        answer: 2,
        explanation: "The old value is replaced each time; 55 + 10 = 65.",
      },
      {
        id: "pyvars-q6",
        prompt: 'What does print("10" + "5") display?',
        options: ["15", "105", "TypeError", '"10" "5"'],
        answer: 1,
        explanation: "With two strings, + joins them instead of adding.",
      },
      {
        id: "pyvars-q7",
        prompt: 'What happens with "5" + 3?',
        options: ["8", "53", "TypeError", "5.3"],
        answer: 2,
        explanation: "A string cannot be added to a number.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pyvarsQuestions.map((question) => [question.id, question]));

for (const topic of pyvarsTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = questionById[id];
      if (!question) throw new Error(`Missing question ${id}`);
      if (question.conceptId !== concept.id) {
        throw new Error(`${id} is listed on ${concept.id} but belongs to ${question.conceptId}`);
      }
      seen.add(id);
    }
    for (const id of concept.alsoShowQuestionIds ?? []) {
      if (!questionById[id]) throw new Error(`Missing related question ${id}`);
    }
  }
  for (const question of pyvarsQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
