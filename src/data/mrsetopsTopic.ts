import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrsetopsQuestions } from "./mrsetops";
import { PY, qc } from "./mrShared";

export const mrsetopsTopics: Topic[] = [
  {
    id: "mrsetops",
    title: "Set Operations",
    summary: "Union |, intersection &, difference − and symmetric difference ^, each with a matching method. Sets are unordered, so the display order may differ.",
    counts: { total: 3, foundational: 1, applied: 2, important: 2 },
    concepts: [
      {
        id: "mr-so-ops",
        title: "The four set operations",
        summary: "In either set, in both, only in the first, or in just one.",
        demo: "mr-so-ops",
        definition: {
          term: "Set operations",
          text: "Union A | B or A.union(B): items in A or B or both. Intersection A & B or A.intersection(B): items in both A and B. Difference A − B or A.difference(B): items in A but not in B. Symmetric difference A ^ B or A.symmetric_difference(B): items in exactly one of A and B.",
        },
        memory: [
          "| union: in A or B or both.",
          "& intersection: in both.",
          "− difference: in A but not in B (A − B is not B − A).",
          "^ symmetric difference: in exactly one of them.",
          "A | B · A & B · A - B · A ^ B",
        ],
        syntax: "A.union(B)\nA.intersection(B)\nA.difference(B)\nA.symmetric_difference(B)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Set operations",
            headers: ["Operation", "Operator", "Method", "Meaning"],
            rows: [
              ["Union", "A | B", "A.union(B)", "Items in A or B or both"],
              ["Intersection", "A & B", "A.intersection(B)", "Items in both A and B"],
              ["Difference", "A − B", "A.difference(B)", "Items in A but not in B"],
              ["Symmetric difference", "A ^ B", "A.symmetric_difference(B)", "Items in exactly one of A and B"],
            ],
            memory: "| or, & and, − but not, ^ exactly one.",
          },
        ],
        questionIds: ["mrsetops-f1"],
        searchTerms: ["union", "intersection", "difference", "symmetric difference", "|", "&", "^", "set operations"],
      },
      {
        id: "mr-so-ab",
        title: "Operations on A and B",
        summary: "Draw two circles: the overlap is 4, 5, 6.",
        demo: "mr-so-ab",
        definition: {
          term: "Results for A and B",
          text: "With A = {1, 2, 3, 4, 5, 6} and B = {4, 5, 6, 7, 8}: A | B is {1, 2, 3, 4, 5, 6, 7, 8}; A & B is {4, 5, 6}; A − B is {1, 2, 3}; B − A is {8, 7}; A ^ B is {1, 2, 3, 7, 8}. Sets are unordered, so the display order may differ (e.g. {8, 7} is the same set as {7, 8}).",
        },
        memory: [
          "A | B → {1, 2, 3, 4, 5, 6, 7, 8}.",
          "A & B → {4, 5, 6}.",
          "A − B → {1, 2, 3}; B − A → {8, 7}.",
          "A ^ B → {1, 2, 3, 7, 8}.",
          "{8, 7} and {7, 8} are the same set: order doesn't matter.",
          "Each part: statement ½M + result ½M.",
        ],
        syntax: "A = {1, 2, 3, 4, 5, 6}\nB = {4, 5, 6, 7, 8}\nprint(A | B)\nprint(A & B)\nprint(A - B)\nprint(B - A)\nprint(A ^ B)",
        syntaxLabel: PY,
        questionIds: ["mrsetops-a1"],
        searchTerms: ["A | B", "A & B", "A - B", "B - A", "A ^ B", "{8, 7}", "Venn"],
      },
      {
        id: "mr-so-lists",
        title: "Set operations on two lists",
        summary: "Turn the lists into sets first; repeats vanish, then compare.",
        demo: "mr-so-lists",
        definition: {
          term: "Sets from lists",
          text: "s1 = set(list1) and s2 = set(list2) remove the duplicates. Then s1 | s2 is the union, s1 & s2 the intersection, s1 − s2 the elements in list1 but not in list2, and s1 ^ s2 the symmetric difference.",
        },
        memory: [
          "list1 = [1, 2, 2, 3, 4, 5, 5] → s1 = {1, 2, 3, 4, 5}.",
          "s1 | s2 → {1, 2, 3, 4, 5, 6, 7, 8}.",
          "s1 & s2 → {4, 5}.",
          "s1 − s2 → {1, 2, 3}.",
          "s1 ^ s2 → {1, 2, 3, 6, 7, 8}.",
        ],
        syntax: "s1 = set(list1)\ns2 = set(list2)\nprint(s1 | s2)\nprint(s1 & s2)\nprint(s1 - s2)\nprint(s1 ^ s2)",
        syntaxLabel: PY,
        questionIds: ["mrsetops-a2"],
        searchTerms: ["remove duplicates", "set(list1)", "list1", "list2", "s1 ^ s2", "elements in list1 but not in list2"],
      },
    ],
    revision: [
      { label: "Operators", text: "| union, & intersection, − difference, ^ symmetric difference.", conceptId: "mr-so-ops" },
      { label: "A and B", text: "| {1…8}; & {4, 5, 6}; A − B {1, 2, 3}; B − A {8, 7}; ^ {1, 2, 3, 7, 8}.", conceptId: "mr-so-ab" },
      { label: "Order", text: "Sets are unordered: {8, 7} is the same set as {7, 8}.", conceptId: "mr-so-ab" },
      { label: "Lists", text: "set(list1) removes duplicates → {1, 2, 3, 4, 5}.", conceptId: "mr-so-lists" },
      { label: "Results", text: "s1 & s2 {4, 5}; s1 − s2 {1, 2, 3}; s1 ^ s2 {1, 2, 3, 6, 7, 8}.", conceptId: "mr-so-lists" },
    ],
    quickCheck: [
      qc("mrsetops-qc1", "A = {1, 2, 3, 4, 5, 6}, B = {4, 5, 6, 7, 8}. What is A & B?", ["{4, 5, 6}", "{1, 2, 3}", "{7, 8}", "{1, 2, 3, 7, 8}"], 0, "Intersection: items in both."),
      qc("mrsetops-qc2", "Which operator gives the items in exactly one of two sets?", ["^", "|", "&", "-"], 0, "^ is the symmetric difference."),
      qc("mrsetops-qc3", "Python prints B − A as {8, 7}. Is that the same as {7, 8}?", ["Yes: sets are unordered", "No: the order is wrong", "Only after sorting", "No: {8, 7} has duplicates"], 0, "Sets have no order, so the display order may differ."),
    ],
    examTip: "Each set-operation part is statement ½M + result ½M: write both, and remember the display order of a set may differ ({8, 7} is fine).",
  },
];

checkTopics(mrsetopsTopics, mrsetopsQuestions);
