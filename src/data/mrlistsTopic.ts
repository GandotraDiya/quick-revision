import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrlistsQuestions } from "./mrlists";
import { PY, qc } from "./mrShared";

export const mrlistsTopics: Topic[] = [
  {
    id: "mrlists",
    title: "Lists",
    summary: "A list is an ordered, mutable collection in square brackets. Every item has a positive index from the left and a negative index from the right, and slicing takes a part of the list.",
    counts: { total: 3, foundational: 1, applied: 2, important: 2 },
    concepts: [
      {
        id: "mr-list-basics",
        title: "What a list is",
        summary: "A list is like a shopping list: in order, and you can change it.",
        demo: "mr-list-basics",
        definition: {
          term: "List",
          text: "A list is an ordered collection of items written inside square brackets [ ] and separated by commas. Ordered: items keep their position, starting at index 0. Mutable: items can be changed, added or removed after the list is created. Allows duplicates: the same value can appear more than once. Mixed types: one list can hold numbers, strings and other lists.",
        },
        memory: [
          "Four properties: ordered, mutable, allows duplicates, mixed types.",
          "Indexes start at 0.",
          "a[1] = \"hello\" changes the item in place: lists are mutable.",
          "a = [10, \"hi\", 3.5, 10]; a[1] = \"hello\" → [10, 'hello', 3.5, 10] 4.",
          "Inside a printed list, strings show with quotes: 'hello'.",
        ],
        syntax: 'a = [10, "hi", 3.5, 10]\na[1] = "hello"\nprint(a, len(a))',
        syntaxLabel: PY,
        questionIds: ["mrlists-f1"],
        searchTerms: ["list", "square brackets", "ordered", "mutable", "duplicates", "mixed types", "len"],
      },
      {
        id: "mr-list-index",
        title: "Positive and negative indexing",
        summary: "Count from the front starting at 0, or from the back starting at −1.",
        demo: "mr-list-index",
        definition: {
          term: "Indexing",
          text: "Every item in a list has two index numbers: a positive one counted from the left (starting at 0) and a negative one counted from the right (starting at −1). a[0] is the first item and a[len(a) − 1] is the last. a[−1] is the last item, a[−2] the second last; useful when the length is unknown.",
        },
        memory: [
          "a = [10, 20, 30, 40, 50, 60, 70]: positive 0 … 6, negative −7 … −1.",
          "a[0] = 10, a[6] = 70; a[−1] = 70, a[−2] = 60.",
          "Slicing a[start:stop] stops before stop; a missing start means from the beginning, a missing stop means to the end.",
          "a[1:4] → [20, 30, 40]; a[:3] → [10, 20, 30]; a[4:] → [50, 60, 70].",
          "Extended slicing a[start:stop:step]: a[::2] → [10, 30, 50, 70]; a[::-1] reverses the list.",
          "a[0] first · a[-1] last",
        ],
        syntax: "a = [10, 20, 30, 40, 50, 60, 70]\nprint(a[0], a[6])\nprint(a[-1], a[-2])\nprint(a[1:4])\nprint(a[:3], a[4:])\nprint(a[::2])\nprint(a[::-1])",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Positive vs negative index",
            headers: ["Item", "10", "20", "30", "40", "50", "60", "70"],
            rows: [
              ["Positive index", "0", "1", "2", "3", "4", "5", "6"],
              ["Negative index", "−7", "−6", "−5", "−4", "−3", "−2", "−1"],
            ],
            memory: "Positive from the left starting at 0; negative from the right starting at −1.",
          },
        ],
        questionIds: ["mrlists-a1"],
        searchTerms: ["positive index", "negative index", "a[-1]", "slicing", "extended slicing", "step", "a[::-1]", "reverse"],
      },
      {
        id: "mr-list-slice",
        title: "Slicing outputs",
        summary: "A slice cuts out a piece; the stop position is not included.",
        demo: "mr-list-slice",
        definition: {
          term: "Slice",
          text: "a[start:stop] takes items from start up to, but not including, stop. a[start:stop:step] takes every step-th item; a negative step walks from right to left. Assigning to a slice replaces those items: a[1:3] = [99] replaces the two items at indexes 1 and 2 with the single item 99, so the list becomes one item shorter.",
        },
        memory: [
          "a[2:5] → [30, 40, 50] (indexes 2, 3, 4).",
          "a[-3:] → [50, 60, 70] (the last three items).",
          "a[::2] → [10, 30, 50, 70] (every second item from index 0).",
          "a[-2:-6:-2] → [60, 40]: starts at 60, moves left 2 at a time, stops before 20.",
          "a[1:3] = [99] → [10, 99, 40, 50, 60, 70] (one item shorter).",
          "a[start:stop:step]",
        ],
        syntax: "a = [10, 20, 30, 40, 50, 60, 70]\nprint(a[2:5])\nprint(a[-3:])\nprint(a[::2])\nprint(a[-2:-6:-2])\na[1:3] = [99]\nprint(a)",
        syntaxLabel: PY,
        questionIds: ["mrlists-a2"],
        searchTerms: ["slice", "a[2:5]", "a[-3:]", "a[-2:-6:-2]", "negative step", "slice assignment", "a[1:3] = [99]"],
      },
    ],
    revision: [
      { label: "List", text: "Ordered, mutable, allows duplicates, mixed types; written in [ ].", conceptId: "mr-list-basics" },
      { label: "Indexes", text: "Positive from 0 on the left; negative from −1 on the right.", conceptId: "mr-list-index" },
      { label: "Slice", text: "a[start:stop] stops before stop; missing start/stop = beginning/end.", conceptId: "mr-list-index" },
      { label: "Step", text: "a[::2] every second item; a[::-1] reverses.", conceptId: "mr-list-index" },
      { label: "Negative step", text: "a[-2:-6:-2] → [60, 40].", conceptId: "mr-list-slice" },
      { label: "Assign", text: "a[1:3] = [99] → [10, 99, 40, 50, 60, 70].", conceptId: "mr-list-slice" },
    ],
    quickCheck: [
      qc("mrlists-qc1", "a = [10, 20, 30, 40, 50, 60, 70]. What is a[-2]?", ["60", "20", "70", "50"], 0, "a[−1] is the last item (70), so a[−2] is the second last, 60.", "a = [10, 20, 30, 40, 50, 60, 70]"),
      qc("mrlists-qc2", "For the same list, what does print(a[2:5]) show?", ["[30, 40, 50]", "[20, 30, 40, 50]", "[30, 40, 50, 60]", "[20, 30, 40]"], 0, "Indexes 2, 3, 4: the slice stops before index 5.", "a = [10, 20, 30, 40, 50, 60, 70]"),
      qc("mrlists-qc3", "For the same list, what does print(a[-2:-6:-2]) show?", ["[60, 40]", "[60, 40, 20]", "[20, 40]", "[]"], 0, "Start at 60 and move left 2 at a time, stopping before index −6 (20).", "a = [10, 20, 30, 40, 50, 60, 70]"),
    ],
    examTip: "In a slicing question each output is worth 1 mark: write every output exactly, with square brackets and commas, e.g. [30, 40, 50].",
  },
];

checkTopics(mrlistsTopics, mrlistsQuestions);
