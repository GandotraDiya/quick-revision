import type { Question } from "../types";
import { lines, out, py, sample, scheme } from "./mrShared";

export const mrliststrQuestions: Question[] = [
  {
    id: "mrliststr-f1",
    topicId: "mrliststr",
    conceptId: "mr-ls-split",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "split() and join()",
    marks: 2,
    statement: "What do split() and join() do? How are they related?",
    answer: [
      ...lines("split() breaks a string into a list of words (by spaces by default, or by the separator given).\njoin() does the opposite: “sep”.join(list) joins a list of strings into one string, putting sep between them.\nlist(“abc”) makes a list of the characters."),
      py('s = "red,green,blue"\nparts = s.split(",")\nprint(parts)\nprint(" | ".join(parts))\nprint(list("abc"))'),
      out("['red', 'green', 'blue']\nred | green | blue\n['a', 'b', 'c']"),
    ],
    keywords: ["breaks a string into a list", "does the opposite"],
  },
  {
    id: "mrliststr-f2",
    topicId: "mrliststr",
    conceptId: "mr-ls-mutable",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Mutable vs immutable",
    marks: 2,
    statement: "Strings are immutable but lists are mutable. Show what this means.",
    answer: [
      ...lines("A list item can be changed in place: a[0] = “J” works.\nA string character cannot be changed: s[0] = “J” gives TypeError: ‘str’ object does not support item assignment. To “change” a string, build a new one."),
      py('a = list("java")\na[0] = "J"\nprint(a)\ns = "java"\ns = "J" + s[1:]\nprint(s)'),
      out("['J', 'a', 'v', 'a']\nJava"),
    ],
    keywords: ["changed in place", "TypeError", "build a new one"],
  },
  {
    id: "mrliststr-a1",
    topicId: "mrliststr",
    conceptId: "mr-ls-sort",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Sorting the words of a sentence",
    marks: 5,
    statement: "Write a Python program to read a sentence, split it into words, store them in a list, display the words in alphabetical order and join the sorted words using a hyphen (-). Show a sample input and output.",
    source: "Mid-2 Set 1, Q5",
    answer: [
      py('sentence = input("Enter a sentence: ")\nwords = sentence.split()\nwords.sort()\nprint(words)\nprint("-".join(words))'),
      sample("Sample input: python is fun"),
      out("['fun', 'is', 'python']\nfun-is-python"),
      scheme("Scheme: reading input – 1M; split() into list – 1M; sorting – 1M; join() with hyphen – 1M; correct output/sample – 1M. (sorted(words) is also acceptable.)"),
    ],
    keywords: [],
  },
];
