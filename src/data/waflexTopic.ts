import type { Question, Topic } from "../types";
import { waflexQuestions } from "./waflex";

export const waflexTopics: Topic[] = [
  {
    id: "waflex",
    title: "CSS Flexbox",
    summary: "Turn on a flex container, choose the axes, align the line, then size and reorder individual items.",
    counts: { total: 10, foundational: 7, applied: 3, important: 3 },
    concepts: [
      {
        id: "wa-display",
        title: "display: flex, axes and direction",
        summary: "display: flex creates the container. flex-direction sets which way the main axis points.",
        demo: "wa-display",
        definition: {
          term: "Flex container",
          text: "display: flex makes an element a flex container. Its direct children become flex items. The main axis is the direction they are arranged. The cross axis is perpendicular to it.",
          syntax: "display: flex; flex-direction: row;",
        },
        memory: [
          "Only direct children become flex items.",
          "row and row-reverse are horizontal. column and column-reverse are vertical.",
          "row: main axis horizontal, cross axis vertical.",
          "column: main axis vertical, cross axis horizontal.",
        ],
        syntax: ".container {\n  display: flex;\n  flex-direction: row;\n  gap: 10px;\n}",
        comparisons: [
          {
            title: "row versus column",
            headers: ["", "flex-direction: row", "flex-direction: column"],
            rows: [
              ["Main axis", "Horizontal, left to right", "Vertical, top to bottom"],
              ["Cross axis", "Vertical", "Horizontal"],
              ["Reverse value", "row-reverse", "column-reverse"],
            ],
            memory: "The main axis follows flex-direction. The cross axis is the other way.",
          },
        ],
        questionIds: ["waflex-f1", "waflex-f2", "waflex-f3", "waflex-a1"],
        searchTerms: ["display flex", "main axis", "cross axis", "flex-direction"],
      },
      {
        id: "wa-align",
        title: "justify-content, align-items and flex-wrap",
        summary: "justify-content follows the main axis. align-items follows the cross axis. flex-wrap allows a new line.",
        demo: "wa-align",
        definition: {
          term: "Alignment and wrapping",
          text: "justify-content distributes items along the main axis. align-items aligns them on the cross axis. flex-wrap decides whether items stay on one line.",
        },
        memory: [
          "justify-content: flex-start, flex-end, center, space-between, space-around, space-evenly.",
          "align-items: stretch, flex-start, flex-end, center.",
          "nowrap is one line. wrap continues on the next line. wrap-reverse wraps the other way.",
          "The key's example centers both axes and uses wrap with a 10px gap.",
        ],
        syntax: ".container {\n  display: flex;\n  flex-direction: row;\n  justify-content: center;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 10px;\n}",
        comparisons: [
          {
            title: "justify-content versus align-items",
            headers: ["", "justify-content", "align-items"],
            rows: [
              ["Axis", "Main axis", "Cross axis"],
              ["Named values", "flex-start, flex-end, center, space-between, space-around, space-evenly", "stretch, flex-start, flex-end, center"],
            ],
            memory: "justify is the main axis. align-items is the cross axis.",
          },
        ],
        questionIds: ["waflex-f4", "waflex-f5", "waflex-a2"],
        searchTerms: ["justify-content", "align-items", "flex-wrap", "space-between", "space-evenly"],
      },
      {
        id: "wa-item",
        title: "align-self, order, flex-grow and flex-shrink",
        summary: "These properties belong to one item: its cross-axis place, its visual order, and how it grows or shrinks.",
        demo: "wa-item",
        definition: {
          term: "Flex item properties",
          text: "align-self overrides align-items for one item. order sets visual order, lowest first, default 0. flex-grow shares extra space. flex-shrink shares a shortage.",
        },
        memory: [
          "align-self: auto, flex-start, flex-end, center, stretch.",
          "order: 1 appears before order: 2.",
          "flex-grow: 2 gets twice the free space of flex-grow: 1.",
          "flex-shrink: 0 does not shrink. flex-shrink: 1 can.",
        ],
        syntax: ".item1 {\n  order: 2;\n  flex-grow: 1;\n  align-self: center;\n}\n.item2 {\n  order: 1;\n  flex-grow: 2;\n  flex-shrink: 0;\n}",
        comparisons: [
          {
            title: "flex-grow versus flex-shrink",
            headers: ["", "flex-grow", "flex-shrink"],
            rows: [
              ["When", "There is positive free space", "The items' base sizes exceed the container"],
              ["Example", "2 receives twice the share of 1", "0 does not shrink; 1 can"],
            ],
            memory: "grow shares spare space. shrink shares a shortage. 0 means do not shrink.",
          },
        ],
        questionIds: ["waflex-f6", "waflex-f7", "waflex-a3"],
        searchTerms: ["align-self", "order", "flex-grow", "flex-shrink"],
      },
    ],
    revision: [
      { label: "Container", text: "display: flex. Direct children are the items.", conceptId: "wa-display" },
      { label: "Axes", text: "Main axis follows flex-direction. Cross axis is perpendicular.", conceptId: "wa-display" },
      { label: "Direction", text: "row, row-reverse, column, column-reverse.", conceptId: "wa-display" },
      { label: "justify", text: "Main axis: start, end, center, space-between, space-around, space-evenly.", conceptId: "wa-align" },
      { label: "align-items", text: "Cross axis: stretch, flex-start, flex-end, center.", conceptId: "wa-align" },
      { label: "wrap", text: "nowrap, wrap, wrap-reverse.", conceptId: "wa-align" },
      { label: "Item", text: "align-self overrides align-items. Lower order is shown first.", conceptId: "wa-item" },
      { label: "Size", text: "grow 2 takes twice the free space of grow 1. shrink 0 does not shrink.", conceptId: "wa-item" },
    ],
    quickCheck: [
      {
        id: "waflex-q1",
        prompt: "With flex-direction: row, justify-content moves items along the…",
        options: ["cross axis", "main axis", "page margin", "grid row"],
        answer: 1,
        explanation: "justify-content follows the main axis. For row, that axis is horizontal.",
      },
      {
        id: "waflex-q2",
        prompt: "Which wrap value keeps every item on one line?",
        options: ["wrap", "wrap-reverse", "nowrap", "stretch"],
        answer: 2,
        explanation: "nowrap keeps all items on one line. wrap moves them to the next line when required.",
      },
      {
        id: "waflex-q3",
        prompt: "Item A has order: 2. Item B has order: 1. Which is shown first?",
        options: ["Item A", "Item B", "They stay in source order", "The one with flex-grow: 2"],
        answer: 1,
        explanation: "Items are arranged by ascending order values, so 1 comes before 2.",
      },
      {
        id: "waflex-q4",
        prompt: "flex-shrink: 0 means the item…",
        options: ["takes all free space", "does not shrink", "wraps to the next line", "is removed from the flow"],
        answer: 1,
        explanation: "A shrink factor of zero means the item does not shrink when space is short.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(waflexQuestions.map((question) => [question.id, question]));

for (const topic of waflexTopics) {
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
  for (const question of waflexQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
