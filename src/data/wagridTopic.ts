import type { Question, Topic } from "../types";
import { wagridQuestions } from "./wagrid";

export const wagridTopics: Topic[] = [
  {
    id: "wagrid",
    title: "CSS Grid and Flexbox versus Grid",
    summary: "Column and row tracks, named areas, item alignment, a responsive card row, and when to choose Flexbox instead.",
    counts: { total: 10, foundational: 6, applied: 4, important: 4 },
    concepts: [
      {
        id: "wa-gprops",
        title: "Grid track properties",
        summary: "Columns, rows, gap, the fr unit and repeat().",
        demo: "wa-gprops",
        definition: {
          term: "CSS Grid tracks",
          text: "CSS Grid is a two-dimensional layout. grid-template-columns and grid-template-rows size the tracks. gap spaces them. fr shares free space. repeat() repeats a track size.",
          syntax: "grid-template-columns: repeat(3, 1fr);",
        },
        memory: [
          "100px 200px 100px is three columns of those widths.",
          "100px 150px is two row heights.",
          "gap: 20px spaces rows and columns.",
          "1fr 2fr: the free space is three parts; the second column gets two.",
          "repeat(3, 1fr) is three equal columns.",
        ],
        syntax: ".container {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  grid-template-rows: 100px;\n  gap: 15px;\n}",
        questionIds: ["wagrid-f1", "wagrid-f2", "wagrid-a1"],
        searchTerms: ["grid-template-columns", "grid-template-rows", "gap", "fr", "repeat"],
      },
      {
        id: "wa-gareas",
        title: "grid-template-areas",
        summary: "Name the regions in strings, then point each item at its name with grid-area.",
        demo: "wa-gareas",
        definition: {
          term: "Named grid areas",
          text: "grid-template-areas defines named regions. Each quoted string is a row. grid-area assigns an item to one of those names.",
        },
        memory: [
          "Columns in the example: 1fr 3fr.",
          "Rows: \"header header\", \"sidebar main\", \"footer footer\".",
          "Header and footer span both columns. Sidebar and main share the middle row.",
        ],
        syntax: ".container {\n  display: grid;\n  grid-template-columns: 1fr 3fr;\n  grid-template-areas:\n    \"header header\"\n    \"sidebar main\"\n    \"footer footer\";\n  gap: 10px;\n}\n.header { grid-area: header; }",
        questionIds: ["wagrid-f3", "wagrid-a2"],
        searchTerms: ["grid-template-areas", "grid-area", "header", "sidebar", "footer"],
      },
      {
        id: "wa-galign",
        title: "Item alignment and auto-fit",
        summary: "place-items centers an item in its cell. auto-fit and minmax wrap cards.",
        demo: "wa-galign",
        definition: {
          term: "Grid item alignment",
          text: "justify-items aligns on the inline axis. align-items aligns on the block axis. place-items sets both. repeat(auto-fit, minmax(250px, 1fr)) fits as many columns as the width allows.",
        },
        memory: [
          "Values for both axes: start, end, center, stretch.",
          "place-items: center centers an item in its grid area.",
          "auto-fit collapses unused tracks. minmax(250px, 1fr) is at least 250px and can grow.",
          "Fewer columns fit on a narrow screen, so cards move to more rows.",
        ],
        syntax: ".container {\n  display: grid;\n  place-items: center;\n  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));\n  gap: 20px;\n}",
        questionIds: ["wagrid-f4", "wagrid-f5", "wagrid-a3"],
        searchTerms: ["justify-items", "align-items", "place-items", "auto-fit", "minmax"],
      },
      {
        id: "wa-gvs",
        title: "Flexbox versus Grid",
        summary: "Flexbox is one axis. Grid is rows and columns. A page can use both.",
        demo: "wa-gvs",
        definition: {
          term: "Flexbox and Grid",
          text: "Flexbox is a one-dimensional layout for a row or a column. CSS Grid is a two-dimensional layout for rows and columns together.",
        },
        memory: [
          "Flexbox: navigation, buttons, menus, simple components.",
          "Grid: page sections, dashboards, galleries, cards.",
          "A navbar example uses display: flex and space-between.",
          "A page example uses 1fr 3fr columns and auto 1fr auto rows.",
        ],
        syntax: ".navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n}\n.layout {\n  display: grid;\n  grid-template-columns: 1fr 3fr;\n  grid-template-rows: auto 1fr auto;\n  gap: 10px;\n}",
        comparisons: [
          {
            title: "Flexbox versus Grid",
            headers: ["", "Flexbox", "Grid"],
            rows: [
              ["Dimensions", "One: a row or a column", "Two: rows and columns"],
              ["Best for", "Navigation, buttons, menus, components", "Page layouts, dashboards, galleries, cards"],
              ["Properties", "justify-content, align-items, flex-direction, flex-wrap", "grid-template-columns, grid-template-rows, gap, grid-area"],
            ],
            memory: "One direction: Flexbox. Both directions: Grid. Both may be on the same page.",
          },
        ],
        questionIds: ["wagrid-f6", "wagrid-a4"],
        searchTerms: ["flexbox", "grid", "one-dimensional", "two-dimensional"],
      },
    ],
    revision: [
      { label: "Tracks", text: "columns, rows, gap. 1fr 2fr is one part and two parts.", conceptId: "wa-gprops" },
      { label: "repeat", text: "repeat(3, 1fr) is three equal columns.", conceptId: "wa-gprops" },
      { label: "Areas", text: "header header / sidebar main / footer footer. Assign with grid-area.", conceptId: "wa-gareas" },
      { label: "Items", text: "justify-items is inline. align-items is block. place-items sets both.", conceptId: "wa-galign" },
      { label: "Cards", text: "repeat(auto-fit, minmax(250px, 1fr)) with a 20px gap.", conceptId: "wa-galign" },
      { label: "Choice", text: "Flexbox for one axis. Grid for rows and columns.", conceptId: "wa-gvs" },
    ],
    quickCheck: [
      {
        id: "wagrid-q1",
        prompt: "grid-template-columns: 1fr 2fr gives the second column…",
        options: ["the same width as the first", "twice the free-space share of the first", "200px", "two rows"],
        answer: 1,
        explanation: "The free space is split into three fractions. The second column receives two of them.",
      },
      {
        id: "wagrid-q2",
        prompt: "Which property assigns an item to a named area?",
        options: ["gap", "grid-area", "justify-items", "flex-wrap"],
        answer: 1,
        explanation: "grid-area: header places the item in the area named header.",
      },
      {
        id: "wagrid-q3",
        prompt: "A navigation bar in one row is a typical use of…",
        options: ["CSS Grid only", "Flexbox", "a media type", "position: fixed"],
        answer: 1,
        explanation: "Flexbox is one-dimensional and is suited to navigation bars. Grid is for rows and columns together.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(wagridQuestions.map((question) => [question.id, question]));

for (const topic of wagridTopics) {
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
  for (const question of wagridQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
