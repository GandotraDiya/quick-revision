import type { Question } from "../types";
import { lines, scheme } from "./mreShared";

/** Set 1 Q4: the five pairs, the conjunction in brackets, and the model answer. */
export const CONJ_PAIRS: { a: string; b: string; conj: string; answer: string }[] = [
  { a: "I wanted to attend the seminar.", b: "I had an exam that day.", conj: "but", answer: "I wanted to attend the seminar, but I had an exam that day." },
  { a: "The main road was blocked.", b: "We took a longer route.", conj: "so", answer: "The main road was blocked, so we took a longer route." },
  { a: "You will miss the bus.", b: "You leave now.", conj: "unless", answer: "You will miss the bus unless you leave now." },
  { a: "She was very tired.", b: "She completed her assignment.", conj: "although", answer: "Although she was very tired, she completed her assignment." },
  { a: "He stayed at home.", b: "He had a high fever.", conj: "because", answer: "He stayed at home because he had a high fever." },
];

const L = "abcde";

export const mrconjQuestions: Question[] = [
  {
    id: "mrconj-f1",
    topicId: "mrconj",
    conceptId: "en-mr-conj-simple",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "and, but, or, so",
    marks: 2,
    statement: "Write the meaning of the conjunctions and, but, or and so, with an example of each.",
    answer: lines(
      "and: adds an idea. I attend lectures and take notes.\nbut: shows contrast. I wanted to attend the seminar, but I had an exam that day.\nor: gives a choice. You can call me or send a message.\nso: shows a result. The main road was blocked, so we took a longer route.",
    ),
    keywords: ["adds an idea", "shows contrast", "gives a choice", "shows a result"],
  },
  {
    id: "mrconj-f2",
    topicId: "mrconj",
    conceptId: "en-mr-conj-more",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "because, although, unless, until",
    marks: 2,
    statement: "Write the meaning of because, although, unless and until, with an example of each.",
    answer: lines(
      "because: gives a reason. He stayed at home because he had a high fever.\nalthough: shows contrast (something unexpected). Although she was very tired, she completed her assignment.\nunless: means “if not”. You will miss the bus unless you leave now.\nuntil: up to a time. Wait here until the bell rings.",
    ),
    keywords: ["gives a reason", "something unexpected", "if not", "up to a time"],
  },
  {
    id: "mrconj-f3",
    topicId: "mrconj",
    conceptId: "en-mr-conj-comma",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Commas with conjunctions",
    marks: 1,
    statement: "Where do we put commas with conjunctions?",
    answer: lines(
      "Put a comma before but and so when they join two full sentences: The road was blocked, so we took a longer route.\nWhen a sentence starts with Although, put a comma after the first part: Although she was tired, she completed her work.\nNo comma is needed before because in most sentences.",
    ),
    keywords: ["comma before but and so", "starts with Although", "No comma", "because"],
  },
  {
    id: "mrconj-a1",
    topicId: "mrconj",
    conceptId: "en-mr-conj-join",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Combining sentences",
    marks: 5,
    source: "Mid-2 Set 1, Q4",
    statement: `Combine each pair of sentences into one sentence, using the conjunction given in brackets.\n${CONJ_PAIRS.map((p, i) => `(${L[i]}) ${p.a} ${p.b} (${p.conj})`).join("\n")}`,
    answer: [
      ...lines(CONJ_PAIRS.map((p, i) => `(${L[i]}) ${p.answer}`).join("\n")),
      scheme("1 per grammatical sentence using the specified conjunction and preserving the intended meaning. Accept suitable changes in clause order."),
    ],
    keywords: ["but", "so", "unless", "although", "because"],
  },
];
