import type { Question, Topic } from "../types";
import { wacssQuestions } from "./wacss";

export const wacssTopics: Topic[] = [
  {
    id: "wacss",
    title: "CSS Concepts, Selectors and Specificity",
    summary: "Margin and padding, span and percentages, inheritance, selectors, combinators, and which rule wins.",
    counts: { total: 16, foundational: 12, applied: 4, important: 4 },
    concepts: [
      {
        id: "wa-margin",
        title: "Margin, padding and margin: auto",
        summary: "Margin is outside the border. Padding is inside it. margin: auto centers a block that has a width.",
        demo: "wa-margin",
        definition: {
          term: "Margin and padding",
          text: "Margin creates space outside an element's border. Padding creates space between the content and the border. margin: auto distributes leftover space and is commonly used to center a block with a specified width.",
          syntax: "margin: 20px; padding: 15px;",
        },
        memory: [
          "Margin separates this element from others. It sits outside the border.",
          "Padding is inner space, between content and border.",
          "margin: 20px with padding: 15px is 20px outside and 15px inside, on each side.",
          "width: 300px and margin: auto centers the block when space is available.",
        ],
        syntax: ".box {\n  margin: 20px;\n  padding: 15px;\n  border: 2px solid black;\n}\n.centered {\n  width: 300px;\n  margin: auto;\n}",
        comparisons: [
          {
            title: "Margin versus padding",
            headers: ["", "Margin", "Padding"],
            rows: [
              ["Where", "Outside the border", "Between content and border"],
              ["Job", "Separate this element from others", "Space inside the element"],
              ["Example", "margin: 20px;", "padding: 15px;"],
            ],
            memory: "Margin is outside. Padding is inside.",
          },
        ],
        questionIds: ["wacss-f1", "wacss-f2", "wacss-a1"],
        searchTerms: ["margin", "padding", "margin auto", "center"],
      },
      {
        id: "wa-span",
        title: "Span and percentage sizes",
        summary: "<span> styles a bit of inline text. Percentages are relative to the containing block.",
        demo: "wa-span",
        definition: {
          term: "span and percentages",
          text: "The <span> element is a non-semantic inline container used to style a small portion of text without starting a new line. A percentage width or height is relative to the same dimension of the containing block.",
        },
        memory: [
          "<span> does not start a new line.",
          "width: 50% is half the containing block's width.",
          "height: 50% needs a containing block with a definite height.",
        ],
        syntax: "<p>Welcome to <span class=\"highlight\">HTML</span> learning.</p>\n.highlight { color: red; font-weight: bold; }\n.box { width: 50%; height: 50%; }",
        syntaxLabel: { heading: "Example", panel: "HTML and CSS" },
        questionIds: ["wacss-f3", "wacss-f4"],
        alsoShowQuestionIds: ["wacss-a1"],
        searchTerms: ["span", "inline", "percentage", "width", "height", "containing block"],
      },
      {
        id: "wa-inherit",
        title: "Inherited and non-inherited properties",
        summary: "color and font pass to children. margin, padding, border and background do not.",
        demo: "wa-inherit",
        definition: {
          term: "Inheritance",
          text: "An inherited property passes its computed value from parent to child unless another value is set. A non-inherited property does not pass down.",
        },
        memory: [
          "Inherited: color, font-family, font-size, line-height.",
          "Non-inherited: margin, padding, border, background-color.",
          "A blue Arial parent gives a blue Arial paragraph. It does not give the paragraph its border or background.",
        ],
        syntax: ".parent {\n  color: blue;\n  font-family: Arial;\n  background-color: yellow;\n  border: 2px solid black;\n}",
        comparisons: [
          {
            title: "Inherited versus non-inherited",
            headers: ["", "Inherited", "Non-inherited"],
            rows: [
              ["What happens", "Children receive the computed value", "Children do not receive it"],
              ["Examples", "color, font-family, font-size, line-height", "margin, padding, border, background-color"],
            ],
            memory: "Text styles inherit. Box styles do not.",
          },
        ],
        questionIds: ["wacss-f5", "wacss-f6", "wacss-a2"],
        searchTerms: ["inherited", "non-inherited", "color", "font-family", "background-color"],
      },
      {
        id: "wa-simple",
        title: "Simple selectors",
        summary: "Select by tag, id, class, or everything.",
        demo: "wa-simple",
        definition: {
          term: "Simple selector",
          text: "A simple selector selects elements by tag name, unique ID, class, or with the universal selector.",
          syntax: "p  #header  .title  *",
        },
        memory: [
          "Element: p { color: blue; }",
          "ID: #header { background-color: yellow; }",
          "Class: .title { font-size: 24px; }",
          "Universal: * { box-sizing: border-box; }",
        ],
        syntax: "p { color: blue; }\n#header { background-color: yellow; }\n.title { font-size: 24px; }\n* { box-sizing: border-box; }",
        questionIds: ["wacss-f7"],
        alsoShowQuestionIds: ["wacss-a2"],
        searchTerms: ["element selector", "id selector", "class selector", "universal selector"],
      },
      {
        id: "wa-attr",
        title: "Attribute selectors",
        summary: "Match an attribute's presence, exact value, prefix, or a word in a list.",
        demo: "wa-attr",
        definition: {
          term: "Attribute selector",
          text: "An attribute selector selects elements by the presence or value of an attribute.",
          syntax: "[type=\"text\"]",
        },
        memory: [
          "[type] means the attribute is present.",
          "[type=\"text\"] means the value is exactly text.",
          "[href^=\"https\"] means href starts with https.",
          "[class~=\"active\"] means the class list contains the word active.",
        ],
        syntax: "input[type=\"text\"] {\n  border: 2px solid blue;\n}",
        questionIds: ["wacss-f8"],
        alsoShowQuestionIds: ["wacss-a2"],
        searchTerms: ["attribute selector", "type", "href", "starts with", "class"],
      },
      {
        id: "wa-pseudo",
        title: "Pseudo-classes and pseudo-elements",
        summary: "One colon for a state. Two colons for a part of the element.",
        demo: "wa-pseudo",
        definition: {
          term: "Pseudo-class and pseudo-element",
          text: "A pseudo-class defines a special state and uses a single colon. A pseudo-element styles a specific part of an element and generally uses a double colon.",
        },
        memory: [
          ":hover, :focus, :first-child are states.",
          "::before, ::after, ::first-letter, ::first-line style a part.",
          "button:hover can turn the background blue.",
          "p::first-letter can set a 30px red first letter.",
        ],
        syntax: "button:hover {\n  background-color: blue;\n}\np::first-letter {\n  font-size: 30px;\n  color: red;\n}",
        comparisons: [
          {
            title: "Pseudo-class versus pseudo-element",
            headers: ["", "Pseudo-class", "Pseudo-element"],
            rows: [
              ["Selects", "A special state", "A specific part of an element"],
              ["Written with", "One colon (:)", "Generally two colons (::)"],
              ["Examples", ":hover, :focus, :first-child", "::before, ::after, ::first-letter, ::first-line"],
            ],
            memory: "State is one colon. A part of the element is two.",
          },
        ],
        questionIds: ["wacss-f9", "wacss-a3"],
        searchTerms: ["pseudo-class", "pseudo-element", "hover", "first-letter", "before", "after"],
      },
      {
        id: "wa-combinators",
        title: "The four combinators",
        summary: "Space, >, + and ~ choose how far from the first selector the match may be.",
        demo: "wa-combinators",
        definition: {
          term: "Combinator",
          text: "A combinator joins selectors. The four are descendant (space), child (>), adjacent sibling (+), and general sibling (~).",
        },
        memory: [
          "div p: any p inside the div, at any depth.",
          "div > p: a p that is a direct child.",
          "h2 + p: the p immediately after an h2.",
          "h2 ~ p: every p that follows an h2 under the same parent.",
        ],
        syntax: "div p { color: blue; }\ndiv > p { color: red; }\nh2 + p { color: green; }\nh2 ~ p { color: purple; }",
        comparisons: [
          {
            title: "The four combinators",
            headers: ["Combinator", "Name", "Selects"],
            rows: [
              ["space", "Descendant", "Matching elements at any level inside"],
              [">", "Child", "Direct children only"],
              ["+", "Adjacent sibling", "The immediately following sibling"],
              ["~", "General sibling", "All matching following siblings"],
            ],
            memory: "Space is anywhere inside. > is one level. + is the next sibling. ~ is later siblings.",
          },
        ],
        questionIds: ["wacss-f10"],
        alsoShowQuestionIds: ["wacss-a3"],
        searchTerms: ["combinator", "descendant", "child", "adjacent sibling", "general sibling"],
      },
      {
        id: "wa-specificity",
        title: "Specificity, cascade and !important",
        summary: "ID beats class, class beats type. !important beats those normal colors in the key's example.",
        demo: "wa-specificity",
        definition: {
          term: "Specificity and the cascade",
          text: "Specificity is the priority of a selector. The cascade chooses a declaration using origin, importance, specificity and source order. !important raises a declaration above normal declarations in the same origin and layer.",
        },
        memory: [
          "ID is higher. Class, attribute and pseudo-class are medium. Type and pseudo-element are lower.",
          "p = 0-0-1, .text = 0-1-0, #message = 1-0-0. The text is red.",
          "Same origin, importance and specificity: the later rule generally wins.",
          "p { color: purple !important; } makes this example purple.",
        ],
        syntax: "p { color: green; }          /* 0-0-1 */\n.text { color: blue; }       /* 0-1-0 */\n#message { color: red; }     /* 1-0-0, wins */\np { color: purple !important; } /* beats the normal colors */",
        comparisons: [
          {
            title: "Which color wins",
            headers: ["Rule", "Specificity", "Color"],
            rows: [
              ["p", "0-0-1", "green"],
              [".text", "0-1-0", "blue"],
              ["#message", "1-0-0", "red, and this wins"],
              ["p with !important", "important, same example", "purple"],
            ],
            memory: "Without !important the ID wins. With !important on p, the text is purple.",
          },
        ],
        questionIds: ["wacss-f11", "wacss-f12", "wacss-a4"],
        searchTerms: ["specificity", "cascade", "important", "id", "class", "0-0-1"],
      },
    ],
    revision: [
      { label: "Margin", text: "Space outside the border. Padding is space inside it.", conceptId: "wa-margin" },
      { label: "auto", text: "margin: auto centers a block that has a width.", conceptId: "wa-margin" },
      { label: "span", text: "Inline, non-semantic. Does not start a new line.", conceptId: "wa-span" },
      { label: "Percent", text: "Relative to the containing block. Height needs a definite parent height.", conceptId: "wa-span" },
      { label: "Inherit", text: "color, font-family, font-size, line-height pass down.", conceptId: "wa-inherit" },
      { label: "Do not inherit", text: "margin, padding, border, background-color.", conceptId: "wa-inherit" },
      { label: "Simple", text: "p, #header, .title, *.", conceptId: "wa-simple" },
      { label: "Attribute", text: "[type], [type=\"text\"], [href^=\"https\"], [class~=\"active\"].", conceptId: "wa-attr" },
      { label: "Colon", text: ":hover is a state. ::first-letter is a part.", conceptId: "wa-pseudo" },
      { label: "Combinators", text: "space, >, +, ~.", conceptId: "wa-combinators" },
      { label: "Specificity", text: "p 0-0-1, .text 0-1-0, #message 1-0-0. Red wins. purple !important overrides it.", conceptId: "wa-specificity" },
    ],
    quickCheck: [
      {
        id: "wacss-q1",
        prompt: "Padding is space…",
        options: ["Outside the border", "Between the content and the border", "Only above the element", "Inside the text characters"],
        answer: 1,
        explanation: "Padding is between the content and the border. Margin is outside the border.",
      },
      {
        id: "wacss-q2",
        prompt: "Which property is inherited?",
        options: ["margin", "background-color", "color", "border"],
        answer: 2,
        explanation: "color, font-family, font-size and line-height are the inherited examples. margin, padding, border and background-color are not.",
      },
      {
        id: "wacss-q3",
        prompt: "div > p selects…",
        options: ["Every p inside the div", "Only a p that is a direct child", "The p after the div", "Every p on the page"],
        answer: 1,
        explanation: "The child combinator selects direct children only. A space would select descendants at any level.",
      },
      {
        id: "wacss-q4",
        prompt: "p, .text and #message all set color. With no !important, the text is…",
        options: ["green", "blue", "red", "purple"],
        answer: 2,
        explanation: "#message is an ID (1-0-0), which beats the class .text (0-1-0) and the tag p (0-0-1), so the color is red.",
        context: "The element is <p id=\"message\" class=\"text\">. The CSS is: p { color: green; } .text { color: blue; } #message { color: red; }",
      },
    ],
  },
];

const questionById: Record<string, Question> = Object.fromEntries(wacssQuestions.map((question) => [question.id, question]));

for (const topic of wacssTopics) {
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
  for (const question of wacssQuestions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
