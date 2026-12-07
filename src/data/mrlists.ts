import type { Question } from "../types";
import { lines, out, py, scheme, table, text } from "./mrShared";

export const mrlistsQuestions: Question[] = [
  {
    id: "mrlists-f1",
    topicId: "mrlists",
    conceptId: "mr-list-basics",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Lists",
    marks: 2,
    statement: "What is a list? State four of its properties.",
    answer: [
      text("A list is an ordered collection of items written inside square brackets [ ] and separated by commas."),
      ...lines("Ordered: items keep their position, starting at index 0.\nMutable: items can be changed, added or removed after the list is created.\nAllows duplicates: the same value can appear more than once.\nMixed types: one list can hold numbers, strings and other lists."),
      py('a = [10, "hi", 3.5, 10]\na[1] = "hello"\nprint(a, len(a))'),
      out("[10, 'hello', 3.5, 10] 4"),
    ],
    keywords: ["ordered collection", "Mutable", "Allows duplicates", "Mixed types"],
  },
  {
    id: "mrlists-a1",
    topicId: "mrlists",
    conceptId: "mr-list-index",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Indexing and slicing",
    marks: 5,
    statement: "Explain positive indexing, negative indexing, slicing and extended slicing of lists with suitable examples.",
    source: "Mid-2 Set 2, Q4",
    answer: [
      text("Concept: Every item in a list has two index numbers: a positive one counted from the left (starting at 0) and a negative one counted from the right (starting at −1). Slicing uses these indexes to take a part of the list."),
      text("For a = [10, 20, 30, 40, 50, 60, 70]:"),
      table(
        ["Item", "10", "20", "30", "40", "50", "60", "70"],
        [
          ["Positive index", "0", "1", "2", "3", "4", "5", "6"],
          ["Negative index", "−7", "−6", "−5", "−4", "−3", "−2", "−1"],
        ],
      ),
      ...lines("Positive indexing: a[0] is the first item and a[len(a) − 1] is the last.\nNegative indexing: a[−1] is the last item, a[−2] the second last; useful when the length is unknown.\nSlicing a[start:stop]: takes items from start up to, but not including, stop. A missing start means from the beginning; a missing stop means to the end.\nExtended slicing a[start:stop:step]: takes every step-th item. A negative step walks from right to left, so a[::-1] reverses the list."),
      py("a = [10, 20, 30, 40, 50, 60, 70]\nprint(a[0], a[6])\nprint(a[-1], a[-2])\nprint(a[1:4])\nprint(a[:3], a[4:])\nprint(a[::2])\nprint(a[::-1])"),
      out("10 70\n70 60\n[20, 30, 40]\n[10, 20, 30] [50, 60, 70]\n[10, 30, 50, 70]\n[70, 60, 50, 40, 30, 20, 10]"),
      scheme("Scheme: positive indexing – 1M; negative indexing – 1M; slicing – 1.5M; extended slicing – 1.5M (each with an example)."),
    ],
    keywords: ["counted from the left", "counted from the right", "not including, stop", "every step-th item"],
  },
  {
    id: "mrlists-a2",
    topicId: "mrlists",
    conceptId: "mr-list-slice",
    code: "A2",
    classification: "A",
    important: true,
    subtopic: "Slicing outputs",
    marks: 5,
    statement: "Consider the list a = [10, 20, 30, 40, 50, 60, 70]. Write the output of each statement.\n(a) print(a[2:5])\n(b) print(a[-3:])\n(c) print(a[::2])\n(d) print(a[-2:-6:-2])\n(e) a[1:3] = [99] followed by print(a)",
    source: "Mid-2 Set 1, Q3",
    answer: [
      out("[30, 40, 50]\n[50, 60, 70]\n[10, 30, 50, 70]\n[60, 40]\n[10, 99, 40, 50, 60, 70]"),
      scheme("1M for each correct output: (a) [30, 40, 50] (b) [50, 60, 70] (c) [10, 30, 50, 70] (d) [60, 40] (e) [10, 99, 40, 50, 60, 70]"),
      text("Why: (a) indexes 2, 3, 4. (b) the last three items. (c) every second item from index 0. (d) starts at index −2 (60) and moves left 2 at a time, stopping before index −6 (20), so 60 then 40. (e) the two items at indexes 1 and 2 (20, 30) are replaced by the single item 99, so the list becomes one item shorter."),
    ],
    keywords: ["moves left 2 at a time", "one item shorter"],
  },
];
