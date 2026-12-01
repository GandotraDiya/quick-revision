import type { Topic } from "../types";
import { questionById, questions } from "./questions";

export const topics: Topic[] = [
  {
    id: "box",
    title: "Box Model, box-sizing and Sizing",
    summary: "See how content, padding, border, and margin add up, and how sizing keywords change that total.",
    counts: { total: 10, foundational: 10, applied: 0, important: 2 },
    concepts: [
      {
        id: "box-model",
        title: "CSS box model",
        summary: "Every element is four nested layers. Name them from the inside out.",
        demo: "box-model",
        definition: {
          term: "Box model",
          text: "The CSS box model is the content area plus the padding, border, and margin wrapped around it.",
          syntax: "content → padding → border → margin",
        },
        memory: [
          "Inside to outside: content, padding, border, margin.",
          "Margin is outside the border and does not take a background.",
          "Padding is inside the border and shares the element's background.",
        ],
        syntax: "/* content, then padding, border, margin */\n.card {\n  width: 140px;\n  padding: 16px;\n  border: 6px solid;\n  margin: 20px;\n}",
        deeper:
          "Backgrounds paint the content, padding, and border. They stop before the margin. Only vertical margins between blocks collapse.",
        questionIds: ["box-f1"],
        searchTerms: ["content", "padding", "border", "margin", "box model"],
      },
      {
        id: "box-sizing",
        title: "box-sizing",
        summary: "border-box keeps the declared width. content-box adds padding and border outside it.",
        demo: "box-sizing",
        definition: {
          term: "box-sizing",
          text: "box-sizing decides whether the declared width and height include padding and border.",
          syntax: "box-sizing: border-box;",
        },
        memory: [
          "content-box: 150 + padding 20 + border 10 = 180px.",
          "border-box: the same numbers still total 150px.",
          "A universal border-box rule makes percentage widths predictable.",
        ],
        syntax: "* { box-sizing: border-box; }",
        comparisons: [
          {
            title: "content-box versus border-box",
            headers: ["", "content-box", "border-box"],
            rows: [
              ["Main difference", "Padding and border sit outside the declared width.", "Padding and border are included in the declared width."],
              ["This example", "150 + 20 + 10 = 180px total.", "Total stays 150px."],
              ["Syntax", "box-sizing: content-box;", "box-sizing: border-box;"],
            ],
            memory: "border-box: the width you write is the width you get.",
          },
        ],
        questionIds: ["box-f2", "box-f3", "box-f5"],
        searchTerms: ["box-sizing", "content-box", "border-box", "width"],
      },
      {
        id: "margin-collapse",
        title: "Margin collapsing",
        summary: "Touching vertical margins do not add. The larger one is the gap.",
        demo: "margin-collapse",
        definition: {
          term: "Margin collapsing",
          text: "When two vertical margins of block elements meet, the used gap is the larger margin, not the sum.",
        },
        memory: [
          "20px below and 30px above leave a 30px gap.",
          "Horizontal margins do not collapse.",
          "Padding or a border between the boxes stops the collapse.",
        ],
        syntax: ".first { margin-bottom: 20px; }\n.second { margin-top: 30px; }\n/* used gap: 30px */",
        deeper: "Collapse happens between adjacent block siblings, between a parent and its first or last child, and for empty blocks. Flex and grid items do not collapse margins.",
        questionIds: ["box-f4"],
        searchTerms: ["margin collapsing", "margin-top", "margin-bottom"],
      },
      {
        id: "intrinsic",
        title: "min-content, max-content, and fit-content",
        summary: "These keywords size the box from its content instead of from a length you type.",
        demo: "intrinsic",
        definition: {
          term: "Intrinsic sizing",
          text: "An intrinsic size comes from the content. An extrinsic size is a length imposed from outside, such as 100px.",
          syntax: "width: min-content;",
        },
        memory: [
          "min-content wraps at every opportunity.",
          "max-content stays on one line.",
          "fit-content uses the available width, but will not grow past max-content.",
          "Exam pair: intrinsic min-content, extrinsic 100px.",
        ],
        syntax: "width: min-content;\nwidth: max-content;\nwidth: fit-content;",
        comparisons: [
          {
            title: "min-content versus max-content",
            headers: ["", "min-content", "max-content"],
            rows: [
              ["Main difference", "Smallest width that does not overflow.", "Width of the content on one line."],
              ["Text", "Wraps at every possible break.", "Does not wrap."],
              ["Syntax", "width: min-content;", "width: max-content;"],
            ],
            memory: "min wraps. max is one line.",
          },
        ],
        questionIds: ["box-f6", "box-f10"],
        searchTerms: ["min-content", "max-content", "fit-content", "intrinsic", "extrinsic"],
      },
      {
        id: "em-rem",
        title: "em and rem",
        summary: "em follows the parent. rem follows the root, so it stays consistent.",
        demo: "em-rem",
        definition: {
          term: "em and rem",
          text: "em is relative to the parent font size. rem is relative to the root html font size.",
          syntax: "font-size: 1.5rem;",
        },
        memory: [
          "Change the parent and em changes. rem does not.",
          "Change the root and rem changes everywhere.",
          "Nested em values compound. rem values do not.",
        ],
        syntax: "html { font-size: 16px; }\n.parent { font-size: 20px; }\n.em { font-size: 1.5em; }\n.rem { font-size: 1.5rem; }",
        comparisons: [
          {
            title: "em versus rem",
            headers: ["", "em", "rem"],
            rows: [
              ["Main difference", "Relative to the parent font size.", "Relative to the root font size."],
              ["Nesting", "Compounds as components nest.", "Stays consistent across the page."],
              ["Syntax", "font-size: 1.5em;", "font-size: 1.5rem;"],
            ],
            memory: "rem is root. em is the element above.",
          },
        ],
        questionIds: ["box-f7"],
        searchTerms: ["em", "rem", "font-size", "root"],
      },
      {
        id: "min-max",
        title: "min-width and max-width",
        summary: "min-width is a floor. max-width is a ceiling.",
        demo: "min-max",
        definition: {
          term: "min-width and max-width",
          text: "min-width stops an element becoming narrower than a value. max-width stops it becoming wider.",
          syntax: "img { max-width: 100%; }",
        },
        memory: [
          "max-width: 100% keeps an image inside its container.",
          "A floor wins if the container tries to go smaller.",
          "A ceiling wins if the content or width tries to go larger.",
        ],
        syntax: ".card {\n  width: 100%;\n  min-width: 160px;\n  max-width: 280px;\n}",
        comparisons: [
          {
            title: "min-width versus max-width",
            headers: ["", "min-width", "max-width"],
            rows: [
              ["Main difference", "The element cannot get narrower than this.", "The element cannot get wider than this."],
              ["Role", "Floor.", "Ceiling."],
              ["Syntax", "min-width: 160px;", "max-width: 100%;"],
            ],
            memory: "min is the floor. max is the ceiling.",
          },
        ],
        questionIds: ["box-f8"],
        searchTerms: ["min-width", "max-width"],
      },
      {
        id: "overflow",
        title: "Overflow",
        summary: "Overflow decides what happens when content is larger than the box.",
        demo: "overflow",
        definition: {
          term: "Overflow",
          text: "overflow sets whether extra content is visible, clipped, or scrolled.",
          syntax: "overflow: auto;",
        },
        memory: [
          "visible spills out. It is the default.",
          "hidden clips.",
          "scroll always shows scrollbars.",
          "auto shows scrollbars only when needed.",
        ],
        syntax: "overflow: visible;\noverflow: hidden;\noverflow: scroll;\noverflow: auto;",
        questionIds: ["box-f9"],
        searchTerms: ["overflow", "visible", "hidden", "scroll", "auto"],
      },
    ],
    revision: [
      { label: "Layers", text: "Content → padding → border → margin.", conceptId: "box-model" },
      { label: "border-box", text: "Declared width already includes padding and border. 150px stays 150px.", conceptId: "box-sizing" },
      { label: "content-box", text: "Same example totals 180px.", conceptId: "box-sizing" },
      { label: "Collapse", text: "20px and 30px vertical margins leave 30px, not 50px.", conceptId: "margin-collapse" },
      { label: "Intrinsic", text: "min-content wraps. max-content is one line. Extrinsic example: 100px.", conceptId: "intrinsic" },
      { label: "Units", text: "em follows the parent. rem follows the root.", conceptId: "em-rem" },
      { label: "Limits", text: "min-width floors. max-width ceilings. img { max-width: 100%; }", conceptId: "min-max" },
      { label: "Overflow", text: "visible, hidden, scroll, auto.", conceptId: "overflow" },
    ],
    quickCheck: [
      {
        id: "box-q1",
        prompt: "Which order is the box model from inside to outside?",
        options: ["Margin, border, padding, content", "Content, padding, border, margin", "Padding, content, margin, border", "Border, margin, content, padding"],
        answer: 1,
        explanation: "The answer key order is content, then padding, then border, then margin.",
      },
      {
        id: "box-q2",
        prompt: "border-box, width 150px, padding 10px, border 5px. What is the total width?",
        options: ["180px", "150px", "165px", "120px"],
        answer: 1,
        explanation: "border-box keeps the total equal to the declared width, so it stays 150px.",
      },
      {
        id: "box-q3",
        prompt: "A block has margin-bottom 20px. The next block has margin-top 30px. What is the gap?",
        options: ["50px", "20px", "30px", "10px"],
        answer: 2,
        explanation: "Vertical margins collapse to the larger value, which is 30px.",
      },
    ],
  },
  {
    id: "media",
    title: "Media Queries and Responsive Design",
    summary: "Apply CSS only when the viewport, device, or user preference matches a condition.",
    counts: { total: 8, foundational: 8, applied: 0, important: 1 },
    concepts: [
      {
        id: "media-query",
        title: "Media queries",
        summary: "A media query is a condition gate in front of a block of CSS.",
        demo: "viewport",
        definition: {
          term: "Media query",
          text: "A CSS rule that applies styles only when the device or viewport meets the conditions.",
          syntax: "@media (max-width: 600px) { }",
        },
        memory: [
          "The styles inside apply only when the condition matches.",
          "Width conditions use the layout viewport.",
          "A responsive page still needs the viewport meta tag.",
        ],
        syntax: "@media (max-width: 600px) {\n  .nav { display: block; }\n}",
        questionIds: ["media-f1"],
        searchTerms: ["media query", "@media", "breakpoint", "viewport"],
      },
      {
        id: "media-types",
        title: "Media types",
        summary: "The type names the kind of device: all, screen, or print.",
        demo: "media-types",
        definition: {
          term: "Media type",
          text: "A media type names a class of device. The three to remember are all, screen, and print.",
          syntax: "@media print { }",
        },
        memory: ["all matches every device.", "screen is the display.", "print is the printed page."],
        syntax: "@media screen { }\n@media print { }\n@media all { }",
        comparisons: [
          {
            title: "Media type versus media feature",
            headers: ["", "Media type", "Media feature"],
            rows: [
              ["Main difference", "Names the device class.", "Tests a characteristic of that device or viewport."],
              ["Examples", "all, screen, print.", "min-width, orientation, prefers-color-scheme."],
              ["Syntax", "@media print", "@media (min-width: 768px)"],
            ],
            memory: "Type is what it is. Feature is what it is like right now.",
          },
        ],
        questionIds: ["media-f2"],
        searchTerms: ["media type", "screen", "print", "all"],
      },
      {
        id: "breakpoints",
        title: "min-width and max-width",
        summary: "min-width matches that width and wider. max-width matches that width and narrower.",
        demo: "breakpoints",
        definition: {
          term: "Breakpoint",
          text: "A breakpoint is the viewport width where a media query starts or stops matching.",
          syntax: "@media (min-width: 768px) { }",
        },
        memory: [
          "min-width: 1024px matches 1024 and above.",
          "max-width: 768px matches 768 and below.",
          "At exactly the value, both a min-width and a max-width of that value match.",
        ],
        syntax: "@media (min-width: 768px) { }\n@media (max-width: 768px) { }",
        comparisons: [
          {
            title: "min-width versus max-width",
            headers: ["", "min-width", "max-width"],
            rows: [
              ["Main difference", "Matches when the viewport is at least this wide.", "Matches when the viewport is at most this wide."],
              ["Typical use", "Mobile-first, adding styles as the screen grows.", "Desktop-first, overriding styles as the screen shrinks."],
              ["Syntax", "@media (min-width: 768px)", "@media (max-width: 768px)"],
            ],
            memory: "min means this wide and up. max means this wide and down.",
          },
        ],
        questionIds: ["media-f3"],
        alsoShowQuestionIds: ["media-f8"],
        searchTerms: ["min-width", "max-width", "breakpoint"],
      },
      {
        id: "viewport-meta",
        title: "Viewport meta tag",
        summary: "Without it, a phone lays the page out like a desktop and zooms out.",
        demo: "viewport-meta",
        definition: {
          term: "Viewport",
          text: "The viewport is the visible area of the page. The meta tag tells a mobile browser to use the device width.",
          syntax: '<meta name="viewport" content="width=device-width, initial-scale=1">',
        },
        memory: [
          "width=device-width uses the real device width.",
          "initial-scale=1 starts at 100% zoom.",
          "Without the tag, width queries see a zoomed-out desktop width.",
        ],
        syntax: '<meta name="viewport" content="width=device-width, initial-scale=1">',
        questionIds: ["media-f4"],
        searchTerms: ["viewport", "meta", "device-width", "initial-scale"],
      },
      {
        id: "mobile-first",
        title: "Mobile-first and desktop-first",
        summary: "Mobile-first starts small and adds min-width queries. Desktop-first starts wide and adds max-width queries.",
        demo: "mobile-first",
        definition: {
          term: "Mobile-first",
          text: "Write base styles for small screens, then add min-width media queries for larger screens.",
          syntax: "@media (min-width: 800px) { }",
        },
        memory: [
          "Mobile-first base styles are the phone layout.",
          "Enhancements live in min-width queries.",
          "Desktop-first does the opposite with max-width.",
        ],
        syntax: "/* mobile-first */\n.layout { display: block; }\n@media (min-width: 800px) {\n  .layout { display: grid; }\n}",
        comparisons: [
          {
            title: "Mobile-first versus desktop-first",
            headers: ["", "Mobile-first", "Desktop-first"],
            rows: [
              ["Main difference", "Base styles target small screens.", "Base styles target large screens."],
              ["Query", "min-width for larger screens.", "max-width for smaller screens."],
              ["Syntax", "@media (min-width: 800px)", "@media (max-width: 799px)"],
            ],
            memory: "Mobile-first grows with min-width. Desktop-first shrinks with max-width.",
          },
        ],
        questionIds: ["media-f5"],
        searchTerms: ["mobile-first", "desktop-first", "min-width", "max-width"],
      },
      {
        id: "query-logic",
        title: "AND and OR",
        summary: "and requires every condition. A comma means OR.",
        demo: "query-logic",
        definition: {
          term: "Media query logic",
          text: "and combines conditions that must all match. A comma-separated list matches if either query matches.",
          syntax: "@media (max-width: 600px), print",
        },
        memory: [
          "and means both.",
          "A comma means OR.",
          "Example: @media (max-width: 600px), print.",
        ],
        syntax: "@media screen and (max-width: 600px) { }\n@media (max-width: 600px), print { }",
        comparisons: [
          {
            title: "AND versus OR",
            headers: ["", "AND", "OR"],
            rows: [
              ["Main difference", "Every condition must match.", "Either query can match."],
              ["How it is written", "The keyword and.", "A comma between queries."],
              ["Syntax", "screen and (max-width: 600px)", "(max-width: 600px), print"],
            ],
            memory: "Comma means OR. and means both.",
          },
        ],
        questionIds: ["media-f6"],
        searchTerms: ["and", "or", "comma", "logical"],
      },
      {
        id: "media-features",
        title: "Media features and dark mode",
        summary: "Features test more than width: orientation, colour scheme, hover, and resolution.",
        demo: "media-features",
        definition: {
          term: "Media feature",
          text: "A media feature tests one characteristic, such as width, orientation, hover, or prefers-color-scheme.",
          syntax: "@media (prefers-color-scheme: dark) { }",
        },
        memory: [
          "Features other than width: orientation, prefers-color-scheme, hover, resolution, height.",
          "The starred answer names min-width and max-width.",
          "prefers-color-scheme can switch a dark theme.",
        ],
        syntax: "@media (orientation: landscape) { }\n@media (prefers-color-scheme: dark) { }\n@media (hover: hover) { }\n@media (min-resolution: 192dpi) { }",
        questionIds: ["media-f7", "media-f8"],
        searchTerms: ["prefers-color-scheme", "orientation", "hover", "resolution", "media feature"],
      },
    ],
    revision: [
      { label: "Query", text: "Styles apply only when the condition matches.", conceptId: "media-query" },
      { label: "Types", text: "all, screen, print.", conceptId: "media-types" },
      { label: "1024 and up", text: "@media (min-width: 1024px)", conceptId: "breakpoints" },
      { label: "Viewport", text: "width=device-width, initial-scale=1. Without it, queries see a desktop width.", conceptId: "viewport-meta" },
      { label: "Mobile-first", text: "Base styles for small screens, then min-width queries.", conceptId: "mobile-first" },
      { label: "Comma", text: "OR. Example: @media (max-width: 600px), print.", conceptId: "query-logic" },
      { label: "Features", text: "orientation and prefers-color-scheme. Starred pair: min-width and max-width.", conceptId: "media-features" },
    ],
    quickCheck: [
      {
        id: "media-q1",
        prompt: "Which query matches screens 1024px wide and above?",
        options: ["@media (max-width: 1024px)", "@media (min-width: 1024px)", "@media print", "@media (orientation: landscape)"],
        answer: 1,
        explanation: "min-width matches widths equal to or greater than the value.",
      },
      {
        id: "media-q2",
        prompt: "What does a comma between two media queries mean?",
        options: ["AND", "NOT", "OR", "ONLY"],
        answer: 2,
        explanation: "A comma means OR. The styles apply if either query matches.",
      },
      {
        id: "media-q3",
        prompt: "Why does a responsive page need the viewport meta tag?",
        options: [
          "It loads images faster",
          "It makes mobile browsers use the real device width",
          "It switches the page to print styles",
          "It sets the font to rem",
        ],
        answer: 1,
        explanation: "Without it, media queries see a zoomed-out desktop width instead of the device width.",
      },
    ],
  },
  {
    id: "motion",
    title: "CSS Transitions, Transforms and Animations",
    summary: "Change appearance, position, size, and motion, either between two states or along a keyframe timeline.",
    counts: { total: 7, foundational: 7, applied: 0, important: 1 },
    concepts: [
      {
        id: "transition-vs-animation",
        title: "Transition versus animation",
        summary: "A transition moves between two states. An animation plays a keyframe sequence.",
        demo: "transition-vs-animation",
        definition: {
          term: "Transition",
          text: "A transition animates a change between two states when something triggers it, such as hover.",
        },
        memory: [
          "Transitions need a trigger and do not use @keyframes.",
          "Animations can start on their own, repeat, and wait.",
          "Animations use @keyframes and can have many stages.",
        ],
        comparisons: [
          {
            title: "Transition versus animation",
            headers: ["", "Transition", "Animation"],
            rows: [
              ["What changes", "A change between states.", "A run through keyframes."],
              ["How it starts", "Usually a state change.", "Can start automatically."],
              ["Stages", "Commonly a simple state change.", "Supports multiple stages."],
              ["Keyframes", "Does not require @keyframes.", "Uses @keyframes."],
            ],
            memory: "Hover and state changes: transition. A sequence that plays itself: animation.",
          },
        ],
        questionIds: ["motion-f1"],
        searchTerms: ["transition", "animation", "@keyframes"],
      },
      {
        id: "transition-props",
        title: "Transition properties",
        summary: "Name the property, the duration, the timing, and an optional delay.",
        demo: "transition-props",
        definition: {
          term: "Transition properties",
          text: "transition-property, transition-duration, transition-timing-function, and transition-delay describe one state change.",
          syntax: "transition: background-color 0.5s ease;",
        },
        memory: [
          "Shorthand order: property, duration, timing, delay.",
          "The hover rule changes the value. The base rule holds the transition.",
          "Navy to teal over 0.5s ease is the model answer.",
        ],
        syntax: ".btn {\n  background: navy;\n  transition: background-color 0.5s ease;\n}\n.btn:hover { background: teal; }",
        deeper:
          "The four longhands are transition-property, transition-duration, transition-timing-function, and transition-delay. Put the transition on the element that changes, not only on the hover rule, if the change should animate in both directions.",
        questionIds: ["motion-f2"],
        searchTerms: ["transition-property", "transition-duration", "transition-timing-function", "transition-delay"],
      },
      {
        id: "transforms",
        title: "2D transforms",
        summary: "translate moves, scale resizes, rotate turns, and skew slants.",
        demo: "transforms",
        definition: {
          term: "Transform",
          text: "A transform changes how an element is drawn. scale(2) makes it twice as large. translate moves it.",
          syntax: "transform: translate(30px, 20px) rotate(15deg) scale(1.2);",
        },
        memory: [
          "scale(2) doubles the size. translate does not.",
          "Transforms do not push other elements the way margin does.",
          "Functions in one transform are applied from right to left.",
        ],
        syntax: "transform: translate(30px, 20px) rotate(15deg) scale(1.2);",
        comparisons: [
          {
            title: "translate, scale, rotate, and skew",
            headers: ["", "translate", "scale", "rotate", "skew"],
            rows: [
              ["Effect", "Moves", "Resizes", "Turns", "Slants"],
              ["Example", "translate(30px, 20px)", "scale(2)", "rotate(15deg)", "skew(10deg)"],
            ],
            memory: "Twice as large is scale(2), not translate(2).",
          },
        ],
        questionIds: ["motion-f3"],
        searchTerms: ["translate", "scale", "rotate", "skew", "transform"],
      },
      {
        id: "transform-origin",
        title: "transform-origin",
        summary: "The origin is the pivot. The element rotates around the point you set.",
        demo: "transform-origin",
        definition: {
          term: "transform-origin",
          text: "transform-origin sets the pivot point used by rotate, scale, and the other transform functions.",
          syntax: "transform-origin: top left;",
        },
        memory: [
          "The default pivot is the centre.",
          "Keywords: top left, top right, bottom left, bottom right, center.",
          "Move the pivot and the same rotation lands in a different place.",
        ],
        syntax: "transform-origin: center;\ntransform: rotate(40deg);",
        questionIds: [],
        searchTerms: ["transform-origin", "pivot"],
      },
      {
        id: "keyframes",
        title: "Keyframes",
        summary: "from is 0%. to is 100%. Percentages between them are intermediate stages.",
        demo: "keyframes",
        definition: {
          term: "Keyframe",
          text: "A keyframe is one snapshot in an animation. from is the start and to is the end.",
          syntax: "@keyframes move { from { } to { } }",
        },
        memory: ["from = 0%.", "to = 100%.", "50% is a middle stage, not a second animation."],
        syntax: "@keyframes move {\n  from { transform: translateX(0); }\n  50% { transform: translateX(40%); }\n  to { transform: translateX(80%); }\n}",
        comparisons: [
          {
            title: "from versus to",
            headers: ["", "from", "to"],
            rows: [
              ["Main difference", "The start state.", "The end state."],
              ["Equals", "0%", "100%"],
              ["Syntax", "from { }", "to { }"],
            ],
            memory: "from starts. to finishes.",
          },
        ],
        questionIds: ["motion-f4"],
        searchTerms: ["@keyframes", "from", "to", "keyframe"],
      },
      {
        id: "animation-props",
        title: "Animation properties",
        summary: "Name, duration, timing, delay, count, direction, and fill-mode describe one animation.",
        demo: "animation-props",
        definition: {
          term: "animation-fill-mode",
          text: "forwards keeps the styles of the last keyframe after the animation ends. The default lets the element jump back.",
          syntax: "animation-fill-mode: forwards;",
        },
        memory: [
          "forwards keeps the last keyframe.",
          "none, the default, drops those styles when the animation ends.",
          "The other properties to name: animation-name, duration, timing-function, delay, iteration-count, direction.",
        ],
        syntax: "animation-name: shift;\nanimation-duration: 1s;\nanimation-timing-function: ease;\nanimation-delay: 0s;\nanimation-iteration-count: 1;\nanimation-direction: normal;\nanimation-fill-mode: forwards;",
        comparisons: [
          {
            title: "forwards versus the default",
            headers: ["", "none (default)", "forwards"],
            rows: [
              ["After it ends", "The element jumps back.", "The element keeps the last keyframe."],
              ["Syntax", "animation-fill-mode: none;", "animation-fill-mode: forwards;"],
            ],
            memory: "forwards means stay where the animation finished.",
          },
        ],
        questionIds: ["motion-f5"],
        searchTerms: ["animation-fill-mode", "forwards", "animation-name", "animation-duration", "animation-delay", "animation-iteration-count", "animation-direction", "animation-timing-function"],
      },
      {
        id: "timing",
        title: "Timing functions",
        summary: "ease slows at both ends. linear holds one speed. cubic-bezier() draws a custom curve.",
        demo: "timing",
        definition: {
          term: "Timing function",
          text: "A timing function maps time to progress. It changes speed, not the keyframes themselves.",
          syntax: "animation-timing-function: ease;",
        },
        memory: [
          "ease starts slowly, speeds up, then slows down.",
          "linear keeps a constant speed.",
          "cubic-bezier() takes four numbers. A negative or overshoot value can bounce.",
        ],
        syntax: "animation-timing-function: ease;\nanimation-timing-function: linear;\nanimation-timing-function: cubic-bezier(0.68, -0.55, 0.27, 1.55);",
        comparisons: [
          {
            title: "ease versus linear",
            headers: ["", "ease", "linear"],
            rows: [
              ["Speed", "Slow, then fast, then slow.", "Constant from start to end."],
              ["Syntax", "ease", "linear"],
            ],
            memory: "linear does not speed up. ease does.",
          },
        ],
        questionIds: ["motion-f6", "motion-f7"],
        searchTerms: ["ease", "linear", "cubic-bezier", "timing function"],
      },
    ],
    revision: [
      { label: "Which tool", text: "Transition: two states, triggered. Animation: @keyframes, can run on its own.", conceptId: "transition-vs-animation" },
      { label: "Hover colour", text: "transition: background-color 0.5s ease; then change the colour on :hover.", conceptId: "transition-props" },
      { label: "Twice as large", text: "scale(2). translate moves.", conceptId: "transforms" },
      { label: "from and to", text: "from is 0%. to is 100%.", conceptId: "keyframes" },
      { label: "forwards", text: "Keep the last keyframe instead of jumping back.", conceptId: "animation-props" },
      { label: "ease", text: "Slow, fast, slow. linear is constant speed.", conceptId: "timing" },
      { label: "Custom curve", text: "cubic-bezier() takes four numbers.", conceptId: "timing" },
    ],
    quickCheck: [
      {
        id: "motion-q1",
        prompt: "Which function makes an element twice as large?",
        options: ["translate(2)", "scale(2)", "rotate(2deg)", "skew(2deg)"],
        answer: 1,
        explanation: "scale multiplies the size. translate moves the element.",
      },
      {
        id: "motion-q2",
        prompt: "What does animation-fill-mode: forwards do after the animation ends?",
        options: ["It repeats forever", "It keeps the last keyframe", "It jumps back immediately", "It removes the element"],
        answer: 1,
        explanation: "forwards keeps the styles of the last keyframe instead of jumping back.",
      },
      {
        id: "motion-q3",
        prompt: "How does ease differ from linear?",
        options: [
          "ease is constant speed",
          "ease starts slowly, speeds up, and slows down",
          "ease needs @keyframes and linear does not",
          "linear can bounce past the end",
        ],
        answer: 1,
        explanation: "ease starts slowly, speeds up in the middle, and slows down. linear stays at one speed.",
      },
    ],
  },
  {
    id: "layout",
    title: "CSS Flexbox and Grid",
    summary: "Flexbox lines items up on one axis. Grid places them in rows and columns together.",
    counts: { total: 7, foundational: 7, applied: 0, important: 1 },
    concepts: [
      {
        id: "fr-unit",
        title: "The fr unit",
        summary: "fr is a fraction of the free space left after fixed tracks are placed.",
        demo: "fr-unit",
        definition: {
          term: "fr",
          text: "One fr is one fraction of the remaining free space in the grid container.",
          syntax: "grid-template-columns: 1fr 2fr;",
        },
        memory: ["1fr 2fr gives the second column twice the first.", "fr shares what is left, not a percentage of the whole page.", "Gaps are removed before the fractions are shared."],
        syntax: "grid-template-columns: 1fr 1fr;\ngrid-template-columns: 1fr 2fr;\ngrid-template-columns: 2fr 3fr;",
        questionIds: ["layout-f1"],
        searchTerms: ["fr", "grid-template-columns", "free space"],
      },
      {
        id: "flex-vs-grid",
        title: "Flexbox versus Grid",
        summary: "Flexbox is one direction at a time. Grid is rows and columns together.",
        demo: "flex-vs-grid",
        definition: {
          term: "Flex container",
          text: "A flex container lays its items out in a row or a column. A grid container lays them out in both.",
          syntax: "display: flex;\ndisplay: grid;",
        },
        memory: ["Flexbox: one-dimensional.", "Grid: two-dimensional.", "Use flex for a bar or a stack. Use grid for a page of rows and columns."],
        comparisons: [
          {
            title: "Flexbox versus Grid",
            headers: ["", "Flexbox", "Grid"],
            rows: [
              ["Main difference", "One-dimensional: a row or a column.", "Two-dimensional: rows and columns together."],
              ["Syntax", "display: flex;", "display: grid;"],
            ],
            memory: "One line of items: flex. A table of areas: grid.",
          },
        ],
        questionIds: ["layout-f2"],
        searchTerms: ["flexbox", "grid", "display: flex", "display: grid"],
      },
      {
        id: "axes",
        title: "Axes, justify-content, and align-items",
        summary: "justify-content works on the main axis. align-items works on the cross axis.",
        demo: "axes",
        definition: {
          term: "Main axis and cross axis",
          text: "In a row, the main axis runs horizontally and the cross axis runs vertically. column swaps them.",
          syntax: "justify-content: center;\nalign-items: center;",
        },
        memory: [
          "justify-content centres along the main axis.",
          "align-items aligns along the cross axis.",
          "flex-direction: column turns the main axis vertical.",
        ],
        syntax: ".row {\n  display: flex;\n  flex-direction: row;\n  justify-content: center;\n  align-items: center;\n}",
        comparisons: [
          {
            title: "Main axis versus cross axis",
            headers: ["", "Main axis", "Cross axis"],
            rows: [
              ["Row direction", "Horizontal.", "Vertical."],
              ["Column direction", "Vertical.", "Horizontal."],
              ["Property", "justify-content", "align-items"],
            ],
            memory: "justify follows the direction. align crosses it.",
          },
          {
            title: "justify-content versus align-items",
            headers: ["", "justify-content", "align-items"],
            rows: [
              ["Main difference", "Places items along the main axis.", "Places items along the cross axis."],
              ["Centre a row", "justify-content: center;", "align-items: center;"],
            ],
            memory: "The exam answer for the main axis is justify-content.",
          },
        ],
        questionIds: ["layout-f3"],
        searchTerms: ["justify-content", "align-items", "flex-direction", "main axis", "cross axis"],
      },
      {
        id: "grow-shrink",
        title: "flex-grow, flex-shrink, and flex: 1",
        summary: "grow shares extra space. shrink gives space back. flex: 1 shares equally.",
        demo: "grow-shrink",
        definition: {
          term: "flex: 1",
          text: "flex: 1 means flex-grow: 1, flex-shrink: 1, and flex-basis: 0%. The items share the space equally.",
          syntax: "flex: 1;",
        },
        memory: [
          "Positive free space is shared by flex-grow.",
          "A shortage is removed by flex-shrink.",
          "flex: 1 sets grow 1, shrink 1, basis 0%.",
        ],
        syntax: "flex: 1;\n/* flex-grow: 1; flex-shrink: 1; flex-basis: 0%; */",
        comparisons: [
          {
            title: "flex-grow versus flex-shrink",
            headers: ["", "flex-grow", "flex-shrink"],
            rows: [
              ["Main difference", "Shares extra free space.", "Gives space back when the items overflow."],
              ["When it matters", "The container is wider than the items.", "The container is narrower than the items."],
              ["In flex: 1", "1", "1"],
            ],
            memory: "Grow spends spare space. Shrink pays it back.",
          },
        ],
        questionIds: ["layout-f4"],
        searchTerms: ["flex-grow", "flex-shrink", "flex-basis", "flex: 1"],
      },
      {
        id: "auto-fit",
        title: "auto-fit and auto-fill",
        summary: "Both create as many tracks as fit. Only auto-fit drops the empty ones.",
        demo: "auto-fit",
        definition: {
          term: "Grid track",
          text: "A track is one row or one column. auto-fill keeps empty tracks. auto-fit collapses them.",
          syntax: "repeat(auto-fit, minmax(140px, 1fr))",
        },
        memory: [
          "Both create as many tracks as fit.",
          "auto-fill keeps empty tracks.",
          "auto-fit collapses empty tracks so the items stretch.",
        ],
        syntax: "grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));\ngrid-template-columns: repeat(auto-fit, minmax(140px, 1fr));",
        comparisons: [
          {
            title: "auto-fill versus auto-fit",
            headers: ["", "auto-fill", "auto-fit"],
            rows: [
              ["Empty tracks", "Kept.", "Collapsed."],
              ["Existing items", "Stay in their tracks.", "Stretch into the freed space."],
              ["Syntax", "repeat(auto-fill, minmax(140px, 1fr))", "repeat(auto-fit, minmax(140px, 1fr))"],
            ],
            memory: "fill leaves holes. fit closes them.",
          },
        ],
        questionIds: ["layout-f5"],
        searchTerms: ["auto-fit", "auto-fill", "repeat", "minmax"],
      },
      {
        id: "template-areas",
        title: "grid-template-areas",
        summary: "Name the regions, then place each item with grid-area.",
        demo: "template-areas",
        definition: {
          term: "grid-template-areas",
          text: "Named strings draw the page regions. An item is placed with grid-area set to one of those names.",
          syntax: 'grid-template-areas: "header header" "side main";',
        },
        memory: [
          "Each string is one row.",
          "Repeated names make a cell span.",
          "grid-area: header places the item on that name.",
        ],
        syntax: '.page {\n  display: grid;\n  grid-template-areas:\n    "header header"\n    "sidebar main"\n    "footer footer";\n}\n.header { grid-area: header; }',
        questionIds: ["layout-f6"],
        searchTerms: ["grid-template-areas", "grid-area", "header", "sidebar"],
      },
      {
        id: "grid-props",
        title: "Grid properties",
        summary: "Columns, rows, gap, and area are the four names to write down.",
        demo: "grid-props",
        definition: {
          term: "Grid properties",
          text: "grid-template-columns, grid-template-rows, grid-gap, and grid-area are four properties used in CSS grid layout.",
          syntax: "grid-gap: 16px;",
        },
        memory: [
          "Columns and rows define the tracks.",
          "grid-gap is the space between tracks.",
          "grid-area places an item by name or by lines.",
        ],
        syntax: "grid-template-columns: 1fr 1fr 1fr;\ngrid-template-rows: auto;\ngrid-gap: 16px;\ngrid-area: main;",
        questionIds: ["layout-f7"],
        searchTerms: ["grid-template-columns", "grid-template-rows", "grid-gap", "grid-area", "gap"],
      },
    ],
    revision: [
      { label: "fr", text: "A fraction of free space. 1fr 2fr doubles the second column.", conceptId: "fr-unit" },
      { label: "Flex or grid", text: "Flex is one axis. Grid is rows and columns together.", conceptId: "flex-vs-grid" },
      { label: "Main axis", text: "justify-content. align-items is the cross axis.", conceptId: "axes" },
      { label: "flex: 1", text: "grow 1, shrink 1, basis 0%. Equal shares.", conceptId: "grow-shrink" },
      { label: "auto-fit", text: "Collapses empty tracks. auto-fill keeps them.", conceptId: "auto-fit" },
      { label: "Areas", text: 'Named strings, then grid-area: header.', conceptId: "template-areas" },
      { label: "Four properties", text: "grid-template-columns, grid-template-rows, grid-gap, grid-area.", conceptId: "grid-props" },
    ],
    quickCheck: [
      {
        id: "layout-q1",
        prompt: "Which property centres flex items along the main axis?",
        options: ["align-items", "justify-content", "flex-wrap", "order"],
        answer: 1,
        explanation: "justify-content aligns on the main axis. align-items aligns on the cross axis.",
      },
      {
        id: "layout-q2",
        prompt: "What does flex: 1 expand to?",
        options: [
          "flex-grow: 1; flex-shrink: 0; flex-basis: auto",
          "flex-grow: 1; flex-shrink: 1; flex-basis: 0%",
          "flex-grow: 0; flex-shrink: 1; flex-basis: 100%",
          "flex-grow: 1 only",
        ],
        answer: 1,
        explanation: "flex: 1 means grow 1, shrink 1, and basis 0%, so items share the space equally.",
      },
      {
        id: "layout-q3",
        prompt: "What is 1fr?",
        options: [
          "One pixel",
          "One fraction of the remaining free space",
          "The full viewport width",
          "The same as 1em",
        ],
        answer: 1,
        explanation: "fr is a fraction of the free space left in the grid container.",
      },
    ],
  },
];

export const topicById = Object.fromEntries(topics.map((topic) => [topic.id, topic])) as Record<
  Topic["id"],
  Topic
>;

for (const topic of topics) {
  const seen = new Set<string>();
  for (const concept of topic.concepts) {
    for (const id of concept.questionIds) {
      const question = questionById[id];
      if (!question) throw new Error(`Missing question ${id}`);
      if (question.conceptId !== concept.id) {
        throw new Error(`${id} is listed on ${concept.id} but belongs to ${question.conceptId}`);
      }
      seen.add(id);
    }
    for (const id of concept.alsoShowQuestionIds ?? []) {
      if (!questionById[id]) throw new Error(`Missing related question ${id}`);
    }
  }
  for (const question of questions.filter((item) => item.topicId === topic.id)) {
    if (!seen.has(question.id)) throw new Error(`${question.id} is not attached to a concept`);
  }
}
