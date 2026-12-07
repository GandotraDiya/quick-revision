import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrbuiltinQuestions } from "./mrbuiltin";
import { PY, qc } from "./mrShared";

export const mrbuiltinTopics: Topic[] = [
  {
    id: "mrbuiltin",
    title: "Built-in Functions",
    summary: "Ready-to-use functions such as len, min, max, sum, sorted, round, abs and type. sorted() returns a new list while sort() changes the list itself, and min, max, sum and len together give a stats() function.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-bi-common",
        title: "Common built-in functions",
        summary: "Ready-made tools like len, sum and max: no import needed.",
        demo: "mr-bi-common",
        definition: {
          term: "Built-in function",
          text: "Built-in functions are ready to use without any import. len gives the number of items, min and max the smallest and largest, sum the total, sorted a new sorted list, round rounds to the given decimals, abs gives the value without the sign, and type gives the data type.",
        },
        memory: [
          "a = [12, 7, 25, 3] → len 4, min 3, max 25, sum 47.",
          "sorted(a) → [3, 7, 12, 25].",
          "round(3.14159, 2) → 3.14; abs(-5) → 5.",
          "type(a) → <class 'list'>.",
          "Also built in: print, input, int, float, str, range.",
        ],
        syntax: "a = [12, 7, 25, 3]\nprint(len(a), min(a), max(a), sum(a))\nprint(sorted(a))\nprint(round(3.14159, 2), abs(-5))\nprint(type(a))",
        syntaxLabel: PY,
        questionIds: ["mrbuiltin-f1"],
        searchTerms: ["built-in", "len", "min", "max", "sum", "sorted", "round", "abs", "type"],
      },
      {
        id: "mr-bi-sorted",
        title: "sorted() vs sort()",
        summary: "sorted() gives you a new sorted copy; sort() sorts the list itself.",
        demo: "mr-bi-sorted",
        definition: {
          term: "sorted() and sort()",
          text: "sorted(a) is a built-in function: it returns a new sorted list and leaves a unchanged. It works on any sequence. a.sort() is a list method: it sorts a itself (in place) and returns None.",
        },
        memory: [
          "a = [3, 1, 2]; b = sorted(a) → a is still [3, 1, 2], b is [1, 2, 3].",
          "a.sort() → a becomes [1, 2, 3].",
          "a.sort() returns None, so print(a.sort()) shows None.",
          "sorted() works on any sequence; sort() is only for lists.",
        ],
        syntax: "a = [3, 1, 2]\nb = sorted(a)\nprint(a, b)\na.sort()\nprint(a)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "sorted(a) vs a.sort()",
            headers: ["", "sorted(a)", "a.sort()"],
            rows: [
              ["Kind", "Built-in function", "List method"],
              ["Changes a?", "No", "Yes, in place"],
              ["Returns", "A new sorted list", "None"],
              ["Works on", "Any sequence", "Lists only"],
            ],
            memory: "sorted gives a new list; sort changes the list and gives None.",
          },
        ],
        questionIds: ["mrbuiltin-f2"],
        searchTerms: ["sorted", "sort", "in place", "returns None", "new sorted list", "list method"],
      },
      {
        id: "mr-bi-stats",
        title: "stats(): min, max and average",
        summary: "Let min, max and sum do the work; the average is sum ÷ count.",
        demo: "mr-bi-stats",
        definition: {
          term: "stats(numbers)",
          text: "Python’s built-in functions min(), max(), sum() and len() do the work. The average is sum ÷ count. The function returns all three values together as a tuple.",
        },
        memory: [
          "[12, 7, 25, 3, 18] → Minimum 3, Maximum 25, Average 13.0.",
          "Sum = 65, count = 5, so average = 65 / 5 = 13.0.",
          "low, high, avg = stats(...) unpacks the returned tuple.",
          "Built-ins used: min(), max(), sum(), len() and print().",
        ],
        syntax: 'def stats(numbers):\n    low = min(numbers)\n    high = max(numbers)\n    avg = sum(numbers) / len(numbers)\n    return low, high, avg',
        syntaxLabel: PY,
        questionIds: ["mrbuiltin-a1"],
        searchTerms: ["stats", "average", "sum / len", "minimum", "maximum", "13.0", "tuple unpacking"],
      },
    ],
    revision: [
      { label: "Built-ins", text: "Ready to use without import: len, min, max, sum, sorted, round, abs, type.", conceptId: "mr-bi-common" },
      { label: "Example", text: "[12, 7, 25, 3] → 4 3 25 47; sorted → [3, 7, 12, 25].", conceptId: "mr-bi-common" },
      { label: "sorted()", text: "New sorted list; a is unchanged.", conceptId: "mr-bi-sorted" },
      { label: "sort()", text: "Sorts a in place; returns None.", conceptId: "mr-bi-sorted" },
      { label: "stats()", text: "min, max, sum/len → 3, 25, 13.0 for [12, 7, 25, 3, 18].", conceptId: "mr-bi-stats" },
    ],
    quickCheck: [
      qc("mrbuiltin-qc1", "a = [3, 1, 2]; b = sorted(a). What is a now?", ["[3, 1, 2]", "[1, 2, 3]", "None", "[]"], 0, "sorted() returns a new list and leaves a unchanged."),
      qc("mrbuiltin-qc2", "What does a.sort() return?", ["None", "The sorted list", "A new list", "True"], 0, "sort() changes the list in place and returns None."),
      qc("mrbuiltin-qc3", "For [12, 7, 25, 3, 18], what is sum(numbers) / len(numbers)?", ["13.0", "13", "65", "12.0"], 0, "65 / 5 = 13.0; / gives a float."),
    ],
    examTip: "In the stats() answer, name the built-in functions you used (min, max, sum, len, print): naming them shares a mark with the output.",
  },
];

checkTopics(mrbuiltinTopics, mrbuiltinQuestions);
