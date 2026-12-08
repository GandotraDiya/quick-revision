import type { Question, Topic } from "../types";
import { pystringsQuestions } from "./pystrings";

const EXAMPLE = { heading: "Example", panel: "Python" };
const PROGRAM = { heading: "Program", panel: "Python" };

export const pystringsTopics: Topic[] = [
  {
    id: "pystrings",
    title: "Strings and String Operations",
    summary: "What a string is, how + joins strings and * repeats them, why a string and a number cannot be joined, and how to build text from pieces.",
    counts: { total: 6, foundational: 3, applied: 3, important: 3 },
    concepts: [
      {
        id: "py-st-type",
        title: "The String data type",
        summary: "Anything inside quotes is text, even numbers and spaces.",
        demo: "py-st-type",
        definition: {
          term: "String",
          text: "A String is a stream of characters enclosed within single quotes ' ' or double quotes \" \". It can contain capital letters, small letters, digits, special characters and spaces.",
        },
        memory: [
          "A string is a stream of characters inside single quotes ' ' or double quotes \" \".",
          "It can contain capital letters, small letters, digits, special characters and spaces.",
          "Example 1: 'Hello World!'. Example 2: \"some@example.com\".",
          "Even \"1234\" is a string, because it is inside quotes.",
          "'Hello World!'    \"some@example.com\"    \"1234\"",
        ],
        syntax: "text = 'Hello World!'\nemail = \"some@example.com\"\ncode = \"1234\"\nprint(type(code))\n\n# Output\n# <class 'str'>",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Strings and what they can contain",
            headers: ["Value", "Quotes", "Contains", "Type"],
            rows: [
              ["'Hello World!'", "Single", "Letters, a space and !", "str"],
              ['"some@example.com"', "Double", "Small letters and special characters", "str"],
              ['"1234"', "Double", "Digits only, but inside quotes", "str"],
            ],
            memory: "Inside quotes means string, even if it is all digits.",
          },
        ],
        questionIds: ["pystrings-f1"],
        searchTerms: ["string", "str", "quotes", "characters", "1234", "hello world"],
      },
      {
        id: "py-st-concat",
        title: "String concatenation with +",
        summary: "+ glues text together, but you must add the spaces yourself.",
        demo: "py-st-concat",
        definition: {
          term: "Concatenation",
          text: "Concatenation means joining two or more strings into one string using the + operator. No space is added automatically; a space must be included inside the quotes if needed.",
        },
        memory: [
          "Concatenation: joining two or more strings into one using +.",
          "No space is added automatically.",
          "A space must be included inside the quotes if needed.",
          'print("Good" + " " + "Morning") displays Good Morning.',
          "Every space, dot and @ must be written inside quotes.",
          '"Good" + " " + "Morning" → Good Morning',
        ],
        syntax: 'print("Good" + " " + "Morning")\n\n# Output\n# Good Morning',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "With and without the space piece",
            headers: ["Code", "Output"],
            rows: [
              ['"Good" + " " + "Morning"', "Good Morning"],
              ['"Good" + "Morning"', "GoodMorning"],
            ],
            memory: "+ joins exactly what is in the quotes, nothing more.",
          },
        ],
        questionIds: ["pystrings-f2"],
        alsoShowQuestionIds: ["pystrings-a3"],
        searchTerms: ["concatenation", "join", "+", "good morning", "space"],
      },
      {
        id: "py-st-strint",
        title: "Joining a string and a number: TypeError and str()",
        summary: "Text and a number can’t be glued with +; use str() first.",
        demo: "py-st-strint",
        definition: {
          term: "str + int",
          text: '+ can join a string with another string, but not a string with an integer. Python stops with TypeError: can only concatenate str (not "int") to str. The fix is to convert the number with str().',
        },
        memory: [
          'print("Age:" + 18) stops with TypeError: can only concatenate str (not "int") to str.',
          "+ can join a string with another string, but not a string with an integer.",
          'Fix: convert the number with str(): print("Age:" + str(18)).',
          '"Age:" + 18 → TypeError     "Age:" + str(18) → joined',
        ],
        syntax: 'print("Age:" + 18)        # TypeError\nprint("Age:" + str(18))   # fixed',
        syntaxLabel: { heading: "Wrong and fixed", panel: "Python" },
        comparisons: [
          {
            title: "Without and with str()",
            headers: ["Code", "Types joined", "Result"],
            rows: [
              ['print("Age:" + 18)', "str + int", 'TypeError: can only concatenate str (not "int") to str'],
              ['print("Age:" + str(18))', "str + str", "The two strings are joined"],
            ],
            memory: "Number into text? Wrap it in str().",
          },
        ],
        questionIds: ["pystrings-f3"],
        searchTerms: ["typeerror", "str()", "age", "concatenate", "can only concatenate"],
      },
      {
        id: "py-st-repeat",
        title: "String repetition with *",
        summary: "\"ha\" * 3 gives hahaha: text times a number repeats it.",
        demo: "py-st-repeat",
        definition: {
          term: "String repetition",
          text: "When * is used between a string and an integer, it repeats the string that many times. This is called string repetition. Combined with + (concatenation), it lets us build patterns around text without typing every symbol.",
        },
        memory: [
          "string * integer repeats the string that many times.",
          "This is called string repetition.",
          '"# " * 2 gives "# # "; " #" * 2 gives " # #".',
          "Join left side + word + right side with +.",
          "Input Code gives # # Code # #; input Python gives # # Python # #.",
          '"# " * 2 → "# # "',
        ],
        syntax: 'word = input()              # user types Code\nleft = "# " * 2\nright = " #" * 2\nresult = left + word + right\nprint(result)',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "Building # # Code # #",
            headers: ["Part", "Code", "Value"],
            rows: [
              ["Left side", '"# " * 2', '"# # "'],
              ["Word", "input()", '"Code"'],
              ["Right side", '" #" * 2', '" # #"'],
              ["Result", "left + word + right", "# # Code # #"],
            ],
            memory: "* repeats, + joins.",
          },
        ],
        questionIds: ["pystrings-a1"],
        searchTerms: ["repetition", "repeat", "*", "# # code # #", "pattern"],
      },
      {
        id: "py-st-ops",
        title: "+ and * with numbers vs strings",
        summary: "Same sign, different job: numbers do maths, text joins or repeats.",
        demo: "py-st-ops",
        definition: {
          term: "+ and * by data type",
          text: "The same operator can behave differently depending on the data type of its values. With numbers, + adds and * multiplies. With strings, + joins (concatenation) and * repeats (repetition, used as string × integer). Mixing a string and a number with + is not allowed.",
        },
        memory: [
          "3 + 4 gives 7: both are integers, so Python adds.",
          '"3" + "4" gives 34: both are strings, so Python joins.',
          "3 * 4 gives 12: both are integers, so Python multiplies.",
          '"3" * 4 gives 3333: Python repeats "3" four times.',
          '"3" + 4 gives TypeError: can only concatenate str (not "int") to str.',
        ],
        syntax: 'print(3 + 4)\nprint("3" + "4")\nprint(3 * 4)\nprint("3" * 4)\n\n# Output\n# 7\n# 34\n# 12\n# 3333',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "+ and * with numbers and strings",
            headers: ["Expression", "Types", "Result"],
            rows: [
              ["3 + 4", "int, int", "7 (addition)"],
              ['"3" + "4"', "str, str", "34 (joining)"],
              ["3 * 4", "int, int", "12 (multiplication)"],
              ['"3" * 4', "str, int", "3333 (repetition)"],
            ],
            memory: "The data type decides: add or join, multiply or repeat.",
          },
        ],
        questionIds: ["pystrings-a2"],
        searchTerms: ["3 + 4", "34", "3333", "multiply", "repeat", "join", "add"],
      },
      {
        id: "py-st-build",
        title: "Building strings: name and email",
        summary: "Every space, dot and @ must be typed inside quotes.",
        demo: "py-st-build",
        definition: {
          term: "Building strings",
          text: "String concatenation joins strings using the + operator. Python does not add any space or symbol between the joined strings, so every space, dot and @ must be written inside quotes. Since input() already returns strings, the roll number can be joined directly without conversion.",
        },
        memory: [
          'Full name: first + " " + last. The " " adds the space.',
          'Email: first + "." + last + "." + roll + "@joy.edu".',
          "input() already returns strings, so roll can be joined without conversion.",
          "Ravi, Kumar, 27 → Ravi Kumar and Ravi.Kumar.27@joy.edu.",
          "If roll had been converted with int(), it would need str() before joining.",
        ],
        syntax:
          'first = input()     # user types Ravi\nlast = input()      # user types Kumar\nroll = input()      # user types 27\nfull_name = first + " " + last\nemail = first + "." + last + "." + roll + "@joy.edu"\nprint("Name: " + full_name)\nprint("Email: " + email)',
        syntaxLabel: PROGRAM,
        comparisons: [
          {
            title: "The pieces of the email",
            headers: ["Piece", "From", "Value for Ravi, Kumar, 27"],
            rows: [
              ["first", "input()", "Ravi"],
              ['"." (first dot)', "Written in quotes", "."],
              ["last", "input()", "Kumar"],
              ['"." (second dot)', "Written in quotes", "."],
              ["roll", "input()", "27"],
              ['"@joy.edu"', "Written in quotes", "@joy.edu"],
            ],
            memory: "Inputs give the names; quotes give every dot, space and @.",
          },
        ],
        questionIds: ["pystrings-a3"],
        searchTerms: ["email", "full name", "joy.edu", "ravi kumar", "build", "roll number"],
      },
    ],
    revision: [
      { label: "String", text: "Characters inside ' ' or \" \". Even \"1234\" is a string.", conceptId: "py-st-type" },
      { label: "+ joins", text: 'Concatenation joins strings. No space is added: "Good" + " " + "Morning".', conceptId: "py-st-concat" },
      { label: "str + int", text: '"Age:" + 18 → TypeError. Fix: "Age:" + str(18).', conceptId: "py-st-strint" },
      { label: "* repeats", text: 'string * integer repeats: "# " * 2 → "# # ". Code → # # Code # #.', conceptId: "py-st-repeat" },
      { label: "By type", text: '3 + 4 → 7, "3" + "4" → 34, 3 * 4 → 12, "3" * 4 → 3333, "3" + 4 → TypeError.', conceptId: "py-st-ops" },
      { label: "Building", text: "Ravi, Kumar, 27 → Ravi Kumar and Ravi.Kumar.27@joy.edu. Dots and @ go in quotes.", conceptId: "py-st-build" },
    ],
    quickCheck: [
      {
        id: "pystrings-q1",
        prompt: 'What is the type of "1234"?',
        options: ["int", "str", "float", "bool"],
        answer: 1,
        explanation: 'Even "1234" is a string, because it is inside quotes.',
      },
      {
        id: "pystrings-q2",
        prompt: 'What does print("Good" + "Morning") display?',
        options: ["Good Morning", "GoodMorning", "Good+Morning", "TypeError"],
        answer: 1,
        explanation: "No space is added automatically; a space must be included inside the quotes.",
      },
      {
        id: "pystrings-q3",
        prompt: 'What happens with print("Age:" + 18)?',
        options: ["It prints Age:18", "It prints Age: 18", "TypeError", "It prints 18"],
        answer: 2,
        explanation: '+ cannot join a string with an integer: TypeError: can only concatenate str (not "int") to str.',
      },
      {
        id: "pystrings-q4",
        prompt: 'What does "3" * 4 give?',
        options: ["12", "3333", "34", "TypeError"],
        answer: 1,
        explanation: 'A string and an integer with *: Python repeats "3" four times.',
      },
      {
        id: "pystrings-q5",
        prompt: 'What does "3" + "4" give?',
        options: ["7", "34", "12", "TypeError"],
        answer: 1,
        explanation: "Both are strings, so + joins them.",
      },
      {
        id: "pystrings-q6",
        prompt: "The user types Python. What does this program print?",
        context: 'Program: word = input(). left = "# " * 2. right = " #" * 2. print(left + word + right).',

        options: ["# # Python # #", "## Python ##", "Python", "# Python #"],
        answer: 0,
        explanation: '"# " * 2 gives "# # " and " #" * 2 gives " # #", so left + "Python" + right gives # # Python # #.',
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pystringsQuestions.map((question) => [question.id, question]));

for (const topic of pystringsTopics) {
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
  for (const question of pystringsQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
