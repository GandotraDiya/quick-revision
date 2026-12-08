import type { Question, Topic } from "../types";
import { wamediaQuestions } from "./wamedia";

export const wamediaTopics: Topic[] = [
  {
    id: "wamedia",
    title: "Media Queries and Responsive Pages",
    summary: "Media types, features and operators, then the mobile-first steps, viewport tag and breakpoints.",
    counts: { total: 7, foundational: 5, applied: 2, important: 2 },
    concepts: [
      {
        id: "wa-mtypes",
        title: "Media types",
        summary: "all, screen, print and speech name the kind of output.",
        demo: "wa-mtypes",
        definition: {
          term: "Media type",
          text: "A media type names the category of device or output. The key names all, screen, print and speech.",
          syntax: "@media print { }",
        },
        memory: [
          "all: every device.",
          "screen: phones, tablets and computers.",
          "print: printing or print preview.",
          "speech: speech synthesizers.",
        ],
        syntax: "@media print {\n  body { color: black; }\n}",
        questionIds: ["wamedia-f1", "wamedia-a1"],
        searchTerms: ["media type", "screen", "print", "speech", "all"],
      },
      {
        id: "wa-mfeatures",
        title: "Media features",
        summary: "A feature tests the viewport: width, height or orientation.",
        demo: "wa-mfeatures",
        definition: {
          term: "Media feature",
          text: "A media feature checks a characteristic of the device or viewport, such as min-width, max-width, min-height or orientation.",
          syntax: "@media (max-width: 600px)",
        },
        memory: [
          "min-width and max-width test viewport width.",
          "min-height tests viewport height.",
          "orientation is portrait or landscape.",
          "@media (max-width: 600px) can set a light blue page background.",
        ],
        syntax: "@media (max-width: 600px) {\n  body { background-color: lightblue; }\n}",
        questionIds: ["wamedia-f2"],
        alsoShowQuestionIds: ["wamedia-a1"],
        searchTerms: ["min-width", "max-width", "orientation", "media feature"],
      },
      {
        id: "wa-mlogic",
        title: "Logical operators",
        summary: "and means all conditions. A comma means any one. not negates. only is for older browsers.",
        demo: "wa-mlogic",
        definition: {
          term: "Media query operators",
          text: "and combines conditions that must all be true. A comma lets any listed query match. not negates a query. only restricts the query to compatible media types, mainly for older browsers.",
        },
        memory: [
          "screen and (min-width: 600px) and (max-width: 900px) needs the screen and both widths.",
          "(max-width: 500px), (orientation: landscape) matches if either is true.",
        ],
        syntax: "@media screen and (min-width: 600px) and (max-width: 900px) {\n  body { background-color: lightgreen; }\n}\n@media (max-width: 500px), (orientation: landscape) {\n  body { font-size: 14px; }\n}",
        comparisons: [
          {
            title: "and versus a comma",
            headers: ["", "and", "comma"],
            rows: [
              ["Meaning", "Every condition must be true", "Any one query may match"],
              ["Example", "screen and a width range", "(max-width: 500px), (orientation: landscape)"],
            ],
            memory: "and is all. A comma is any.",
          },
        ],
        questionIds: ["wamedia-f3"],
        alsoShowQuestionIds: ["wamedia-a1"],
        searchTerms: ["and", "or", "comma", "not", "only"],
      },
      {
        id: "wa-responsive",
        title: "Building a responsive page",
        summary: "Mobile first, the viewport tag, flexible units, three breakpoints, then test.",
        demo: "wa-responsive",
        definition: {
          term: "Responsive page",
          text: "Responsive design adjusts layout and content to different screen sizes. The mobile-first approach starts on a small screen and adds layout with min-width queries.",
        },
        memory: [
          "Viewport: <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">.",
          "Flexible units: %, rem, vw. Flexible layout: Flexbox and Grid.",
          "Mobile up to 767px. Tablet 768px to 1023px. Desktop 1024px and above.",
          "The example is a column, then a row from 768px, then a 30px gap from 1024px.",
          "Test mobile, tablet and desktop.",
        ],
        syntax: "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\n.container { display: flex; flex-direction: column; }\n@media (min-width: 768px) {\n  .container { flex-direction: row; }\n}",
        syntaxLabel: { heading: "Example", panel: "HTML and CSS" },
        questionIds: ["wamedia-f4", "wamedia-f5", "wamedia-a2"],
        searchTerms: ["mobile-first", "viewport", "breakpoint", "767", "768", "1024"],
      },
    ],
    revision: [
      { label: "Types", text: "all, screen, print, speech.", conceptId: "wa-mtypes" },
      { label: "Features", text: "min-width, max-width, min-height, orientation.", conceptId: "wa-mfeatures" },
      { label: "Operators", text: "and is all. A comma is any. not negates. only is for older browsers.", conceptId: "wa-mlogic" },
      { label: "Viewport", text: "width=device-width, initial-scale=1.0.", conceptId: "wa-responsive" },
      { label: "Breakpoints", text: "Up to 767, 768 to 1023, 1024 and above.", conceptId: "wa-responsive" },
    ],
    quickCheck: [
      {
        id: "wamedia-q1",
        prompt: "Which media type applies when the page is printed?",
        options: ["screen", "speech", "print", "all only"],
        answer: 2,
        explanation: "print applies when a document is printed or shown in print preview.",
      },
      {
        id: "wamedia-q2",
        prompt: "A comma between two media queries means…",
        options: ["both must match", "either may match", "neither matches", "the query is negated"],
        answer: 1,
        explanation: "The comma is or. Any one of the listed queries can match. and requires every condition.",
      },
      {
        id: "wamedia-q3",
        prompt: "A page uses three screen sizes: mobile, tablet and desktop. The desktop breakpoint starts at…",
        options: ["600px", "767px", "768px", "1024px"],
        answer: 3,
        explanation: "Desktop is 1024px and above. Tablet is 768px to 1023px. Mobile is up to 767px.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(wamediaQuestions.map((question) => [question.id, question]));

for (const topic of wamediaTopics) {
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
  for (const question of wamediaQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
