import type { Question } from "../types";
import { lines, out, py, scheme, text } from "./mrShared";

export const mrlistmethQuestions: Question[] = [
  {
    id: "mrlistmeth-f1",
    topicId: "mrlistmeth",
    conceptId: "mr-lm-append",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "append() vs extend()",
    marks: 2,
    statement: "What is the difference between append() and extend()?",
    answer: [
      ...lines("append(x) adds x as one single item at the end, even if x is a list.\nextend(iterable) adds each item of the iterable one by one."),
      py("a = [1, 2]\na.append([3, 4])\nprint(a)\nb = [1, 2]\nb.extend([3, 4])\nprint(b)"),
      out("[1, 2, [3, 4]]\n[1, 2, 3, 4]"),
    ],
    keywords: ["one single item", "one by one"],
  },
  {
    id: "mrlistmeth-a1",
    topicId: "mrlistmeth",
    conceptId: "mr-lm-five",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "List Methods",
    marks: 5,
    statement: "Explain any FIVE list methods with a suitable example for each.",
    source: "Mid-2 Set 1, Q4",
    answer: [
      scheme("1M for each method (½M description + ½M example); any five:"),
      ...lines(
        "append(x) – adds x at the end: L = [1, 2]; L.append(3) → [1, 2, 3]\ninsert(i, x) – inserts x at index i: L.insert(1, 9) → [1, 9, 2, 3]\nextend(iterable) – adds all items of another list: L.extend([7, 8]) → [1, 9, 2, 3, 7, 8]\nremove(x) – removes first occurrence of x: L.remove(9) → [1, 2, 3, 7, 8]\npop([i]) – removes and returns item at index i (last by default): L.pop() → 8\nsort() / reverse() – sorts / reverses the list in place: [3, 1, 2].sort() → [1, 2, 3]\ncount(x) / index(x) – number of occurrences / index of first occurrence: [1, 2, 2].count(2) → 2",
      ),
    ],
    keywords: [],
  },
  {
    id: "mrlistmeth-a2",
    topicId: "mrlistmeth",
    conceptId: "mr-lm-fruits",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Changing the fruits list",
    marks: 5,
    statement: "Given fruits = [“apple”, “banana”, “cherry”], write Python statements to perform the following and show the final list. (a) add “mango” at the end (b) insert “kiwi” at index 1 (c) remove “banana” (d) remove the last element and display it (e) sort the list in descending (reverse alphabetical) order and print it.",
    source: "Mid-2 Set 2, Q3",
    answer: [
      py('fruits = ["apple", "banana", "cherry"]\nfruits.append("mango")\nprint(fruits)\nfruits.insert(1, "kiwi")\nprint(fruits)\nfruits.remove("banana")\nprint(fruits)\nlast = fruits.pop()\nprint(last, fruits)\nfruits.sort(reverse=True)\nprint(fruits)'),
      out("['apple', 'banana', 'cherry', 'mango']\n['apple', 'kiwi', 'banana', 'cherry', 'mango']\n['apple', 'kiwi', 'cherry', 'mango']\nmango ['apple', 'kiwi', 'cherry']\n['kiwi', 'cherry', 'apple']"),
      text("Final list: [‘kiwi’, ‘cherry’, ‘apple’]."),
      scheme("1M for each part (a)–(e)."),
    ],
    keywords: [],
  },
];
