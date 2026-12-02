import type { Question } from "../types";

export const pyintroQuestions: Question[] = [
  {
    id: "pyintro-f1",
    topicId: "pyintro",
    conceptId: "py-quotes",
    code: "F1",
    classification: "F",
    important: true,
    subtopic: "print() with and without quotes",
    marks: 2,
    statement:
      "A student writes print(4 * 3) on one line and print('4 * 3') on the next line. State what each line displays and explain why the two outputs are different.",
    answer: [
      {
        kind: "bullets",
        items: [
          "print(4 * 3) has no quotes, so Python treats 4 * 3 as a calculation. It multiplies the numbers and displays 12.",
          "print('4 * 3') has quotes, so Python treats 4 * 3 as a string (plain text). It displays the text exactly as written: 4 * 3.",
        ],
      },
      { kind: "note", text: "Rule: anything inside quotes is printed as it is; an expression without quotes is calculated first." },
      { kind: "code", label: "Python", code: "print(4 * 3)\nprint('4 * 3')" },
      { kind: "code", label: "Output", code: "12\n4 * 3" },
    ],
    keywords: ["no quotes", "calculation", "has quotes", "string (plain text)"],
  },
  {
    id: "pyintro-f2",
    topicId: "pyintro",
    conceptId: "py-print",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "The print() function",
    marks: 2,
    statement: "What is the print() function in Python? Write one example of its use.",
    answer: [
      {
        kind: "bullets",
        items: [
          "print() is a built-in Python function that displays a message or a value on the screen (output).",
          "Text must be written inside quotes; numbers and calculations can be written without quotes.",
          "Each print() statement shows its output on a new line.",
        ],
      },
      { kind: "note", text: 'Example: print("Welcome to Python") displays Welcome to Python.' },
    ],
    keywords: ["built-in Python function", "displays", "inside quotes", "new line"],
  },
  {
    id: "pyintro-f3",
    topicId: "pyintro",
    conceptId: "py-nameerror",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Quotes in print() and NameError",
    marks: 2,
    statement: "Why must text be written inside quotes in a print() statement? What happens if the quotes are missing, as in print(Hello)?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Quotes tell Python that the value is a string (text) that must be printed exactly as written.",
          "Without quotes, Python thinks Hello is the name of a variable.",
          "Since no variable named Hello exists, the program stops with an error: NameError: name 'Hello' is not defined.",
        ],
      },
      { kind: "note", text: 'Correct form: print("Hello") displays Hello.' },
    ],
    keywords: ["string (text)", "name of a variable", "NameError"],
  },
  {
    id: "pyintro-a1",
    topicId: "pyintro",
    conceptId: "py-software",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Software, code and Python vs Java",
    marks: 5,
    statement:
      "Describe what software and code are, and illustrate how Python allows programmers to create software with minimal code by comparing the effort needed to print Hello World in Java versus Python.",
    answer: [
      {
        kind: "text",
        text: "Concept: Software is a set of instructions given to hardware (the computer) to perform tasks, for example a calculator app or a web browser. Code is the set of instructions a programmer writes in a programming language to create that software. Python is popular because it lets us build software with very little code, so beginners can focus on the logic instead of long syntax.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          "The programmer decides the task, for example: display Hello World! on the screen.",
          "The task is written as code in a programming language.",
          "In Java, even this simple task needs a class definition, a main method declaration and the System.out.println() statement, which takes about 5 lines.",
          "In Python, the same task needs only one line using print().",
          "Less code means faster writing, easier reading and fewer chances of mistakes. This is why Python is called easy to learn and powerful.",
        ],
      },
      { kind: "text", text: "Example:" },
      { kind: "text", text: "Java:" },
      {
        kind: "code",
        label: "Java",
        code: 'class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello World!");\n    }\n}',
      },
      { kind: "text", text: "Python:" },
      { kind: "code", label: "Python", code: 'print("Hello World!")' },
      { kind: "text", text: "Output of both programs: Hello World!" },
      { kind: "text", text: "Java needs 5 lines, while Python needs only 1 line for the same result." },
    ],
    keywords: ["Software", "Code", "very little code", "5 lines", "one line"],
  },
  {
    id: "pyintro-a2",
    topicId: "pyintro",
    conceptId: "py-format",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Formatted output with print()",
    marks: 5,
    statement:
      "Write a Python program that uses print() statements to display the following bus ticket exactly. The total fare (3 tickets at ₹150 each) must be calculated by Python, not typed directly.",
    statementCode: {
      label: "Expected output",
      code: "CITY BUS TICKET\nFrom: Hyderabad\nTo: Warangal\nTickets: 3\nTotal Fare: 450",
    },
    answer: [
      {
        kind: "text",
        text: "Concept: The print() function displays output on the screen. Text written inside quotes is printed exactly as typed, while a calculation written without quotes is worked out first. When print() is given a string and a value separated by a comma, it prints both with one space between them. Each print() starts a new line, so we need one statement for each line of the ticket.",
      },
      { kind: "text", text: "Steps:" },
      {
        kind: "bullets",
        items: [
          'Print the heading as a string: print("CITY BUS TICKET").',
          'Print the "From" and "To" lines as plain strings.',
          'Print the "Tickets" line as a string.',
          'For the fare, write the label "Total Fare:" in quotes and the calculation 3 * 150 without quotes, separated by a comma.',
          "Python calculates 3 × 150 = 450 and prints it after the label with one space.",
        ],
      },
      { kind: "text", text: "Example:" },
      {
        kind: "code",
        label: "Python",
        code: 'print("CITY BUS TICKET")\nprint("From: Hyderabad")\nprint("To: Warangal")\nprint("Tickets: 3")\nprint("Total Fare:", 3 * 150)',
      },
      { kind: "code", label: "Output", code: "CITY BUS TICKET\nFrom: Hyderabad\nTo: Warangal\nTickets: 3\nTotal Fare: 450" },
      {
        kind: "text",
        text: "The fare 450 is computed by Python, so if the number of tickets changes, only the calculation needs to be changed.",
      },
    ],
    keywords: ["separated by a comma", "one space", "new line", "3 * 150"],
  },
];
