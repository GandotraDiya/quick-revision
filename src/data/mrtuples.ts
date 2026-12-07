import type { Question } from "../types";
import { lines, out, py, sample, scheme, table, text } from "./mrShared";

export const mrtuplesQuestions: Question[] = [
  {
    id: "mrtuples-f1",
    topicId: "mrtuples",
    conceptId: "mr-tp-vs",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Lists vs tuples",
    marks: 2,
    statement: "Compare lists and tuples.",
    answer: [
      table(
        ["Point", "List", "Tuple"],
        [
          ["Brackets", "[1, 2, 3]", "(1, 2, 3)"],
          ["Can change items?", "Yes (mutable)", "No (immutable)"],
          ["Methods", "Many (append, remove, sort…)", "Only count() and index()"],
          ["Use", "Data that changes", "Fixed data, such as a date (2026, 12, 7)"],
        ],
      ),
      text("Both are sequences: they keep order and support indexing, slicing, len() and in."),
    ],
    keywords: ["Both are sequences"],
  },
  {
    id: "mrtuples-a1",
    topicId: "mrtuples",
    conceptId: "mr-tp-create",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Creating and using tuples",
    marks: 5,
    statement: "What is a tuple? Explain how to create tuples (empty, single-element, using tuple()), how to access their elements, why tuples are immutable, and describe the tuple methods count() and index() with examples.",
    source: "Mid-2 Set 2, Q6",
    answer: [
      text("Concept: A tuple is an ordered, immutable sequence of items written inside round brackets ( ). Once created, its items cannot be changed, added or removed."),
      ...lines(
        "Creating: an empty tuple is (); a single-element tuple needs a comma, (5,), because (5) is just the number 5; tuple() converts another sequence, such as a list or a string, into a tuple.\nAccessing: indexing and slicing work exactly like lists: t[0], t[-1], t[1:3].\nImmutable: assigning t[0] = 9 gives TypeError: ‘tuple’ object does not support item assignment. This keeps fixed data safe, and tuples can be used as dictionary keys.\ncount(x) returns how many times x appears; index(x) returns the position of the first x.",
      ),
      py("e = ()\ns = (5,)\nt = tuple([4, 8, 15, 8])\nprint(e, s, type(s), t)\nprint(t[0], t[-1], t[1:3])\nprint(t.count(8), t.index(15))"),
      out("() (5,) <class 'tuple'> (4, 8, 15, 8)\n4 8 (8, 15)\n2 2"),
      scheme("Scheme: definition – 1M; three ways of creating – 1M; accessing – 1M; immutability – 1M; count() and index() – 1M."),
    ],
    keywords: ["ordered, immutable sequence", "needs a comma", "TypeError"],
  },
  {
    id: "mrtuples-a2",
    topicId: "mrtuples",
    conceptId: "mr-tp-program",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Tuple program with len, max, min, count and index",
    marks: 5,
    statement: "Write a Python program that reads integers separated by spaces into a tuple and an element x, and then displays: the tuple, its length, the largest and smallest elements, the count of x, the index of x (if present) and the reversed tuple using slicing.",
    source: "Mid-2 Set 1, Q6",
    answer: [
      py('t = tuple(map(int, input("Enter numbers: ").split()))\nx = int(input("Enter element to search: "))\nprint("Tuple:", t)\nprint("Length:", len(t))\nprint("Max:", max(t), "Min:", min(t))\nprint("Count of", x, ":", t.count(x))\nif x in t:\n    print("Index of", x, ":", t.index(x))\nelse:\n    print(x, "not found")\nprint("Reversed:", t[::-1])'),
      sample("Sample input: 4 8 15 8 23 , 8"),
      out("Tuple: (4, 8, 15, 8, 23)\nLength: 5\nMax: 23 Min: 4\nCount of 8 : 2\nIndex of 8 : 1\nReversed: (23, 8, 15, 8, 4)"),
      scheme("Scheme: creating the tuple from input – 1M; len/max/min – 1M; count() and index() with presence check – 2M; reversal using t[::-1] – 1M."),
    ],
    keywords: [],
  },
];
