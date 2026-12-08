import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrinterjQuestions } from "./mrinterj";
import { PATTERN, qc } from "./mreShared";

export const mrinterjTopics: Topic[] = [
  {
    id: "mrinterj",
    title: "Interjections",
    summary: "An interjection is a short word that shows a sudden feeling, usually followed by an exclamation mark (!): Ouch (pain), Oops (a small mistake), Hurray (joy), Bravo (praise), Alas (sadness), Wow (surprise). Set 1 Q3 mixes them with adverbs in Riya and Arjun’s conversation.",
    counts: { total: 2, foundational: 1, applied: 1, important: 1 },
    concepts: [
      {
        id: "en-mr-int-feel",
        title: "Interjections and the feelings they show",
        summary: "One short word, one sudden feeling, usually with a !",
        demo: "en-mr-int-feel",
        definition: {
          term: "Interjection",
          text: "An interjection is a short word that shows a sudden feeling. It is usually followed by an exclamation mark (!).",
        },
        memory: [
          "Ouch → sudden pain: Ouch! I’ve cut my finger.",
          "Oops → a small mistake or accident: Oops, I’ve spilled water.",
          "Hurray → joy at success: Hurray! We’ve won!",
          "Bravo → praise for a good performance: Bravo! You presented brilliantly.",
          "Alas → sadness or regret: Alas, the shop was closed.",
          "Wow → surprise or admiration: Wow! What a view!",
        ],
        syntax: "Interjection + ! + the sentence\nOuch!   I’ve cut my finger.\nHurray! We’ve won!",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Interjections that are easy to mix up",
            headers: ["Interjection", "Feeling", "Example"],
            rows: [
              ["Ouch", "sudden pain", "Ouch! I’ve cut my finger."],
              ["Oops", "a small mistake or accident", "Oops, I’ve spilled water."],
              ["Hurray", "joy at success", "Hurray! We’ve won!"],
              ["Bravo", "praise for a good performance", "Bravo! You presented brilliantly."],
              ["Alas", "sadness or regret", "Alas, the shop was closed."],
            ],
            memory: "Hurray is your own joy; Bravo praises someone else.",
          },
        ],
        questionIds: ["mrinterj-f1"],
        searchTerms: ["interjection", "exclamation mark", "ouch", "oops", "hurray", "bravo", "alas", "wow", "feeling"],
      },
      {
        id: "en-mr-int-chat",
        title: "Riya and Arjun’s conversation (Set 1 Q3)",
        summary: "Feelings pick the interjections, clues pick the adverbs; two words are left.",
        demo: "en-mr-int-chat",
        definition: {
          term: "Completing a conversation from a box",
          text: "Use each word only once; two words are extra. ½ per correct entry. The two unused words are “Alas” and “lately”.",
        },
        memory: [
          "(1) Ouch: pain from a cut. (3) Oops: a small accident.",
          "(5) Hurray: joy at winning. (6) Bravo: praise for the presentation.",
          "(2) carefully, (4) quickly: how to do something.",
          "(7) always: “she never doubted”. (8) never: “I was sure we would lose”.",
          "(9) finally: “after a long wait”. (10) late: not at a late hour.",
          "Extra words: Alas and lately.",
        ],
        syntax: "Interjection: the feeling in the line (pain, accident, joy, praise)\nAdverb: the clue in the line (how, how often, when)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Words that look close",
            headers: ["Pair", "Which one fits", "Clue"],
            rows: [
              ["always / never (7)", "always", "“she never doubted our idea”"],
              ["always / never (8)", "never", "“I was sure we would lose”"],
              ["late / lately (10)", "late", "not at a late hour"],
              ["Hurray / Bravo (5)", "Hurray", "joy at winning"],
              ["Hurray / Bravo (6)", "Bravo", "praise for the presentation"],
            ],
            memory: "Cross out each word as you use it: two will be left.",
          },
        ],
        questionIds: ["mrinterj-a1"],
        searchTerms: ["set 1 q3", "conversation", "riya", "arjun", "fill in the blanks", "box", "two words extra", "alas", "lately"],
      },
    ],
    revision: [
      { label: "Interjection", text: "A short word that shows a sudden feeling, usually followed by !", conceptId: "en-mr-int-feel" },
      { label: "Feelings", text: "Ouch: pain. Oops: small mistake. Hurray: joy. Bravo: praise. Alas: sadness. Wow: surprise.", conceptId: "en-mr-int-feel" },
      { label: "Q3 answers", text: "Ouch, carefully, Oops, quickly, Hurray, Bravo, always, never, finally, late.", conceptId: "en-mr-int-chat" },
      { label: "Extra words", text: "Alas and lately are not used.", conceptId: "en-mr-int-chat" },
    ],
    quickCheck: [
      qc("mrinterj-qc1", "“____, I’ve spilled water on our notes too!”", ["Oops", "Bravo", "Hurray"], 0, "Oops shows a small mistake or accident."),
      qc("mrinterj-qc2", "Which interjection praises a good performance?", ["Bravo", "Alas", "Ouch"], 0, "Bravo: praise for a good performance."),
      qc("mrinterj-qc3", "In Set 1 Q3, which two words are extra?", ["Alas and lately", "Wow and late", "Oops and never"], 0, "The talk is happy, so Alas (sadness or regret) has no place. Blank (10) needs late (“too late” = at a late hour), so lately (recently) is left. The two unused words are “Alas” and “lately”.", "Set 1 Q3 is a happy talk between Riya and Arjun about winning a prize, with ten blanks. The box has twelve words, each used once: Ouch, Oops, Hurray, Bravo, Alas, carefully, quickly, always, never, finally, lately, late. Blank (10): “Let’s not reach home too ___ tonight, or our parents will worry.”"),
    ],
    examTip: "½ mark per blank. Match the feeling for interjections and the clue for adverbs, cross each word off as you use it, and check that exactly two words (Alas and lately) are left.",
  },
];

checkTopics(mrinterjTopics, mrinterjQuestions);
