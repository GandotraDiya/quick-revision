import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrarticlesQuestions } from "./mrarticles";
import { PATTERN, qc } from "./mreShared";

export const mrarticlesTopics: Topic[] = [
  {
    id: "mrarticles",
    title: "Articles: A and An",
    summary: "a or an depends on the first sound of the next word, not the first letter. a / an is for any one thing or a first mention; the is for a specific thing the listener already knows. The Set 1 Q1 fort-trip passage puts it all together.",
    counts: { total: 3, foundational: 2, applied: 1, important: 1 },
    concepts: [
      {
        id: "en-mr-art-sound",
        title: "a or an: listen to the first sound",
        summary: "Say the word aloud: vowel sound → an, other sounds → a.",
        demo: "en-mr-art-sound",
        definition: {
          term: "a and an",
          text: "The choice depends on the first SOUND of the next word, not the first letter. a before a consonant sound; an before a vowel sound.",
        },
        memory: [
          "The first SOUND of the next word decides, not the first letter.",
          "a before a consonant sound: a garden, a bridge.",
          "a university (sounds like “you”), a one-day workshop (sounds like “won”).",
          "an before a vowel sound: an old fort, an elderly guide, an exciting trip.",
          "an hour (the h is silent), an honest student.",
        ],
        syntax: "a  + consonant sound → a garden, a university (“you”)\nan + vowel sound     → an old fort, an hour (silent h)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Letter vs sound",
            headers: ["Word", "First letter", "First sound", "Article"],
            rows: [
              ["university", "u (vowel letter)", "“you” (consonant sound)", "a"],
              ["one-day workshop", "o (vowel letter)", "“won” (consonant sound)", "a"],
              ["hour", "h (consonant letter)", "silent h → vowel sound", "an"],
              ["honest student", "h (consonant letter)", "silent h → vowel sound", "an"],
            ],
            memory: "Say the word aloud: the sound decides.",
          },
        ],
        questionIds: ["mrarticles-f1"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["a or an", "vowel sound", "consonant sound", "a university", "an hour", "an honest student", "articles"],
      },
      {
        id: "en-mr-art-the",
        title: "the: the one we already know",
        summary: "First time: a. Second time, or the only one: the.",
        demo: "en-mr-art-the",
        definition: {
          term: "the",
          text: "a / an: for any one thing, or when we mention something for the first time. the: for a specific thing that the listener already knows, something mentioned before, or something unique.",
        },
        memory: [
          "a / an: any one thing, or the first mention.",
          "the: a specific thing the listener already knows, something mentioned before, or something unique.",
          "First mention → a garden. Second mention → the garden.",
          "Now we know which garden, so we use the.",
          "There was a beautiful garden. The garden was very peaceful.",
        ],
        syntax: "1st mention → a / an  → There was a beautiful garden.\n2nd mention → the     → The garden was very peaceful.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "a / an or the?",
            headers: ["Use", "When", "Example"],
            rows: [
              ["a / an", "any one thing, or the first mention", "There was a beautiful garden."],
              ["the", "a specific thing the listener knows, mentioned before, or unique", "The garden was very peaceful."],
            ],
            memory: "First time a; next time the.",
          },
        ],
        questionIds: ["mrarticles-f2"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["the", "first mention", "second mention", "specific", "the garden", "definite article"],
      },
      {
        id: "en-mr-art-trip",
        title: "The fort-trip passage (Set 1 Q1)",
        summary: "One passage, three skills: articles, prepositions and adjectives.",
        demo: "en-mr-art-trip",
        definition: {
          term: "Mixed blanks",
          text: "(1) an; (2) across; (3) up; (4) a; (5) colourful; (6) The; (7) under; (8) an; (9) through; (10) an exciting",
        },
        memory: [
          "(1) an old fort: vowel sound, first mention.",
          "(2) across a bridge; (3) up the hill; (7) under a tree; (9) through a tunnel.",
          "(4) a beautiful garden: first mention, consonant sound.",
          "(5) colourful: an adjective before the noun flowers.",
          "(6) The garden: already mentioned.",
          "(8) an elderly guide; (10) an exciting experience.",
        ],
        syntax: "Article?     → sound (a / an) + first or second mention (a / the)\nPreposition? → picture the movement or position\nAdjective?   → before a noun; -ing for a thing that causes a feeling",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Ten blanks at a glance",
            headers: ["Blank", "Answer", "Why"],
            rows: [
              ["(1)", "an", "“old” begins with a vowel sound; first mention"],
              ["(2)", "across", "from one side of the bridge to the other"],
              ["(3)", "up", "moving to a higher place"],
              ["(4)", "a", "first mention; “beautiful” begins with a consonant sound"],
              ["(5)", "colourful", "an adjective before the noun “flowers”"],
              ["(6)", "The", "the garden has already been mentioned"],
              ["(7)", "under", "below the tree"],
              ["(8)", "an", "“elderly” begins with a vowel sound"],
              ["(9)", "through", "inside the tunnel from one end to the other"],
              ["(10)", "an exciting", "the experience causes the feeling; vowel sound"],
            ],
            memory: "½ mark each: check sound, mention, movement and the noun after the blank.",
          },
        ],
        questionIds: ["mrarticles-a1"],
        searchTerms: ["fort trip", "old fort", "elderly guide", "banyan tree", "tunnel", "set 1 q1", "fill in the passage"],
      },
    ],
    revision: [
      { label: "Sound rule", text: "The first SOUND of the next word decides, not the first letter.", conceptId: "en-mr-art-sound" },
      { label: "a", text: "a garden, a bridge, a university (“you”), a one-day workshop (“won”).", conceptId: "en-mr-art-sound" },
      { label: "an", text: "an old fort, an elderly guide, an exciting trip, an hour, an honest student.", conceptId: "en-mr-art-sound" },
      { label: "the", text: "Second mention or a specific thing: a beautiful garden → The garden.", conceptId: "en-mr-art-the" },
      { label: "Q1 answers", text: "an, across, up, a, colourful, The, under, an, through, an exciting.", conceptId: "en-mr-art-trip" },
    ],
    quickCheck: [
      qc("mrarticles-qc1", "Choose the article: ___ university", ["a", "an"], 0, "university sounds like “you”: a consonant sound, so a."),
      qc("mrarticles-qc2", "Choose the article: ___ hour", ["an", "a"], 0, "The h is silent, so hour begins with a vowel sound."),
      qc("mrarticles-qc3", "There was a beautiful garden. ___ garden was very peaceful.", ["The", "A", "An"], 0, "The garden has already been mentioned, so now we know which garden."),
    ],
    examTip: "Set 1 Q1 gives ½ mark per blank. For (1) and (8) write the first-mention answer an (an old fort, an elderly guide); “the” is accepted only if the fort or guide is understood as already known.",
  },
];

checkTopics(mrarticlesTopics, mrarticlesQuestions);
