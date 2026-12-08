import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrliststrQuestions } from "./mrliststr";
import { PY, qc } from "./mrShared";

export const mrliststrTopics: Topic[] = [
  {
    id: "mrliststr",
    title: "Lists and Strings",
    summary: "split() turns a string into a list of words and join() turns a list back into one string. Lists are mutable but strings are not, and the words of a sentence can be sorted and joined with hyphens.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-ls-split",
        title: "split() and join()",
        summary: "split() cuts a sentence into words; join() glues them back.",
        demo: "mr-ls-split",
        definition: {
          term: "split() and join()",
          text: "split() breaks a string into a list of words (by spaces by default, or by the separator given). join() does the opposite: “sep”.join(list) joins a list of strings into one string, putting sep between them. list(“abc”) makes a list of the characters.",
        },
        memory: [
          "\"red,green,blue\".split(\",\") → ['red', 'green', 'blue'].",
          "\" | \".join(parts) → red | green | blue.",
          "list(\"abc\") → ['a', 'b', 'c'].",
          "split() with no separator splits on spaces.",
          "s.split(sep) · \"sep\".join(list)",
        ],
        syntax: 's = "red,green,blue"\nparts = s.split(",")\nprint(parts)\nprint(" | ".join(parts))\nprint(list("abc"))',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "split() vs join()",
            headers: ["", "split()", "join()"],
            rows: [
              ["Works on", "A string", "A separator string, given a list"],
              ["Gives", "A list of strings", "One string"],
              ["Example", "\"red,green,blue\".split(\",\")", "\" | \".join(parts)"],
            ],
            memory: "split: string → list. join: list → string.",
          },
        ],
        questionIds: ["mrliststr-f1"],
        searchTerms: ["split", "join", "separator", "list(\"abc\")", "string to list", "list to string"],
      },
      {
        id: "mr-ls-mutable",
        title: "Mutable lists, immutable strings",
        summary: "You can change an item in a list, but not a letter in a string.",
        demo: "mr-ls-mutable",
        definition: {
          term: "Mutable vs immutable",
          text: "A list item can be changed in place: a[0] = “J” works. A string character cannot be changed: s[0] = “J” gives TypeError: ‘str’ object does not support item assignment. To “change” a string, build a new one.",
        },
        memory: [
          "Lists are mutable: a[0] = \"J\" works.",
          "Strings are immutable: s[0] = \"J\" → TypeError: 'str' object does not support item assignment.",
          "Build a new string: s = \"J\" + s[1:] → Java.",
          "list(\"java\") with a[0] = \"J\" → ['J', 'a', 'v', 'a'].",
        ],
        syntax: 'a = list("java")\na[0] = "J"\nprint(a)\ns = "java"\ns = "J" + s[1:]\nprint(s)',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "List vs string",
            headers: ["", "List", "String"],
            rows: [
              ["Change one item", "a[0] = \"J\" works", "s[0] = \"J\" → TypeError"],
              ["Mutable?", "Yes", "No (immutable)"],
              ["To change it", "Change in place", "Build a new string"],
            ],
            memory: "Lists change in place; strings are rebuilt.",
          },
        ],
        questionIds: ["mrliststr-f2"],
        searchTerms: ["mutable", "immutable", "TypeError", "item assignment", "s[1:]", "build a new string"],
      },
      {
        id: "mr-ls-sort",
        title: "Sorting the words of a sentence",
        summary: "Split into words, sort them, then join them with hyphens.",
        demo: "mr-ls-sort",
        definition: {
          term: "Sort and join words",
          text: "sentence.split() stores the words in a list, words.sort() puts them in alphabetical order, and \"-\".join(words) joins the sorted words using a hyphen. sorted(words) is also acceptable.",
        },
        memory: [
          "Input python is fun → ['fun', 'is', 'python'] → fun-is-python.",
          "sort() changes the list itself; sorted(words) gives a new sorted list.",
          "Marks: reading input, split() into a list, sorting, join() with a hyphen, correct output/sample.",
          "words = sentence.split(); words.sort(); \"-\".join(words)",
        ],
        syntax: 'sentence = input("Enter a sentence: ")\nwords = sentence.split()\nwords.sort()\nprint(words)\nprint("-".join(words))',
        syntaxLabel: PY,
        questionIds: ["mrliststr-a1"],
        searchTerms: ["sort words", "alphabetical order", "hyphen", "\"-\".join", "sentence.split()", "python is fun"],
      },
    ],
    revision: [
      { label: "split()", text: "String → list of words; \"red,green,blue\".split(\",\") → ['red', 'green', 'blue'].", conceptId: "mr-ls-split" },
      { label: "join()", text: "List → one string: \" | \".join(parts) → red | green | blue.", conceptId: "mr-ls-split" },
      { label: "Immutable", text: "s[0] = \"J\" → TypeError; build s = \"J\" + s[1:].", conceptId: "mr-ls-mutable" },
      { label: "Mutable", text: "a = list(\"java\"); a[0] = \"J\" → ['J', 'a', 'v', 'a'].", conceptId: "mr-ls-mutable" },
      { label: "Sort words", text: "python is fun → ['fun', 'is', 'python'] → fun-is-python.", conceptId: "mr-ls-sort" },
    ],
    quickCheck: [
      qc("mrliststr-qc1", "What does print(\"-\".join([\"a\", \"b\", \"c\"])) show?", ["a-b-c", "['a', 'b', 'c']", "-a-b-c-", "abc"], 0, "join puts the separator between the strings."),
      qc("mrliststr-qc2", "s = \"java\". What does s[0] = \"J\" do?", ["TypeError: 'str' object does not support item assignment", "Makes s = \"Java\"", "Makes s = \"J\"", "Nothing"], 0, "Strings are immutable: their characters cannot be changed."),
      qc("mrliststr-qc3", "For the input python is fun, what does print(words) show after words.sort()?", ["['fun', 'is', 'python']", "['python', 'is', 'fun']", "fun-is-python", "['is', 'fun', 'python']"], 0, "words = ['python', 'is', 'fun'] is sorted in alphabetical order: f < i < p.", "Program: sentence = input() → words = sentence.split() → words.sort() → print(words) → print(\"-\".join(words))."),
    ],
    examTip: "For the sentence program, show a sample input and output: “correct output/sample” is its own mark, along with reading input, split(), sorting and join() with a hyphen.",
  },
];

checkTopics(mrliststrTopics, mrliststrQuestions);
