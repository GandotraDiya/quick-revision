import type { Question } from "../types";
import { lines } from "./mreShared";

export const mrprepQuestions: Question[] = [
  {
    id: "mrprep-f1",
    topicId: "mrprep",
    conceptId: "en-mr-prep-pos",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Prepositions of position",
    marks: 2,
    statement: "What are prepositions of position? Give five examples.",
    answer: lines(
      "Prepositions of position tell us where something is.\nin: The keys are in the bag.\non: The new painting is hanging on the wall of the library.\nunder: We sat under a large banyan tree.\nbeside / next to: Please keep the umbrella beside the door.\nbetween: The bank is between the school and the hospital.\nOthers: behind, in front of, above, below, near, opposite.",
    ),
    keywords: ["where something is", "in", "on", "under", "beside", "between"],
  },
  {
    id: "mrprep-f2",
    topicId: "mrprep",
    conceptId: "en-mr-prep-move",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Prepositions of movement",
    marks: 2,
    statement: "What are prepositions of movement? Give five examples.",
    answer: lines(
      "Prepositions of movement tell us where something or someone is going.\nacross: We walked across a narrow bridge.\nthrough: The guide led us through a dark tunnel.\nup / down: We climbed up the hill.\ninto / out of: She walked into the classroom.\nalong / towards / over: We walked along the beach. The cat jumped over the wall.",
    ),
    keywords: ["where something or someone is going", "across", "through", "up", "into", "along"],
  },
  {
    id: "mrprep-f3",
    topicId: "mrprep",
    conceptId: "en-mr-prep-ato",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "across, through and over",
    marks: 2,
    statement: "Explain the difference between across, through and over.",
    answer: lines(
      "across: from one side of a flat surface to the other side (across a bridge, across the road).\nthrough: from one end to the other INSIDE something (through a tunnel, through a forest).\nover: above something, often going to the other side (over a wall, over the river).",
    ),
    keywords: ["flat surface", "INSIDE something", "above something"],
  },
];
