import type { Question } from "../types";
import { lines, out, py } from "./mrShared";

export const mrdict2Questions: Question[] = [
  {
    id: "mrdict2-f1",
    topicId: "mrdict2",
    conceptId: "mr-d2-methods",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Dictionary methods",
    marks: 3,
    statement: "Explain the dictionary methods get(), keys(), values(), items(), pop() and update() with examples.",
    answer: [
      ...lines(
        "get(key, default) returns the value, or the default (None if not given) when the key is missing, without an error.\nkeys(), values() and items() give all keys, all values, and all (key, value) pairs.\npop(key) removes the key and returns its value.\nupdate(other) adds or overwrites keys from another dictionary.",
      ),
      py('d = {"a": 1, "b": 2}\nprint(d.get("a"), d.get("z"), d.get("z", 0))\nd.update({"b": 20, "c": 3})\nprint(list(d.keys()), list(d.values()))\nprint(d.pop("a"), d)\nprint(list(d.items()))'),
      out("1 None 0\n['a', 'b', 'c'] [1, 20, 3]\n1 {'b': 20, 'c': 3}\n[('b', 20), ('c', 3)]"),
    ],
    keywords: ["without an error", "adds or overwrites"],
  },
  {
    id: "mrdict2-f2",
    topicId: "mrdict2",
    conceptId: "mr-d2-get",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "get() vs d[key] and looping",
    marks: 2,
    statement: "Why is d.get(key) safer than d[key]? Show how to loop over a dictionary with items().",
    answer: [
      ...lines("d[key] stops the program with KeyError if the key is missing, while d.get(key) returns None (or a default you give), so the program continues.\nitems() gives each key and value together, which is the easiest way to loop."),
      py('price = {"pen": 10, "book": 50}\nprint(price.get("bag", "not available"))\nfor item, cost in price.items():\n    print(item, "costs", cost)'),
      out("not available\npen costs 10\nbook costs 50"),
    ],
    keywords: ["KeyError", "the program continues"],
  },
];
