import type { Question } from "../types";
import { lines } from "./mreShared";

export const mradverbsQuestions: Question[] = [
  {
    id: "mradverbs-f1",
    topicId: "mradverbs",
    conceptId: "en-mr-adv-kinds",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "Four kinds of adverbs",
    marks: 2,
    statement: "What is an adverb? Name four kinds of adverbs with examples.",
    answer: lines(
      "An adverb describes a verb, an adjective or another adverb. It tells us how, when, where or how often.\nManner (how): carefully, quickly, fluently, brilliantly.\nTime (when): finally, late, lately, yesterday, now.\nFrequency (how often): always, usually, often, sometimes, rarely, never.\nPlace (where): here, there, outside, nearby.",
    ),
    keywords: ["how, when, where or how often", "Manner", "Time", "Frequency", "Place"],
  },
  {
    id: "mradverbs-f2",
    topicId: "mradverbs",
    conceptId: "en-mr-adv-ly",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "-ly adverbs; late vs lately",
    marks: 2,
    statement: "How are most adverbs formed? Explain the difference between “late” and “lately”.",
    answer: lines(
      "Most adverbs of manner are formed by adding -ly to an adjective: careful → carefully, quick → quickly, fluent → fluently.\nSome words do not change: fast, hard, late.\nlate means “not on time” or “at a late hour”: Don’t reach home too late.\nlately means “recently”: I haven’t seen him lately.",
    ),
    keywords: ["adding -ly", "do not change", "not on time", "recently"],
  },
  {
    id: "mradverbs-f3",
    topicId: "mradverbs",
    conceptId: "en-mr-adv-freq",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Place of frequency adverbs",
    marks: 1,
    statement: "Where do adverbs of frequency go in a sentence?",
    answer: lines(
      "Before the main verb: Neha always revises her notes carefully before an exam.\nAfter am / is / are / was / were: He is never late for meetings. The library is rarely crowded on Sundays.",
    ),
    keywords: ["Before the main verb", "After am / is / are / was / were"],
  },
];
