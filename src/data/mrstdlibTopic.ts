import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrstdlibQuestions } from "./mrstdlib";
import { PY, qc } from "./mrShared";

export const mrstdlibTopics: Topic[] = [
  {
    id: "mrstdlib",
    title: "Python Standard Library",
    summary: "The Standard Library is the set of ready-made modules that comes with Python (math, random, datetime). A module is used after importing it: import module, from module import name, or import module as alias.",
    counts: { total: 2, foundational: 1, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-std-lib",
        title: "The Standard Library and its modules",
        summary: "Python comes with ready-made toolboxes: just import one and use it.",
        demo: "mr-std-lib",
        definition: {
          term: "Python Standard Library",
          text: "The Python Standard Library is the large set of ready-made modules that comes with Python, so no installation is needed. A module is used after importing it. math: mathematical functions and constants (sqrt, pow, pi, ceil, floor). random: random numbers (randint, choice). datetime: dates and times.",
        },
        memory: [
          "Comes with Python: no installation is needed.",
          "math: sqrt, pow, pi, ceil, floor.",
          "random: randint, choice. datetime: dates and times.",
          "math.sqrt(81) → 9.0; math.ceil(4.2) → 5; math.floor(4.8) → 4.",
          "Without import math, math.sqrt gives NameError: name 'math' is not defined.",
        ],
        syntax: "import math\nprint(math.sqrt(81), math.ceil(4.2), math.floor(4.8))",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Three standard modules",
            headers: ["Module", "Used for", "Examples"],
            rows: [
              ["math", "Mathematical functions and constants", "sqrt, pow, pi, ceil, floor"],
              ["random", "Random numbers", "randint, choice"],
              ["datetime", "Dates and times", "dates and times"],
            ],
            memory: "math, random, datetime: all ready-made, just import.",
          },
        ],
        questionIds: ["mrstdlib-f1"],
        searchTerms: ["standard library", "module", "math", "random", "datetime", "sqrt", "ceil", "floor"],
      },
      {
        id: "mr-std-import",
        title: "Three ways of importing",
        summary: "Three ways to bring a module in; only the name you type changes.",
        demo: "mr-std-import",
        definition: {
          term: "import",
          text: "import brings a module’s code into the program. The three forms differ only in how the names are written afterwards. import module: the whole module is imported, and names are used with the module name (math.sqrt(25)). from module import name: only the chosen names are imported and used directly (pi). import module as alias: the module gets a short name (m.pow(2, 3)).",
        },
        memory: [
          "math.sqrt(25) → 5.0; pi → 3.141592653589793; m.pow(2, 3) → 8.0.",
          "Area for r = 7: round(math.pi * r ** 2, 2) → 153.94.",
          "math.sqrt(144) → 12.0 (sqrt always gives a float).",
          "Marks: three forms with examples 3M; area 1M; square root 1M.",
        ],
        syntax: 'import math\nfrom math import pi\nimport math as m\n\nr = 7\narea = round(math.pi * r ** 2, 2)\nprint("Area of circle:", area)\nprint("Square root of 144:", math.sqrt(144))',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Three ways of importing",
            headers: ["Form", "Example", "Then write"],
            rows: [
              ["import module", "import math", "math.sqrt(25)"],
              ["from module import name", "from math import pi", "pi"],
              ["import module as alias", "import math as m", "m.pow(2, 3)"],
            ],
            memory: "Full name, just the name, or a short name.",
          },
        ],
        questionIds: ["mrstdlib-a1"],
        searchTerms: ["import", "from math import pi", "import math as m", "alias", "area of circle", "153.94", "math.sqrt(144)"],
      },
    ],
    revision: [
      { label: "Library", text: "Ready-made modules that come with Python; no installation is needed.", conceptId: "mr-std-lib" },
      { label: "Modules", text: "math (sqrt, ceil, floor, pi), random (randint, choice), datetime.", conceptId: "mr-std-lib" },
      { label: "math", text: "math.sqrt(81), math.ceil(4.2), math.floor(4.8) → 9.0 5 4.", conceptId: "mr-std-lib" },
      { label: "Imports", text: "import math → math.sqrt; from math import pi → pi; import math as m → m.pow.", conceptId: "mr-std-import" },
      { label: "Circle", text: "r = 7 → 153.94; math.sqrt(144) → 12.0.", conceptId: "mr-std-import" },
    ],
    quickCheck: [
      qc("mrstdlib-qc1", "After from math import pi, how do you write pi?", ["pi", "math.pi", "m.pi", "math(pi)"], 0, "from … import brings the name in directly."),
      qc("mrstdlib-qc2", "What does print(math.sqrt(144)) show?", ["12.0", "12", "144", "Error"], 0, "math.sqrt always returns a float."),
      qc("mrstdlib-qc3", "What does round(math.pi * 7 ** 2, 2) give?", ["153.94", "153.93804", "154", "153.9"], 0, "π × 49 ≈ 153.938, rounded to 2 decimals."),
    ],
    examTip: "The three import forms are worth 3 marks only with an example each: show the import line AND how the name is written afterwards (math.sqrt(25), pi, m.pow(2, 3)).",
  },
];

checkTopics(mrstdlibTopics, mrstdlibQuestions);
