import type { Question } from "../types";
import { lines, scheme, text, why } from "./mreShared";

export const mrarticlesQuestions: Question[] = [
  {
    id: "mrarticles-f1",
    topicId: "mrarticles",
    conceptId: "en-mr-art-sound",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "a or an by sound",
    marks: 2,
    statement: "When do we use “a” and when do we use “an”? Give examples.",
    answer: lines(
      "The choice depends on the first SOUND of the next word, not the first letter.\na before a consonant sound: a garden, a bridge, a university (sounds like “you”), a one-day workshop (sounds like “won”).\nan before a vowel sound: an old fort, an elderly guide, an exciting trip, an hour (the h is silent), an honest student.",
    ),
    keywords: ["first SOUND", "consonant sound", "vowel sound"],
  },
  {
    id: "mrarticles-f2",
    topicId: "mrarticles",
    conceptId: "en-mr-art-the",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "the vs a/an",
    marks: 2,
    statement: "When do we use “the” instead of “a/an”?",
    answer: lines(
      "a / an: for any one thing, or when we mention something for the first time.\nthe: for a specific thing that the listener already knows, something mentioned before, or something unique.\nExample: “There was a beautiful garden. The garden was very peaceful.” The first mention uses a; the second uses the, because now we know which garden.",
    ),
    keywords: ["first time", "specific thing", "mentioned before", "unique"],
  },
  {
    id: "mrarticles-a1",
    topicId: "mrarticles",
    conceptId: "en-mr-art-trip",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Fort trip passage",
    marks: 5,
    source: "Mid-2 Set 1, Q1",
    statement:
      "Complete the passage by choosing the correct option from the brackets.\nLast weekend, we visited (1) ______ (a / an / the) old fort near our town. We walked (2) ______ (across / among / above) a narrow bridge and climbed (3) ______ (up / into / under) the hill. At the top, there was (4) ______ (a / an / the) beautiful garden full of (5) ______ (colour / colourful / colourfully) flowers. (6) ______ (A / An / The) garden was very peaceful. We sat (7) ______ (between / under / onto) a large banyan tree and had our lunch. Later, (8) ______ (a / an / the) elderly guide led us (9) ______ (through / over / against) a dark tunnel. It was (10) ______ (an exciting / an excited / a exciting) experience for all of us.",
    answer: [
      text("(1) an; (2) across; (3) up; (4) a; (5) colourful; (6) The; (7) under; (8) an; (9) through; (10) an exciting"),
      scheme("½ per correct option. The answers in (1) and (8) use the usual first-mention reading. Accept “the” if the fort or guide is understood as already identifiable."),
      why(
        "(1) “old” begins with a vowel sound and the fort is mentioned for the first time. (2) across = from one side of the bridge to the other. (3) up = moving to a higher place. (4) first mention of the garden, and “beautiful” begins with a consonant sound. (5) an adjective before the noun “flowers”. (6) the garden has already been mentioned. (7) under = below the tree. (8) “elderly” begins with a vowel sound. (9) through = inside the tunnel from one end to the other. (10) the experience causes the feeling (-ing), and “exciting” begins with a vowel sound.",
      ),
    ],
    keywords: ["an", "across", "up", "colourful", "The", "under", "through", "an exciting"],
  },
];
