import type { Question } from "../types";
import { lines, pipes, scheme, text, why } from "./mreShared";

export const INTERJ_BOX = ["Ouch", "Oops", "Hurray", "Bravo", "Alas", "carefully", "quickly", "always", "never", "finally", "lately", "late"];

export const INTERJ_CHAT: [string, string][] = [
  ["Riya", "(1) ______! I’ve cut my finger on this sharp sheet of paper."],
  ["Arjun", "You should handle the sheets more (2) ______."],
  ["Riya", "I know. (3) ______, I’ve spilled water on our notes too!"],
  ["Arjun", "Don’t worry. Let’s work (4) ______ and finish before the deadline."],
  ["Riya", "Look, the results are out! (5) ______! We’ve won the first prize!"],
  ["Arjun", "(6) ______! You presented our project brilliantly, Riya."],
  ["Riya", "Our mentor (7) ______ believed in us; she never doubted our idea."],
  ["Arjun", "That’s true. But I (8) ______ expected to win; I was sure we would lose."],
  ["Riya", "After a long wait, the judges (9) ______ announced the results."],
  ["Arjun", "Let’s not reach home too (10) ______ tonight, or our parents will worry."],
];

export const INTERJ_ANSWERS = ["Ouch", "carefully", "Oops", "quickly", "Hurray", "Bravo", "always", "never", "finally", "late"];

export const INTERJ_WHY = [
  "pain from a cut.",
  "how to handle the sheets.",
  "a small accident.",
  "how to work before a deadline.",
  "joy at winning.",
  "praise for the presentation.",
  "“she never doubted”, so she believed in them every time.",
  "“I was sure we would lose”, so he did not expect to win at all.",
  "“after a long wait”.",
  "not at a late hour.",
];

export const mrinterjQuestions: Question[] = [
  {
    id: "mrinterj-f1",
    topicId: "mrinterj",
    conceptId: "en-mr-int-feel",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Interjections and feelings",
    marks: 2,
    statement: "What is an interjection? Write the feeling shown by Ouch, Oops, Hurray, Bravo, Alas and Wow.",
    answer: [
      ...lines("An interjection is a short word that shows a sudden feeling. It is usually followed by an exclamation mark (!)."),
      pipes(
        "Interjection | Feeling | Example\nOuch | sudden pain | Ouch! I’ve cut my finger.\nOops | a small mistake or accident | Oops, I’ve spilled water.\nHurray | joy at success | Hurray! We’ve won!\nBravo | praise for a good performance | Bravo! You presented brilliantly.\nAlas | sadness or regret | Alas, the shop was closed.\nWow | surprise or admiration | Wow! What a view!",
      ),
    ],
    keywords: ["sudden feeling", "exclamation mark"],
  },
  {
    id: "mrinterj-a1",
    topicId: "mrinterj",
    conceptId: "en-mr-int-chat",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Riya and Arjun’s conversation",
    marks: 5,
    source: "Mid-2 Set 1, Q3",
    statement: `Complete the conversation with suitable words from the box. Use each word only once; two words are extra.\nBox: ${INTERJ_BOX.join(" · ")}\n${INTERJ_CHAT.map(([w, t]) => `${w}: ${t}`).join("\n")}`,
    answer: [
      text("(1) Ouch; (2) carefully; (3) Oops; (4) quickly; (5) Hurray; (6) Bravo; (7) always; (8) never; (9) finally; (10) late"),
      scheme("½ per correct entry. The two unused words are “Alas” and “lately”."),
      why(INTERJ_WHY.map((w, i) => `(${i + 1}) ${w}`).join(" ")),
    ],
    keywords: ["Ouch", "carefully", "Oops", "quickly", "Hurray", "Bravo", "always", "never", "finally", "late"],
  },
];
