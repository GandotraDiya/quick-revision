import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrdictQuestions } from "./mrdict";
import { PY, qc } from "./mrShared";

export const mrdictTopics: Topic[] = [
  {
    id: "mrdict",
    title: "Dictionaries",
    summary: "A dictionary stores key : value pairs in { }. Keys are unique and immutable; a value is read with d[key], which gives KeyError for a missing key. Add, update, pop and find the topper on a marks dictionary.",
    counts: { total: 2, foundational: 1, applied: 1, important: 1 },
    concepts: [
      {
        id: "mr-dict-basics",
        title: "What a dictionary is",
        summary: "Like a phone book: look up a name to get the number.",
        demo: "mr-dict-basics",
        definition: {
          term: "Dictionary",
          text: "A dictionary stores data as key : value pairs inside curly brackets { }. Each key is unique and must be immutable (string, number or tuple); values can be anything. A value is read with d[key]. If the key does not exist, d[key] gives KeyError. Since Python 3.7, a dictionary keeps the order in which keys were added.",
        },
        memory: [
          "Keys: unique and immutable (str, number, tuple). Values: anything.",
          "student[\"name\"] → Ravi; student[\"age\"] → 18; len(student) → 3.",
          "A missing key with d[key] → KeyError.",
          "Dictionaries keep insertion order (Python 3.7+).",
        ],
        syntax: 'student = {"name": "Ravi", "age": 18, "city": "Hyderabad"}\nprint(student["name"], student["age"])\nprint(len(student))',
        syntaxLabel: PY,
        questionIds: ["mrdict-f1"],
        searchTerms: ["dictionary", "key", "value", "key : value", "d[key]", "KeyError", "unique keys"],
      },
      {
        id: "mr-dict-marks",
        title: "Working on the marks dictionary",
        summary: "Use the name as the key to add, change or remove a mark.",
        demo: "mr-dict-marks",
        definition: {
          term: "Changing a dictionary",
          text: "Assigning to a new key adds it: marks[\"Meena\"] = 72. Assigning to an existing key updates it: marks[\"John\"] = 70. marks.pop(\"Sara\") removes Sara. keys(), values() and items() give all keys, values and (key, value) pairs. max(marks, key=marks.get) compares the keys by their values and returns the key with the highest value.",
        },
        memory: [
          "Same syntax d[key] = v: adds if the key is new, updates if it exists.",
          "After the steps: ['Ravi', 'Anita', 'John', 'Meena'] and [78, 91, 70, 72].",
          "items() → [('Ravi', 78), ('Anita', 91), ('John', 70), ('Meena', 72)].",
          "max(marks, key=marks.get) → Anita (91).",
          "1M for each part (a)–(e).",
        ],
        syntax: 'marks["Meena"] = 72\nmarks["John"] = 70\nmarks.pop("Sara")\nprint(list(marks.keys()))\ntopper = max(marks, key=marks.get)',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "d[key] = value: add or update?",
            headers: ["", "Key is new", "Key exists"],
            rows: [
              ["Example", "marks[\"Meena\"] = 72", "marks[\"John\"] = 70"],
              ["Effect", "Adds a new pair at the end", "Replaces the old value"],
              ["len(marks)", "Grows by 1", "Stays the same"],
            ],
            memory: "One statement, two jobs: add or update.",
          },
        ],
        questionIds: ["mrdict-a1"],
        searchTerms: ["marks", "add key", "update value", "pop", "keys()", "values()", "items()", "max(marks, key=marks.get)", "topper"],
      },
    ],
    revision: [
      { label: "Dictionary", text: "key : value pairs in { }; keys unique and immutable.", conceptId: "mr-dict-basics" },
      { label: "Read", text: "d[key] reads a value; a missing key gives KeyError.", conceptId: "mr-dict-basics" },
      { label: "Add/update", text: "marks[\"Meena\"] = 72 adds; marks[\"John\"] = 70 updates.", conceptId: "mr-dict-marks" },
      { label: "pop", text: "marks.pop(\"Sara\") removes Sara.", conceptId: "mr-dict-marks" },
      { label: "Topper", text: "max(marks, key=marks.get) → Anita.", conceptId: "mr-dict-marks" },
    ],
    quickCheck: [
      qc("mrdict-qc1", "student = {\"name\": \"Ravi\", \"age\": 18}. What does student[\"city\"] give?", ["KeyError: 'city'", "None", "\"\"", "0"], 0, "d[key] gives KeyError when the key is missing."),
      qc("mrdict-qc2", "Which can NOT be a dictionary key?", ["A list", "A string", "A number", "A tuple"], 0, "Keys must be immutable; lists are mutable."),
      qc("mrdict-qc3", "What does max(marks, key=marks.get) return?", ["The key with the highest value", "The highest value", "The last key", "A (key, value) pair"], 0, "It compares keys by their values and returns the key: Anita (91).", "marks = {\"Ravi\": 78, \"Anita\": 91, \"John\": 70, \"Meena\": 72}. marks.get(k) gives the value of key k."),
    ],
    examTip: "For the marks dictionary, each of (a)–(e) is 1 mark: write the statement and its result, and use max(marks, key=marks.get) for the topper.",
  },
];

checkTopics(mrdictTopics, mrdictQuestions);
