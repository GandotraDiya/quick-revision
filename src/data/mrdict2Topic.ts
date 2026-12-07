import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrdict2Questions } from "./mrdict2";
import { PY, qc } from "./mrShared";

export const mrdict2Topics: Topic[] = [
  {
    id: "mrdict2",
    title: "Dictionaries 2",
    summary: "Dictionary methods get, keys, values, items, pop and update, why get() is safer than d[key], and looping over a dictionary with items().",
    counts: { total: 2, foundational: 2, applied: 0, important: 0 },
    concepts: [
      {
        id: "mr-d2-methods",
        title: "get, keys, values, items, pop, update",
        summary: "get reads safely, pop removes, update adds many at once.",
        demo: "mr-d2-methods",
        definition: {
          term: "Dictionary methods",
          text: "get(key, default) returns the value, or the default (None if not given) when the key is missing, without an error. keys(), values() and items() give all keys, all values, and all (key, value) pairs. pop(key) removes the key and returns its value. update(other) adds or overwrites keys from another dictionary.",
        },
        memory: [
          "d.get(\"a\") → 1; d.get(\"z\") → None; d.get(\"z\", 0) → 0.",
          "update({\"b\": 20, \"c\": 3}) overwrites b and adds c.",
          "pop(\"a\") returns 1 and removes a → {'b': 20, 'c': 3}.",
          "items() → [('b', 20), ('c', 3)].",
        ],
        syntax: 'd = {"a": 1, "b": 2}\nprint(d.get("a"), d.get("z"), d.get("z", 0))\nd.update({"b": 20, "c": 3})\nprint(list(d.keys()), list(d.values()))\nprint(d.pop("a"), d)\nprint(list(d.items()))',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "Methods that read vs methods that change",
            headers: ["Reads only", "Changes the dictionary"],
            rows: [
              ["get(key, default)", "update(other): adds or overwrites"],
              ["keys(), values(), items()", "pop(key): removes and returns the value"],
            ],
            memory: "get/keys/values/items read; update/pop change.",
          },
        ],
        questionIds: ["mrdict2-f1"],
        searchTerms: ["get", "keys", "values", "items", "pop", "update", "dictionary methods", "default"],
      },
      {
        id: "mr-d2-get",
        title: "get() vs d[key], and looping with items()",
        summary: "d[key] crashes on a missing key; get() calmly returns None.",
        demo: "mr-d2-get",
        definition: {
          term: "get() vs d[key]",
          text: "d[key] stops the program with KeyError if the key is missing, while d.get(key) returns None (or a default you give), so the program continues. items() gives each key and value together, which is the easiest way to loop.",
        },
        memory: [
          "price.get(\"bag\", \"not available\") → not available.",
          "price[\"bag\"] → KeyError: 'bag' (the program stops).",
          "for item, cost in price.items(): → pen costs 10, book costs 50.",
          "for key, value in d.items():",
        ],
        syntax: 'price = {"pen": 10, "book": 50}\nprint(price.get("bag", "not available"))\nfor item, cost in price.items():\n    print(item, "costs", cost)',
        syntaxLabel: PY,
        comparisons: [
          {
            title: "d[key] vs d.get(key)",
            headers: ["", "d[key]", "d.get(key, default)"],
            rows: [
              ["Key exists", "Its value", "Its value"],
              ["Key missing", "KeyError: the program stops", "None, or the default: the program continues"],
            ],
            memory: "Not sure the key is there? Use get().",
          },
        ],
        questionIds: ["mrdict2-f2"],
        searchTerms: ["get vs []", "KeyError", "safer", "default value", "items()", "loop over dictionary", "not available"],
      },
    ],
    revision: [
      { label: "get()", text: "d.get(\"z\") → None; d.get(\"z\", 0) → 0; no error.", conceptId: "mr-d2-methods" },
      { label: "update()", text: "Adds or overwrites keys: {'a': 1, 'b': 20, 'c': 3}.", conceptId: "mr-d2-methods" },
      { label: "pop()", text: "Removes the key and returns its value: d.pop(\"a\") → 1.", conceptId: "mr-d2-methods" },
      { label: "Safer", text: "d[key] → KeyError when missing; get() returns None or a default.", conceptId: "mr-d2-get" },
      { label: "Loop", text: "for item, cost in price.items(): print(item, \"costs\", cost).", conceptId: "mr-d2-get" },
    ],
    quickCheck: [
      qc("mrdict2-qc1", "d = {\"a\": 1}. What does print(d.get(\"z\", 0)) show?", ["0", "None", "KeyError: 'z'", "1"], 0, "get returns the default when the key is missing."),
      qc("mrdict2-qc2", "d = {\"a\": 1, \"b\": 2}; d.update({\"b\": 20, \"c\": 3}). What is d?", ["{'a': 1, 'b': 20, 'c': 3}", "{'a': 1, 'b': 2, 'c': 3}", "{'b': 20, 'c': 3}", "{'a': 1, 'b': 2, 'b': 20, 'c': 3}"], 0, "update overwrites b and adds c."),
      qc("mrdict2-qc3", "Which loop gives each key and value together?", ["for k, v in d.items():", "for k, v in d:", "for k, v in d.keys():", "for k in d.values():"], 0, "items() gives (key, value) pairs."),
    ],
    examTip: "When you explain get(), always contrast it with d[key]: “d[key] stops the program with KeyError; get() returns None or a default, so the program continues.”",
  },
];

checkTopics(mrdict2Topics, mrdict2Questions);
