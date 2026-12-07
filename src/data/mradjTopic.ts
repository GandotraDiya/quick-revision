import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mradjQuestions } from "./mradj";
import { mrarticlesQuestions } from "./mrarticles";
import { EXAMPLE, PATTERN, qc } from "./mreShared";

export const mradjTopics: Topic[] = [
  {
    id: "mradj",
    title: "Adjectives: Identification and Application",
    summary: "An adjective describes a noun. Choose the adjective form (colourful, not colour or colourfully), use -ing for the thing that causes a feeling and -ed for how a person feels, and put adjectives before a noun or after a linking verb.",
    counts: { total: 4, foundational: 4, applied: 0, important: 0 },
    concepts: [
      {
        id: "en-mr-adj-what",
        title: "What an adjective is",
        summary: "Ask “what is it like?”: the word that answers is the adjective.",
        demo: "en-mr-adj-what",
        definition: {
          term: "Adjective",
          text: "An adjective is a word that describes a noun. It tells us what kind, which one, how many or what something is like.",
        },
        memory: [
          "An adjective describes a noun.",
          "It tells us what kind, which one, how many or what something is like.",
          "tall describes boy, heavy describes bag, new describes library.",
          "To find an adjective, find the noun first, then ask “what is it like?”",
          "The tall boy carried a heavy bag to the new library.",
        ],
        syntax: "adjective + noun\ntall      + boy\nheavy     + bag\nnew       + library",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Adjectives in F1",
            headers: ["Adjective", "Describes (noun)"],
            rows: [
              ["tall", "boy"],
              ["heavy", "bag"],
              ["new", "library"],
            ],
            memory: "Find the noun, then the word that describes it.",
          },
        ],
        questionIds: ["mradj-f1"],
        searchTerms: ["adjective", "describes a noun", "tall boy", "heavy bag", "new library", "identify adjectives"],
      },
      {
        id: "en-mr-adj-forms",
        title: "Noun, adjective or adverb?",
        summary: "Just before a noun? Use the adjective form: colourful flowers.",
        demo: "en-mr-adj-forms",
        definition: {
          term: "Word forms",
          text: "The blank comes just before the noun flowers and describes it, so we need an adjective. colour is a noun and colourfully is an adverb (it describes how an action is done).",
        },
        memory: [
          "Just before a noun and describing it → adjective: colourful flowers.",
          "colour = noun; colourful = adjective; colourfully = adverb.",
          "An adverb describes how an action is done.",
          "care → careful → carefully; speed → quick → quickly.",
          "a beautiful garden full of colourful flowers",
        ],
        syntax: "… full of ______ flowers.\n→ the blank is before the noun flowers → adjective → colourful",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Three forms of one idea",
            headers: ["Noun", "Adjective", "Adverb"],
            rows: [
              ["colour", "colourful", "colourfully"],
              ["care", "careful", "carefully"],
              ["speed", "quick", "quickly"],
            ],
            memory: "Adjective before a noun; adverb for how an action is done.",
          },
        ],
        questionIds: ["mradj-f2"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["colourful", "colour", "colourfully", "word forms", "noun adjective adverb", "careful", "quick"],
      },
      {
        id: "en-mr-adj-ing",
        title: "-ing or -ed: exciting or excited?",
        summary: "The trip is exciting; we are excited.",
        demo: "en-mr-adj-ing",
        definition: {
          term: "-ing and -ed adjectives",
          text: "-ing adjectives describe the thing that causes the feeling: an exciting trip, a boring film. -ed adjectives describe how a person feels: We were excited. The audience was bored.",
        },
        memory: [
          "-ing → the thing that causes the feeling: an exciting trip, a boring film.",
          "-ed → how a person feels: We were excited. The audience was bored.",
          "The experience caused the feeling, so: an exciting experience.",
          "“exciting” begins with a vowel sound, so we use an, not a.",
          "It was an exciting experience for all of us.",
        ],
        syntax: "thing / event + -ing   → an exciting trip, a boring film\nperson + -ed           → We were excited. The audience was bored.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Who or what has the word?",
            headers: ["Form", "Describes", "Example"],
            rows: [
              ["-ing", "the thing that causes the feeling", "an exciting trip, a boring film"],
              ["-ed", "how a person feels", "We were excited. The audience was bored."],
            ],
            memory: "Things are exciting; people are excited.",
          },
        ],
        questionIds: ["mradj-f3"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["exciting", "excited", "-ing adjective", "-ed adjective", "boring", "bored", "an exciting experience"],
      },
      {
        id: "en-mr-adj-place",
        title: "Where an adjective stands",
        summary: "An adjective sits before a noun, or after is, was or looks.",
        demo: "en-mr-adj-place",
        definition: {
          term: "Position of adjectives",
          text: "Before a noun: a peaceful garden, a narrow bridge. After a linking verb such as is, was, looks, seems, feels: The garden was peaceful. She looks tired.",
        },
        memory: [
          "Before a noun: a peaceful garden, a narrow bridge.",
          "After a linking verb: The garden was peaceful. She looks tired.",
          "Linking verbs: is, was, looks, seems, feels.",
        ],
        syntax: "a / the + adjective + noun        → a peaceful garden\nnoun + linking verb + adjective   → The garden was peaceful.",
        syntaxLabel: EXAMPLE,
        comparisons: [
          {
            title: "Two places for an adjective",
            headers: ["Position", "Example"],
            rows: [
              ["Before a noun", "a peaceful garden, a narrow bridge"],
              ["After a linking verb (is, was, looks, seems, feels)", "The garden was peaceful. She looks tired."],
            ],
            memory: "Before the noun, or after is / was / looks / seems / feels.",
          },
        ],
        questionIds: ["mradj-f4"],
        searchTerms: ["position of adjective", "before a noun", "linking verb", "peaceful garden", "narrow bridge", "looks tired"],
      },
    ],
    revision: [
      { label: "Adjective", text: "A word that describes a noun: what kind, which one, how many or what something is like.", conceptId: "en-mr-adj-what" },
      { label: "F1", text: "tall (boy), heavy (bag), new (library).", conceptId: "en-mr-adj-what" },
      { label: "Forms", text: "colour (noun) → colourful (adjective) → colourfully (adverb).", conceptId: "en-mr-adj-forms" },
      { label: "Before a noun", text: "full of colourful flowers: the adjective form.", conceptId: "en-mr-adj-forms" },
      { label: "-ing / -ed", text: "-ing: the thing that causes the feeling. -ed: how a person feels.", conceptId: "en-mr-adj-ing" },
      { label: "an exciting", text: "It was an exciting experience: vowel sound → an.", conceptId: "en-mr-adj-ing" },
      { label: "Position", text: "Before a noun, or after is, was, looks, seems, feels.", conceptId: "en-mr-adj-place" },
    ],
    quickCheck: [
      qc("mradj-qc1", "At the top, there was a beautiful garden full of ___ flowers.", ["colourful", "colour", "colourfully"], 0, "The blank is just before the noun flowers and describes it, so we need an adjective."),
      qc("mradj-qc2", "We were ___ about the trip.", ["excited", "exciting"], 0, "-ed adjectives describe how a person feels."),
      qc("mradj-qc3", "Which word is the adjective in “The garden was peaceful”?", ["peaceful", "garden", "was"], 0, "An adjective can stand after a linking verb such as was."),
    ],
    examTip: "In the Set 1 Q1 passage, blanks (5) and (10) test adjectives for ½ mark each: a blank just before a noun needs the adjective form (colourful), and a thing that causes a feeling takes -ing with an (an exciting).",
  },
];

checkTopics(mradjTopics, [...mradjQuestions, ...mrarticlesQuestions]);
