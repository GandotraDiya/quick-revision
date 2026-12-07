import type { Question } from "../types";
import { lines, out, py, scheme, text } from "./mrShared";

export const mrargsQuestions: Question[] = [
  {
    id: "mrargs-f1",
    topicId: "mrargs",
    conceptId: "mr-arg-kinds",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Function Arguments",
    marks: 3,
    statement: "Explain positional, keyword and default arguments with one example.",
    answer: [
      ...lines("Positional arguments are matched to parameters by their order.\nKeyword arguments are matched by name (name=value), so their order does not matter.\nDefault arguments have a value in the def line; if the caller leaves them out, the default is used."),
      py('def greet(name, msg="Hello"):\n    print(msg + ",", name)\n\ngreet("Ravi")\ngreet("Ravi", "Hi")\ngreet(msg="Welcome", name="Anita")'),
      out("Hello, Ravi\nHi, Ravi\nWelcome, Anita"),
    ],
    keywords: ["by their order", "by name", "the default is used"],
  },
  {
    id: "mrargs-f2",
    topicId: "mrargs",
    conceptId: "mr-arg-kinds",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Order of default parameters",
    marks: 2,
    statement: "Why must parameters with default values come after parameters without defaults?",
    answer: [
      text("Positional values are filled from left to right. If a default parameter came first, Python could not tell which parameter a single value belongs to. So def f(a=1, b): is a SyntaxError (non-default argument follows default argument), while def f(b, a=1): is correct."),
    ],
    keywords: ["filled from left to right", "SyntaxError"],
  },
  {
    id: "mrargs-a1",
    topicId: "mrargs",
    conceptId: "mr-arg-interest",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "calc_interest with default arguments",
    marks: 5,
    statement: "Write a function calc_interest(principal, rate, years) that returns the simple interest (P × R × T / 100) with default values rate = 5 and years = 1. Call it (a) with only principal = 10000, (b) with positional values 10000, 8, 2, and (c) with keyword arguments in a different order (years=2, principal=10000, rate=8). Show the output of each call.",
    source: "Mid-2 Set 1, Q7",
    answer: [
      py("def calc_interest(principal, rate=5, years=1):\n    return principal * rate * years / 100\n\nprint(calc_interest(10000))\nprint(calc_interest(10000, 8, 2))\nprint(calc_interest(years=2, principal=10000, rate=8))"),
      out("500.0\n1600.0\n1600.0"),
      scheme("Scheme: function definition with default arguments and return – 2M; three calls (positional / default / keyword) – 1M each for (a), (b), (c) with correct outputs, total 3M. (Outputs: 500.0, 1600.0, 1600.0.)"),
    ],
    keywords: [],
  },
];
