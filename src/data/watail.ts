import type { Question } from "../types";

export const watailQuestions: Question[] = [
  {
    id: "watail-f1",
    topicId: "watail",
    conceptId: "wa-utility",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "What Tailwind is",
    marks: 2,
    statement: "What is Tailwind CSS?",
    answer: [
      {
        kind: "bullets",
        items: [
          "Tailwind CSS is a utility-first CSS framework.",
          "It provides predefined utility classes so an element can be styled in the HTML without a separate CSS rule for every element.",
        ],
      },
    ],
    keywords: ["utility-first", "predefined utility classes"],
  },
  {
    id: "watail-f2",
    topicId: "watail",
    conceptId: "wa-utility",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "Utility classes",
    marks: 2,
    statement: "Give the utility classes named in the key and what each applies.",
    answer: [
      {
        kind: "bullets",
        items: [
          "text-center centers text. bg-blue-500 applies a blue background. text-white makes the text white.",
          "p-4 adds padding. m-4 adds margin. flex applies display: flex.",
          "rounded applies rounded corners. font-bold makes text bold.",
        ],
      },
    ],
    keywords: ["text-center", "bg-blue-500", "p-4", "flex", "rounded", "font-bold"],
  },
  {
    id: "watail-f3",
    topicId: "watail",
    conceptId: "wa-prefixes",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Responsive prefixes",
    marks: 2,
    statement: "List Tailwind's default responsive prefixes and the widths they start at.",
    answer: [
      {
        kind: "bullets",
        items: [
          "A prefix applies the utility at that width and above.",
          "sm: 640px. md: 768px. lg: 1024px. xl: 1280px. 2xl: 1536px.",
          "text-sm md:text-lg lg:text-2xl is small text, then larger from 768px, then extra-large from 1024px.",
        ],
      },
    ],
    keywords: ["sm", "640px", "md", "768px", "lg", "1024px", "xl", "2xl"],
  },
  {
    id: "watail-a1",
    topicId: "watail",
    conceptId: "wa-utility",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "Tailwind utilities and prefixes",
    marks: 5,
    statement: "What is Tailwind CSS? Explain utility classes and responsive prefixes with examples.",
    answer: [
      { kind: "text", text: "Tailwind CSS is a utility-first framework. Small predefined classes apply one styling idea each, directly on the element." },
      {
        kind: "bullets",
        items: [
          "text-center, bg-blue-500, p-4, m-4, flex, rounded and font-bold are utilities for alignment, background, padding, margin, display, corners and weight.",
          "class=\"bg-blue-500 text-white p-4 rounded\" is a blue box, white text, padding and rounded corners.",
          "Prefixes apply from a width upward: sm 640, md 768, lg 1024, xl 1280, 2xl 1536.",
          "text-sm md:text-lg lg:text-2xl grows the type at 768px and again at 1024px.",
          "flex flex-col md:flex-row stacks items vertically, then places them in a row from the md breakpoint.",
        ],
      },
    ],
    keywords: ["utility-first", "utility classes", "sm", "md", "lg", "responsive prefixes"],
  },
];
