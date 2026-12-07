import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrtuplesQuestions } from "./mrtuples";
import { PY, qc } from "./mrShared";

export const mrtuplesTopics: Topic[] = [
  {
    id: "mrtuples",
    title: "Tuples and Sequences",
    summary: "A tuple is an ordered, immutable sequence in round brackets. It is created with (), (5,) or tuple(), read with indexing and slicing like a list, and has only count() and index().",
    counts: { total: 3, foundational: 1, applied: 2, important: 2 },
    concepts: [
      {
        id: "mr-tp-vs",
        title: "Lists vs tuples",
        summary: "A list can change; a tuple is locked once it is made.",
        demo: "mr-tp-vs",
        definition: {
          term: "List vs tuple",
          text: "A list is written with [ ] and its items can be changed (mutable); it has many methods (append, remove, sort…). A tuple is written with ( ) and its items cannot be changed (immutable); it has only count() and index(). Both are sequences: they keep order and support indexing, slicing, len() and in.",
        },
        memory: [
          "List: [ ], mutable, many methods; use for data that changes.",
          "Tuple: ( ), immutable, only count() and index(); use for fixed data such as a date (2026, 12, 7).",
          "Both keep order and support indexing, slicing, len() and in.",
        ],
        syntax: "a = [1, 2, 3]\nt = (1, 2, 3)\na[0] = 9\nt[0] = 9",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Lists vs tuples",
            headers: ["Point", "List", "Tuple"],
            rows: [
              ["Brackets", "[1, 2, 3]", "(1, 2, 3)"],
              ["Can change items?", "Yes (mutable)", "No (immutable)"],
              ["Methods", "Many (append, remove, sort…)", "Only count() and index()"],
              ["Use", "Data that changes", "Fixed data, such as a date (2026, 12, 7)"],
            ],
            memory: "Square and changeable vs round and fixed.",
          },
        ],
        questionIds: ["mrtuples-f1"],
        searchTerms: ["list vs tuple", "immutable", "mutable", "round brackets", "sequence", "count", "index"],
      },
      {
        id: "mr-tp-create",
        title: "Creating and using tuples",
        summary: "A one-item tuple needs a comma: (5,) not (5).",
        demo: "mr-tp-create",
        definition: {
          term: "Tuple",
          text: "A tuple is an ordered, immutable sequence of items written inside round brackets ( ). Once created, its items cannot be changed, added or removed. An empty tuple is (); a single-element tuple needs a comma, (5,), because (5) is just the number 5; tuple() converts another sequence into a tuple. Assigning t[0] = 9 gives TypeError: ‘tuple’ object does not support item assignment.",
        },
        memory: [
          "(5) is the int 5; (5,) is a tuple.",
          "tuple([4, 8, 15, 8]) → (4, 8, 15, 8).",
          "t[0] → 4, t[-1] → 8, t[1:3] → (8, 15).",
          "t.count(8) → 2, t.index(15) → 2.",
          "Immutable keeps fixed data safe, and tuples can be dictionary keys.",
        ],
        syntax: "e = ()\ns = (5,)\nt = tuple([4, 8, 15, 8])\nprint(e, s, type(s), t)\nprint(t[0], t[-1], t[1:3])\nprint(t.count(8), t.index(15))",
        syntaxLabel: PY,
        questionIds: ["mrtuples-a1"],
        searchTerms: ["tuple", "(5,)", "single-element tuple", "empty tuple", "tuple()", "item assignment", "count", "index"],
      },
      {
        id: "mr-tp-program",
        title: "Tuple program: len, max, min, count, index",
        summary: "Check that x is in the tuple before asking for its position.",
        demo: "mr-tp-program",
        definition: {
          term: "Tuple program",
          text: "t = tuple(map(int, input().split())) makes the tuple. len, max and min work on tuples. t.count(x) counts x; t.index(x) gives its first position, so check x in t first. t[::-1] reverses the tuple using slicing.",
        },
        memory: [
          "Input 4 8 15 8 23 and x = 8.",
          "Tuple: (4, 8, 15, 8, 23); Length: 5; Max: 23 Min: 4.",
          "Count of 8 : 2; Index of 8 : 1.",
          "Reversed: (23, 8, 15, 8, 4).",
          "Check if x in t before t.index(x), or it raises an error.",
          "t = tuple(map(int, input().split()))",
        ],
        syntax: 'if x in t:\n    print("Index of", x, ":", t.index(x))\nelse:\n    print(x, "not found")\nprint("Reversed:", t[::-1])',
        syntaxLabel: PY,
        questionIds: ["mrtuples-a2"],
        searchTerms: ["tuple program", "len", "max", "min", "count", "index", "t[::-1]", "reversed"],
      },
    ],
    revision: [
      { label: "Tuple", text: "Ordered, immutable sequence in ( ).", conceptId: "mr-tp-create" },
      { label: "(5,)", text: "A one-item tuple needs a comma; (5) is just 5.", conceptId: "mr-tp-create" },
      { label: "Immutable", text: "t[0] = 9 → TypeError: 'tuple' object does not support item assignment.", conceptId: "mr-tp-create" },
      { label: "List vs tuple", text: "[ ] mutable, many methods; ( ) immutable, only count() and index().", conceptId: "mr-tp-vs" },
      { label: "Program", text: "(4, 8, 15, 8, 23), x = 8 → len 5, max 23, min 4, count 2, index 1, reversed (23, 8, 15, 8, 4).", conceptId: "mr-tp-program" },
    ],
    quickCheck: [
      qc("mrtuples-qc1", "What is type((5))?", ["<class 'int'>", "<class 'tuple'>", "<class 'list'>", "Error"], 0, "(5) is just the number 5; a one-item tuple needs a comma: (5,)."),
      qc("mrtuples-qc2", "t = (4, 8, 15, 8). What does t.index(15) give?", ["2", "15", "3", "1"], 0, "index(x) returns the position of the first x: 15 is at index 2."),
      qc("mrtuples-qc3", "Which methods does a tuple have?", ["Only count() and index()", "append() and remove()", "sort() and reverse()", "None at all"], 0, "Tuples are immutable, so they only have the two methods that read."),
    ],
    examTip: "In the tuple program, count() and index() with the presence check (if x in t) are worth 2 marks together: don't call index() without checking.",
  },
];

checkTopics(mrtuplesTopics, mrtuplesQuestions);
