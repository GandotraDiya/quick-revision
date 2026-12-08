import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrdictworkQuestions } from "./mrdictwork";
import { PY, qc } from "./mrShared";

export const mrdictworkTopics: Topic[] = [
  {
    id: "mrdictwork",
    title: "Working with Dictionaries",
    summary: "The counting pattern d[k] = d.get(k, 0) + 1 counts anything: letters in a word or words in a sentence. items() then shows each item with its count.",
    counts: { total: 2, foundational: 1, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-dw-count",
        title: "The counting pattern",
        summary: "Start each new item at 0, then add 1 every time you see it.",
        demo: "mr-dw-count",
        definition: {
          term: "Counting with get()",
          text: "For each item, get(k, 0) returns the current count, or 0 the first time the item is seen. Adding 1 and storing it back updates the count.",
        },
        memory: [
          "count = {} starts empty.",
          "First time an item is seen: get(k, 0) → 0, so the count becomes 1.",
          "\"banana\" → {'b': 1, 'a': 3, 'n': 2}.",
          "Keys appear in the order they were first seen.",
          "d[k] = d.get(k, 0) + 1",
        ],
        syntax: 'count = {}\nfor ch in "banana":\n    count[ch] = count.get(ch, 0) + 1\nprint(count)',
        syntaxLabel: PY,
        questionIds: ["mrdictwork-f1"],
        searchTerms: ["counting pattern", "get(k, 0) + 1", "banana", "frequency", "count letters"],
      },
      {
        id: "mr-dw-words",
        title: "Word frequency",
        summary: "Split into words, then count each word like tally marks.",
        demo: "mr-dw-words",
        definition: {
          term: "Word frequency program",
          text: "split() turns the sentence into a list of words. For each word, freq.get(word, 0) gives its current count (0 if new), and 1 is added. items() then gives each word with its count.",
        },
        memory: [
          "Input the cat and the hat → the : 2, cat : 1, and : 1, hat : 1.",
          "print(word, \":\", count) puts spaces around the colon.",
          "Marks: reading and splitting 1M; empty dict and loop 1M; counting with get() 2M; items() and sample output 1M.",
        ],
        syntax: 'sentence = input("Enter a sentence: ")\nfreq = {}\nfor word in sentence.split():\n    freq[word] = freq.get(word, 0) + 1\nfor word, count in freq.items():\n    print(word, ":", count)',
        syntaxLabel: PY,
        questionIds: ["mrdictwork-a1"],
        searchTerms: ["word frequency", "count words", "freq.get(word, 0)", "split", "items()", "the cat and the hat"],
      },
    ],
    revision: [
      { label: "Pattern", text: "d[k] = d.get(k, 0) + 1: 0 the first time, then +1 each time.", conceptId: "mr-dw-count" },
      { label: "banana", text: "{'b': 1, 'a': 3, 'n': 2}.", conceptId: "mr-dw-count" },
      { label: "Words", text: "split() the sentence, count with get(), print with items().", conceptId: "mr-dw-words" },
      { label: "Sample", text: "the cat and the hat → the : 2, cat : 1, and : 1, hat : 1.", conceptId: "mr-dw-words" },
    ],
    quickCheck: [
      qc("mrdictwork-qc1", "count = {}. What does count.get(\"x\", 0) + 1 give the first time?", ["1", "0", "None", "KeyError"], 0, "get returns 0 for a missing key; 0 + 1 = 1."),
      qc("mrdictwork-qc2", "Counting the letters of \"banana\" gives:", ["{'b': 1, 'a': 3, 'n': 2}", "{'a': 3, 'b': 1, 'n': 2}", "{'b': 1, 'a': 1, 'n': 1}", "{'banana': 1}"], 0, "Keys keep the order they were first seen: b, a, n.", "count = {} → for ch in \"banana\": count[ch] = count.get(ch, 0) + 1"),
      qc("mrdictwork-qc3", "Why use freq.get(word, 0) instead of freq[word]?", ["freq[word] gives KeyError for a new word", "get is shorter", "freq[word] returns 0", "get sorts the words"], 0, "The first time a word appears it is not a key yet."),
    ],
    examTip: "Counting with get() carries 2 of the 5 marks in the word-frequency program: write freq[word] = freq.get(word, 0) + 1 exactly, and show a sample input and output.",
  },
];

checkTopics(mrdictworkTopics, mrdictworkQuestions);
