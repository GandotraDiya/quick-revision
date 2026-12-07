import type { Question } from "../types";
import { lines } from "./mreShared";

export const mrhaveQuestions: Question[] = [
  {
    id: "mrhave-f1",
    topicId: "mrhave",
    conceptId: "en-mr-have-use",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "have or has",
    marks: 2,
    statement: "When do we use “have” and when do we use “has” to show possession?",
    answer: lines(
      "have with I, you, we, they and plural nouns: My grandparents have two cows. Our neighbours have two dogs and a cat.\nhas with he, she, it and singular nouns: He has a large mango orchard. Our family has an old kite reel.",
    ),
    keywords: ["have with I, you, we, they and plural nouns", "has with he, she, it and singular nouns"],
  },
  {
    id: "mrhave-f2",
    topicId: "mrhave",
    conceptId: "en-mr-have-neg",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Negatives, questions and past",
    marks: 2,
    statement: "How do we make negatives and questions with have for possession?",
    answer: lines(
      "Negative: do not have / does not have + noun. She does not have a car. (not “does not has”)\nQuestion: Do / Does + subject + have? Do you have a pen? Does he have a bike?\nPast: had for all subjects. Last year, we had a dog.",
    ),
    keywords: ["do not have / does not have", "Do / Does + subject + have?", "had for all subjects"],
  },
];
