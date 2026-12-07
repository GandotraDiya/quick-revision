import type { Question } from "../types";
import { lines, out, py, scheme, text } from "./mrShared";

export const mrdictQuestions: Question[] = [
  {
    id: "mrdict-f1",
    topicId: "mrdict",
    conceptId: "mr-dict-basics",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Dictionaries",
    marks: 2,
    statement: "What is a dictionary? How do you create one and read a value?",
    answer: [
      text("A dictionary stores data as key : value pairs inside curly brackets { }. Each key is unique and must be immutable (string, number or tuple); values can be anything."),
      ...lines("A value is read with d[key]. If the key does not exist, d[key] gives KeyError.\nSince Python 3.7, a dictionary keeps the order in which keys were added."),
      py('student = {"name": "Ravi", "age": 18, "city": "Hyderabad"}\nprint(student["name"], student["age"])\nprint(len(student))'),
      out("Ravi 18\n3"),
    ],
    keywords: ["key : value pairs", "KeyError"],
  },
  {
    id: "mrdict-a1",
    topicId: "mrdict",
    conceptId: "mr-dict-marks",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Working on the marks dictionary",
    marks: 5,
    statement: "Given marks = {“Ravi”: 78, “Anita”: 91, “John”: 65, “Sara”: 84}, write Python statements to: (a) add “Meena” with 72 marks, (b) update John’s marks to 70, (c) remove Sara using pop(), (d) display all keys, values and items, (e) find the name of the student with the highest marks.",
    source: "Mid-2 Set 1, Q10",
    answer: [
      py('marks = {"Ravi": 78, "Anita": 91, "John": 65, "Sara": 84}\nmarks["Meena"] = 72                 # (a)\nmarks["John"] = 70                  # (b)\nmarks.pop("Sara")                   # (c)\nprint(list(marks.keys()))           # (d)\nprint(list(marks.values()))\nprint(list(marks.items()))\ntopper = max(marks, key=marks.get)  # (e)\nprint(topper)'),
      out("['Ravi', 'Anita', 'John', 'Meena']\n[78, 91, 70, 72]\n[('Ravi', 78), ('Anita', 91), ('John', 70), ('Meena', 72)]\nAnita"),
      scheme("1M for each correct part (a)–(e)."),
    ],
    keywords: [],
  },
];
