import type { Question, Topic } from "../types";
import { pyintroQuestions } from "./pyintro";

const PY = { heading: "Syntax", panel: "Python" };

export const pyintroTopics: Topic[] = [
  {
    id: "pyintro",
    title: "Introduction to Python and Output",
    summary: "What software and code are, why Python needs less code than Java, and how print() displays text, numbers and calculations.",
    counts: { total: 5, foundational: 3, applied: 2, important: 3 },
    concepts: [
      {
        id: "py-software",
        title: "Software and code",
        summary: "Software is a set of instructions for the computer. Code is how a programmer writes those instructions.",
        demo: "py-software",
        definition: {
          term: "Software and code",
          text: "Software is a set of instructions given to hardware (the computer) to perform tasks, for example a calculator app or a web browser. Code is the set of instructions a programmer writes in a programming language to create that software.",
          syntax: "task → code → computer runs it → result on screen",
        },
        memory: [
          "Software = a set of instructions given to hardware (the computer) to perform tasks.",
          "Examples of software: a calculator app, a web browser.",
          "Code = the set of instructions a programmer writes in a programming language.",
          "Step 1: the programmer decides the task. Step 2: the task is written as code.",
          "Python lets us build software with very little code, so beginners can focus on the logic instead of long syntax.",
        ],
        syntax: '# Task: display Hello World! on the screen\nprint("Hello World!")',
        syntaxLabel: { heading: "Example", panel: "Python" },
        comparisons: [
          {
            title: "Software versus code",
            headers: ["", "Software", "Code"],
            rows: [
              ["What it is", "A set of instructions given to hardware (the computer) to perform tasks", "The set of instructions a programmer writes in a programming language"],
              ["Who uses it", "The computer runs it", "The programmer writes it"],
              ["Example", "A calculator app or a web browser", 'print("Hello World!")'],
            ],
            memory: "Code is written by the programmer to create software.",
          },
        ],
        questionIds: ["pyintro-a1"],
        searchTerms: ["software", "code", "hardware", "instructions", "programming language", "calculator app", "web browser"],
      },
      {
        id: "py-vs-java",
        title: "Python vs Java: less code",
        summary: "Printing Hello World! takes about 5 lines in Java and only 1 line in Python.",
        demo: "py-vs-java",
        definition: {
          term: "Python needs less code",
          text: "Python is popular because it lets us build software with very little code, so beginners can focus on the logic instead of long syntax. In Java, printing Hello World! needs a class definition, a main method declaration and the System.out.println() statement; in Python it needs only one line using print().",
        },
        memory: [
          "Java: class definition + main method declaration + System.out.println() = about 5 lines.",
          "Python: one line using print().",
          "Output of both programs: Hello World!",
          "Less code means faster writing, easier reading and fewer chances of mistakes.",
          "This is why Python is called easy to learn and powerful.",
        ],
        syntax: 'print("Hello World!")',
        syntaxLabel: { heading: "Python: one line", panel: "Python" },
        comparisons: [
          {
            title: "Hello World! in Java versus Python",
            headers: ["", "Java", "Python"],
            rows: [
              ["Lines needed", "About 5 lines", "Only 1 line"],
              ["What is needed", "A class definition, a main method declaration and the System.out.println() statement", "One print() statement"],
              ["Ease of reading", "Long syntax around one statement", "Less code: faster writing, easier reading, fewer chances of mistakes"],
              ["Output", "Hello World!", "Hello World!"],
            ],
            memory: "Same output: Java 5 lines, Python 1 line.",
          },
        ],
        questionIds: [],
        alsoShowQuestionIds: ["pyintro-a1"],
        searchTerms: ["java", "python vs java", "hello world", "class", "main method", "system.out.println", "less code"],
      },
      {
        id: "py-print",
        title: "The print() function",
        summary: "print() displays a message or a value on the screen. Each print() starts a new line.",
        demo: "py-print",
        definition: {
          term: "print()",
          text: "print() is a built-in Python function that displays a message or a value on the screen (output).",
          syntax: 'print("text")   print(number)   print(calculation)',
        },
        memory: [
          "print() is a built-in Python function.",
          "It displays a message or a value on the screen (output).",
          "Text must be written inside quotes.",
          "Numbers and calculations can be written without quotes.",
          "Each print() statement shows its output on a new line.",
          'Example: print("Welcome to Python") displays Welcome to Python.',
        ],
        syntax: 'print("Welcome to Python")\n\n# Output\n# Welcome to Python',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "What goes inside print()",
            headers: ["Inside print()", "Quotes?", "Example", "Displays"],
            rows: [
              ["Text", "Must be inside quotes", 'print("Welcome to Python")', "Welcome to Python"],
              ["A number", "Can be written without quotes", "print(450)", "450"],
              ["A calculation", "Can be written without quotes", "print(3 * 150)", "450"],
            ],
            memory: "Text in quotes; numbers and calculations without.",
          },
        ],
        questionIds: ["pyintro-f2"],
        searchTerms: ["print", "print()", "built-in function", "output", "display", "new line"],
      },
      {
        id: "py-quotes",
        title: "Quotes vs no quotes in print()",
        summary: "Inside quotes is printed as it is. Without quotes, the expression is calculated first.",
        demo: "py-quotes",
        definition: {
          term: "Quotes in print()",
          text: "Anything inside quotes is printed as it is; an expression without quotes is calculated first.",
          syntax: "print(4 * 3) → 12     print('4 * 3') → 4 * 3",
        },
        memory: [
          "print(4 * 3): no quotes, so 4 * 3 is a calculation. Displays 12.",
          "print('4 * 3'): quotes, so 4 * 3 is a string (plain text). Displays 4 * 3.",
          "Rule: anything inside quotes is printed as it is.",
          "Rule: an expression without quotes is calculated first.",
        ],
        syntax: "print(4 * 3)\nprint('4 * 3')\n\n# Output\n# 12\n# 4 * 3",
        syntaxLabel: { heading: "Example", panel: "Python" },
        comparisons: [
          {
            title: "With quotes versus without quotes",
            headers: ["", "Without quotes", "With quotes"],
            rows: [
              ["Code", "print(4 * 3)", "print('4 * 3')"],
              ["Python treats 4 * 3 as", "A calculation", "A string (plain text)"],
              ["What happens", "It multiplies the numbers", "It is printed exactly as written"],
              ["Displays", "12", "4 * 3"],
            ],
            memory: "Quotes: printed as it is. No quotes: calculated first.",
          },
        ],
        questionIds: ["pyintro-f1"],
        searchTerms: ["quotes", "string", "plain text", "calculation", "expression", "4 * 3"],
      },
      {
        id: "py-nameerror",
        title: "Missing quotes and NameError",
        summary: "Without quotes, Python reads a word as a variable name. If no such variable exists, the program stops with a NameError.",
        demo: "py-nameerror",
        definition: {
          term: "NameError",
          text: "Quotes tell Python that the value is a string (text) that must be printed exactly as written. Without quotes, Python thinks Hello is the name of a variable. Since no variable named Hello exists, the program stops with an error: NameError: name 'Hello' is not defined.",
        },
        memory: [
          "Quotes tell Python the value is a string (text), printed exactly as written.",
          "Without quotes, Python thinks Hello is the name of a variable.",
          "No variable named Hello exists, so the program stops with an error.",
          "The error: NameError: name 'Hello' is not defined.",
          'Correct form: print("Hello") displays Hello.',
        ],
        syntax: "print(Hello)\n# NameError: name 'Hello' is not defined\n\nprint(\"Hello\")\n# Hello",
        syntaxLabel: { heading: "Wrong and correct", panel: "Python" },
        comparisons: [
          {
            title: "Missing quotes versus correct form",
            headers: ["", "print(Hello)", 'print("Hello")'],
            rows: [
              ["Python thinks Hello is", "The name of a variable", "A string (text)"],
              ["Result", "The program stops with an error", "Hello is printed exactly as written"],
              ["Displays", "NameError: name 'Hello' is not defined", "Hello"],
            ],
            memory: "No quotes, no variable: NameError.",
          },
        ],
        questionIds: ["pyintro-f3"],
        searchTerms: ["nameerror", "name error", "not defined", "variable", "missing quotes", "print(hello)"],
      },
      {
        id: "py-format",
        title: "Formatted output with print()",
        summary: "One print() for each line. A string and a calculation separated by a comma print with one space between them.",
        demo: "py-format",
        definition: {
          term: "Formatted output",
          text: "When print() is given a string and a value separated by a comma, it prints both with one space between them. Each print() starts a new line, so we need one statement for each line of the ticket.",
          syntax: 'print("Total Fare:", 3 * 150) → Total Fare: 450',
        },
        memory: [
          "Text inside quotes is printed exactly as typed.",
          "A calculation without quotes is worked out first.",
          "A string and a value separated by a comma print with one space between them.",
          "Each print() starts a new line: one statement for each line of the ticket.",
          "The fare 450 is computed by Python, so if the number of tickets changes, only the calculation needs to be changed.",
        ],
        syntax: 'print("CITY BUS TICKET")\nprint("From: Hyderabad")\nprint("To: Warangal")\nprint("Tickets: 3")\nprint("Total Fare:", 3 * 150)',
        syntaxLabel: { heading: "Program", panel: "Python" },
        comparisons: [
          {
            title: "Typed fare versus calculated fare",
            headers: ["", 'print("Total Fare: 450")', 'print("Total Fare:", 3 * 150)'],
            rows: [
              ["Who works out 450", "Typed directly", "Calculated by Python (3 × 150)"],
              ["Separator", "None: one string", "A comma: one space between label and value"],
              ["Tickets change", "The fare must be worked out and retyped", "Only the calculation needs to be changed"],
            ],
            memory: "Label in quotes, comma, calculation without quotes.",
          },
        ],
        questionIds: ["pyintro-a2"],
        searchTerms: ["bus ticket", "formatted output", "comma", "one space", "total fare", "3 * 150"],
      },
    ],
    revision: [
      { label: "Software", text: "A set of instructions given to hardware (the computer) to perform tasks. Example: a calculator app.", conceptId: "py-software" },
      { label: "Code", text: "The set of instructions a programmer writes in a programming language to create software.", conceptId: "py-software" },
      { label: "Java vs Python", text: "Hello World!: Java needs about 5 lines (class, main method, println); Python needs 1 line.", conceptId: "py-vs-java" },
      { label: "print()", text: "A built-in function that displays a message or a value on the screen. Each print() is a new line.", conceptId: "py-print" },
      { label: "Quotes", text: "Inside quotes is printed as it is; without quotes it is calculated first. print(4 * 3) → 12, print('4 * 3') → 4 * 3.", conceptId: "py-quotes" },
      { label: "NameError", text: "print(Hello): Hello is read as a variable that does not exist. NameError: name 'Hello' is not defined.", conceptId: "py-nameerror" },
      { label: "Comma", text: 'print("Total Fare:", 3 * 150) prints Total Fare: 450, with one space between them.', conceptId: "py-format" },
    ],
    quickCheck: [
      {
        id: "pyintro-q1",
        prompt: "What does print(4 * 3) display?",
        options: ["4 * 3", "12", "43", "NameError"],
        answer: 1,
        explanation: "There are no quotes, so Python treats 4 * 3 as a calculation and displays 12.",
      },
      {
        id: "pyintro-q2",
        prompt: "What does print('4 * 3') display?",
        options: ["12", "'4 * 3'", "4 * 3", "An error"],
        answer: 2,
        explanation: "With quotes, 4 * 3 is a string (plain text) and is printed exactly as written.",
      },
      {
        id: "pyintro-q3",
        prompt: "What happens when you run print(Hello)?",
        options: ["It displays Hello", "It displays nothing", "NameError: name 'Hello' is not defined", "It displays 'Hello'"],
        answer: 2,
        explanation: "Without quotes, Python thinks Hello is a variable. No such variable exists, so the program stops with a NameError.",
      },
      {
        id: "pyintro-q4",
        prompt: "Which line prints Hello World! correctly in Python?",
        options: ['print("Hello World!")', "print(Hello World!)", 'System.out.println("Hello World!")', 'Print "Hello World!"'],
        answer: 0,
        explanation: "Python needs only one line using print(), with the text inside quotes.",
      },
      {
        id: "pyintro-q5",
        prompt: "About how many lines does Java need to print Hello World!?",
        options: ["1", "2", "5", "10"],
        answer: 2,
        explanation: "Java needs a class definition, a main method declaration and System.out.println(): about 5 lines.",
      },
      {
        id: "pyintro-q6",
        prompt: 'What does print("Total Fare:", 3 * 150) display?',
        options: ["Total Fare: 3 * 150", "Total Fare:450", "Total Fare: 450", '"Total Fare:" 450'],
        answer: 2,
        explanation: "The calculation is worked out first, and the comma prints the label and the value with one space between them.",
      },
      {
        id: "pyintro-q7",
        prompt: "Software is…",
        options: [
          "A set of instructions given to hardware (the computer) to perform tasks",
          "The keyboard and screen of a computer",
          "Only the Python language",
          "An error message",
        ],
        answer: 0,
        explanation: "Software is a set of instructions given to hardware to perform tasks, for example a calculator app or a web browser.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(pyintroQuestions.map((question) => [question.id, question]));

for (const topic of pyintroTopics) {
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
  for (const question of pyintroQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
