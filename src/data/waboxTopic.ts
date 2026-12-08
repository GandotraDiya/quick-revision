import type { Question, Topic } from "../types";
import { waboxQuestions } from "./wabox";

export const waboxTopics: Topic[] = [
  {
    id: "wabox",
    title: "Sizing, Overflow and Box Sizing",
    summary: "Floors and ceilings for size, what happens to extra content, and the 200px box under content-box and border-box.",
    counts: { total: 7, foundational: 5, applied: 2, important: 4 },
    concepts: [
      {
        id: "wa-minmax",
        title: "Minimum and maximum size",
        summary: "min-width and min-height are floors. max-width and max-height are ceilings.",
        demo: "wa-minmax",
        definition: {
          term: "min and max size",
          text: "min-width and min-height set the smallest size an element can have. max-width and max-height set the largest.",
          syntax: "min-width: 200px; max-width: 500px;",
        },
        memory: [
          "min-width: 200px and min-height: 100px: not narrower than 200px, not shorter than 100px.",
          "max-width: 500px and max-height: 300px: not wider than 500px, not taller than 300px.",
        ],
        syntax: ".box {\n  min-width: 200px;\n  min-height: 100px;\n  max-width: 500px;\n  max-height: 300px;\n}",
        comparisons: [
          {
            title: "Minimum versus maximum",
            headers: ["", "min-width / min-height", "max-width / max-height"],
            rows: [
              ["Role", "The element cannot become smaller than this", "The element cannot become larger than this"],
              ["Example", "200px by 100px", "500px by 300px"],
            ],
            memory: "min is the floor. max is the ceiling.",
          },
        ],
        questionIds: ["wabox-f1", "wabox-f2", "wabox-a1"],
        searchTerms: ["min-width", "min-height", "max-width", "max-height"],
      },
      {
        id: "wa-overflow",
        title: "Overflow",
        summary: "visible spills. hidden clips. scroll always offers bars. auto offers them when needed.",
        demo: "wa-overflow",
        definition: {
          term: "overflow",
          text: "The overflow property controls what happens when content is larger than the element. The values are visible, hidden, scroll and auto.",
          syntax: "overflow: auto;",
        },
        memory: [
          "visible is the default. Content may extend outside.",
          "hidden clips the extra content and provides no scrollbar.",
          "scroll provides scrollbars.",
          "auto provides scrollbars when necessary.",
        ],
        syntax: ".box {\n  width: 200px;\n  height: 100px;\n  overflow: auto;\n  border: 2px solid black;\n}",
        questionIds: ["wabox-f3"],
        alsoShowQuestionIds: ["wabox-a1"],
        searchTerms: ["overflow", "visible", "hidden", "scroll", "auto"],
      },
      {
        id: "wa-boxsizing",
        title: "box-sizing",
        summary: "content-box of this example is 230px. border-box stays 200px, with 170px of content.",
        demo: "wa-boxsizing",
        definition: {
          term: "box-sizing",
          text: "box-sizing decides whether the declared width and height include padding and border. content-box does not. border-box does.",
          syntax: "box-sizing: border-box;",
        },
        memory: [
          "Given: width 200px, padding 10px each side, border 5px each side.",
          "content-box total = 200 + 10 + 10 + 5 + 5 = 230px.",
          "border-box total = 200px.",
          "border-box content width = 200 − 20 − 10 = 170px.",
        ],
        syntax: ".box1 {\n  width: 200px;\n  padding: 10px;\n  border: 5px solid black;\n  box-sizing: content-box;\n}\n.box2 {\n  width: 200px;\n  padding: 10px;\n  border: 5px solid black;\n  box-sizing: border-box;\n}",
        comparisons: [
          {
            title: "content-box versus border-box",
            headers: ["", "content-box", "border-box"],
            rows: [
              ["Width applies to", "Content only", "Content, padding and border"],
              ["Total width", "230px", "200px"],
              ["Content width", "200px", "170px"],
            ],
            memory: "Add the extras for content-box. Subtract them for the content inside border-box.",
          },
        ],
        questionIds: ["wabox-f4", "wabox-f5", "wabox-a2"],
        searchTerms: ["box-sizing", "content-box", "border-box", "230", "170"],
      },
    ],
    revision: [
      { label: "Floor", text: "min-width 200px, min-height 100px.", conceptId: "wa-minmax" },
      { label: "Ceiling", text: "max-width 500px, max-height 300px.", conceptId: "wa-minmax" },
      { label: "Overflow", text: "visible, hidden, scroll, auto. visible is the default.", conceptId: "wa-overflow" },
      { label: "content-box", text: "200 + 20 + 10 = 230px.", conceptId: "wa-boxsizing" },
      { label: "border-box", text: "Total stays 200px. Content is 170px.", conceptId: "wa-boxsizing" },
    ],
    quickCheck: [
      {
        id: "wabox-q1",
        prompt: "content-box, width 200px, padding 10px, border 5px. Total width?",
        options: ["200px", "215px", "220px", "230px"],
        answer: 3,
        explanation: "200 + 10 + 10 + 5 + 5 = 230px. Padding and border are added outside the content width.",
        context: "A box has width: 200px, padding: 10px and border: 5px. The padding and border are on every side (left and right too).",
      },
      {
        id: "wabox-q2",
        prompt: "The same box uses box-sizing: border-box. What is the content width?",
        options: ["200px", "170px", "230px", "180px"],
        answer: 1,
        explanation: "With border-box the total stays 200px. Content width = 200 − 20 (padding on both sides) − 10 (border on both sides) = 170px.",
        context: "A box has width: 200px, padding: 10px and border: 5px. The padding and border are on every side (left and right too).",
      },
      {
        id: "wabox-q3",
        prompt: "Which overflow value shows scrollbars only when the content needs them?",
        options: ["visible", "hidden", "scroll", "auto"],
        answer: 3,
        explanation: "auto provides scrollbars when necessary. scroll provides them even so. hidden clips with none.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(waboxQuestions.map((question) => [question.id, question]));

for (const topic of waboxTopics) {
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
  for (const question of waboxQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
