import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrargsQuestions } from "./mrargs";
import { PY, qc } from "./mrShared";

export const mrargsTopics: Topic[] = [
  {
    id: "mrargs",
    title: "Function Arguments",
    summary: "Positional arguments match parameters by order, keyword arguments by name, and default arguments fill in when the caller leaves a value out. Parameters with defaults must come last.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-arg-kinds",
        title: "Positional, keyword and default arguments",
        summary: "Give values by order, by name, or leave them out for the default.",
        demo: "mr-arg-kinds",
        definition: {
          term: "Kinds of arguments",
          text: "Positional arguments are matched to parameters by their order. Keyword arguments are matched by name (name=value), so their order does not matter. Default arguments have a value in the def line; if the caller leaves them out, the default is used.",
        },
        deeper: "Positional values are filled from left to right. If a default parameter came first, Python could not tell which parameter a single value belongs to. So def f(a=1, b): is a SyntaxError (non-default argument follows default argument), while def f(b, a=1): is correct.",
        memory: [
          "Positional → by order; keyword → by name; default → used when left out.",
          "greet(\"Ravi\") → Hello, Ravi (msg uses its default).",
          "greet(\"Ravi\", \"Hi\") → Hi, Ravi.",
          "greet(msg=\"Welcome\", name=\"Anita\") → Welcome, Anita.",
          "Defaults come last: def f(a=1, b): → SyntaxError: non-default argument follows default argument.",
        ],
        syntax: 'def greet(name, msg="Hello"):\n    print(msg + ",", name)\n\ngreet("Ravi")\ngreet("Ravi", "Hi")\ngreet(msg="Welcome", name="Anita")',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Three ways a parameter gets its value",
            headers: ["", "Positional", "Keyword", "Default"],
            rows: [
              ["Matched by", "Order", "Name (name=value)", "Not passed at all"],
              ["Order matters?", "Yes", "No", "—"],
              ["Example", "greet(\"Ravi\", \"Hi\")", "greet(msg=\"Welcome\", name=\"Anita\")", "greet(\"Ravi\") → msg = \"Hello\""],
            ],
            memory: "Order, name, or the value in the def line.",
          },
        ],
        questionIds: ["mrargs-f1", "mrargs-f2"],
        searchTerms: ["positional", "keyword argument", "default argument", "name=value", "non-default argument follows default argument", "SyntaxError"],
      },
      {
        id: "mr-arg-interest",
        title: "calc_interest with default arguments",
        summary: "Leave out rate and years, and the defaults 5 and 1 are used.",
        demo: "mr-arg-interest",
        definition: {
          term: "Simple interest function",
          text: "def calc_interest(principal, rate=5, years=1): return principal * rate * years / 100. With only principal = 10000 the defaults give 500.0; with 10000, 8, 2 positionally, or with years=2, principal=10000, rate=8 as keywords, the result is 1600.0.",
        },
        memory: [
          "calc_interest(10000) → 500.0 (rate 5 and years 1 are defaults).",
          "calc_interest(10000, 8, 2) → 1600.0 (positional).",
          "calc_interest(years=2, principal=10000, rate=8) → 1600.0 (keywords in any order).",
          "/ always gives a float, so the results end in .0.",
          "Marks: definition with defaults and return 2M; each call with its output 1M.",
        ],
        syntax: "def calc_interest(principal, rate=5, years=1):\n    return principal * rate * years / 100\n\nprint(calc_interest(10000))\nprint(calc_interest(10000, 8, 2))\nprint(calc_interest(years=2, principal=10000, rate=8))",
        syntaxLabel: PY,
        questionIds: ["mrargs-a1"],
        searchTerms: ["calc_interest", "simple interest", "500.0", "1600.0", "rate=5", "years=1", "P × R × T / 100"],
      },
    ],
    revision: [
      { label: "Positional", text: "Matched by order, left to right.", conceptId: "mr-arg-kinds" },
      { label: "Keyword", text: "Matched by name (name=value); order does not matter.", conceptId: "mr-arg-kinds" },
      { label: "Default", text: "Value in the def line, used when the caller leaves it out.", conceptId: "mr-arg-kinds" },
      { label: "Defaults last", text: "def f(a=1, b): → SyntaxError; def f(b, a=1): is correct.", conceptId: "mr-arg-kinds" },
      { label: "Interest", text: "calc_interest → 500.0, 1600.0, 1600.0.", conceptId: "mr-arg-interest" },
    ],
    quickCheck: [
      qc("mrargs-qc1", "def greet(name, msg=\"Hello\"). What does greet(\"Ravi\") print?", ["Hello, Ravi", "Ravi, Hello", "Hello Ravi", "Error"], 0, "msg is left out, so its default \"Hello\" is used: print(\"Hello\" + \",\", \"Ravi\") shows Hello, Ravi.", "def greet(name, msg=\"Hello\"): print(msg + \",\", name)"),
      qc("mrargs-qc2", "Which definition is a SyntaxError?", ["def f(a=1, b):", "def f(b, a=1):", "def f(a, b):", "def f(a=1, b=2):"], 0, "A parameter without a default cannot follow one with a default."),
      qc("mrargs-qc3", "What does print(calc_interest(10000)) show with rate=5, years=1?", ["500.0", "500", "50000.0", "1600.0"], 0, "10000 × 5 × 1 / 100 = 500.0; / gives a float.", "def calc_interest(principal, rate=5, years=1): return principal * rate * years / 100"),
    ],
    examTip: "For calc_interest, write each call with its output: 500.0, 1600.0 and 1600.0 (with .0, because / gives a float). Each call is 1 mark.",
  },
];

checkTopics(mrargsTopics, mrargsQuestions);
