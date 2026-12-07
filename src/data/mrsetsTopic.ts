import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrsetsQuestions } from "./mrsets";
import { PY, qc } from "./mrShared";

export const mrsetsTopics: Topic[] = [
  {
    id: "mrsets",
    title: "Sets",
    summary: "A set is an unordered collection of unique items in { }. Duplicates are kept once, there is no index, and an empty set is made with set() because {} is an empty dictionary. add, remove, discard and in work on sets.",
    counts: { total: 2, foundational: 2, applied: 0, important: 0 },
    concepts: [
      {
        id: "mr-set-basics",
        title: "What a set is",
        summary: "A set keeps each item only once, like a guest list.",
        demo: "mr-set-basics",
        definition: {
          term: "Set",
          text: "A set is an unordered collection of unique items written inside curly brackets { }. No duplicates: repeated values are kept only once, so set() is an easy way to remove duplicates. Unordered: there is no index, so s[0] is not allowed, and the display order may change. Mutable: items can be added and removed. An empty set must be created with set(), because {} creates an empty dictionary.",
        },
        memory: [
          "set([1, 2, 2, 3, 3, 3]) → {1, 2, 3}, len 3.",
          "No duplicates, unordered (no index), mutable.",
          "set() is an empty set; {} is an empty dict.",
          "type(set()) → <class 'set'>; type({}) → <class 'dict'>.",
        ],
        syntax: "s = set([1, 2, 2, 3, 3, 3])\nprint(s, len(s))\ne = set()\nprint(type(e), type({}))",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "set() vs {}",
            headers: ["", "set()", "{}"],
            rows: [
              ["Creates", "An empty set", "An empty dictionary"],
              ["type(...)", "<class 'set'>", "<class 'dict'>"],
            ],
            memory: "Empty set = set(). {} is a dict.",
          },
        ],
        questionIds: ["mrsets-f1"],
        searchTerms: ["set", "unique", "unordered", "no duplicates", "remove duplicates", "set()", "empty set", "{}"],
      },
      {
        id: "mr-set-methods",
        title: "add, remove, discard and in",
        summary: "remove complains if the item is missing; discard stays quiet.",
        demo: "mr-set-methods",
        definition: {
          term: "Set methods",
          text: "add(x) adds one item (nothing happens if it is already there). remove(x) deletes x but gives KeyError if x is missing; discard(x) deletes x and does nothing if it is missing. x in s checks membership quickly.",
        },
        memory: [
          "{1, 2, 3}: add(4), add(2), remove(1), discard(10) → {2, 3, 4}.",
          "add(2) changes nothing: 2 is already there.",
          "discard(10) does nothing: 10 is missing.",
          "3 in s → True; 9 in s → False.",
          "s.add(x) · s.remove(x) · s.discard(x) · x in s",
        ],
        syntax: "s = {1, 2, 3}\ns.add(4)\ns.add(2)\ns.remove(1)\ns.discard(10)\nprint(s, 3 in s, 9 in s)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "remove vs discard",
            headers: ["", "remove(x)", "discard(x)"],
            rows: [
              ["x is in the set", "Deletes x", "Deletes x"],
              ["x is missing", "KeyError", "Does nothing"],
            ],
            memory: "discard is the safe remove.",
          },
        ],
        questionIds: ["mrsets-f2"],
        searchTerms: ["add", "remove", "discard", "KeyError", "membership", "in"],
      },
    ],
    revision: [
      { label: "Set", text: "Unordered, unique items in { }; mutable; no index.", conceptId: "mr-set-basics" },
      { label: "Duplicates", text: "set([1, 2, 2, 3, 3, 3]) → {1, 2, 3}.", conceptId: "mr-set-basics" },
      { label: "Empty", text: "set() is an empty set; {} is an empty dict.", conceptId: "mr-set-basics" },
      { label: "remove/discard", text: "remove(x) → KeyError if missing; discard(x) does nothing.", conceptId: "mr-set-methods" },
      { label: "Result", text: "{1, 2, 3} + add(4), add(2), remove(1), discard(10) → {2, 3, 4} True False.", conceptId: "mr-set-methods" },
    ],
    quickCheck: [
      qc("mrsets-qc1", "What does type({}) give?", ["<class 'dict'>", "<class 'set'>", "<class 'list'>", "<class 'tuple'>"], 0, "{} is an empty dictionary; use set() for an empty set."),
      qc("mrsets-qc2", "s = {1, 2, 3}. What does s.discard(10) do?", ["Nothing", "KeyError", "Adds 10", "Removes 3"], 0, "discard does nothing when the item is missing."),
      qc("mrsets-qc3", "What is len(set([1, 2, 2, 3, 3, 3]))?", ["3", "6", "4", "1"], 0, "Duplicates are kept only once."),
    ],
    examTip: "When you create an empty set, write set() and say why: {} makes an empty dictionary. It is the most common slip in set questions.",
  },
];

checkTopics(mrsetsTopics, mrsetsQuestions);
