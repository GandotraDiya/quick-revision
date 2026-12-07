import type { Question } from "../types";
import { out, py, sample, scheme, text } from "./mrShared";

export const mrdictworkQuestions: Question[] = [
  {
    id: "mrdictwork-f1",
    topicId: "mrdictwork",
    conceptId: "mr-dw-count",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "The counting pattern",
    marks: 2,
    statement: "Show the counting pattern d[k] = d.get(k, 0) + 1 by counting the letters in “banana”.",
    answer: [
      text("For each item, get(k, 0) returns the current count, or 0 the first time the item is seen. Adding 1 and storing it back updates the count."),
      py('count = {}\nfor ch in "banana":\n    count[ch] = count.get(ch, 0) + 1\nprint(count)'),
      out("{'b': 1, 'a': 3, 'n': 2}"),
    ],
    keywords: ["0 the first time"],
  },
  {
    id: "mrdictwork-a1",
    topicId: "mrdictwork",
    conceptId: "mr-dw-words",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Word frequency",
    marks: 5,
    statement: "Write a Python program that reads a sentence and counts the frequency of each word using a dictionary (use the get() method). Display each word with its count using items(). Show a sample input and output.",
    source: "Mid-2 Set 2, Q10",
    answer: [
      text("Concept: split() turns the sentence into a list of words. For each word, freq.get(word, 0) gives its current count (0 if new), and 1 is added. items() then gives each word with its count."),
      py('sentence = input("Enter a sentence: ")\nfreq = {}\nfor word in sentence.split():\n    freq[word] = freq.get(word, 0) + 1\nfor word, count in freq.items():\n    print(word, ":", count)'),
      sample("Sample input: the cat and the hat"),
      out("the : 2\ncat : 1\nand : 1\nhat : 1"),
      scheme("Scheme: reading and splitting the sentence – 1M; empty dictionary and loop – 1M; counting with get() – 2M; displaying with items() and sample output – 1M."),
    ],
    keywords: ["0 if new"],
  },
];
