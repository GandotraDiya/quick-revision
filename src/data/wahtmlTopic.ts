import type { Question, Topic } from "../types";
import { wahtmlQuestions } from "./wahtml";

const HTML = { heading: "Example", panel: "HTML" };

export const wahtmlTopics: Topic[] = [
  {
    id: "wahtml",
    title: "HTML5, Semantics and GenAI",
    summary: "HTML5 features, the video and audio elements, semantic structure, and how to use GenAI when building and debugging a page.",
    counts: { total: 10, foundational: 7, applied: 3, important: 3 },
    concepts: [
      {
        id: "wa-html5",
        title: "Introduction to HTML5",
        summary: "HTML5 adds meaningful elements, media, graphics, richer forms, browser storage and geolocation.",
        demo: "wa-html5",
        definition: {
          term: "HTML5",
          text: "HTML5 introduced semantic elements, multimedia without plugins, canvas and SVG, new form input types, web storage, and geolocation with permission.",
        },
        memory: [
          "Semantic elements: <header>, <footer>, <nav>, <section>, <article>.",
          "Multimedia: audio and video without external plugins.",
          "Graphics: <canvas> and SVG.",
          "Forms: email, date, number, range.",
          "Storage: local storage and session storage. Location: geolocation, with permission.",
        ],
        questionIds: ["wahtml-f1", "wahtml-a1"],
        searchTerms: ["html5", "canvas", "svg", "web storage", "geolocation", "local storage"],
      },
      {
        id: "wa-av",
        title: "Video and audio",
        summary: "<video> and <audio> embed media. controls, autoplay, muted, loop and src are the shared attributes.",
        demo: "wa-av",
        definition: {
          term: "Video and audio",
          text: "The <video> element embeds video. The <audio> element embeds audio. Both can use src, controls, autoplay, muted and loop.",
          syntax: "<video controls>  <audio controls>",
        },
        memory: [
          "src is the file path. controls shows playback controls.",
          "autoplay starts playback. muted silences it. loop repeats it.",
          "Video also has width, height and poster (the image before playback).",
          "A <source> child can give the file and its type. Fallback text sits inside the element.",
        ],
        syntax: "<video width=\"400\" controls poster=\"preview.jpg\">\n  <source src=\"movie.mp4\" type=\"video/mp4\">\n  Your browser does not support video.\n</video>",
        syntaxLabel: HTML,
        comparisons: [
          {
            title: "Video versus audio",
            headers: ["", "<video>", "<audio>"],
            rows: [
              ["Purpose", "Embed video content", "Embed audio files"],
              ["Shared attributes", "src, controls, autoplay, muted, loop", "src, controls, autoplay, muted, loop"],
              ["Extra attributes", "width, height, poster", "None named in the key"],
            ],
            memory: "poster is video only. controls, autoplay, muted and loop are shared.",
          },
        ],
        questionIds: ["wahtml-f2", "wahtml-f3"],
        alsoShowQuestionIds: ["wahtml-a1"],
        searchTerms: ["video", "audio", "controls", "autoplay", "muted", "loop", "poster", "source"],
      },
      {
        id: "wa-semantic",
        title: "HTML semantic elements",
        summary: "Semantic elements name their purpose. <div> and <span> do not.",
        demo: "wa-semantic",
        definition: {
          term: "Semantic element",
          text: "A semantic element clearly describes its meaning and purpose to browsers and developers. A non-semantic element does not describe its content and is mainly a container for styling and layout.",
        },
        memory: [
          "Semantic elements improve readability and accessibility.",
          "<header> introduces. <nav> holds links. <section> groups a theme. <article> is independent content. <footer> holds copyright or contact details.",
          "<div> is a block container. <span> is an inline container.",
        ],
        syntax: "<header><h1>My Website</h1></header>\n<nav><a href=\"home.html\">Home</a></nav>\n<section><article><h2>HTML5 Features</h2></article></section>\n<footer><p>Copyright 2026</p></footer>",
        syntaxLabel: HTML,
        comparisons: [
          {
            title: "Semantic versus non-semantic",
            headers: ["", "Semantic", "Non-semantic"],
            rows: [
              ["Meaning", "Describes the purpose of the content", "Does not describe the content"],
              ["Typical use", "Page structure and accessibility", "General grouping and styling"],
              ["Examples", "header, nav, section, article, footer", "div, span"],
            ],
            memory: "If the tag name says what the content is, it is semantic.",
          },
        ],
        questionIds: ["wahtml-f4", "wahtml-f5", "wahtml-a2"],
        searchTerms: ["semantic", "non-semantic", "header", "nav", "section", "article", "footer", "div", "span"],
      },
      {
        id: "wa-genai",
        title: "GenAI for debugging and building",
        summary: "Use a GenAI tool to draft and debug a page, then review the code before you keep it.",
        demo: "wa-genai",
        definition: {
          term: "GenAI for web pages",
          text: "Generative AI tools help developers create web pages, identify errors, improve code and speed up frontend development. Generated code must be reviewed, tested and validated before it is used.",
        },
        memory: [
          "Building: HTML, CSS, responsive layouts, JavaScript, components, design-to-code.",
          "Debugging: syntax, console messages, bad CSS, layout, JavaScript, responsive issues.",
          "Tools in the key: ChatGPT, GitHub Copilot, Google Gemini, Cursor.",
          "Do not copy blindly. Match the requirements, use semantic HTML, test browsers and sizes, read the console, and check accessibility, security and performance.",
        ],
        questionIds: ["wahtml-f6", "wahtml-f7", "wahtml-a3"],
        searchTerms: ["genai", "chatgpt", "copilot", "gemini", "cursor", "debugging", "generated code"],
      },
    ],
    revision: [
      { label: "HTML5", text: "Semantics, media without plugins, canvas and SVG, new inputs, web storage, geolocation.", conceptId: "wa-html5" },
      { label: "Video", text: "src, controls, autoplay, muted, loop, width, height, poster.", conceptId: "wa-av" },
      { label: "Audio", text: "src, controls, autoplay, muted, loop.", conceptId: "wa-av" },
      { label: "Semantic", text: "Names its purpose. header, nav, section, article, footer.", conceptId: "wa-semantic" },
      { label: "Non-semantic", text: "div is a block container. span is inline.", conceptId: "wa-semantic" },
      { label: "GenAI", text: "Draft and debug faster, then review, test and validate before use.", conceptId: "wa-genai" },
    ],
    quickCheck: [
      {
        id: "wahtml-q1",
        prompt: "Which element embeds video without a plugin?",
        options: ["<canvas>", "<video>", "<section>", "<object>"],
        answer: 1,
        explanation: "HTML5 multimedia support uses <video> and <audio> without external plugins.",
      },
      {
        id: "wahtml-q2",
        prompt: "Which attribute shows an image before a video starts?",
        options: ["controls", "poster", "loop", "muted"],
        answer: 1,
        explanation: "poster specifies the image displayed before the video starts.",
      },
      {
        id: "wahtml-q3",
        prompt: "Which element is semantic?",
        options: ["<div>", "<span>", "<nav>", "<b>"],
        answer: 2,
        explanation: "<nav> describes a section of navigation links. <div> and <span> do not describe their content.",
      },
      {
        id: "wahtml-q4",
        prompt: "What should you do with code a GenAI tool writes?",
        options: ["Paste it into the project immediately", "Review, test and validate it before use", "Trust it because it compiled", "Only check the colours"],
        answer: 1,
        explanation: "The key says developers must review, test and validate generated code before using it.",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(wahtmlQuestions.map((question) => [question.id, question]));

for (const topic of wahtmlTopics) {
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
  for (const question of wahtmlQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
