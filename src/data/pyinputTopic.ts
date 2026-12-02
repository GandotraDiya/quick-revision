import type { Question, Topic } from "../types";
import { pyinputQuestions } from "./pyinput";

const PY = { heading: "Syntax", panel: "Python" };
const EXAMPLE = { heading: "Example", panel: "Python" };

export const pyinputTopics: Topic[] = [
  {
    id: "pyinput",
    title: "Input and Type Conversion",
    summary: "How input() reads what the user types, why it is always a string, and how int(), float(), str() and type() convert and check values.",
    counts: { total: 7, foundational: 3, applied: 4, important: 2 },
    concepts: [
      {
        id: "py-input",
        title: "The input() function",
        summary: "input() waits for the user to type and press Enter. What it returns is always a string.",
        demo: "py-input",
        definition: {
          term: "input()",
          text: "input() pauses the program and waits for the user to type a value and press Enter. The typed value is returned, so it can be stored in a variable. It always returns a string (str), even if the user types a number.",
          syntax: "x = input()  →  user types 25  →  x stores \"25\"",
        },
        memory: [
          "input() pauses the program and waits for the user to type a value and press Enter.",
          "The typed value is returned, so it can be stored in a variable.",
          "It always returns a string (str), even if the user types a number.",
          "x = input(), user types 25: x stores \"25\".",
          "print(type(x)) shows <class 'str'>.",
        ],
        syntax: "x = input()        # user types 25\nprint(type(x))\n\n# Output\n# <class 'str'>",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "What the user types versus what input() stores",
            headers: ["User types", "Variable stores", "type() shows"],
            rows: [
              ["25", '"25"', "<class 'str'>"],
              ["36.5", '"36.5"', "<class 'str'>"],
              ["Ravi", '"Ravi"', "<class 'str'>"],
            ],
            memory: "Number or not, input() gives a string.",
          },
        ],
        questionIds: ["pyinput-f1"],
        searchTerms: ["input", "input()", "user types", "press enter", "returns a string", "str"],
      },
      {
        id: "py-convert",
        title: "Type conversion: int(), float(), str()",
        summary: "Type conversion changes a value from one data type to another.",
        demo: "py-convert",
        definition: {
          term: "Type conversion",
          text: "Type conversion means changing a value from one data type to another, for example from a string to an integer. It is needed because input() gives a string, but calculations need numbers.",
          syntax: 'int("12") → 12    float("2.5") → 2.5    str(99) → "99"',
        },
        memory: [
          "Type conversion: changing a value from one data type to another.",
          "Needed because input() gives a string, but calculations need numbers.",
          'int() converts to an integer: int("12") gives 12.',
          'float() converts to a float: float("2.5") gives 2.5.',
          'str() converts to a string: str(99) gives "99".',
        ],
        syntax: 'int("12")      # 12\nfloat("2.5")   # 2.5\nstr(99)        # "99"',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "The three conversion functions",
            headers: ["Function", "Converts to", "Example", "Result"],
            rows: [
              ["int()", "An integer", 'int("12")', "12"],
              ["float()", "A float", 'float("2.5")', "2.5"],
              ["str()", "A string", "str(99)", '"99"'],
            ],
            memory: "int for whole numbers, float for decimals, str for text.",
          },
        ],
        questionIds: ["pyinput-f2"],
        searchTerms: ["type conversion", "int()", "float()", "str()", "convert", "integer", "float", "string"],
      },
      {
        id: "py-predict",
        title: "Predicting conversion results and ValueError",
        summary: "int() cuts off the decimal part. It cannot convert a string that contains a decimal point.",
        demo: "py-predict",
        definition: {
          term: "ValueError",
          text: "int() removes the decimal part; it does not round up. int() cannot convert a string that contains a decimal point, so int(\"2.5\") gives a ValueError.",
          syntax: 'int(7.9) → 7     int("2.5") → ValueError',
        },
        memory: [
          '(a) int("25") + 5 → 30: "25" becomes the integer 25.',
          '(b) float("3") → 3.0: float() gives a number with a decimal part.',
          "(c) int(7.9) → 7: int() removes the decimal part; it does not round up.",
          '(d) str(12) + "3" → 123: "12" is joined with "3".',
          '(e) int("2.5") → ValueError: a string with a decimal point.',
        ],
        syntax: 'print(int("25") + 5)     # 30\nprint(float("3"))        # 3.0\nprint(int(7.9))          # 7\nprint(str(12) + "3")     # 123\nprint(int("2.5"))        # ValueError',
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "The five F3 statements",
            headers: ["Statement", "Output", "Why"],
            rows: [
              ['print(int("25") + 5)', "30", '"25" becomes the integer 25, and 25 + 5 = 30'],
              ['print(float("3"))', "3.0", "float() gives a number with a decimal part"],
              ["print(int(7.9))", "7", "int() removes the decimal part; it does not round up"],
              ['print(str(12) + "3")', "123", 'str(12) is "12", which is joined with "3"'],
              ['print(int("2.5"))', "ValueError", "int() cannot convert a string that contains a decimal point"],
            ],
            memory: "int() cuts, never rounds. No decimal strings into int().",
          },
        ],
        questionIds: ["pyinput-f3"],
        searchTerms: ["valueerror", "value error", "int(7.9)", "round", "predict", "decimal point"],
      },
      {
        id: "py-add",
        title: "Adding two input numbers: 30 vs 1020",
        summary: "Two strings joined with + give 1020. Convert with int() first to get 30.",
        demo: "py-add",
        definition: {
          term: "Concatenation versus addition",
          text: "input() always returns a string. When the + operator is used with two strings, it joins them (concatenation) instead of adding them. To do arithmetic, the inputs must first be converted into numbers using int() (or float() for decimal values).",
          syntax: '"10" + "20" → "1020"     10 + 20 → 30',
        },
        memory: [
          "input() always returns a string.",
          "+ with two strings joins them (concatenation) instead of adding them.",
          "Convert with int() (or float() for decimals) before doing arithmetic.",
          'Without int(): a holds "10", b holds "20", and a + b gives "1020".',
          "With int(): 10 + 20 gives the correct sum, 30.",
        ],
        syntax: "a = int(input())    # user types 10\nb = int(input())    # user types 20\ntotal = a + b\nprint(total)",
        syntaxLabel: { heading: "Program", panel: "Python" },
        comparisons: [
          {
            title: "Without int() versus with int()",
            headers: ["", "Without int()", "With int()"],
            rows: [
              ["Code", "a = input()", "a = int(input())"],
              ["a and b hold", '"10" and "20" (strings)', "10 and 20 (integers)"],
              ["What + does", "Joins the text (concatenation)", "Adds the numbers"],
              ["Output", "1020", "30"],
            ],
            memory: "Strings join, numbers add.",
          },
        ],
        questionIds: ["pyinput-a1"],
        searchTerms: ["sum", "add two numbers", "1020", "concatenation", "join", "int(input())"],
      },
      {
        id: "py-message",
        title: "Building a message with str()",
        summary: "+ cannot join a string and an integer. Convert the number with str() first.",
        demo: "py-message",
        definition: {
          term: "str() in a message",
          text: "The + operator cannot join a string and an integer, so the age is converted back to a string with str() before joining.",
          syntax: 'name + " will be " + str(age) + " years old in 2030"',
        },
        memory: [
          "The name is text, so it can stay a string.",
          "The birth year must be converted with int() to calculate the age.",
          "age = 2030 - year gives a number.",
          "+ cannot join a string and an integer: use str(age).",
          "Note the spaces inside the quotes.",
          'Without str(age): TypeError: can only concatenate str (not "int") to str.',
        ],
        syntax:
          'name = input()          # user types Ravi\nyear = int(input())     # user types 2008\nage = 2030 - year\nmessage = name + " will be " + str(age) + " years old in 2030"\nprint(message)',
        syntaxLabel: { heading: "Program", panel: "Python" },
        comparisons: [
          {
            title: "With str(age) versus without",
            headers: ["", "With str(age)", "Without str(age)"],
            rows: [
              ["Code", 'name + " will be " + str(age) + …', 'name + " will be " + age + …'],
              ["age is joined as", 'A string, "22"', "An integer, 22"],
              ["Result", "Ravi will be 22 years old in 2030", 'TypeError: can only concatenate str (not "int") to str'],
            ],
            memory: "Number into a message? Wrap it in str().",
          },
        ],
        questionIds: ["pyinput-a2"],
        searchTerms: ["str()", "message", "typeerror", "type error", "concatenate", "birth year", "age"],
      },
      {
        id: "py-float",
        title: "Using float() for decimal input",
        summary: "A temperature like 36.5 has a decimal point, so convert it with float(), not int().",
        demo: "py-float",
        definition: {
          term: "float() for decimals",
          text: "A temperature like 36.5 has a decimal point, so it must be stored as a float. float() is used because int(\"36.5\") gives a ValueError, and even int(36.5) would cut the value down to 36, giving a wrong answer.",
          syntax: "F = C × 9 / 5 + 32",
        },
        memory: [
          "The value from input() is always a string: type(c) shows <class 'str'>.",
          "c = float(c): type(c) now shows <class 'float'>.",
          "BODMAS: multiplication and division from left to right, then addition.",
          "36.5 × 9 = 328.5; 328.5 / 5 = 65.7; 65.7 + 32 = 97.7.",
          "int(\"36.5\") gives ValueError: invalid literal for int() with base 10: '36.5'.",
          "36.5 °C = 97.7 °F.",
        ],
        syntax: 'c = input()                 # user types 36.5\nprint(type(c))\nc = float(c)\nprint(type(c))\nf = c * 9 / 5 + 32\nprint("Fahrenheit:", f)',
        syntaxLabel: { heading: "Program", panel: "Python" },
        comparisons: [
          {
            title: "float() versus int() for 36.5",
            headers: ["", "float()", "int()"],
            rows: [
              ['On the string "36.5"', "36.5", "ValueError: invalid literal for int() with base 10: '36.5'"],
              ["On the number 36.5", "36.5", "36 (cut down: a wrong answer)"],
              ["Fahrenheit", "97.7", "The program stops"],
            ],
            memory: "Decimal input? Use float().",
          },
        ],
        questionIds: ["pyinput-a3"],
        searchTerms: ["celsius", "fahrenheit", "temperature", "float()", "bodmas", "36.5", "97.7"],
      },
      {
        id: "py-typecheck",
        title: "Checking conversions with type()",
        summary: "Use type() before and after each conversion to check that it really happened.",
        demo: "py-typecheck",
        definition: {
          term: "type()",
          text: "The type() function returns the data type (class) of any value or variable, such as <class 'str'> or <class 'int'>. Using type() before and after each conversion lets the programmer verify that the conversion really happened. This prevents errors and makes the program easier to debug.",
          syntax: "print(type(qty))  →  <class 'str'>",
        },
        memory: [
          "Both inputs start as strings: <class 'str'> <class 'str'>.",
          "Quantity is a whole number: int(). Price has a decimal point: float().",
          "An int multiplied by a float gives a float: 12 × 49.5 = 594.0.",
          "Join the amount to text with str(); without it, \"Total: \" + 594.0 gives a TypeError.",
          "int(\"49.5\") gives ValueError. int(float(\"49.5\")) gives 49.",
        ],
        syntax:
          'qty = input()          # user types 12\nprice = input()        # user types 49.5\nprint(type(qty), type(price))\nqty = int(qty)\nprice = float(price)\nprint(type(qty), type(price))\ntotal = qty * price\nmessage = "Total: " + str(total)\nprint(type(total), type(str(total)))\nprint(message)',
        syntaxLabel: { heading: "Program", panel: "Python" },
        comparisons: [
          {
            title: "What type() shows at each stage",
            headers: ["Stage", "Values", "type() shows"],
            rows: [
              ["After input()", 'qty = "12", price = "49.5"', "<class 'str'> <class 'str'>"],
              ["After int() and float()", "qty = 12, price = 49.5", "<class 'int'> <class 'float'>"],
              ["total = qty * price", "594.0", "<class 'float'>"],
              ["str(total)", '"594.0"', "<class 'str'>"],
            ],
            memory: "str, str → int, float → float → str.",
          },
        ],
        questionIds: ["pyinput-a4"],
        searchTerms: ["type()", "class", "billing", "debug", "int(float())", "49.5", "594.0"],
      },
    ],
    revision: [
      { label: "input()", text: "Pauses, waits for Enter, and always returns a string. User types 25: x stores \"25\".", conceptId: "py-input" },
      { label: "Conversion", text: 'int("12") → 12, float("2.5") → 2.5, str(99) → "99".', conceptId: "py-convert" },
      { label: "int() cuts", text: 'int(7.9) → 7, it does not round up. int("2.5") → ValueError.', conceptId: "py-predict" },
      { label: "30 vs 1020", text: '"10" + "20" joins to 1020. int() first gives 30.', conceptId: "py-add" },
      { label: "str()", text: 'Join a number to text with str(age). Without it: TypeError: can only concatenate str (not "int") to str.', conceptId: "py-message" },
      { label: "float()", text: "Decimal input like 36.5 needs float(). 36.5 × 9 / 5 + 32 = 97.7.", conceptId: "py-float" },
      { label: "type()", text: "Check before and after conversion: str, str → int, float → float → str. Total: 594.0.", conceptId: "py-typecheck" },
    ],
    quickCheck: [
      {
        id: "pyinput-q1",
        prompt: "The user types 25 for x = input(). What does x store?",
        options: ["25 (an integer)", '"25" (a string)', "25.0 (a float)", "Nothing"],
        answer: 1,
        explanation: "input() always returns a string, even if the user types a number.",
      },
      {
        id: "pyinput-q2",
        prompt: "What does print(int(7.9)) display?",
        options: ["8", "7", "7.9", "ValueError"],
        answer: 1,
        explanation: "int() removes the decimal part; it does not round up.",
      },
      {
        id: "pyinput-q3",
        prompt: 'What does print(int("2.5")) give?',
        options: ["2", "3", "2.5", "ValueError"],
        answer: 3,
        explanation: "int() cannot convert a string that contains a decimal point.",
      },
      {
        id: "pyinput-q4",
        prompt: "a = input() and b = input(). The user types 10 and 20. What does print(a + b) show?",
        options: ["30", "1020", "10 20", "TypeError"],
        answer: 1,
        explanation: "Both are strings, so + joins them (concatenation).",
      },
      {
        id: "pyinput-q5",
        prompt: 'Which fixes TypeError: can only concatenate str (not "int") to str in name + " will be " + age?',
        options: ["int(age)", "str(age)", "float(age)", "type(age)"],
        answer: 1,
        explanation: "+ cannot join a string and an integer, so convert the age with str().",
      },
      {
        id: "pyinput-q6",
        prompt: "What is 36.5 °C in Fahrenheit using c * 9 / 5 + 32?",
        options: ["97.7", "65.7", "328.5", "97"],
        answer: 0,
        explanation: "36.5 × 9 = 328.5; 328.5 / 5 = 65.7; 65.7 + 32 = 97.7.",
      },
      {
        id: "pyinput-q7",
        prompt: "qty is an int and price is a float. What does type(qty * price) show?",
        options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "An error"],
        answer: 1,
        explanation: "An int multiplied by a float gives a float.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pyinputQuestions.map((question) => [question.id, question]));

for (const topic of pyinputTopics) {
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
  for (const question of pyinputQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
