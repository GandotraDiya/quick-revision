import type { Question } from "../types";
import { lines, out, py, scheme, text } from "./mrShared";

export const mrstdlibQuestions: Question[] = [
  {
    id: "mrstdlib-f1",
    topicId: "mrstdlib",
    conceptId: "mr-std-lib",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Python Standard Library",
    marks: 2,
    statement: "What is the Python Standard Library? Name three modules and what they are used for.",
    answer: [
      text("The Python Standard Library is the large set of ready-made modules that comes with Python, so no installation is needed. A module is used after importing it."),
      ...lines("math: mathematical functions and constants (sqrt, pow, pi, ceil, floor).\nrandom: random numbers (randint, choice).\ndatetime: dates and times."),
      py("import math\nprint(math.sqrt(81), math.ceil(4.2), math.floor(4.8))"),
      out("9.0 5 4"),
    ],
    keywords: ["ready-made modules", "no installation is needed"],
  },
  {
    id: "mrstdlib-a1",
    topicId: "mrstdlib",
    conceptId: "mr-std-import",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Three ways of importing",
    marks: 5,
    statement: "Explain, with an example for each, the three ways of importing in Python: import module, from module import name, and import module as alias. Write a program using the math module to find the area of a circle of radius 7 (rounded to 2 decimals) and the square root of 144.",
    source: "Mid-2 Set 2, Q7",
    answer: [
      text("Concept: import brings a module’s code into the program. The three forms differ only in how the names are written afterwards."),
      ...lines(
        "import module: the whole module is imported, and names are used with the module name: import math, then math.sqrt(25).\nfrom module import name: only the chosen names are imported and used directly, without the module name: from math import pi, then pi.\nimport module as alias: the module gets a short name: import math as m, then m.pow(2, 3).",
      ),
      py('import math\nfrom math import pi\nimport math as m\n\nprint(math.sqrt(25))\nprint(pi)\nprint(m.pow(2, 3))\n\nr = 7\narea = round(math.pi * r ** 2, 2)\nprint("Area of circle:", area)\nprint("Square root of 144:", math.sqrt(144))'),
      out("5.0\n3.141592653589793\n8.0\nArea of circle: 153.94\nSquare root of 144: 12.0"),
      scheme("Scheme: three import forms with examples – 3M; area of circle rounded to 2 decimals – 1M; square root of 144 – 1M."),
    ],
    keywords: ["how the names are written afterwards"],
  },
];
