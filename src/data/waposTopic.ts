import type { Question, Topic } from "../types";
import { waposQuestions } from "./wapos";

export const waposTopics: Topic[] = [
  {
    id: "wapos",
    title: "CSS Positioning",
    summary: "The five position values, and how fixed stays with the viewport while absolute stays with a positioned ancestor.",
    counts: { total: 4, foundational: 3, applied: 1, important: 1 },
    concepts: [
      {
        id: "wa-pvalues",
        title: "Values of position",
        summary: "static, relative, absolute, fixed and sticky.",
        demo: "wa-pvalues",
        definition: {
          term: "position",
          text: "The position property specifies how an element is positioned. The values are static, relative, absolute, fixed and sticky.",
          syntax: "position: relative;",
        },
        memory: [
          "static: normal flow. top, right, bottom and left do not move it.",
          "relative: offset from the normal place. The original space stays.",
          "absolute: out of flow, against the nearest positioned ancestor, or the initial containing block.",
          "fixed: out of flow, generally against the viewport, stays while scrolling.",
          "sticky: relative until a scroll threshold, then stuck in its scroll container.",
        ],
        syntax: ".parent { position: relative; }\n.absolute-box { position: absolute; top: 20px; left: 30px; }\n.fixed-box { position: fixed; bottom: 10px; right: 10px; }",
        questionIds: ["wapos-f1", "wapos-f2", "wapos-a1"],
        searchTerms: ["position", "static", "relative", "absolute", "fixed", "sticky"],
      },
      {
        id: "wa-pfixed",
        title: "Fixed versus absolute",
        summary: "Fixed follows the viewport. Absolute follows the nearest positioned ancestor.",
        demo: "wa-pfixed",
        definition: {
          term: "Fixed and absolute",
          text: "Fixed positioning is generally relative to the viewport and stays there while scrolling. Absolute positioning is relative to the nearest positioned ancestor and moves with that ancestor.",
        },
        memory: [
          "Both are removed from normal flow.",
          "Fixed: navigation bars and floating buttons.",
          "Absolute: badges, icons and overlays inside a container.",
          "Give the parent position: relative so the absolute child uses that parent.",
          "Example: absolute at top 20px, left 30px. Fixed at bottom 10px, right 10px.",
        ],
        syntax: ".parent {\n  position: relative;\n  height: 200px;\n}\n.absolute-box {\n  position: absolute;\n  top: 20px;\n  left: 30px;\n}\n.fixed-box {\n  position: fixed;\n  bottom: 10px;\n  right: 10px;\n}",
        comparisons: [
          {
            title: "Fixed versus absolute",
            headers: ["", "fixed", "absolute"],
            rows: [
              ["Positioned against", "Generally the viewport", "The nearest positioned ancestor"],
              ["While scrolling", "Stays in the same viewport place", "Moves with that ancestor"],
              ["Typical use", "Fixed navigation, floating buttons", "Badges, icons, overlays"],
            ],
            memory: "Fixed sticks to the screen. Absolute sticks to a positioned parent.",
          },
        ],
        questionIds: ["wapos-f3"],
        alsoShowQuestionIds: ["wapos-a1"],
        searchTerms: ["fixed", "absolute", "viewport", "positioned ancestor"],
      },
    ],
    revision: [
      { label: "static", text: "Default. Offsets do not move it.", conceptId: "wa-pvalues" },
      { label: "relative", text: "Offset from its normal place. The gap it left remains.", conceptId: "wa-pvalues" },
      { label: "absolute", text: "Out of flow. Nearest positioned ancestor, or the initial containing block.", conceptId: "wa-pvalues" },
      { label: "fixed", text: "Out of flow. Generally the viewport. Stays while scrolling.", conceptId: "wa-pfixed" },
      { label: "sticky", text: "Relative until a scroll point, then stuck in its scroll container.", conceptId: "wa-pvalues" },
    ],
    quickCheck: [
      {
        id: "wapos-q1",
        prompt: "Which value is the default, and ignores top and left?",
        options: ["relative", "absolute", "static", "sticky"],
        answer: 2,
        explanation: "static is the default. top, right, bottom and left do not reposition it.",
      },
      {
        id: "wapos-q2",
        prompt: "An absolute element with no positioned ancestor is placed against…",
        options: ["the nearest div", "the initial containing block", "the viewport only", "its own margin"],
        answer: 1,
        explanation: "If no positioned ancestor exists, absolute uses the initial containing block.",
      },
      {
        id: "wapos-q3",
        prompt: "A floating button that stays at the corner while the page scrolls uses…",
        options: ["position: absolute", "position: static", "position: fixed", "position: relative"],
        answer: 2,
        explanation: "fixed is generally positioned against the viewport and stays there while scrolling.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(waposQuestions.map((question) => [question.id, question]));

for (const topic of waposTopics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = questionById[id];
      if (!question) throw new Error(`Missing question ${id}`);
      if (question.conceptId !== concept.id) throw new Error(`${id} is listed on ${concept.id} but belongs to ${question.conceptId}`);
      seen.add(id);
    }
    for (const id of concept.alsoShowQuestionIds ?? []) {
      if (!questionById[id]) throw new Error(`Missing related question ${id}`);
    }
  }
  for (const question of waposQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
