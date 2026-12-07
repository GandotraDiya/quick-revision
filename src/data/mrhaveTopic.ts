import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrhaveQuestions } from "./mrhave";
import { PATTERN, qc } from "./mreShared";

export const mrhaveTopics: Topic[] = [
  {
    id: "mrhave",
    title: "Tenses Possession (have / has)",
    summary: "have goes with I, you, we, they and plural nouns; has goes with he, she, it and singular nouns. Negatives use do not / does not have, questions use Do / Does + subject + have?, and the past is had for all subjects.",
    counts: { total: 2, foundational: 2, applied: 0, important: 0 },
    concepts: [
      {
        id: "en-mr-have-use",
        title: "have or has",
        summary: "He, she, it → has; I, you, we, they → have.",
        demo: "en-mr-have-use",
        definition: {
          term: "have / has for possession",
          text: "have with I, you, we, they and plural nouns. has with he, she, it and singular nouns.",
        },
        memory: [
          "have: I, you, we, they, plural nouns: My grandparents have two cows.",
          "Our neighbours have two dogs and a cat.",
          "has: he, she, it, singular nouns: He has a large mango orchard.",
          "Our family has an old kite reel. (family = one group → has)",
          "He has a large mango orchard. My grandparents have two cows.",
        ],
        syntax: "I / you / we / they / plural noun + have + thing\nhe / she / it / singular noun     + has  + thing",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "have or has?",
            headers: ["Subject", "Verb", "Example"],
            rows: [
              ["My grandparents (plural noun)", "have", "My grandparents have two cows."],
              ["Our neighbours (plural noun)", "have", "Our neighbours have two dogs and a cat."],
              ["He", "has", "He has a large mango orchard."],
              ["Our family (singular noun)", "has", "Our family has an old kite reel."],
            ],
            memory: "One owner (he, she, it) → has. More than one, or I / you → have.",
          },
        ],
        questionIds: ["mrhave-f1"],
        searchTerms: ["have", "has", "possession", "plural nouns", "singular nouns", "mango orchard", "two cows", "dogs and a cat"],
      },
      {
        id: "en-mr-have-neg",
        title: "Negatives, questions and the past",
        summary: "After do or does, always have, never has.",
        demo: "en-mr-have-neg",
        definition: {
          term: "have in negatives and questions",
          text: "Negative: do not have / does not have + noun. Question: Do / Does + subject + have? Past: had for all subjects.",
        },
        memory: [
          "Negative: do not have / does not have + noun.",
          "She does not have a car. (not “does not has”)",
          "Question: Do you have a pen? Does he have a bike?",
          "Past: had for all subjects. Last year, we had a dog.",
        ],
        syntax: "subject + do not / does not + have + noun\nDo / Does + subject + have + noun?\nsubject + had + noun   (past, all subjects)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "After does, have stays have",
            headers: ["Form", "Correct", "Wrong"],
            rows: [
              ["Negative", "She does not have a car.", "She does not has a car."],
              ["Question", "Does he have a bike?", "Does he has a bike?"],
              ["Past", "Last year, we had a dog.", "Last year, we haved a dog."],
            ],
            memory: "does already carries the -s, so have goes back to have.",
          },
        ],
        questionIds: ["mrhave-f2"],
        searchTerms: ["does not have", "do not have", "do you have", "does he have", "had", "past", "negative", "question"],
      },
    ],
    revision: [
      { label: "have", text: "I, you, we, they and plural nouns: My grandparents have two cows.", conceptId: "en-mr-have-use" },
      { label: "has", text: "he, she, it and singular nouns: He has a large mango orchard.", conceptId: "en-mr-have-use" },
      { label: "Negative", text: "do not / does not have: She does not have a car.", conceptId: "en-mr-have-neg" },
      { label: "Question", text: "Do / Does + subject + have? Does he have a bike?", conceptId: "en-mr-have-neg" },
      { label: "Past", text: "had for all subjects: Last year, we had a dog.", conceptId: "en-mr-have-neg" },
    ],
    quickCheck: [
      qc("mrhave-qc1", "Our neighbours ____ two dogs and a cat.", ["have", "has", "haves"], 0, "have with plural nouns: Our neighbours have two dogs and a cat."),
      qc("mrhave-qc2", "Choose the correct sentence.", ["She does not have a car.", "She does not has a car.", "She do not have a car."], 0, "does not have + noun (not “does not has”)."),
      qc("mrhave-qc3", "Last year, we ____ a dog.", ["had", "have", "has"], 0, "Past: had for all subjects."),
    ],
    examTip: "In Set 1 Q7, (2) He → has and (6) My grandparents → have. In Set 2 Q8 (c), Our neighbours has → have. Check whether the owner is one or many before writing have or has.",
  },
];

checkTopics(mrhaveTopics, mrhaveQuestions);
