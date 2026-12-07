import type { Question } from "../types";
import { out, py, scheme, table, text } from "./mrShared";

export const mrsetopsQuestions: Question[] = [
  {
    id: "mrsetops-f1",
    topicId: "mrsetops",
    conceptId: "mr-so-ops",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Set Operations",
    marks: 2,
    statement: "Name the four main set operations with their operators and methods.",
    answer: [
      table(
        ["Operation", "Operator", "Method", "Meaning"],
        [
          ["Union", "A | B", "A.union(B)", "Items in A or B or both"],
          ["Intersection", "A & B", "A.intersection(B)", "Items in both A and B"],
          ["Difference", "A − B", "A.difference(B)", "Items in A but not in B"],
          ["Symmetric difference", "A ^ B", "A.symmetric_difference(B)", "Items in exactly one of A and B"],
        ],
      ),
    ],
    keywords: [],
  },
  {
    id: "mrsetops-a1",
    topicId: "mrsetops",
    conceptId: "mr-so-ab",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Operations on A and B",
    marks: 5,
    statement: "Let A = {1, 2, 3, 4, 5, 6} and B = {4, 5, 6, 7, 8}. Write Python statements and the result for: (a) union (b) intersection (c) A − B (d) B − A (e) symmetric difference.",
    source: "Mid-2 Set 1, Q9",
    answer: [
      py("A = {1, 2, 3, 4, 5, 6}\nB = {4, 5, 6, 7, 8}\nprint(A | B)      # union\nprint(A & B)      # intersection\nprint(A - B)      # difference\nprint(B - A)\nprint(A ^ B)      # symmetric difference"),
      out("{1, 2, 3, 4, 5, 6, 7, 8}\n{4, 5, 6}\n{1, 2, 3}\n{8, 7}\n{1, 2, 3, 7, 8}"),
      scheme("1M each (statement ½M + result ½M)."),
      text("Sets are unordered, so the display order may differ (e.g. {8, 7} is the same set as {7, 8}). Equivalent methods: A.union(B), A.intersection(B), A.difference(B), A.symmetric_difference(B)."),
    ],
    keywords: ["display order may differ"],
  },
  {
    id: "mrsetops-a2",
    topicId: "mrsetops",
    conceptId: "mr-so-lists",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Set operations on two lists",
    marks: 5,
    statement: "Given list1 = [1, 2, 2, 3, 4, 5, 5] and list2 = [4, 5, 6, 7, 7, 8], use sets to: (a) remove duplicates from list1, (b) find the union, (c) find the intersection, (d) find the elements in list1 but not in list2, (e) find the symmetric difference. Write the statements and results.",
    source: "Mid-2 Set 2, Q9",
    answer: [
      py("list1 = [1, 2, 2, 3, 4, 5, 5]\nlist2 = [4, 5, 6, 7, 7, 8]\ns1 = set(list1)\ns2 = set(list2)\nprint(s1)          # (a) duplicates removed\nprint(s1 | s2)     # (b) union\nprint(s1 & s2)     # (c) intersection\nprint(s1 - s2)     # (d) in list1 but not in list2\nprint(s1 ^ s2)     # (e) symmetric difference"),
      out("{1, 2, 3, 4, 5}\n{1, 2, 3, 4, 5, 6, 7, 8}\n{4, 5}\n{1, 2, 3}\n{1, 2, 3, 6, 7, 8}"),
      scheme("1M for each part (a)–(e)."),
      text("Sets are unordered, so the display order may differ."),
    ],
    keywords: [],
  },
];
