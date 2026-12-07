import type { Question } from "../types";
import { lines, out, py, text } from "./mrShared";

export const mrsetsQuestions: Question[] = [
  {
    id: "mrsets-f1",
    topicId: "mrsets",
    conceptId: "mr-set-basics",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Sets",
    marks: 2,
    statement: "What is a set? State its properties and show how to create one, including an empty set.",
    answer: [
      text("A set is an unordered collection of unique items written inside curly brackets { }."),
      ...lines(
        "No duplicates: repeated values are kept only once, so set() is an easy way to remove duplicates.\nUnordered: there is no index, so s[0] is not allowed, and the display order may change.\nMutable: items can be added and removed.\nAn empty set must be created with set(), because {} creates an empty dictionary.",
      ),
      py("s = set([1, 2, 2, 3, 3, 3])\nprint(s, len(s))\ne = set()\nprint(type(e), type({}))"),
      out("{1, 2, 3} 3\n<class 'set'> <class 'dict'>"),
    ],
    keywords: ["unordered collection of unique items", "No duplicates", "empty dictionary"],
  },
  {
    id: "mrsets-f2",
    topicId: "mrsets",
    conceptId: "mr-set-methods",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "add, remove and discard",
    marks: 2,
    statement: "Show how to add, remove and check items in a set. What is the difference between remove() and discard()?",
    answer: [
      ...lines("add(x) adds one item (nothing happens if it is already there).\nremove(x) deletes x but gives KeyError if x is missing; discard(x) deletes x and does nothing if it is missing.\nx in s checks membership quickly."),
      py("s = {1, 2, 3}\ns.add(4)\ns.add(2)\ns.remove(1)\ns.discard(10)\nprint(s, 3 in s, 9 in s)"),
      out("{2, 3, 4} True False"),
    ],
    keywords: ["KeyError", "does nothing if it is missing"],
  },
];
