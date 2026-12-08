import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrfuncQuestions } from "./mrfunc";
import { PY, qc } from "./mrShared";

export const mrfuncTopics: Topic[] = [
  {
    id: "mrfunc",
    title: "Functions",
    summary: "A function is a named block of code defined once with def and called many times. Values go in through parameters and come back with return; several values come back as a tuple. A list passed to a function is the same object.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-fn-def",
        title: "Defining and calling a function",
        summary: "A function is a small machine: values go in, a result comes out.",
        demo: "mr-fn-def",
        definition: {
          term: "Function",
          text: "A function is a named block of code that does one job. It is defined once with def and can be called many times. Values go in through parameters, and the result comes back with return.",
        },
        memory: [
          "Defined once with def, called many times.",
          "Parameters take the values in; return sends the result back.",
          "square(4) → 16, square(9) → 81.",
          "Defining a function does not run it: only a call runs the body.",
          "def name(parameters):\n    return result",
        ],
        syntax: "def square(n):\n    return n * n\n\nprint(square(4))\nprint(square(9))",
        syntaxLabel: PY,
        questionIds: ["mrfunc-f1"],
        searchTerms: ["function", "def", "return", "parameter", "call", "square"],
      },
      {
        id: "mr-fn-multi",
        title: "Returning several values",
        summary: "return a, b sends back two answers together in one bundle.",
        demo: "mr-fn-multi",
        definition: {
          term: "Returning more than one value",
          text: "Write the values separated by commas after return. Python packs them into a tuple, and the caller can unpack them into separate variables.",
        },
        memory: [
          "return min(a), max(a) returns the tuple (min, max).",
          "lo, hi = min_max([4, 9, 1]) → lo = 1, hi = 9.",
          "print(min_max([4, 9, 1])) shows the tuple (1, 9).",
          "return min(a), max(a)\nlo, hi = min_max(a)",
        ],
        syntax: "def min_max(a):\n    return min(a), max(a)\n\nlo, hi = min_max([4, 9, 1])\nprint(lo, hi)\nprint(min_max([4, 9, 1]))",
        syntaxLabel: PY,
        questionIds: ["mrfunc-f2"],
        searchTerms: ["return several values", "tuple", "unpack", "min_max", "lo, hi"],
      },
      {
        id: "mr-fn-mutable",
        title: "Mutable objects passed to a function",
        summary: "Changing the list inside a function changes it outside too, but making a new list doesn’t.",
        demo: "mr-fn-mutable",
        definition: {
          term: "Passing a mutable object",
          text: "Lists are mutable and are passed as a reference to the same object, so data.append(4) changes the caller’s list nums (it becomes [1, 2, 3, 4]). The statement data = [10, 20] only rebinds the local name data to a new list; it does not affect nums.",
        },
        memory: [
          "Output of the Set 1 Q8 program: [10, 20] then [1, 2, 3, 4].",
          "data and nums point to the same list while data.append(4) runs.",
          "data = [10, 20] makes data point to a new list; nums is not affected.",
          "Marks: output 2M, justification 3M.",
          "append changes the shared list · = only rebinds the local name",
        ],
        syntax: "def modify(data):\n    data.append(4)\n    data = [10, 20]\n    print(data)\n\nnums = [1, 2, 3]\nmodify(nums)\nprint(nums)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Inside the function: change vs rebind",
            headers: ["", "data.append(4)", "data = [10, 20]"],
            rows: [
              ["What it does", "Changes the list data points to", "Makes data point to a new list"],
              ["Effect on nums", "nums changes too (same object)", "None"],
              ["nums afterwards", "[1, 2, 3, 4]", "Still [1, 2, 3, 4]"],
            ],
            memory: "Changing the object is shared; rebinding the name is local.",
          },
        ],
        questionIds: ["mrfunc-a1"],
        searchTerms: ["mutable", "reference", "same object", "rebind", "append", "modify(nums)", "local name"],
      },
    ],
    revision: [
      { label: "Function", text: "A named block of code; defined once with def, called many times.", conceptId: "mr-fn-def" },
      { label: "return", text: "Parameters take values in; return sends the result back. square(4) → 16.", conceptId: "mr-fn-def" },
      { label: "Several values", text: "return a, b packs a tuple; lo, hi = … unpacks it.", conceptId: "mr-fn-multi" },
      { label: "Shared list", text: "data.append(4) changes nums too: same object.", conceptId: "mr-fn-mutable" },
      { label: "Rebind", text: "data = [10, 20] only changes the local name → prints [10, 20], nums is [1, 2, 3, 4].", conceptId: "mr-fn-mutable" },
    ],
    quickCheck: [
      qc("mrfunc-qc1", "def square(n): return n * n. What does print(square(9)) show?", ["81", "18", "9", "None"], 0, "9 × 9 = 81."),
      qc("mrfunc-qc2", "What does print(min_max([4, 9, 1])) show if min_max returns min(a), max(a)?", ["(1, 9)", "1 9", "[1, 9]", "1"], 0, "Several return values are packed into a tuple."),
      qc("mrfunc-qc3", "After modify(nums) from Set 1 Q8, what does print(nums) show?", ["[1, 2, 3, 4]", "[10, 20]", "[1, 2, 3]", "[10, 20, 4]"], 0, "append changed the shared list; the rebinding only affected the local name data.", "def modify(data): data.append(4) → data = [10, 20] → print(data). Main program: nums = [1, 2, 3] → modify(nums) → print(nums)."),
    ],
    examTip: "For a predict-the-output question on functions, the output earns 2 marks and the justification 3: explain “same object” for append and “rebinds the local name” for =.",
  },
];

checkTopics(mrfuncTopics, mrfuncQuestions);
