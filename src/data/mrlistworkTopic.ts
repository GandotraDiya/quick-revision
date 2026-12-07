import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrlistworkQuestions } from "./mrlistwork";
import { PY, qc } from "./mrShared";

export const mrlistworkTopics: Topic[] = [
  {
    id: "mrlistwork",
    title: "Working with Lists",
    summary: "Go through a list by value or by index, join lists with + and repeat them with *, and split a list into even and odd lists with % 2.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-lw-traverse",
        title: "Traversing a list",
        summary: "Need just the items? for x in a. Need positions too? Use range.",
        demo: "mr-lw-traverse",
        definition: {
          term: "Traversing",
          text: "Traversing means going through a list one item at a time. By value: for x in a gives each item directly. By index: for i in range(len(a)) gives each position, so a[i] is the item; use this when you also need the position.",
        },
        memory: [
          "By value: for x in a → x is the item.",
          "By index: for i in range(len(a)) → i is the position, a[i] the item.",
          "a = [5, 8, 2]: by value prints 5 8 2; by index prints 0 5 / 1 8 / 2 2.",
          "for x in a: … · for i in range(len(a)): … a[i]",
        ],
        syntax: 'a = [5, 8, 2]\nfor x in a:\n    print(x, end=" ")\nprint()\nfor i in range(len(a)):\n    print(i, a[i])',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "By value vs by index",
            headers: ["", "for x in a", "for i in range(len(a))"],
            rows: [
              ["The loop variable is", "Each item", "Each position"],
              ["Getting the item", "x", "a[i]"],
              ["Use when", "Only the items are needed", "The position is also needed"],
            ],
            memory: "Need the position? Loop over range(len(a)).",
          },
        ],
        questionIds: ["mrlistwork-f1"],
        searchTerms: ["traverse", "for x in a", "range(len(a))", "by value", "by index", "a[i]"],
      },
      {
        id: "mr-lw-ops",
        title: "+ and * on lists",
        summary: "+ joins two lists, * repeats one; the old lists stay the same.",
        demo: "mr-lw-ops",
        definition: {
          term: "List concatenation and repetition",
          text: "The + operator joins two lists into a new list (concatenation). The * operator repeats a list a given number of times. Neither changes the original lists.",
        },
        memory: [
          "[1, 2] + [3, 4] → [1, 2, 3, 4].",
          "[1, 2] * 3 → [1, 2, 1, 2, 1, 2].",
          "After both, a is still [1, 2]: a new list is made each time.",
        ],
        syntax: "a = [1, 2]\nb = [3, 4]\nprint(a + b)\nprint(a * 3)\nprint(a)",
        syntaxLabel: PY,
        questionIds: ["mrlistwork-f2"],
        searchTerms: ["concatenation", "+", "*", "repeat", "join lists", "new list"],
      },
      {
        id: "mr-lw-evenodd",
        title: "Even and odd lists",
        summary: "Check each number once and drop it in the even box or the odd box.",
        demo: "mr-lw-evenodd",
        definition: {
          term: "Separating even and odd numbers",
          text: "Read the numbers into a list, go through it once, and append each number to the even list or the odd list using n % 2. Then join the two lists with +.",
        },
        memory: [
          "list(map(int, input().split())) reads a line of integers into a list.",
          "n % 2 == 0 → even; otherwise odd.",
          "result = even + odd puts the even numbers first.",
          "Input 7 2 9 4 6 1 → Even [2, 4, 6], Odd [7, 9, 1], Combined [2, 4, 6, 7, 9, 1].",
        ],
        syntax: "for n in nums:\n    if n % 2 == 0:\n        even.append(n)\n    else:\n        odd.append(n)\nresult = even + odd",
        syntaxLabel: PY,
        questionIds: ["mrlistwork-a1"],
        searchTerms: ["even", "odd", "n % 2", "append", "concatenate", "map(int", "split()"],
      },
    ],
    revision: [
      { label: "By value", text: "for x in a gives each item.", conceptId: "mr-lw-traverse" },
      { label: "By index", text: "for i in range(len(a)) gives each position; a[i] is the item.", conceptId: "mr-lw-traverse" },
      { label: "+ and *", text: "+ joins into a new list; * repeats; the originals don't change.", conceptId: "mr-lw-ops" },
      { label: "Even/odd", text: "n % 2 == 0 → even.append(n), else odd.append(n); result = even + odd.", conceptId: "mr-lw-evenodd" },
      { label: "Sample", text: "7 2 9 4 6 1 → [2, 4, 6] + [7, 9, 1] = [2, 4, 6, 7, 9, 1].", conceptId: "mr-lw-evenodd" },
    ],
    quickCheck: [
      qc("mrlistwork-qc1", "a = [1, 2]. What does print(a * 3) show?", ["[1, 2, 1, 2, 1, 2]", "[3, 6]", "[1, 2, 3]", "[[1, 2], [1, 2], [1, 2]]"], 0, "* repeats the list 3 times."),
      qc("mrlistwork-qc2", "Which loop gives each position of list a?", ["for i in range(len(a))", "for x in a", "for i in len(a)", "for a in range(i)"], 0, "range(len(a)) gives 0, 1, … len(a) − 1."),
      qc("mrlistwork-qc3", "even = [2, 4], odd = [7, 9]. What is even + odd?", ["[2, 4, 7, 9]", "[7, 9, 2, 4]", "[9, 13]", "[[2, 4], [7, 9]]"], 0, "+ joins the lists in order, even first."),
    ],
    examTip: "The even/odd program has five 1-mark parts: reading the list, the loop with the % 2 check, appending to two lists, concatenation with +, and displaying all three lists.",
  },
];

checkTopics(mrlistworkTopics, mrlistworkQuestions);
