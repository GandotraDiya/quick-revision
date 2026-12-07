import type { Question } from "../types";
import { lines, out, py, sample, scheme, text } from "./mrShared";

export const mrlistworkQuestions: Question[] = [
  {
    id: "mrlistwork-f1",
    topicId: "mrlistwork",
    conceptId: "mr-lw-traverse",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Traversing a list",
    marks: 2,
    statement: "Show two ways to go through (traverse) a list: by value and by index.",
    answer: [
      ...lines("By value: for x in a gives each item directly.\nBy index: for i in range(len(a)) gives each position, so a[i] is the item; use this when you also need the position."),
      py('a = [5, 8, 2]\nfor x in a:\n    print(x, end=" ")\nprint()\nfor i in range(len(a)):\n    print(i, a[i])'),
      out("5 8 2 \n0 5\n1 8\n2 2"),
    ],
    keywords: ["By value", "By index"],
  },
  {
    id: "mrlistwork-f2",
    topicId: "mrlistwork",
    conceptId: "mr-lw-ops",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "+ and * on lists",
    marks: 2,
    statement: "What do + and * do with lists?",
    answer: [
      ...lines("The + operator joins two lists into a new list (concatenation).\nThe * operator repeats a list a given number of times.\nNeither changes the original lists."),
      py("a = [1, 2]\nb = [3, 4]\nprint(a + b)\nprint(a * 3)\nprint(a)"),
      out("[1, 2, 3, 4]\n[1, 2, 1, 2, 1, 2]\n[1, 2]"),
    ],
    keywords: ["concatenation", "repeats a list", "Neither changes the original lists"],
  },
  {
    id: "mrlistwork-a1",
    topicId: "mrlistwork",
    conceptId: "mr-lw-evenodd",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Even and odd lists",
    marks: 5,
    statement: "Write a Python program to read a list of integers, separate the even and odd numbers into two different lists, and then concatenate them (even numbers first) into a single list. Display all three lists.",
    source: "Mid-2 Set 2, Q5",
    answer: [
      text("Concept: Read the numbers into a list, go through it once, and append each number to the even list or the odd list using n % 2. Then join the two lists with +."),
      py('nums = list(map(int, input("Enter integers: ").split()))\neven = []\nodd = []\nfor n in nums:\n    if n % 2 == 0:\n        even.append(n)\n    else:\n        odd.append(n)\nresult = even + odd\nprint("Even list:", even)\nprint("Odd list:", odd)\nprint("Combined list:", result)'),
      sample("Sample input: 7 2 9 4 6 1"),
      out("Even list: [2, 4, 6]\nOdd list: [7, 9, 1]\nCombined list: [2, 4, 6, 7, 9, 1]"),
      scheme("Scheme: reading the list – 1M; loop with % 2 check – 1M; appending to two lists – 1M; concatenation with + – 1M; displaying all three lists – 1M."),
    ],
    keywords: ["n % 2", "join the two lists with +"],
  },
];
