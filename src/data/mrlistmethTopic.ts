import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrlistmethQuestions } from "./mrlistmeth";
import { PY, qc } from "./mrShared";

export const mrlistmethTopics: Topic[] = [
  {
    id: "mrlistmeth",
    title: "List Methods",
    summary: "Methods that change a list in place: append, insert, extend, remove, pop, sort and reverse, plus count and index. append adds one item; extend adds each item.",
    counts: { total: 3, foundational: 1, applied: 2, important: 2 },
    concepts: [
      {
        id: "mr-lm-append",
        title: "append() vs extend()",
        summary: "append adds the whole thing as one item; extend adds them one by one.",
        demo: "mr-lm-append",
        definition: {
          term: "append() and extend()",
          text: "append(x) adds x as one single item at the end, even if x is a list. extend(iterable) adds each item of the iterable one by one.",
        },
        memory: [
          "[1, 2].append([3, 4]) → [1, 2, [3, 4]]: one new item (a list inside the list).",
          "[1, 2].extend([3, 4]) → [1, 2, 3, 4]: two new items.",
          "append always adds exactly one item; extend adds as many as the iterable has.",
          "a.append(x) · a.extend(iterable)",
        ],
        syntax: "a = [1, 2]\na.append([3, 4])\nprint(a)\nb = [1, 2]\nb.extend([3, 4])\nprint(b)",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "append vs extend",
            headers: ["", "append([3, 4])", "extend([3, 4])"],
            rows: [
              ["Items added", "1 (the whole list)", "2 (each item)"],
              ["Result from [1, 2]", "[1, 2, [3, 4]]", "[1, 2, 3, 4]"],
              ["Length after", "3", "4"],
            ],
            memory: "append = one item; extend = each item.",
          },
        ],
        questionIds: ["mrlistmeth-f1"],
        searchTerms: ["append", "extend", "nested list", "one single item", "one by one"],
      },
      {
        id: "mr-lm-five",
        title: "Five list methods",
        summary: "Each list method does one job: add, insert, remove, sort or count.",
        demo: "mr-lm-five",
        definition: {
          term: "List methods",
          text: "append(x) adds x at the end. insert(i, x) inserts x at index i. extend(iterable) adds all items of another list. remove(x) removes the first occurrence of x. pop([i]) removes and returns the item at index i (last by default). sort() / reverse() sort / reverse the list in place. count(x) / index(x) give the number of occurrences / the index of the first occurrence.",
        },
        memory: [
          "L = [1, 2]; L.append(3) → [1, 2, 3].",
          "L.insert(1, 9) → [1, 9, 2, 3].",
          "L.extend([7, 8]) → [1, 9, 2, 3, 7, 8].",
          "L.remove(9) → [1, 2, 3, 7, 8].",
          "L.pop() → 8 (removes and returns the last item).",
          "[3, 1, 2].sort() → [1, 2, 3]; [1, 2, 2].count(2) → 2.",
          "Each method: ½M description + ½M example.",
          "L.append(x) · L.insert(i, x) · L.extend(it) · L.remove(x) · L.pop([i]) · L.sort() · L.count(x)",
        ],
        syntax: "L = [1, 2]\nL.append(3)\nL.insert(1, 9)\nL.extend([7, 8])\nL.remove(9)\nprint(L.pop())",
        syntaxLabel: PY,
        comparisons: [
          {
            title: "remove vs pop",
            headers: ["", "remove(x)", "pop([i])"],
            rows: [
              ["Removes by", "Value (first occurrence)", "Index (last by default)"],
              ["Returns", "None", "The removed item"],
              ["Example", "L.remove(9)", "L.pop() → 8"],
            ],
            memory: "remove takes a value; pop takes an index and gives the item back.",
          },
        ],
        questionIds: ["mrlistmeth-a1"],
        searchTerms: ["list methods", "insert", "remove", "pop", "sort", "reverse", "count", "index"],
      },
      {
        id: "mr-lm-fruits",
        title: "Changing the fruits list",
        summary: "Do the changes in order, one step at a time, and track the list.",
        demo: "mr-lm-fruits",
        definition: {
          term: "fruits program",
          text: "fruits.append(\"mango\") adds at the end; fruits.insert(1, \"kiwi\") puts kiwi at index 1; fruits.remove(\"banana\") removes it; last = fruits.pop() removes and returns mango; fruits.sort(reverse=True) sorts in reverse alphabetical order. Final list: ['kiwi', 'cherry', 'apple'].",
        },
        memory: [
          "After append: ['apple', 'banana', 'cherry', 'mango'].",
          "After insert(1, \"kiwi\"): ['apple', 'kiwi', 'banana', 'cherry', 'mango'].",
          "After remove(\"banana\"): ['apple', 'kiwi', 'cherry', 'mango'].",
          "pop() → mango ['apple', 'kiwi', 'cherry'].",
          "sort(reverse=True) → ['kiwi', 'cherry', 'apple'].",
        ],
        syntax: 'fruits = ["apple", "banana", "cherry"]\nfruits.append("mango")\nfruits.insert(1, "kiwi")\nfruits.remove("banana")\nlast = fruits.pop()\nfruits.sort(reverse=True)\nprint(fruits)',
        syntaxLabel: PY,
        questionIds: ["mrlistmeth-a2"],
        searchTerms: ["fruits", "mango", "kiwi", "banana", "sort(reverse=True)", "descending", "pop"],
      },
    ],
    revision: [
      { label: "append/extend", text: "append([3, 4]) → [1, 2, [3, 4]]; extend([3, 4]) → [1, 2, 3, 4].", conceptId: "mr-lm-append" },
      { label: "insert", text: "insert(i, x) puts x at index i.", conceptId: "mr-lm-five" },
      { label: "remove/pop", text: "remove(x) by value; pop() removes and returns the last item.", conceptId: "mr-lm-five" },
      { label: "count/index", text: "[1, 2, 2].count(2) → 2; index(x) gives the first position.", conceptId: "mr-lm-five" },
      { label: "fruits", text: "Final list after the five steps: ['kiwi', 'cherry', 'apple'].", conceptId: "mr-lm-fruits" },
    ],
    quickCheck: [
      qc("mrlistmeth-qc1", "a = [1, 2]; a.append([3, 4]). What is len(a)?", ["3", "4", "2", "5"], 0, "append adds the whole list as one item."),
      qc("mrlistmeth-qc2", "L = [1, 9, 2, 3, 7, 8]. What does L.pop() return?", ["8", "1", "None", "[1, 9, 2, 3, 7]"], 0, "pop() removes and returns the last item."),
      qc("mrlistmeth-qc3", "What is ['apple', 'kiwi', 'cherry'] after sort(reverse=True)?", ["['kiwi', 'cherry', 'apple']", "['apple', 'cherry', 'kiwi']", "['cherry', 'kiwi', 'apple']", "['kiwi', 'apple', 'cherry']"], 0, "Reverse alphabetical order: k > c > a."),
    ],
    examTip: "For “explain any five list methods”, each method is 1 mark: half for what it does and half for a one-line example with its result.",
  },
];

checkTopics(mrlistmethTopics, mrlistmethQuestions);
