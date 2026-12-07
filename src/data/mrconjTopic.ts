import type { Topic } from "../types";
import { checkTopics } from "./ennounsTopic";
import { mrconjQuestions } from "./mrconj";
import { PATTERN, qc } from "./mreShared";

export const mrconjTopics: Topic[] = [
  {
    id: "mrconj",
    title: "Conjunctions",
    summary: "Conjunctions join ideas: and (adds), but (contrast), or (choice), so (result), because (reason), although (unexpected contrast), unless (if not), until (up to a time). Commas go before but and so, and after the first part when a sentence starts with Although. Set 1 Q4 combines five pairs.",
    counts: { total: 4, foundational: 3, applied: 1, important: 1 },
    concepts: [
      {
        id: "en-mr-conj-simple",
        title: "and, but, or, so",
        summary: "and adds, but contrasts, or chooses, so gives the result.",
        demo: "en-mr-conj-simple",
        definition: {
          term: "and, but, or, so",
          text: "and: adds an idea. but: shows contrast. or: gives a choice. so: shows a result.",
        },
        memory: [
          "and → adds an idea: I attend lectures and take notes.",
          "but → shows contrast: I wanted to attend the seminar, but I had an exam that day.",
          "or → gives a choice: You can call me or send a message.",
          "so → shows a result: The main road was blocked, so we took a longer route.",
        ],
        syntax: "Sentence 1 + , but + Sentence 2   (contrast)\nSentence 1 + , so  + Sentence 2   (result)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Four short conjunctions",
            headers: ["Conjunction", "Meaning", "Example"],
            rows: [
              ["and", "adds an idea", "I attend lectures and take notes."],
              ["but", "shows contrast", "I wanted to attend the seminar, but I had an exam that day."],
              ["or", "gives a choice", "You can call me or send a message."],
              ["so", "shows a result", "The main road was blocked, so we took a longer route."],
            ],
            memory: "so = result; because = reason. They point in opposite directions.",
          },
        ],
        questionIds: ["mrconj-f1"],
        alsoShowQuestionIds: ["mrconj-a1"],
        searchTerms: ["conjunction", "and", "but", "or", "so", "contrast", "choice", "result"],
      },
      {
        id: "en-mr-conj-more",
        title: "because, although, unless, until",
        summary: "because = reason, although = surprise, unless = if not, until = up to.",
        demo: "en-mr-conj-more",
        definition: {
          term: "because, although, unless, until",
          text: "because: gives a reason. although: shows contrast (something unexpected). unless: means “if not”. until: up to a time.",
        },
        memory: [
          "because → gives a reason: He stayed at home because he had a high fever.",
          "although → shows contrast (something unexpected): Although she was very tired, she completed her assignment.",
          "unless → means “if not”: You will miss the bus unless you leave now.",
          "until → up to a time: Wait here until the bell rings.",
        ],
        syntax: "Result + because + reason\nAlthough + fact, + unexpected result\nResult + unless + condition (= if not)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Reason, contrast, condition, time",
            headers: ["Conjunction", "Meaning", "Example"],
            rows: [
              ["because", "gives a reason", "He stayed at home because he had a high fever."],
              ["although", "shows contrast (something unexpected)", "Although she was very tired, she completed her assignment."],
              ["unless", "means “if not”", "You will miss the bus unless you leave now."],
              ["until", "up to a time", "Wait here until the bell rings."],
            ],
            memory: "unless = if not: “unless you leave now” = “if you do not leave now”.",
          },
        ],
        questionIds: ["mrconj-f2"],
        alsoShowQuestionIds: ["mrconj-a1"],
        searchTerms: ["because", "although", "unless", "until", "reason", "if not", "up to a time"],
      },
      {
        id: "en-mr-conj-comma",
        title: "Commas with conjunctions",
        summary: "Comma before but and so; no comma before because.",
        demo: "en-mr-conj-comma",
        definition: {
          term: "Commas with conjunctions",
          text: "Put a comma before but and so when they join two full sentences. When a sentence starts with Although, put a comma after the first part. No comma is needed before because in most sentences.",
        },
        memory: [
          "Comma before but / so: The road was blocked, so we took a longer route.",
          "Starts with Although → comma after the first part: Although she was tired, she completed her work.",
          "No comma before because (in most sentences).",
        ],
        syntax: "…, but …      …, so …\nAlthough …, …\n… because …   (no comma)",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "Comma or no comma?",
            headers: ["Conjunction", "Comma", "Example"],
            rows: [
              ["but / so", "before the conjunction", "The road was blocked, so we took a longer route."],
              ["Although (at the start)", "after the first part", "Although she was tired, she completed her work."],
              ["because", "none (in most sentences)", "He stayed at home because he had a high fever."],
            ],
            memory: "but and so get a comma in front; because does not.",
          },
        ],
        questionIds: ["mrconj-f3"],
        alsoShowQuestionIds: ["mrconj-a1"],
        searchTerms: ["comma", "punctuation", "but", "so", "although", "because"],
      },
      {
        id: "en-mr-conj-join",
        title: "Combining sentences (Set 1 Q4)",
        summary: "Take out the middle full stop and put the joining word in.",
        demo: "en-mr-conj-join",
        definition: {
          term: "Combining two sentences",
          text: "1 per grammatical sentence using the specified conjunction and preserving the intended meaning. Accept suitable changes in clause order.",
        },
        memory: [
          "(a) I wanted to attend the seminar, but I had an exam that day.",
          "(b) The main road was blocked, so we took a longer route.",
          "(c) You will miss the bus unless you leave now.",
          "(d) Although she was very tired, she completed her assignment.",
          "(e) He stayed at home because he had a high fever.",
        ],
        syntax: "(a) A, but B   (b) A, so B   (c) A unless b\n(d) Although a, b   (e) A because b",
        syntaxLabel: PATTERN,
        comparisons: [
          {
            title: "What changes when you join",
            headers: ["Pair", "Change"],
            rows: [
              ["(a) but, (b) so", "full stop → comma + conjunction; the second sentence starts small"],
              ["(c) unless, (e) because", "no comma; “You” / “He” become “you” / “he”"],
              ["(d) although", "Although goes first; comma after the first part"],
            ],
            memory: "Remove the full stop in the middle; the second subject starts with a small letter.",
          },
        ],
        questionIds: ["mrconj-a1"],
        searchTerms: ["combine sentences", "join sentences", "set 1 q4", "seminar", "longer route", "miss the bus", "high fever"],
      },
    ],
    revision: [
      { label: "and / but / or / so", text: "adds an idea / contrast / choice / result.", conceptId: "en-mr-conj-simple" },
      { label: "because / although", text: "gives a reason / unexpected contrast.", conceptId: "en-mr-conj-more" },
      { label: "unless / until", text: "if not / up to a time.", conceptId: "en-mr-conj-more" },
      { label: "Commas", text: "Before but and so; after the first part with Although; none before because.", conceptId: "en-mr-conj-comma" },
      { label: "Q4", text: "One mark each: grammatical, the given conjunction, same meaning.", conceptId: "en-mr-conj-join" },
    ],
    quickCheck: [
      qc("mrconj-qc1", "“unless” means…", ["if not", "because", "up to a time"], 0, "unless means “if not”: You will miss the bus unless you leave now."),
      qc("mrconj-qc2", "Choose the correctly punctuated sentence.", ["The main road was blocked, so we took a longer route.", "The main road was blocked so, we took a longer route.", "The main road was blocked. so we took a longer route."], 0, "Put a comma before so when it joins two full sentences."),
      qc("mrconj-qc3", "Combine with although: She was very tired. She completed her assignment.", ["Although she was very tired, she completed her assignment.", "Although she was very tired she completed, her assignment.", "She was very tired although, she completed her assignment."], 0, "When a sentence starts with Although, put a comma after the first part."),
    ],
    examTip: "One mark per sentence in Q4: use exactly the conjunction in brackets, keep the meaning, drop the middle full stop, and place commas right (before but/so, after the Although part, none before because).",
  },
];

checkTopics(mrconjTopics, mrconjQuestions);
