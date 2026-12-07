import type { Question } from "../types";
import { lines, pipes, text } from "./mreShared";

export const mradjQuestions: Question[] = [
  {
    id: "mradj-f1",
    topicId: "mradj",
    conceptId: "en-mr-adj-what",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Identifying adjectives",
    marks: 2,
    statement: "What is an adjective? Identify the adjectives in: “The tall boy carried a heavy bag to the new library.”",
    answer: lines(
      "An adjective is a word that describes a noun. It tells us what kind, which one, how many or what something is like.\nAdjectives in the sentence: tall (describes boy), heavy (describes bag), new (describes library).",
    ),
    keywords: ["describes a noun", "tall", "heavy", "new"],
  },
  {
    id: "mradj-f2",
    topicId: "mradj",
    conceptId: "en-mr-adj-forms",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Noun, adjective or adverb",
    marks: 2,
    statement: "Choose the correct word and explain: “At the top, there was a beautiful garden full of ______ (colour / colourful / colourfully) flowers.”",
    answer: [
      ...lines(
        "colourful. The blank comes just before the noun flowers and describes it, so we need an adjective.\ncolour is a noun and colourfully is an adverb (it describes how an action is done).",
      ),
      pipes("Noun | Adjective | Adverb\ncolour | colourful | colourfully\ncare | careful | carefully\nspeed | quick | quickly"),
    ],
    keywords: ["colourful", "adjective", "noun", "adverb"],
  },
  {
    id: "mradj-f3",
    topicId: "mradj",
    conceptId: "en-mr-adj-ing",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "-ing and -ed adjectives",
    marks: 2,
    statement: "What is the difference between “exciting” and “excited”? Choose: “It was ______ (an exciting / an excited / a exciting) experience for all of us.”",
    answer: lines(
      "-ing adjectives describe the thing that causes the feeling: an exciting trip, a boring film.\n-ed adjectives describe how a person feels: We were excited. The audience was bored.\nAnswer: an exciting. The experience caused the feeling, so we use exciting. “exciting” begins with a vowel sound, so we use an, not a.",
    ),
    keywords: ["causes the feeling", "how a person feels", "an exciting", "vowel sound"],
  },
  {
    id: "mradj-f4",
    topicId: "mradj",
    conceptId: "en-mr-adj-place",
    code: "F4",
    classification: "F",
    important: false,
    subtopic: "Where adjectives stand",
    marks: 1,
    statement: "Where can an adjective stand in a sentence? Give one example of each position.",
    answer: [text("Before a noun: a peaceful garden, a narrow bridge."), text("After a linking verb such as is, was, looks, seems, feels: The garden was peaceful. She looks tired.")],
    keywords: ["Before a noun", "After a linking verb"],
  },
];
