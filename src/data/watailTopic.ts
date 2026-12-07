import type { Question, Topic } from "../types";
import { watailQuestions } from "./watail";

export const watailTopics: Topic[] = [
  {
    id: "watail",
    title: "Introduction to Tailwind CSS",
    summary: "Utility classes style an element in the markup. Responsive prefixes apply those classes from a breakpoint upward.",
    counts: { total: 4, foundational: 3, applied: 1, important: 1 },
    concepts: [
      {
        id: "wa-utility",
        title: "Utility classes",
        summary: "Each class does one job: color, spacing, flex, corners or weight.",
        demo: "wa-utility",
        definition: {
          term: "Tailwind CSS",
          text: "Tailwind CSS is a utility-first CSS framework. Predefined utility classes style an element directly, without a separate CSS rule for every element.",
          syntax: "class=\"bg-blue-500 text-white p-4 rounded\"",
        },
        memory: [
          "text-center centers text. font-bold makes it bold.",
          "bg-blue-500 is a blue background. text-white is white text.",
          "p-4 is padding. m-4 is margin. flex is display: flex. rounded is rounded corners.",
        ],
        syntax: "<div class=\"bg-blue-500 text-white p-4 rounded\">\n  Welcome to Tailwind CSS\n</div>",
        syntaxLabel: { heading: "Example", panel: "HTML" },
        questionIds: ["watail-f1", "watail-f2", "watail-a1"],
        searchTerms: ["tailwind", "utility", "bg-blue-500", "p-4", "rounded", "font-bold"],
      },
      {
        id: "wa-prefixes",
        title: "Responsive prefixes",
        summary: "sm, md, lg, xl and 2xl apply a utility from that width upward.",
        demo: "wa-prefixes",
        definition: {
          term: "Responsive prefix",
          text: "A Tailwind breakpoint prefix applies a utility at that screen width and above. Unprefixed utilities apply by default.",
        },
        memory: [
          "sm 640px, md 768px, lg 1024px, xl 1280px, 2xl 1536px.",
          "text-sm is the default. md:text-lg starts at 768px. lg:text-2xl starts at 1024px.",
          "flex flex-col md:flex-row is a column, then a row from md upward.",
        ],
        syntax: "<div class=\"text-sm md:text-lg lg:text-2xl\">Responsive Text</div>\n<div class=\"flex flex-col md:flex-row\">\n  <div>Item 1</div>\n  <div>Item 2</div>\n</div>",
        syntaxLabel: { heading: "Example", panel: "HTML" },
        comparisons: [
          {
            title: "Default breakpoints",
            headers: ["Prefix", "Applies from"],
            rows: [
              ["sm", "640px"],
              ["md", "768px"],
              ["lg", "1024px"],
              ["xl", "1280px"],
              ["2xl", "1536px"],
            ],
            memory: "No prefix means the default. A prefix means that width and above.",
          },
        ],
        questionIds: ["watail-f3"],
        alsoShowQuestionIds: ["watail-a1"],
        searchTerms: ["responsive prefix", "sm", "md", "lg", "xl", "2xl", "breakpoint"],
      },
    ],
    revision: [
      { label: "Tailwind", text: "Utility-first. Style in the HTML with small predefined classes.", conceptId: "wa-utility" },
      { label: "Utilities", text: "text-center, bg-blue-500, p-4, m-4, flex, rounded, font-bold.", conceptId: "wa-utility" },
      { label: "Prefixes", text: "sm 640, md 768, lg 1024, xl 1280, 2xl 1536. Each applies at that width and above.", conceptId: "wa-prefixes" },
      { label: "Row", text: "flex flex-col md:flex-row stacks first, then a row from 768px.", conceptId: "wa-prefixes" },
    ],
    quickCheck: [
      {
        id: "watail-q1",
        prompt: "bg-blue-500 text-white p-4 rounded applies…",
        options: ["a CSS file named rounded", "a blue background, white text, padding and rounded corners", "only a margin", "display: grid"],
        answer: 1,
        explanation: "Each class is one utility: background, text color, padding and rounded corners.",
      },
      {
        id: "watail-q2",
        prompt: "md:text-lg applies from…",
        options: ["640px", "768px", "1024px", "1536px"],
        answer: 1,
        explanation: "md is 768px and above. sm is 640px. lg is 1024px.",
      },
      {
        id: "watail-q3",
        prompt: "flex flex-col md:flex-row lays the items out as…",
        options: ["a row at every width", "a column, then a row from the md breakpoint", "a grid of two columns", "hidden until lg"],
        answer: 1,
        explanation: "flex-col is the default. md:flex-row replaces it with a row at 768px and above.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(watailQuestions.map((question) => [question.id, question]));

for (const topic of watailTopics) {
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
  for (const question of watailQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
