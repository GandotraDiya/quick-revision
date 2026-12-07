import type { Question } from "../types";

export const waposQuestions: Question[] = [
  {
    id: "wapos-f1",
    topicId: "wapos",
    conceptId: "wa-pvalues",
    code: "F1",
    classification: "F",
    important: false,
    subtopic: "static and relative",
    marks: 2,
    statement: "Describe position: static and position: relative.",
    answer: [
      {
        kind: "bullets",
        items: [
          "static is the default. The element stays in normal flow. top, right, bottom and left do not move it.",
          "relative moves the element from its normal position. The original space stays in the flow.",
        ],
      },
    ],
    keywords: ["default", "normal flow", "original space"],
  },
  {
    id: "wapos-f2",
    topicId: "wapos",
    conceptId: "wa-pvalues",
    code: "F2",
    classification: "F",
    important: false,
    subtopic: "absolute, fixed and sticky",
    marks: 2,
    statement: "Describe position: absolute, position: fixed and position: sticky.",
    answer: [
      {
        kind: "bullets",
        items: [
          "absolute removes the element from normal flow and positions it against the nearest positioned ancestor. If there is none, it uses the initial containing block.",
          "fixed removes the element from normal flow and is generally positioned against the viewport. It stays put while the page scrolls.",
          "sticky behaves as relative until a scroll threshold, then sticks inside its scroll container.",
        ],
      },
    ],
    keywords: ["nearest positioned ancestor", "viewport", "sticks"],
  },
  {
    id: "wapos-f3",
    topicId: "wapos",
    conceptId: "wa-pfixed",
    code: "F3",
    classification: "F",
    important: false,
    subtopic: "Fixed versus absolute",
    marks: 2,
    statement: "Compare fixed and absolute positioning.",
    answer: [
      {
        kind: "bullets",
        items: [
          "Fixed is generally relative to the viewport and stays there while scrolling. It is used for fixed navigation and floating buttons.",
          "Absolute is relative to the nearest positioned ancestor and moves with that ancestor when the page scrolls. It is used for badges, icons and overlays inside a container.",
          "Both are removed from normal flow.",
        ],
      },
    ],
    keywords: ["viewport", "nearest positioned ancestor", "removed from normal flow"],
  },
  {
    id: "wapos-a1",
    topicId: "wapos",
    conceptId: "wa-pvalues",
    code: "A1",
    classification: "A",
    important: true,
    subtopic: "The position property",
    marks: 5,
    statement: "Explain the values of the CSS position property, and compare fixed and absolute positioning.",
    answer: [
      {
        kind: "bullets",
        items: [
          "static: default, normal flow. Offsets do not move it.",
          "relative: offset from the normal position. The original space remains.",
          "absolute: out of flow, placed against the nearest positioned ancestor, or the initial containing block if none exists.",
          "fixed: out of flow, generally against the viewport, and it stays while scrolling.",
          "sticky: relative until a scroll position, then stuck in its scroll container.",
          "Fixed stays at the viewport and suits a fixed bar or floating button. Absolute stays with its ancestor and suits a badge or overlay. Both leave normal flow.",
        ],
      },
      { kind: "code", label: "CSS", code: ".parent { position: relative; height: 200px; }\n.absolute-box { position: absolute; top: 20px; left: 30px; }\n.fixed-box { position: fixed; bottom: 10px; right: 10px; }" },
      { kind: "note", text: "The absolute box is 20px from the top and 30px from the left of .parent. The fixed box stays at the bottom-right of the viewport while scrolling." },
    ],
    keywords: ["static", "relative", "absolute", "fixed", "sticky"],
  },
];
