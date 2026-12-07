import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrarticlesQuestions } from "./mrarticles";
import { PATTERN, qc } from "./mreShared";
import { mrprepQuestions } from "./mrprep";

export const mrprepTopics: Topic[] = [
  {
    id: "mrprep",
    title: "Prepositions: Positions and Movement",
    summary: "Prepositions of position tell us where something is (in, on, under, beside, between). Prepositions of movement tell us where something or someone is going (across, through, up, into, along, over).",
    counts: { total: 3, foundational: 3, applied: 0, important: 0 },
    concepts: [
      {
        id: "en-mr-prep-pos",
        title: "Prepositions of position",
        summary: "Where is it? in, on, under, beside, between.",
        demo: "en-mr-prep-pos",
        definition: {
          term: "Prepositions of position",
          text: "Prepositions of position tell us where something is.",
        },
        memory: [
          "in: The keys are in the bag.",
          "on: The new painting is hanging on the wall of the library.",
          "under: We sat under a large banyan tree.",
          "beside / next to: Please keep the umbrella beside the door.",
          "between: The bank is between the school and the hospital.",
          "Others: behind, in front of, above, below, near, opposite.",
        ],
        syntax: "thing + is / sits + preposition + place\nThe keys are   in      the bag.\nWe sat         under   a large banyan tree.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Five prepositions of position",
            headers: ["Preposition", "Example"],
            rows: [
              ["in", "The keys are in the bag."],
              ["on", "The new painting is hanging on the wall of the library."],
              ["under", "We sat under a large banyan tree."],
              ["beside / next to", "Please keep the umbrella beside the door."],
              ["between", "The bank is between the school and the hospital."],
            ],
            memory: "Position = where it is now (no movement).",
          },
        ],
        questionIds: ["mrprep-f1"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["preposition of position", "in", "on", "under", "beside", "next to", "between", "behind", "opposite"],
      },
      {
        id: "en-mr-prep-move",
        title: "Prepositions of movement",
        summary: "Where is it going? across, through, up, into, along.",
        demo: "en-mr-prep-move",
        definition: {
          term: "Prepositions of movement",
          text: "Prepositions of movement tell us where something or someone is going.",
        },
        memory: [
          "across: We walked across a narrow bridge.",
          "through: The guide led us through a dark tunnel.",
          "up / down: We climbed up the hill.",
          "into / out of: She walked into the classroom.",
          "along / towards / over: We walked along the beach. The cat jumped over the wall.",
        ],
        syntax: "someone + moving verb + preposition + place\nWe walked     across   a narrow bridge.\nWe climbed    up       the hill.",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Position or movement?",
            headers: ["Kind", "Tells us", "Example"],
            rows: [
              ["Position", "where something is", "We sat under a large banyan tree."],
              ["Movement", "where something or someone is going", "We walked across a narrow bridge."],
            ],
            memory: "Movement words go with moving verbs: walked, climbed, led, jumped.",
          },
        ],
        questionIds: ["mrprep-f2"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["preposition of movement", "across", "through", "up", "down", "into", "out of", "along", "towards", "over"],
      },
      {
        id: "en-mr-prep-ato",
        title: "across, through or over?",
        summary: "Across a bridge, through a tunnel, over a wall.",
        demo: "en-mr-prep-ato",
        definition: {
          term: "across · through · over",
          text: "across: from one side of a flat surface to the other side (across a bridge, across the road). through: from one end to the other INSIDE something (through a tunnel, through a forest). over: above something, often going to the other side (over a wall, over the river).",
        },
        memory: [
          "across = on a flat surface, side to side: across a bridge, across the road.",
          "through = inside something, end to end: through a tunnel, through a forest.",
          "over = above something: over a wall, over the river.",
        ],
        syntax: "flat surface, side to side → across\ninside, end to end          → through\nabove                       → over",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Three ways to get to the other side",
            headers: ["Preposition", "Meaning", "Examples"],
            rows: [
              ["across", "from one side of a flat surface to the other side", "across a bridge, across the road"],
              ["through", "from one end to the other INSIDE something", "through a tunnel, through a forest"],
              ["over", "above something, often going to the other side", "over a wall, over the river"],
            ],
            memory: "On it → across. Inside it → through. Above it → over.",
          },
        ],
        questionIds: ["mrprep-f3"],
        alsoShowQuestionIds: ["mrarticles-a1"],
        searchTerms: ["across", "through", "over", "flat surface", "inside something", "tunnel", "bridge", "wall"],
      },
    ],
    revision: [
      { label: "Position", text: "Where something is: in, on, under, beside / next to, between.", conceptId: "en-mr-prep-pos" },
      { label: "Examples", text: "The keys are in the bag. The bank is between the school and the hospital.", conceptId: "en-mr-prep-pos" },
      { label: "Movement", text: "Where something or someone is going: across, through, up / down, into / out of, along, towards, over.", conceptId: "en-mr-prep-move" },
      { label: "Trip", text: "across a narrow bridge, up the hill, through a dark tunnel.", conceptId: "en-mr-prep-move" },
      { label: "across", text: "From one side of a flat surface to the other side.", conceptId: "en-mr-prep-ato" },
      { label: "through / over", text: "through: inside, end to end. over: above something.", conceptId: "en-mr-prep-ato" },
    ],
    quickCheck: [
      qc("mrprep-qc1", "The guide led us ___ a dark tunnel.", ["through", "across", "over"], 0, "through: from one end to the other INSIDE something."),
      qc("mrprep-qc2", "The bank is ___ the school and the hospital.", ["between", "under", "into"], 0, "between: in the middle of two places (a preposition of position)."),
      qc("mrprep-qc3", "The cat jumped ___ the wall.", ["over", "through", "across"], 0, "over: above something, often going to the other side."),
    ],
    examTip: "In Set 1 Q1, blanks (2), (3), (7) and (9) are prepositions worth ½ mark each: picture the movement or position — across the bridge, up the hill, under the tree, through the tunnel.",
  },
];

checkTopics(mrprepTopics, [...mrprepQuestions, ...mrarticlesQuestions]);
