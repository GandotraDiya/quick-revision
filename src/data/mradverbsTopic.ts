import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mradverbsQuestions } from "./mradverbs";
import { mrinterjQuestions } from "./mrinterj";
import { PATTERN, qc } from "./mreShared";

export const mradverbsTopics: Topic[] = [
  {
    id: "mradverbs",
    title: "Adverbs",
    summary: "An adverb describes a verb, an adjective or another adverb: how (manner), when (time), where (place) or how often (frequency). Most adverbs of manner add -ly; late and lately mean different things; frequency adverbs go before the main verb or after am/is/are/was/were.",
    counts: { total: 3, foundational: 3, applied: 0, important: 0 },
    concepts: [
      {
        id: "en-mr-adv-kinds",
        title: "Four kinds of adverbs",
        summary: "Adverbs answer how, when, where and how often.",
        demo: "en-mr-adv-kinds",
        definition: {
          term: "Adverb",
          text: "An adverb describes a verb, an adjective or another adverb. It tells us how, when, where or how often.",
        },
        memory: [
          "Manner (how): carefully, quickly, fluently, brilliantly.",
          "Time (when): finally, late, lately, yesterday, now.",
          "Frequency (how often): always, usually, often, sometimes, rarely, never.",
          "Place (where): here, there, outside, nearby.",
          "You presented our project brilliantly.",
        ],
        syntax: "How?      → manner     → carefully, quickly\nWhen?     → time       → finally, yesterday\nWhere?    → place      → here, outside\nHow often → frequency  → always, never",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Four kinds of adverbs",
            headers: ["Kind", "Answers", "Examples"],
            rows: [
              ["Manner", "how?", "carefully, quickly, fluently, brilliantly"],
              ["Time", "when?", "finally, late, lately, yesterday, now"],
              ["Frequency", "how often?", "always, usually, often, sometimes, rarely, never"],
              ["Place", "where?", "here, there, outside, nearby"],
            ],
            memory: "Ask the question the adverb answers: how, when, where, how often.",
          },
        ],
        questionIds: ["mradverbs-f1"],
        alsoShowQuestionIds: ["mrinterj-a1"],
        searchTerms: ["adverb", "manner", "time", "frequency", "place", "carefully", "quickly", "fluently", "brilliantly", "finally"],
      },
      {
        id: "en-mr-adv-ly",
        title: "Adding -ly, and late vs lately",
        summary: "Add -ly to say how; lately means recently, not very late.",
        demo: "en-mr-adv-ly",
        definition: {
          term: "-ly adverbs",
          text: "Most adverbs of manner are formed by adding -ly to an adjective: careful → carefully, quick → quickly, fluent → fluently. Some words do not change: fast, hard, late.",
        },
        memory: [
          "careful → carefully, quick → quickly, fluent → fluently.",
          "No change: fast, hard, late.",
          "late = “not on time” or “at a late hour”: Don’t reach home too late.",
          "lately = “recently”: I haven’t seen him lately.",
        ],
        syntax: "adjective + -ly → adverb of manner\ncareful   + -ly → carefully\nquick     + -ly → quickly",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "late or lately?",
            headers: ["Word", "Meaning", "Example"],
            rows: [
              ["late", "“not on time” or “at a late hour”", "Don’t reach home too late."],
              ["lately", "“recently”", "I haven’t seen him lately."],
            ],
            memory: "lately is not “more late”: it means recently.",
          },
        ],
        questionIds: ["mradverbs-f2"],
        alsoShowQuestionIds: ["mrinterj-a1"],
        searchTerms: ["-ly", "carefully", "quickly", "fluently", "fast", "hard", "late", "lately", "recently"],
      },
      {
        id: "en-mr-adv-freq",
        title: "Where frequency adverbs go",
        summary: "Before the action word, but after is, am, are, was, were.",
        demo: "en-mr-adv-freq",
        definition: {
          term: "Position of frequency adverbs",
          text: "Before the main verb: Neha always revises her notes carefully before an exam. After am / is / are / was / were: He is never late for meetings. The library is rarely crowded on Sundays.",
        },
        memory: [
          "Before the main verb: Neha always revises her notes carefully before an exam.",
          "After am / is / are / was / were: He is never late for meetings.",
          "The library is rarely crowded on Sundays.",
          "always, usually, often, sometimes, rarely, never.",
        ],
        syntax: "subject + adverb + main verb    → Neha always revises …\nsubject + is/are + adverb       → He is never late …",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Two places for a frequency adverb",
            headers: ["Position", "Example"],
            rows: [
              ["Before the main verb", "Neha always revises her notes carefully before an exam."],
              ["After am / is / are / was / were", "He is never late for meetings. The library is rarely crowded on Sundays."],
            ],
            memory: "Before the action word, after the be word.",
          },
        ],
        questionIds: ["mradverbs-f3"],
        alsoShowQuestionIds: ["mrinterj-a1"],
        searchTerms: ["frequency adverb position", "before the main verb", "after is", "always", "never", "rarely"],
      },
    ],
    revision: [
      { label: "Adverb", text: "Describes a verb, an adjective or another adverb: how, when, where or how often.", conceptId: "en-mr-adv-kinds" },
      { label: "Kinds", text: "Manner (carefully), time (finally), frequency (always), place (outside).", conceptId: "en-mr-adv-kinds" },
      { label: "-ly", text: "careful → carefully, quick → quickly, fluent → fluently. No change: fast, hard, late.", conceptId: "en-mr-adv-ly" },
      { label: "late / lately", text: "late = not on time; lately = recently.", conceptId: "en-mr-adv-ly" },
      { label: "Position", text: "Before the main verb; after am / is / are / was / were.", conceptId: "en-mr-adv-freq" },
    ],
    quickCheck: [
      qc("mradverbs-qc1", "“I haven’t seen him ___.” (recently)", ["lately", "late", "lates"], 0, "lately means “recently”."),
      qc("mradverbs-qc2", "Which is an adverb of manner?", ["fluently", "yesterday", "outside"], 0, "Manner (how): carefully, quickly, fluently, brilliantly."),
      qc("mradverbs-qc3", "Choose the correct sentence.", ["He is never late for meetings.", "He never is late for meetings."], 0, "Frequency adverbs go after am / is / are / was / were."),
    ],
    examTip: "In Set 1 Q3, blanks (2), (4), (7), (8), (9) and (10) are adverbs worth ½ mark each. Read the clue in the same sentence (“she never doubted”, “after a long wait”) and remember: late = not on time, lately = recently.",
  },
];

checkTopics(mradverbsTopics, [...mradverbsQuestions, ...mrinterjQuestions]);
