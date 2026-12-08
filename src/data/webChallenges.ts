import type { Challenge } from "../demos/genaiPractice";

/**
 * "Try a challenge" questions for every Web Technologies concept, written from each concept's own
 * definition, memory points and comparison tables. Shown under the concept's demo (src/demos/webUnit.tsx);
 * each answer is saved like the other subjects' challenges. The correct option is listed first; the
 * page shuffles the order.
 */
export const webChallenges: Record<string, Challenge[]> = {

  "box-model": [
    { kind: "choice", prompt: "What is the order of the box model layers from the inside out?", options: ["content, padding, border, margin", "content, border, padding, margin", "margin, border, padding, content"], answer: 0, explain: "Inside to outside the layers are content, padding, border, margin.", hint: "Start with the text itself and end with the space outside." },
    { kind: "choice", prompt: "Which layer sits outside the border and does not take the element's background?", options: ["margin", "padding", "content"], answer: 0, explain: "Margin is outside the border and does not take a background.", hint: "Think of the space between this box and its neighbours." },
    { kind: "choice", prompt: "In `.card { padding: 16px; border: 6px solid; margin: 20px; }`, which value is the space inside the border that shares the background?", options: ["16px (padding)", "6px (border)", "20px (margin)"], answer: 0, explain: "Padding is inside the border and shares the element's background.", hint: "Which layer sits between the content and the border?" },
  ],
  "box-sizing": [
    { kind: "choice", prompt: "With `box-sizing: content-box`, width 150px, padding 20px total and border 10px total, what is the total width?", options: ["180px", "150px", "170px"], answer: 0, explain: "content-box puts padding and border outside the width: 150 + 20 + 10 = 180px.", hint: "content-box adds the extra layers on top of the width." },
    { kind: "choice", prompt: "The same box (width 150px, padding 20px, border 10px) uses `box-sizing: border-box`. What is the total width?", options: ["150px", "180px", "120px"], answer: 0, explain: "border-box includes padding and border in the declared width, so the total stays 150px.", hint: "border-box: the width you write is the width you get." },
    { kind: "choice", prompt: "Which rule makes percentage widths predictable across the whole page?", options: ["* { box-sizing: border-box; }", "* { box-sizing: content-box; }", "* { padding: 0; }"], answer: 0, explain: "A universal border-box rule makes percentage widths predictable.", hint: "Use the universal selector with the value that includes padding and border." },
  ],
  "margin-collapse": [
    { kind: "choice", prompt: "`.first { margin-bottom: 20px; }` sits above `.second { margin-top: 30px; }`. What is the gap between them?", options: ["30px", "50px", "20px"], answer: 0, explain: "Touching vertical margins collapse, so the used gap is the larger margin: 30px.", hint: "The margins do not add up." },
    { kind: "choice", prompt: "Which margins collapse?", options: ["Vertical margins of block elements that meet", "Horizontal margins of side-by-side elements", "Any margins that have padding between them"], answer: 0, explain: "Collapsing happens when two vertical margins of block elements meet. Horizontal margins do not collapse.", hint: "Think top and bottom, not left and right." },
    { kind: "choice", prompt: "Which change stops two touching vertical margins from collapsing?", options: ["Putting padding or a border between the boxes", "Making both margins equal", "Making one margin larger"], answer: 0, explain: "Padding or a border between the boxes stops the collapse.", hint: "Something has to separate the two margins." },
  ],
  "intrinsic": [
    { kind: "choice", prompt: "Which value keeps the text on one line without wrapping?", options: ["width: max-content;", "width: min-content;", "width: 100px;"], answer: 0, explain: "max-content is the width of the content on one line, so it does not wrap.", hint: "min wraps. The other one does not." },
    { kind: "choice", prompt: "Which value wraps the text at every possible break?", options: ["width: min-content;", "width: max-content;", "width: fit-content;"], answer: 0, explain: "min-content is the smallest width that does not overflow, so it wraps at every opportunity.", hint: "Think of the narrowest box the content allows." },
    { kind: "choice", prompt: "Which pair shows an intrinsic size and an extrinsic size, in that order?", options: ["min-content and 100px", "100px and min-content", "max-content and fit-content"], answer: 0, explain: "An intrinsic size comes from the content (min-content). An extrinsic size is imposed from outside, such as 100px.", hint: "Intrinsic comes from inside the content." },
  ],
  "em-rem": [
    { kind: "choice", prompt: "`html { font-size: 16px; }` and the parent has `font-size: 20px`. What size is a child with `font-size: 1.5em`?", options: ["30px", "24px", "20px"], answer: 0, explain: "em is relative to the parent font size: 1.5 x 20px = 30px.", hint: "em looks at the element above." },
    { kind: "choice", prompt: "Same page: root 16px, parent 20px. What size is a child with `font-size: 1.5rem`?", options: ["24px", "30px", "16px"], answer: 0, explain: "rem is relative to the root html font size: 1.5 x 16px = 24px.", hint: "rem looks at the root." },
    { kind: "choice", prompt: "Which unit compounds when components are nested?", options: ["em", "rem", "Neither of them"], answer: 0, explain: "Nested em values compound because each is relative to its parent. rem values stay consistent.", hint: "Which unit depends on the parent?" },
  ],
  "min-max": [
    { kind: "choice", prompt: "Which rule keeps an image inside its container?", options: ["img { max-width: 100%; }", "img { min-width: 100%; }", "img { min-width: 160px; }"], answer: 0, explain: "max-width: 100% keeps an image inside its container because it cannot get wider than it.", hint: "You need a ceiling, not a floor." },
    { kind: "choice", prompt: "`.card { width: 100%; min-width: 160px; max-width: 280px; }` sits in a 500px container. How wide is the card?", options: ["280px", "500px", "160px"], answer: 0, explain: "max-width is a ceiling. The width tries to go larger, so the ceiling wins at 280px.", hint: "100% of 500px is too big for one of the limits." },
    { kind: "choice", prompt: "`.card { width: 100%; min-width: 160px; max-width: 280px; }` sits in a 100px container. How wide is the card?", options: ["160px", "100px", "280px"], answer: 0, explain: "min-width is a floor. The container tries to go smaller, so the floor wins at 160px.", hint: "The element cannot get narrower than one of the values." },
  ],
  "overflow": [
    { kind: "choice", prompt: "Which value shows scrollbars only when the content is too big?", options: ["overflow: auto;", "overflow: scroll;", "overflow: hidden;"], answer: 0, explain: "auto shows scrollbars only when needed. scroll always shows them.", hint: "One value decides automatically." },
    { kind: "choice", prompt: "What is the default overflow value?", options: ["visible", "hidden", "auto"], answer: 0, explain: "visible is the default, so extra content spills out of the box.", hint: "By default the extra content is still seen." },
    { kind: "choice", prompt: "You want extra content cut off with no scrollbars. Which value do you use?", options: ["overflow: hidden;", "overflow: visible;", "overflow: scroll;"], answer: 0, explain: "hidden clips the extra content.", hint: "The content should be clipped." },
  ],
  "media-query": [
    { kind: "choice", prompt: "`@media (max-width: 600px) { .nav { display: block; } }` — when does the rule inside apply?", options: ["Only when the condition matches", "Always, on every screen", "Only when printing"], answer: 0, explain: "The styles inside a media query apply only when the condition matches.", hint: "A media query is a condition gate." },
    { kind: "choice", prompt: "What do width conditions in a media query use?", options: ["The layout viewport", "The physical size of the screen in centimetres", "The width of the parent element"], answer: 0, explain: "Width conditions use the layout viewport.", hint: "Think of the visible area of the page." },
    { kind: "choice", prompt: "What else does a responsive page still need besides media queries?", options: ["The viewport meta tag", "A print stylesheet", "@keyframes"], answer: 0, explain: "A responsive page still needs the viewport meta tag.", hint: "It is an HTML tag in the head." },
  ],
  "media-types": [
    { kind: "choice", prompt: "Which media type applies styles to the printed page?", options: ["@media print { }", "@media screen { }", "@media all { }"], answer: 0, explain: "print is the printed page.", hint: "Think of paper." },
    { kind: "choice", prompt: "Which media type matches every device?", options: ["all", "screen", "print"], answer: 0, explain: "all matches every device.", hint: "The name says it." },
    { kind: "choice", prompt: "Which of these is a media feature, not a media type?", options: ["min-width", "screen", "print"], answer: 0, explain: "A media type names the device class (all, screen, print). A feature such as min-width tests a characteristic.", hint: "Type is what it is. Feature is what it is like right now." },
  ],
  "breakpoints": [
    { kind: "choice", prompt: "The viewport is 1200px wide. Which query matches?", options: ["@media (min-width: 1024px)", "@media (max-width: 768px)", "@media (max-width: 1024px)"], answer: 0, explain: "min-width: 1024px matches 1024 and above, and 1200 is above it.", hint: "min means this wide and up." },
    { kind: "choice", prompt: "The viewport is exactly 768px wide. Which queries match?", options: ["Both (min-width: 768px) and (max-width: 768px)", "Only (min-width: 768px)", "Only (max-width: 768px)"], answer: 0, explain: "At exactly the value, both a min-width and a max-width of that value match.", hint: "Both limits include the value itself." },
    { kind: "choice", prompt: "The viewport is 500px wide. Which query matches?", options: ["@media (max-width: 768px)", "@media (min-width: 768px)", "@media (min-width: 1024px)"], answer: 0, explain: "max-width: 768px matches 768 and below, and 500 is below it.", hint: "max means this wide and down." },
  ],
  "viewport-meta": [
    { kind: "choice", prompt: "Which part of the viewport meta tag uses the real device width?", options: ["width=device-width", "initial-scale=1", "name=\"viewport\""], answer: 0, explain: "width=device-width uses the real device width.", hint: "Look for the part that mentions width." },
    { kind: "choice", prompt: "What does `initial-scale=1` do?", options: ["Starts the page at 100% zoom", "Uses the real device width", "Turns off media queries"], answer: 0, explain: "initial-scale=1 starts at 100% zoom.", hint: "Scale is about zoom." },
    { kind: "choice", prompt: "What happens on a phone without the viewport meta tag?", options: ["The page is laid out like a desktop and zoomed out", "The page shows no styles at all", "Only print styles are used"], answer: 0, explain: "Without it, a phone lays the page out like a desktop and zooms out, so width queries see a desktop width.", hint: "The phone pretends to be a bigger screen." },
  ],
  "mobile-first": [
    { kind: "choice", prompt: "In a mobile-first stylesheet, which query adds the larger-screen layout?", options: ["@media (min-width: 800px)", "@media (max-width: 799px)", "@media print"], answer: 0, explain: "Mobile-first writes base styles for small screens, then adds min-width queries for larger screens.", hint: "Mobile-first grows as the screen grows." },
    { kind: "choice", prompt: "In mobile-first CSS, what do the base styles (outside any query) describe?", options: ["The phone layout", "The desktop layout", "The print layout"], answer: 0, explain: "Mobile-first base styles are the phone layout.", hint: "The name tells you which screen comes first." },
    { kind: "choice", prompt: "Which query type does desktop-first mainly use?", options: ["max-width", "min-width", "orientation"], answer: 0, explain: "Desktop-first starts wide and adds max-width queries for smaller screens.", hint: "Desktop-first shrinks as the screen shrinks." },
  ],
  "query-logic": [
    { kind: "choice", prompt: "What does the comma mean in `@media (max-width: 600px), print`?", options: ["OR: either query can match", "AND: both must match", "NOT: neither must match"], answer: 0, explain: "A comma-separated list matches if either query matches.", hint: "Comma is not the keyword and." },
    { kind: "choice", prompt: "Which query matches only a screen that is 600px wide or less?", options: ["@media screen and (max-width: 600px)", "@media screen, (max-width: 600px)", "@media print and (max-width: 600px)"], answer: 0, explain: "and combines conditions that must all match, so both screen and the width must be true.", hint: "You need both conditions." },
    { kind: "choice", prompt: "A printer prints a page that is 900px wide. Does `@media (max-width: 600px), print` match?", options: ["Yes, because print matches", "No, because the width is over 600px", "No, a comma query never matches print"], answer: 0, explain: "With a comma, either query can match. The print part matches.", hint: "Only one side of the comma needs to be true." },
  ],
  "media-features": [
    { kind: "choice", prompt: "Which query can switch on a dark theme?", options: ["@media (prefers-color-scheme: dark)", "@media (orientation: landscape)", "@media (hover: hover)"], answer: 0, explain: "prefers-color-scheme can switch a dark theme.", hint: "Look for the feature about colour." },
    { kind: "choice", prompt: "Which of these is a media feature other than width?", options: ["orientation", "print", "screen"], answer: 0, explain: "Features other than width include orientation, prefers-color-scheme, hover, resolution and height. print and screen are types.", hint: "A feature tests one characteristic." },
    { kind: "choice", prompt: "Which query tests the screen resolution?", options: ["@media (min-resolution: 192dpi)", "@media (hover: hover)", "@media (orientation: landscape)"], answer: 0, explain: "resolution is a media feature, written here as min-resolution: 192dpi.", hint: "dpi is a unit of resolution." },
  ],
  "transition-vs-animation": [
    { kind: "choice", prompt: "A button should change colour smoothly when hovered. Which should you use?", options: ["A transition", "An animation with @keyframes", "A media query"], answer: 0, explain: "A transition animates a change between two states when something triggers it, such as hover.", hint: "Hover is a state change." },
    { kind: "choice", prompt: "A loader should play a sequence by itself and repeat. Which should you use?", options: ["An animation", "A transition", "transform-origin"], answer: 0, explain: "Animations can start on their own, repeat, and use @keyframes with many stages.", hint: "A sequence that plays itself." },
    { kind: "choice", prompt: "Which statement is true?", options: ["Transitions do not use @keyframes", "Transitions start automatically without a trigger", "Animations cannot have more than two stages"], answer: 0, explain: "Transitions need a trigger and do not use @keyframes. Animations use @keyframes and support multiple stages.", hint: "Which one needs keyframes?" },
  ],
  "transition-props": [
    { kind: "choice", prompt: "What is the order of values in the transition shorthand?", options: ["property, duration, timing, delay", "duration, property, delay, timing", "timing, property, duration, delay"], answer: 0, explain: "Shorthand order: property, duration, timing, delay.", hint: "First say what changes, then how long." },
    { kind: "choice", prompt: "A navy button should turn teal over 0.5s with ease on hover. Which code goes on `.btn`?", options: ["transition: background-color 0.5s ease;", "transition: 0.5s background-color teal;", "animation: background-color 0.5s ease;"], answer: 0, explain: "The base rule holds the transition: background-color 0.5s ease. The hover rule sets teal.", hint: "Property, duration, timing." },
    { kind: "choice", prompt: "Where should the transition property be written?", options: ["In the base rule, while the hover rule changes the value", "Only in the :hover rule", "Inside @keyframes"], answer: 0, explain: "The hover rule changes the value. The base rule holds the transition.", hint: "It belongs to the normal state." },
  ],
  "transforms": [
    { kind: "choice", prompt: "Which transform makes an element twice as large?", options: ["scale(2)", "translate(2)", "rotate(2deg)"], answer: 0, explain: "scale(2) doubles the size. translate only moves the element.", hint: "Twice as large is about resizing." },
    { kind: "choice", prompt: "Which function slants an element?", options: ["skew(10deg)", "rotate(15deg)", "translate(30px, 20px)"], answer: 0, explain: "translate moves, scale resizes, rotate turns, and skew slants.", hint: "Slant, not turn." },
    { kind: "choice", prompt: "In `transform: translate(30px, 20px) rotate(15deg) scale(1.2);`, which function is applied first?", options: ["scale(1.2)", "translate(30px, 20px)", "rotate(15deg)"], answer: 0, explain: "Functions in one transform are applied from right to left, so scale comes first.", hint: "Read the list in the other direction." },
  ],
  "transform-origin": [
    { kind: "choice", prompt: "What is the default pivot point of a transform?", options: ["The centre", "The top left corner", "The bottom right corner"], answer: 0, explain: "The default pivot is the centre.", hint: "Think of the middle of the box." },
    { kind: "choice", prompt: "Which code makes an element rotate around its top left corner?", options: ["transform-origin: top left;", "transform: top left;", "transform-origin: center;"], answer: 0, explain: "transform-origin sets the pivot point used by rotate and the other transform functions.", hint: "Set the pivot, not the transform." },
    { kind: "choice", prompt: "Two boxes both use `rotate(40deg)`, but one has a different transform-origin. What happens?", options: ["They land in different places", "They look exactly the same", "The one with the new origin does not rotate"], answer: 0, explain: "Move the pivot and the same rotation lands in a different place.", hint: "The pivot changes where it turns around." },
  ],
  "keyframes": [
    { kind: "choice", prompt: "In @keyframes, what percentage is `from` equal to?", options: ["0%", "50%", "100%"], answer: 0, explain: "from is 0%, the start state.", hint: "from starts." },
    { kind: "choice", prompt: "In @keyframes, what percentage is `to` equal to?", options: ["100%", "0%", "50%"], answer: 0, explain: "to is 100%, the end state.", hint: "to finishes." },
    { kind: "choice", prompt: "In `@keyframes move { from {…} 50% { transform: translateX(40%); } to {…} }`, what is the 50% block?", options: ["A middle stage of the same animation", "A second, separate animation", "The end state"], answer: 0, explain: "50% is a middle stage, not a second animation.", hint: "Percentages between from and to are stages." },
  ],
  "animation-props": [
    { kind: "choice", prompt: "An element should stay where the animation finished. Which code do you use?", options: ["animation-fill-mode: forwards;", "animation-fill-mode: none;", "animation-direction: normal;"], answer: 0, explain: "forwards keeps the styles of the last keyframe after the animation ends.", hint: "Stay where it finished." },
    { kind: "choice", prompt: "With the default `animation-fill-mode: none`, what happens when the animation ends?", options: ["The element jumps back", "The element keeps the last keyframe", "The animation repeats forever"], answer: 0, explain: "none, the default, drops the keyframe styles, so the element jumps back.", hint: "The default does not hold the final styles." },
    { kind: "choice", prompt: "Which property sets how many times an animation plays?", options: ["animation-iteration-count", "animation-duration", "animation-direction"], answer: 0, explain: "animation-iteration-count sets the count, for example animation-iteration-count: 1.", hint: "Iteration means one run." },
  ],
  "timing": [
    { kind: "choice", prompt: "Which timing function keeps a constant speed?", options: ["linear", "ease", "cubic-bezier(0.68, -0.55, 0.27, 1.55)"], answer: 0, explain: "linear keeps a constant speed from start to end.", hint: "It does not speed up." },
    { kind: "choice", prompt: "How does `ease` move?", options: ["Slowly, then fast, then slowly", "At one constant speed", "Fast, then stops suddenly"], answer: 0, explain: "ease starts slowly, speeds up, then slows down.", hint: "It slows at both ends." },
    { kind: "choice", prompt: "Which timing function can make a bounce effect?", options: ["cubic-bezier(0.68, -0.55, 0.27, 1.55)", "linear", "ease"], answer: 0, explain: "cubic-bezier() takes four numbers. A negative or overshoot value can bounce.", hint: "Look for a custom curve with unusual numbers." },
  ],
  "fr-unit": [
    { kind: "choice", prompt: "A grid is 300px wide with no gap and `grid-template-columns: 1fr 2fr;`. How wide are the columns?", options: ["100px and 200px", "150px and 150px", "1px and 2px"], answer: 0, explain: "1fr 2fr gives the second column twice the first: 300px split into 3 parts.", hint: "Add the fr values to find how many parts." },
    { kind: "choice", prompt: "A grid is 330px wide with a 30px gap and `grid-template-columns: 1fr 1fr;`. How wide is each column?", options: ["150px", "165px", "180px"], answer: 0, explain: "Gaps are removed before the fractions are shared: 330 - 30 = 300, split equally gives 150px.", hint: "Take the gap away first." },
    { kind: "choice", prompt: "What does fr share?", options: ["The free space left in the grid container", "A percentage of the whole page", "The font size of the parent"], answer: 0, explain: "One fr is one fraction of the remaining free space in the grid container.", hint: "fr shares what is left." },
  ],
  "flex-vs-grid": [
    { kind: "choice", prompt: "You need a page of rows and columns together. Which do you use?", options: ["display: grid;", "display: flex;", "display: block;"], answer: 0, explain: "Grid is two-dimensional: rows and columns together.", hint: "A table of areas." },
    { kind: "choice", prompt: "You need a single navigation bar of items in a row. Which fits best?", options: ["display: flex;", "display: grid;", "display: none;"], answer: 0, explain: "Use flex for a bar or a stack, because flexbox is one-dimensional.", hint: "One line of items." },
    { kind: "choice", prompt: "Which statement is true?", options: ["Flexbox is one-dimensional and Grid is two-dimensional", "Flexbox is two-dimensional and Grid is one-dimensional", "Both are only one-dimensional"], answer: 0, explain: "A flex container lays items out in a row or a column. A grid container lays them out in both.", hint: "Count the directions each works in at once." },
  ],
  "axes": [
    { kind: "choice", prompt: "Which property places items along the main axis?", options: ["justify-content", "align-items", "flex-direction"], answer: 0, explain: "justify-content works on the main axis. align-items works on the cross axis.", hint: "justify follows the direction." },
    { kind: "choice", prompt: "With `flex-direction: row`, which way does the cross axis run?", options: ["Vertically", "Horizontally", "Diagonally"], answer: 0, explain: "In a row, the main axis runs horizontally and the cross axis runs vertically.", hint: "The cross axis crosses the row." },
    { kind: "choice", prompt: "A container has `flex-direction: column`. Which property now centres items vertically?", options: ["justify-content: center;", "align-items: center;", "text-align: center;"], answer: 0, explain: "column turns the main axis vertical, and justify-content works on the main axis.", hint: "column swaps the axes." },
  ],
  "grow-shrink": [
    { kind: "choice", prompt: "What does `flex: 1` set?", options: ["flex-grow: 1, flex-shrink: 1, flex-basis: 0%", "flex-grow: 1, flex-shrink: 0, flex-basis: auto", "flex-grow: 0, flex-shrink: 1, flex-basis: 100%"], answer: 0, explain: "flex: 1 means flex-grow: 1, flex-shrink: 1 and flex-basis: 0%.", hint: "Grow and shrink are both 1." },
    { kind: "choice", prompt: "The container is wider than its items. Which property shares the extra space?", options: ["flex-grow", "flex-shrink", "flex-basis"], answer: 0, explain: "Positive free space is shared by flex-grow.", hint: "Grow spends spare space." },
    { kind: "choice", prompt: "Three items all have `flex: 1` in a row. How is the space shared?", options: ["Equally", "The first item gets most", "The last item gets nothing"], answer: 0, explain: "With flex: 1 the items share the space equally.", hint: "They all have the same value." },
  ],
  "auto-fit": [
    { kind: "choice", prompt: "A row has room for 4 tracks but only 2 items. With auto-fit, what happens?", options: ["Empty tracks collapse and the items stretch", "The empty tracks stay as holes", "Only 1 track is created"], answer: 0, explain: "auto-fit collapses empty tracks so the existing items stretch into the freed space.", hint: "fit closes the holes." },
    { kind: "choice", prompt: "Which keyword keeps the empty tracks?", options: ["auto-fill", "auto-fit", "minmax"], answer: 0, explain: "auto-fill keeps empty tracks. auto-fit collapses them.", hint: "fill leaves holes." },
    { kind: "choice", prompt: "Which line lets items stretch to fill the row when there are few of them?", options: ["grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));", "grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));", "grid-template-columns: 140px 140px;"], answer: 0, explain: "With auto-fit, empty tracks are collapsed so the items stretch into the freed space.", hint: "Which keyword drops the empty tracks?" },
  ],
  "template-areas": [
    { kind: "choice", prompt: "In `grid-template-areas: \"header header\" \"sidebar main\" \"footer footer\";`, how many rows are there?", options: ["3", "2", "6"], answer: 0, explain: "Each string is one row, and there are three strings.", hint: "Count the quoted strings." },
    { kind: "choice", prompt: "In the string \"header header\", what does repeating the name do?", options: ["Makes the header cell span both columns", "Creates two separate headers", "Causes an error"], answer: 0, explain: "Repeated names make a cell span. \"header header\" puts header in both columns of the first row, so it spans both.", context: "A grid with two columns uses `grid-template-areas: \"header header\" \"sidebar main\" \"footer footer\";` to name its cells.", hint: "The same name across columns joins them." },
    { kind: "choice", prompt: "Which code places `.header` in the area named header?", options: [".header { grid-area: header; }", ".header { grid-template-areas: header; }", ".header { grid-template-columns: header; }"], answer: 0, explain: "An item is placed with grid-area set to one of the area names.", hint: "The item uses a shorter property than the container." },
  ],
  "grid-props": [
    { kind: "choice", prompt: "Which property sets the space between grid tracks?", options: ["grid-gap", "grid-area", "grid-template-rows"], answer: 0, explain: "grid-gap is the space between tracks, for example grid-gap: 16px.", hint: "Think of the gap between cells." },
    { kind: "choice", prompt: "Which code makes three equal columns?", options: ["grid-template-columns: 1fr 1fr 1fr;", "grid-template-rows: 1fr 1fr 1fr;", "grid-area: 1fr 1fr 1fr;"], answer: 0, explain: "grid-template-columns defines the column tracks. Three 1fr values give three equal columns.", hint: "Columns and rows define the tracks." },
    { kind: "choice", prompt: "What does `grid-area: main;` do?", options: ["Places the item by the name main", "Creates a gap called main", "Sets the number of rows"], answer: 0, explain: "grid-area places an item by name or by lines.", hint: "It is set on the item, not the container." },
  ],

  "wa-html5": [
    { kind: "choice", prompt: "Which HTML5 feature lets a page play audio and video?", options: ["Multimedia without external plugins", "Geolocation with permission", "Session storage"], answer: 0, explain: "HTML5 added multimedia, so audio and video play without external plugins.", hint: "Think of the feature group for sound and movies." },
    { kind: "choice", prompt: "Which pair is used for graphics in HTML5?", options: ["<canvas> and SVG", "<nav> and <footer>", "local storage and session storage"], answer: 0, explain: "The graphics features of HTML5 are <canvas> and SVG.", hint: "One of them is a tag you can draw on." },
    { kind: "choice", prompt: "A form needs a field for an email address. Which HTML5 form feature helps?", options: ["The new input type email", "The <article> element", "Geolocation"], answer: 0, explain: "HTML5 added new form input types such as email, date, number and range.", hint: "HTML5 added new input types." }
  ],
  "wa-av": [
    { kind: "choice", prompt: "Which attribute shows an image before a video starts playing?", options: ["poster", "loop", "controls"], answer: 0, explain: "poster is the image before playback, and it is for video only.", hint: "It is like a movie poster." },
    { kind: "choice", prompt: "You want a song to repeat again and again. Which attribute do you add to <audio>?", options: ["loop", "muted", "poster"], answer: 0, explain: "loop repeats the media. It works on both <video> and <audio>.", hint: "Think of going round in a circle." },
    { kind: "choice", prompt: "Which statement about <video> and <audio> is true?", options: ["Both can use src, controls, autoplay, muted and loop", "Only <audio> can use controls", "Both can use width, height and poster"], answer: 0, explain: "src, controls, autoplay, muted and loop are shared. width, height and poster are video only.", hint: "Look for the shared attributes." }
  ],
  "wa-semantic": [
    { kind: "choice", prompt: "Which element is non-semantic?", options: ["<div>", "<nav>", "<article>"], answer: 0, explain: "<div> is a block container. It does not describe its content.", hint: "Which tag name does not say what the content is?" },
    { kind: "choice", prompt: "Where should a page's copyright notice go?", options: ["<footer>", "<nav>", "<header>"], answer: 0, explain: "<footer> holds copyright or contact details.", hint: "It is at the bottom of the page." },
    { kind: "choice", prompt: "You need to color one word inside a sentence. Which container fits?", options: ["<span>", "<section>", "<article>"], answer: 0, explain: "<span> is an inline container, used for grouping and styling.", hint: "You need an inline container." }
  ],
  "wa-genai": [
    { kind: "choice", prompt: "A GenAI tool gives you code for a page. What should you do first?", options: ["Review, test and validate it before using it", "Copy it straight into the project", "Delete your own semantic HTML"], answer: 0, explain: "Generated code must be reviewed, tested and validated before it is used. Do not copy blindly.", hint: "AI code can have mistakes." },
    { kind: "choice", prompt: "Which of these is a GenAI tool?", options: ["GitHub Copilot", "Flexbox", "Tailwind CSS"], answer: 0, explain: "GitHub Copilot is a GenAI tool. Flexbox is a CSS layout and Tailwind CSS is a CSS framework. The notes name ChatGPT, GitHub Copilot, Google Gemini and Cursor.", hint: "It helps you write code inside the editor." },
    { kind: "choice", prompt: "Which is a debugging job GenAI can help with?", options: ["Finding responsive issues and bad CSS", "Granting geolocation permission", "Buying a domain name"], answer: 0, explain: "Debugging help includes syntax, console messages, bad CSS, layout, JavaScript and responsive issues.", hint: "Think of errors in the page code." }
  ],
  "wa-margin": [
    { kind: "choice", prompt: "Which property adds space between the content and the border?", options: ["padding", "margin", "width"], answer: 0, explain: "Padding is inner space, between content and border.", hint: "It is inside the box." },
    { kind: "choice", prompt: "Which CSS centers a block horizontally?", options: ["width: 300px; margin: auto;", "padding: auto;", "margin: 20px; padding: 15px;"], answer: 0, explain: "margin: auto centers a block that has a width, when space is available.", hint: "The block needs a width and leftover space." },
    { kind: "choice", prompt: "A box has margin: 20px and padding: 15px. What is outside its border on each side?", options: ["20px", "15px", "35px"], answer: 0, explain: "Margin sits outside the border, so 20px is outside and 15px is inside.", hint: "Which one is outside the border?" }
  ],
  "wa-span": [
    { kind: "choice", prompt: "What does <span> do to the line?", options: ["It does not start a new line", "It always starts a new line", "It adds a blank line after it"], answer: 0, explain: "<span> is an inline container. It styles part of the text without starting a new line.", hint: "It is inline." },
    { kind: "choice", prompt: "A box has width: 50%. What is it 50% of?", options: ["The containing block's width", "The screen's height", "Its own content width"], answer: 0, explain: "A percentage width is relative to the same dimension of the containing block.", hint: "Look at the parent box." },
    { kind: "choice", prompt: "When does height: 50% work as expected?", options: ["When the containing block has a definite height", "Only on a <span>", "Only when width is also 50%"], answer: 0, explain: "height: 50% needs a containing block with a definite height.", hint: "50% of what height?" }
  ],
  "wa-inherit": [
    { kind: "choice", prompt: "Which property passes from parent to child?", options: ["color", "border", "margin"], answer: 0, explain: "color is inherited. Text styles inherit; box styles do not.", hint: "Is it a text style or a box style?" },
    { kind: "choice", prompt: "A parent has background-color: yellow. What does its child paragraph get?", options: ["It does not inherit the yellow background", "It always gets a yellow background", "It gets a yellow border"], answer: 0, explain: "background-color is non-inherited, so it does not pass down to the child.", hint: "Background is a box style." },
    { kind: "choice", prompt: "Which list has only inherited properties?", options: ["color, font-family, font-size, line-height", "margin, padding, border", "color, padding, border"], answer: 0, explain: "color, font-family, font-size and line-height are the inherited examples.", hint: "Pick the list with only text styles." }
  ],
  "wa-simple": [
    { kind: "choice", prompt: "Which selector selects the element with id header?", options: ["#header", ".header", "header*"], answer: 0, explain: "The ID selector uses #, as in #header.", hint: "IDs use a special symbol." },
    { kind: "choice", prompt: "Which selector selects every element on the page?", options: ["*", "p", ".all"], answer: 0, explain: "* is the universal selector.", hint: "It is the star." },
    { kind: "choice", prompt: "Which rule styles every element with class title?", options: [".title { font-size: 24px; }", "#title { font-size: 24px; }", "title { font-size: 24px; }"], answer: 0, explain: "A class selector starts with a dot, as in .title.", hint: "Classes start with a dot." }
  ],
  "wa-attr": [
    { kind: "choice", prompt: "Which selector matches links whose href starts with https?", options: ["[href^=\"https\"]", "[href~=\"https\"]", "[href]"], answer: 0, explain: "^= means the value starts with the given text.", hint: "Look for the 'starts with' symbol." },
    { kind: "choice", prompt: "What does [type] select?", options: ["Elements that have a type attribute", "Elements whose type is exactly text", "Elements with class type"], answer: 0, explain: "[type] means the attribute is present, whatever its value.", hint: "No value is given." },
    { kind: "choice", prompt: "Which selector matches an element whose class list contains the word active?", options: ["[class~=\"active\"]", "[class^=\"active\"]", "[class]"], answer: 0, explain: "~= means the list contains that word.", hint: "Think of a word inside a list." }
  ],
  "wa-pseudo": [
    { kind: "choice", prompt: "Which one is a pseudo-element?", options: ["::first-letter", ":hover", ":focus"], answer: 0, explain: "A pseudo-element styles a part of an element and uses two colons, like ::first-letter.", hint: "Count the colons." },
    { kind: "choice", prompt: "Which rule turns a button blue when the mouse is over it?", options: ["button:hover { background-color: blue; }", "button::before { background-color: blue; }", "button::first-line { background-color: blue; }"], answer: 0, explain: ":hover is a pseudo-class for a special state.", hint: "Being under the mouse is a state." },
    { kind: "choice", prompt: "How is a pseudo-class written?", options: ["With one colon", "With two colons", "With a dot"], answer: 0, explain: "A pseudo-class defines a state and uses a single colon.", hint: "State is one colon." }
  ],
  "wa-combinators": [
    { kind: "choice", prompt: "Which selector matches only a p that is a direct child of a div?", options: ["div > p", "div p", "div ~ p"], answer: 0, explain: "> is the child combinator. It selects direct children only.", hint: "Only one level down." },
    { kind: "choice", prompt: "Which selector matches the p immediately after an h2?", options: ["h2 + p", "h2 ~ p", "h2 p"], answer: 0, explain: "+ is the adjacent sibling combinator: the next sibling only.", hint: "Just the very next one." },
    { kind: "choice", prompt: "What does div p select?", options: ["Any p inside the div, at any depth", "Only direct child p elements", "The p right after the div"], answer: 0, explain: "A space is the descendant combinator. It matches at any level inside.", hint: "Space means anywhere inside." }
  ],
  "wa-specificity": [
    { kind: "choice", prompt: "A paragraph matches p { color: green; }, .text { color: blue; } and #message { color: red; }. What color is it?", options: ["red", "blue", "green"], answer: 0, explain: "#message is an ID (1-0-0), the highest specificity, so the text is red.", hint: "ID beats class, class beats type.", context: "The paragraph is <p id=\"message\" class=\"text\">. The CSS is: p { color: green; } .text { color: blue; } #message { color: red; }" },
    { kind: "choice", prompt: "Now add p { color: purple !important; }. What color is the text?", options: ["purple", "red", "blue"], answer: 0, explain: "Without it, #message would make the text red. !important raises the purple declaration above the normal colors, so the text is purple.", hint: "One rule has a special flag.", context: "The paragraph is <p id=\"message\" class=\"text\">. The CSS is: p { color: green; } .text { color: blue; } #message { color: red; }" },
    { kind: "choice", prompt: "What is the specificity of .text?", options: ["0-1-0", "1-0-0", "0-0-1"], answer: 0, explain: "A class is medium priority, so .text is 0-1-0.", hint: "The middle number counts classes." }
  ],
  "wa-minmax": [
    { kind: "choice", prompt: "Which property stops a box from becoming wider than 500px?", options: ["max-width: 500px", "min-width: 500px", "width: 500px"], answer: 0, explain: "max-width sets the largest size. It is the ceiling.", hint: "You need a ceiling." },
    { kind: "choice", prompt: "A box has min-height: 100px. What does this mean?", options: ["It is never shorter than 100px", "It is never taller than 100px", "It is always exactly 100px"], answer: 0, explain: "min-height sets the smallest height. It is the floor.", hint: "min is the floor." },
    { kind: "choice", prompt: "Which pair are the floors (smallest sizes)?", options: ["min-width and min-height", "max-width and max-height", "max-width and min-height"], answer: 0, explain: "min-width and min-height set the smallest size an element can have.", hint: "Floor is the low limit." }
  ],
  "wa-overflow": [
    { kind: "choice", prompt: "You want scrollbars only when the content is too big. Which value?", options: ["overflow: auto", "overflow: scroll", "overflow: hidden"], answer: 0, explain: "auto provides scrollbars when necessary.", hint: "Only when needed." },
    { kind: "choice", prompt: "Which value clips the extra content and gives no scrollbar?", options: ["hidden", "visible", "auto"], answer: 0, explain: "hidden clips the extra content and provides no scrollbar.", hint: "The extra part is not seen." },
    { kind: "choice", prompt: "What is the default value of overflow?", options: ["visible", "hidden", "scroll"], answer: 0, explain: "visible is the default. Content may extend outside the element.", hint: "Content can spill out by default." }
  ],
  "wa-boxsizing": [
    { kind: "choice", prompt: "width: 200px, padding: 10px, border: 5px, box-sizing: content-box. What is the total width?", options: ["230px", "200px", "170px"], answer: 0, explain: "content-box adds the extras: 200 + 10 + 10 + 5 + 5 = 230px.", hint: "Add padding and border on both sides." },
    { kind: "choice", prompt: "width: 200px, padding: 10px, border: 5px, box-sizing: border-box. What is the content width?", options: ["170px", "200px", "230px"], answer: 0, explain: "border-box stays 200px total, so content is 200 − 20 − 10 = 170px.", hint: "Subtract the padding and border." },
    { kind: "choice", prompt: "Which value makes the declared width include padding and border?", options: ["border-box", "content-box", "padding-box only"], answer: 0, explain: "border-box includes padding and border. content-box does not.", hint: "The name goes all the way to the border." }
  ],
  "wa-display": [
    { kind: "choice", prompt: "With flex-direction: column, which way is the main axis?", options: ["Vertical, top to bottom", "Horizontal, left to right", "Diagonal"], answer: 0, explain: "column makes the main axis vertical and the cross axis horizontal.", hint: "A column stands up." },
    { kind: "choice", prompt: "After display: flex, which elements become flex items?", options: ["Only the direct children", "Every element inside, at any depth", "Only the first child"], answer: 0, explain: "Only direct children become flex items.", hint: "One level down." },
    { kind: "choice", prompt: "Which value lays items out horizontally but in reverse?", options: ["row-reverse", "column-reverse", "column"], answer: 0, explain: "row and row-reverse are horizontal. column and column-reverse are vertical.", hint: "Rows are horizontal." }
  ],
  "wa-align": [
    { kind: "choice", prompt: "In a row flex container, which property spreads items along the main axis?", options: ["justify-content", "align-items", "flex-wrap"], answer: 0, explain: "justify-content distributes items along the main axis.", hint: "justify is the main axis." },
    { kind: "choice", prompt: "Items should move to the next line when there is no room. Which CSS?", options: ["flex-wrap: wrap;", "flex-wrap: nowrap;", "align-items: stretch;"], answer: 0, explain: "wrap continues on the next line. nowrap keeps one line.", hint: "Think of wrapping text." },
    { kind: "choice", prompt: "Which value belongs to align-items?", options: ["stretch", "space-between", "space-evenly"], answer: 0, explain: "align-items values are stretch, flex-start, flex-end and center.", hint: "The space values belong to justify-content." }
  ],
  "wa-item": [
    { kind: "choice", prompt: "item1 has order: 2 and item2 has order: 1. Which appears first?", options: ["item2", "item1", "They overlap"], answer: 0, explain: "order sets visual order, lowest first, so order: 1 comes before order: 2.", hint: "Lowest number first." },
    { kind: "choice", prompt: "Which property lets one item stay at its size and not shrink?", options: ["flex-shrink: 0", "flex-grow: 0", "order: 0"], answer: 0, explain: "flex-shrink: 0 does not shrink. flex-shrink: 1 can.", hint: "Zero means do not." },
    { kind: "choice", prompt: "One item has flex-grow: 2 and another has flex-grow: 1. What happens to free space?", options: ["The first gets twice the share of the second", "Both get the same share", "The second gets twice the share"], answer: 0, explain: "flex-grow shares extra space; 2 gets twice the share of 1.", hint: "Compare the numbers." }
  ],
  "wa-mtypes": [
    { kind: "choice", prompt: "Which rule styles a page only when it is printed?", options: ["@media print { }", "@media screen { }", "@media speech { }"], answer: 0, explain: "print is for printing or print preview.", hint: "Think of paper." },
    { kind: "choice", prompt: "Which media type is for phones, tablets and computers?", options: ["screen", "print", "speech"], answer: 0, explain: "screen covers phones, tablets and computers.", hint: "Things you look at." },
    { kind: "choice", prompt: "Which media type is for speech synthesizers?", options: ["speech", "all", "screen"], answer: 0, explain: "speech is the media type for speech synthesizers.", hint: "Its name says it." }
  ],
  "wa-mfeatures": [
    { kind: "choice", prompt: "Which query matches when the viewport is 600px wide or less?", options: ["@media (max-width: 600px)", "@media (min-width: 600px)", "@media (min-height: 600px)"], answer: 0, explain: "max-width tests viewport width up to the given value.", hint: "600px is the upper limit." },
    { kind: "choice", prompt: "Which feature checks portrait or landscape?", options: ["orientation", "min-height", "max-width"], answer: 0, explain: "orientation is portrait or landscape.", hint: "Which way is the device held?" },
    { kind: "choice", prompt: "Which feature tests the viewport height?", options: ["min-height", "min-width", "max-width"], answer: 0, explain: "min-height tests viewport height. min-width and max-width test width.", hint: "Height, not width." }
  ],
  "wa-mlogic": [
    { kind: "choice", prompt: "What does @media (max-width: 500px), (orientation: landscape) need to match?", options: ["Either condition to be true", "Both conditions to be true", "Neither condition to be true"], answer: 0, explain: "A comma means any one query may match.", hint: "A comma is any." },
    { kind: "choice", prompt: "Which operator combines conditions that must all be true?", options: ["and", "a comma", "not"], answer: 0, explain: "and combines conditions that must all be true.", hint: "and is all." },
    { kind: "choice", prompt: "Which operator is mainly for older browsers?", options: ["only", "not", "and"], answer: 0, explain: "only restricts the query to compatible media types, mainly for older browsers.", hint: "It limits the query." }
  ],
  "wa-responsive": [
    { kind: "choice", prompt: "In mobile-first design, which kind of query adds the layout for bigger screens?", options: ["min-width queries", "max-width queries only", "print queries"], answer: 0, explain: "Mobile first starts on a small screen and adds layout with min-width queries.", hint: "You build upward from small." },
    { kind: "choice", prompt: "A screen is 900px wide. Which range is it in?", options: ["Tablet", "Mobile", "Desktop"], answer: 0, explain: "Tablet is 768px to 1023px.", hint: "Desktop starts at 1024px." },
    { kind: "choice", prompt: "Which unit is listed as a flexible unit?", options: ["rem", "px", "pt"], answer: 0, explain: "The flexible units are %, rem and vw.", hint: "It is not a fixed pixel size." }
  ],
  "wa-gprops": [
    { kind: "choice", prompt: "Which CSS makes three equal columns?", options: ["grid-template-columns: repeat(3, 1fr);", "grid-template-rows: repeat(3, 1fr);", "gap: 3fr;"], answer: 0, explain: "repeat(3, 1fr) is three equal columns.", hint: "Columns, three times, one share each." },
    { kind: "choice", prompt: "With grid-template-columns: 1fr 2fr, how much free space does the second column get?", options: ["Two of three parts", "One of three parts", "Half"], answer: 0, explain: "The free space is three parts; the second column gets two.", hint: "Add 1 and 2." },
    { kind: "choice", prompt: "Which property spaces the rows and columns of a grid?", options: ["gap", "fr", "repeat()"], answer: 0, explain: "gap spaces the tracks, as in gap: 20px.", hint: "It is the space between." }
  ],
  "wa-gareas": [
    { kind: "choice", prompt: "Which property puts an item into the area named header?", options: ["grid-area: header;", "grid-template-areas: header;", "grid-template-columns: header;"], answer: 0, explain: "grid-area assigns an item to one of the named regions.", hint: "It is set on the item, not the container." },
    { kind: "choice", prompt: "In grid-template-areas, what is each quoted string?", options: ["A row", "A column", "One item"], answer: 0, explain: "Each quoted string is a row.", hint: "Read the strings top to bottom." },
    { kind: "choice", prompt: "With rows \"header header\", \"sidebar main\", \"footer footer\", which area spans both columns?", options: ["footer", "sidebar", "main"], answer: 0, explain: "Header and footer span both columns. Sidebar and main share the middle row.", hint: "Which name is written twice in one row?" }
  ],
  "wa-galign": [
    { kind: "choice", prompt: "Which single property centers an item in its grid area on both axes?", options: ["place-items: center;", "justify-items: center;", "align-items: center;"], answer: 0, explain: "place-items sets both justify-items and align-items.", hint: "One property sets both." },
    { kind: "choice", prompt: "What does minmax(250px, 1fr) mean for a column?", options: ["At least 250px, and it can grow", "At most 250px", "Exactly 250px"], answer: 0, explain: "minmax(250px, 1fr) is at least 250px and can grow.", hint: "min first, max second." },
    { kind: "choice", prompt: "With repeat(auto-fit, minmax(250px, 1fr)), what happens on a narrow screen?", options: ["Fewer columns fit, so cards move to more rows", "Cards get smaller than 250px", "The grid scrolls sideways"], answer: 0, explain: "auto-fit fits as many columns as the width allows, so cards move to more rows.", hint: "Less width, fewer columns." }
  ],
  "wa-gvs": [
    { kind: "choice", prompt: "You are building a navigation bar in one row. Which layout fits best?", options: ["Flexbox", "Grid", "position: fixed"], answer: 0, explain: "Flexbox is one-dimensional and is used for navigation, buttons and menus.", hint: "One direction only." },
    { kind: "choice", prompt: "Which layout is two-dimensional?", options: ["CSS Grid", "Flexbox", "Both are one-dimensional"], answer: 0, explain: "Grid handles rows and columns together.", hint: "Rows and columns at once." },
    { kind: "choice", prompt: "Which property belongs to Grid, not Flexbox?", options: ["grid-template-columns", "flex-direction", "flex-wrap"], answer: 0, explain: "Grid properties include grid-template-columns, grid-template-rows, gap and grid-area.", hint: "Look at the name." }
  ],
  "wa-pvalues": [
    { kind: "choice", prompt: "Which value keeps an element in normal flow so top and left do not move it?", options: ["static", "relative", "absolute"], answer: 0, explain: "static is normal flow. top, right, bottom and left do not move it.", hint: "It does not move." },
    { kind: "choice", prompt: "A header should act normally, then stick while scrolling past a point. Which value?", options: ["sticky", "fixed", "static"], answer: 0, explain: "sticky is relative until a scroll threshold, then stuck in its scroll container.", hint: "It sticks after a point." },
    { kind: "choice", prompt: "Which value moves an element from its normal place but keeps its original space?", options: ["relative", "absolute", "fixed"], answer: 0, explain: "relative offsets from the normal place and the original space stays.", hint: "Relative to where it was." }
  ],
  "wa-pfixed": [
    { kind: "choice", prompt: "Which value fits a floating button that stays on screen while scrolling?", options: ["position: fixed", "position: absolute", "position: static"], answer: 0, explain: "Fixed is generally relative to the viewport and stays there while scrolling.", hint: "It sticks to the screen." },
    { kind: "choice", prompt: "You want a badge placed inside a card. What do you give the card?", options: ["position: relative", "position: fixed", "position: static"], answer: 0, explain: "Give the parent position: relative so the absolute child uses that parent.", hint: "The parent must be positioned." },
    { kind: "choice", prompt: "Which is true about fixed and absolute?", options: ["Both are removed from normal flow", "Both stay in normal flow", "Only fixed is removed from normal flow"], answer: 0, explain: "Both fixed and absolute are removed from normal flow.", hint: "Neither keeps its space." }
  ],
  "wa-utility": [
    { kind: "choice", prompt: "Which Tailwind class gives an element padding?", options: ["p-4", "m-4", "rounded"], answer: 0, explain: "p-4 is padding. m-4 is margin.", hint: "p for padding." },
    { kind: "choice", prompt: "Which class makes white text?", options: ["text-white", "bg-blue-500", "text-center"], answer: 0, explain: "text-white is white text. bg-blue-500 is a blue background.", hint: "It starts with text-." },
    { kind: "choice", prompt: "What kind of framework is Tailwind CSS?", options: ["Utility-first", "Semantic-first", "A JavaScript framework"], answer: 0, explain: "Tailwind is a utility-first CSS framework with predefined utility classes.", hint: "Each class does one job." }
  ],
  "wa-prefixes": [
    { kind: "choice", prompt: "From which width does md:text-lg apply?", options: ["768px and above", "640px and above", "1024px and above"], answer: 0, explain: "md is 768px, and a prefix applies at that width and above.", hint: "md is the tablet size." },
    { kind: "choice", prompt: "Which classes make a column on small screens and a row from md upward?", options: ["flex flex-col md:flex-row", "flex flex-row md:flex-col", "md:flex flex-col"], answer: 0, explain: "flex flex-col is the default column; md:flex-row makes it a row from md upward.", hint: "No prefix is the default." },
    { kind: "choice", prompt: "Which prefix starts at 1024px?", options: ["lg", "xl", "sm"], answer: 0, explain: "lg is 1024px. xl is 1280px and sm is 640px.", hint: "Between md and xl." }
  ],
};
