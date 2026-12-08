import { PARAGRAPH_MODELS } from "../data/enparagraph";
import type { CastId } from "./enCast";
import { board, fillBlanks, ScenePlayer, type BBox, type Beat, type Board, type BWord, type Tone } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Paragraph and Opinion Writing, told as six short scenes with the English cast: a class debate, a
 * library planning session, a lost-in-thought comparison. The paragraph builds as the characters speak,
 * with the topic sentence, supporting sentences, example and conclusion in different colours and a live
 * word counter. Every choice allows one attempt and explains why. All sentences are quoted from the
 * model paragraphs in the question bank (A1–A7), looked up by their opening words so they always match.
 * ---------------------------------------------------------------------------------------------- */

type ModelKey = keyof typeof PARAGRAPH_MODELS;
const SENTENCES = Object.fromEntries(Object.entries(PARAGRAPH_MODELS).map(([k, text]) => [k, text.split(/(?<=[.!?])\s+/)])) as Record<ModelKey, string[]>;

/** The model sentence that starts with `start` (throws during development if the bank text changes). */
function sen(model: ModelKey, start: string): string {
  const found = SENTENCES[model].find((s) => s.startsWith(start));
  if (!found) throw new Error(`No sentence in ${model} starting “${start}”`);
  return found;
}

/* ----------------------------------------------------------------- the colour-coded paragraph card */

type Role = "topic" | "support" | "example" | "conclusion";
const ROLE_TONE: Record<Role, Tone> = { topic: 1, support: 2, example: 3, conclusion: 4 };
const LEGEND: BBox[] = [
  { id: "topic", label: "Topic sentence / stand", tone: 1 },
  { id: "support", label: "Supporting", tone: 2 },
  { id: "example", label: "Example", tone: 3 },
  { id: "conclusion", label: "Conclusion", tone: 4 },
];
const key = (s: string) => s.replace(/[.,!?;:”"]+$/, "").replace(/^[“"]/, "");
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

/**
 * The paragraph built so far: each sentence in its role colour, the newest rising in. `pending` adds a
 * glowing sentence that is being asked about (no colour yet) or a dashed blank for the next slot.
 */
function para(blocks: [string, Role][], n: number, label: string, pending?: string | "blank", counter = true): Board {
  const done = blocks.slice(0, n);
  const parts = done.map(([s]) => `[${s}]`);
  if (pending && pending !== "blank") parts.push(`[${pending}]`);
  if (pending === "blank") parts.push("____");
  const marks: Record<string, Partial<BWord>> = Object.fromEntries(done.map(([s, r], i) => [key(s), { tone: ROLE_TONE[r], enter: i === n - 1 }]));
  if (pending && pending !== "blank") marks[key(pending)] = { glow: true };
  const count = done.reduce((a, [s]) => a + words(s), 0);
  return board(parts.join(" "), { label: counter ? `${label} · ${count} words` : label, boxes: LEGEND, marks, para: true });
}

/* ----------------------------------------------------------------- 1. Parts of a paragraph — the classroom */

const PARTS = ["Topic sentence — first", "Supporting sentence — middle", "Concluding sentence — last"];
const PART_WHY = ["Topic sentence: the first sentence that states the main idea.", "Supporting sentences: reasons, facts and examples that explain the main idea.", "Concluding sentence: the last sentence that sums up the idea."];
const CLUES = ["It states the main idea in a general way", "It gives a reason, fact or example", "It sums up the idea (often starts with Therefore)"];
const F1: [string, Role][] = [
  ["Exercise is important for students.", "topic"],
  ["It improves concentration; for example, …", "support"],
  ["Therefore, every student should exercise daily.", "conclusion"],
];
const one = (s: string, role: Role | null, label: string) => board(`[${s}]`, { label, boxes: LEGEND, para: true, marks: { [key(s)]: role ? { tone: ROLE_TONE[role], enter: true } : { glow: true } } });

const PARTS_SCRIPT: Beat[] = [
  { say: "rao", text: "A paragraph is a group of sentences about one main idea. Say it, prove it, sum it up.", board: para(F1, 0, "F1 paragraph", F1[0][0]) },
  {
    ask: "ravi",
    text: "“Exercise is important for students.” What is this sentence doing?",
    options: CLUES,
    answer: 0,
    why: "It gives the main idea in one general statement; everything else will explain it.",
  },
  {
    ask: "priya",
    text: "So which part of the paragraph is it, and where does it go?",
    options: PARTS,
    answer: 0,
    why: PART_WHY[0],
    then: para(F1, 1, "F1 paragraph"),
  },
  {
    ask: "rao",
    text: "“It improves concentration; for example, …” What is this sentence doing?",
    options: CLUES,
    answer: 1,
    why: `It gives a reason (concentration) and starts an example. ${PART_WHY[1]}`,
    board: para(F1, 1, "F1 paragraph", F1[1][0]),
    then: para(F1, 2, "F1 paragraph"),
  },
  {
    ask: "ravi",
    text: "“Therefore, every student should exercise daily.” Which part is it, and where does it go?",
    options: PARTS,
    answer: 2,
    why: `Therefore signals the conclusion; it sums up the idea. ${PART_WHY[2]}`,
    board: para(F1, 2, "F1 paragraph", F1[2][0]),
    then: para(F1, 3, "F1 paragraph"),
  },
  { say: "priya", mood: "happy", text: "Now three sentences from the model paragraphs. Same question: what job does each one do?" },
  {
    ask: "priya",
    text: "From the time-management model (A6):",
    options: PARTS,
    answer: 0,
    why: "It names the subject and the main idea: time management is important.",
    board: one(sen("time", "Time management is one"), null, "A6 model"),
    then: one(sen("time", "Time management is one"), "topic", "A6 model"),
  },
  {
    ask: "ravi",
    text: "Also from A6:",
    options: PARTS,
    answer: 1,
    why: "For example introduces an example that supports the main idea.",
    board: one(sen("time", "For example, a student who makes"), null, "A6 model"),
    then: one(sen("time", "For example, a student who makes"), "example", "A6 model"),
  },
  {
    ask: "rao",
    text: "And from the English model (A7):",
    options: PARTS,
    answer: 2,
    why: "Therefore + practical advice sums up the paragraph.",
    board: one(sen("english", "Therefore, students should"), null, "A7 model"),
    then: one(sen("english", "Therefore, students should"), "conclusion", "A7 model"),
  },
];

export function ParagraphPartsDemo() {
  return (
    <ScenePlayer
      topicId="enparagraph"
      conceptId="en-pa-parts"
      title="Say it, prove it, sum it up"
      place="classroom"
      time="10:00 am"
      cast={["rao", "priya", "ravi"]}
      script={PARTS_SCRIPT}
      end={{ who: "priya", great: "Topic first, support in the middle, conclusion last — every sentence in its place!", keep: "Ask what each sentence is doing; that tells you where it goes. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A paragraph is a group of sentences about…", options: ["one main idea", "many different ideas"], answer: 0, explain: "A paragraph is a group of sentences about one main idea." },
        { kind: "choice", prompt: "Supporting sentences give…", options: ["reasons, facts and examples", "only the conclusion"], answer: 0, explain: "Supporting sentences: reasons, facts and examples that explain the main idea." },
        { kind: "choice", prompt: "“Exercise is important for students.” is a…", options: ["Topic sentence", "Concluding sentence"], answer: 0, explain: "It states the main idea." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Linking words — the canteen debate */

const PURPOSES = ["To list points in order", "To give an example", "To show a contrast", "To show a result or conclusion"];
const PURPOSE_TAG = ["list", "example", "contrast", "result"];
type Link = { before: string; sentence: string; word: string; purpose: number; why: string; source: string };
const s2 = (start: string) => sen("smartphones", start);
const LINKS: Link[] = [
  { before: "Phones are useful.", sentence: "However, they can distract students.", word: "However", purpose: 2, why: "Useful, then distracting: the second idea turns against the first.", source: "F2" },
  { before: s2("In my opinion"), sentence: s2("Firstly,"), word: "Firstly", purpose: 0, why: "It gives the first reason for the opinion, so the points are being listed.", source: "A2 model" },
  { before: s2("A student can search"), sentence: s2("Secondly,"), word: "Secondly", purpose: 0, why: "A second reason follows the first one.", source: "A2 model" },
  { before: s2("Secondly,"), sentence: s2("For example, many college"), word: "For example", purpose: 1, why: "Class groups and calendar apps show the point in real life.", source: "A2 model" },
  { before: s2("Learning apps also"), sentence: s2("However, I agree"), word: "However", purpose: 2, why: "After the benefits, the writer turns to the other side.", source: "A2 model" },
  { before: s2("Students can switch off"), sentence: s2("Therefore, I believe"), word: "Therefore", purpose: 3, why: "It draws the conclusion from everything above.", source: "A2 model" },
];
const linkWords = (l: Link) => (l.purpose === 0 ? [l.word, "However", "Therefore", "For example"] : ["Firstly", "For example", "However", "Therefore"]);
const linkText = (l: Link) => `${l.before} ${l.sentence.replace(l.word, "____")}`;
const linkBoard = (l: Link, filled: boolean) =>
  fillBlanks(linkText(l), [l.word], filled ? 1 : 0, { label: l.source, para: true, fresh: filled, tone: ([1, 3, 2, 4] as Tone[])[l.purpose], marks: filled ? { ____: { tag: PURPOSE_TAG[l.purpose] } } : {} });

function linkAsk(who: CastId, l: Link, text: string): Beat {
  const ws = linkWords(l);
  return { ask: who, text, options: ws, answer: ws.indexOf(l.word), why: `${l.why} ${l.word} — ${PURPOSES[l.purpose].toLowerCase()}.`, board: linkBoard(l, false), then: linkBoard(l, true) };
}

const LINKING_SCRIPT: Beat[] = [
  { say: "arjun", text: "Lunch debate: are phones good for students? Kiran, you start.", board: linkBoard(LINKS[0], false) },
  { say: "kiran", text: "“Phones are useful. ____, they can distract students.” Hmm, I need a linking word there." },
  { say: "meera", text: "Linking words connect ideas and sentences so that a paragraph flows smoothly and the reader can follow the writer’s thinking." },
  { ask: "meera", text: "Step 1: how does the second sentence connect to what came before?", options: PURPOSES, answer: 2, why: LINKS[0].why },
  { ask: "kiran", text: "Step 2: which linking word does that job?", options: linkWords(LINKS[0]), answer: linkWords(LINKS[0]).indexOf("However"), why: "However — to show a contrast.", then: linkBoard(LINKS[0], true) },
  { say: "arjun", mood: "happy", text: "Now I’ll read the A2 opinion on smartphones. Fill each missing link!" },
  linkAsk("arjun", LINKS[1], "After the opinion comes the first reason. Which word?"),
  linkAsk("meera", LINKS[2], "And the next reason?"),
  linkAsk("kiran", LINKS[3], "Now a real-life case. Which word?"),
  linkAsk("arjun", LINKS[4], "The writer turns to the other side. Which word?"),
  linkAsk("meera", LINKS[5], "Last: the conclusion. Which word?"),
];

export function LinkingDemo() {
  return (
    <ScenePlayer
      topicId="enparagraph"
      conceptId="en-pa-linking"
      title="The lunch-table phone debate"
      place="canteen"
      time="12:30 pm"
      cast={["arjun", "kiran", "meera"]}
      script={LINKING_SCRIPT}
      end={{ who: "meera", great: "Firstly, Secondly, For example, However, Therefore — the debate flows!", keep: "Name the connection first; the linking word follows. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Linking words make a paragraph…", options: ["flow smoothly", "longer only"], answer: 0, explain: "They connect ideas and sentences so that a paragraph flows smoothly." },
        { kind: "choice", prompt: "“Phones are useful. ___, they can distract students.”", options: ["However", "Therefore", "Firstly"], answer: 0, explain: "However — to show a contrast." },
        { kind: "choice", prompt: "Therefore shows…", options: ["a result or conclusion", "an example"], answer: 0, explain: "Therefore — to show a result or conclusion." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Topic paragraph (A1 plan, A6 build) — the library */

const t6 = (start: string) => sen("time", start);
const OFF = sen("smartphones", "In my opinion");
const A1: [string, Role][] = [
  [sen("exercise", "For example,"), "example"],
  [sen("exercise", "Therefore,"), "conclusion"],
];
const A6: [string, Role][] = [
  [t6("Time management is one"), "topic"],
  [t6("In college,"), "support"],
  [t6("Good time management"), "support"],
  [t6("For example,"), "example"],
  [t6("Time management also improves"), "support"],
  [t6("On the other hand,"), "support"],
  [t6("Therefore,"), "conclusion"],
];

function slotAsk(who: CastId, text: string, blocks: [string, Role][], k: number, wrong: [string, string], why: string, label: string): Beat {
  return { ask: who, text, options: [blocks[k][0], ...wrong], answer: 0, why, board: para(blocks, k, label, "blank"), then: para(blocks, k + 1, label) };
}

const TOPIC_SCRIPT: Beat[] = [
  { say: "meera", text: "We have to write “The Benefits of Physical Exercise for Students” in 150–170 words. Plan before we write?", board: para(A1, 0, "A1 plan", "blank") },
  { say: "rao", text: "Yes. A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion." },
  {
    ask: "arjun",
    text: "Step 1: list three or four points. Which list fits this topic?",
    options: ["Physical health, concentration and stress relief, discipline and teamwork", "Library timings, seats and journals", "Notifications, screen time and social media"],
    answer: 0,
    why: "The topic asks for benefits of exercise, so list its benefits.",
  },
  {
    ask: "meera",
    text: "Step 2: pick a real example from student life for concentration.",
    options: [sen("exercise", "For example,"), sen("library", "For example,"), sen("smartphones", "For example,")],
    answer: 0,
    why: "It shows exercise helping a student study; the others belong to other topics.",
    then: para(A1, 1, "A1 plan", "blank"),
  },
  {
    ask: "rao",
    text: "Step 3: choose the concluding sentence.",
    options: [sen("exercise", "Therefore,"), sen("exercise", "It improves physical"), sen("exercise", "Regular exercise also")],
    answer: 0,
    why: "Therefore … sums up and closes the paragraph. Then count the words (the model has 156).",
    then: para(A1, 2, "A1 plan"),
  },
  { say: "arjun", mood: "happy", text: "Now let’s build the time-management paragraph (A6) slot by slot and watch the word counter.", board: para(A6, 0, "A6 · building", "blank") },
  slotAsk("meera", "Slot 1 — topic sentence (states the main idea):", A6, 0, [t6("For example,"), OFF], "It names the subject and says why it matters. The smartphone sentence is about a different topic.", "A6 · building"),
  slotAsk("arjun", "Slot 2 — why it matters in college:", A6, 1, [t6("Therefore,"), t6("Moreover,")], "Many tasks and no one to remind you: the reason time management matters.", "A6 · building"),
  slotAsk("meera", "Slot 3 — the first benefit:", A6, 2, [t6("On the other hand,"), t6("Simple tools")], "Work on time and less stress: the main benefit.", "A6 · building"),
  slotAsk("rao", "Slot 4 — the example:", A6, 3, [t6("Time management is one"), t6("Therefore,")], "For example + a weekly plan for a big project.", "A6 · building"),
  slotAsk("arjun", "Slot 5 — another benefit:", A6, 4, [t6("In college,"), OFF], "Better quality of work is a further supporting point.", "A6 · building"),
  slotAsk("meera", "Slot 6 — what happens with poor planning:", A6, 5, [t6("Good time management"), t6("For example,")], "On the other hand shows the contrast: missed deadlines and sleepless nights.", "A6 · building"),
  slotAsk("rao", "Slot 7 — the concluding sentence:", A6, 6, [t6("Moreover,"), t6("Time management is one")], "Therefore + advice sums up the paragraph.", "A6 · building"),
  { say: "rao", text: "Topic sentence → reasons and benefits → example → contrast → conclusion. The full model (with two more supporting sentences) has 156 words: inside 150–170." },
];

export function ParagraphBuilderDemo() {
  return (
    <ScenePlayer
      topicId="enparagraph"
      conceptId="en-pa-topic"
      title="Planning a paragraph in the library"
      place="library"
      time="5:00 pm"
      cast={["meera", "arjun", "rao"]}
      script={TOPIC_SCRIPT}
      end={{ who: "arjun", great: "Planned, built and counted — a complete topic paragraph!", keep: "Topic sentence, points with an example, conclusion, then count. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A topic paragraph explains…", options: ["one subject clearly", "two opinions"], answer: 0, explain: "A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion." },
        { kind: "choice", prompt: "What do you do after writing the conclusion?", options: ["Count the words (150–170)", "Add a new topic"], answer: 0, explain: "End with a concluding sentence, then count the words (150–170)." },
        { kind: "choice", prompt: "When a topic paragraph on exercise is marked out of 5, how many marks does “relevant content and benefits” carry?", options: ["2", "1", "3"], answer: 0, explain: "Relevant content and benefits (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Opinion paragraph — the class debate */

const p2 = (start: string) => sen("smartphones", start);
const l3 = (start: string) => sen("lectures", start);
const a5 = (start: string) => sen("attendance", start);
const A2: [string, Role][] = [
  [p2("In my opinion"), "topic"],
  [p2("Firstly,"), "support"],
  [p2("Secondly,"), "support"],
  [p2("For example,"), "example"],
  [p2("However, I agree"), "support"],
  [p2("This problem, though"), "support"],
  [p2("Therefore, I believe"), "conclusion"],
];

/** A whole model paragraph with one sentence lit up (the answer). */
function model(m: ModelKey, label: string, lit?: string, role?: Role): Board {
  const text = SENTENCES[m].map((s) => `[${s}]`).join(" ");
  return board(text, { label, para: true, boxes: LEGEND, marks: lit ? { [key(lit)]: role ? { tone: ROLE_TONE[role], enter: true } : { glow: true } } : {} });
}

const OPINION_SCRIPT: Beat[] = [
  { say: "rao", text: "Debate club! Motion: “Do smartphones improve students’ lives?” Priya speaks for it; Ravi will push back.", board: para(A2, 0, "A2 · Priya’s paragraph", "blank") },
  { say: "priya", text: "An opinion paragraph must state a clear stand, support it with reasons and an example, briefly answer the other side and end with a conclusion." },
  slotAsk("ravi", "Slot 1 — state a clear stand (topic sentence):", A2, 0, [p2("Endless notifications"), l3("Some people believe")], "In my opinion … states the stand. The lecture sentence is a different topic.", "A2 · Priya’s paragraph"),
  slotAsk("priya", "Slot 2 — reason 1:", A2, 1, [p2("Therefore,"), p2("However,")], "Firstly introduces the first reason.", "A2 · Priya’s paragraph"),
  slotAsk("priya", "Slot 3 — reason 2:", A2, 2, [p2("This problem, though"), p2("In my opinion")], "Secondly introduces the second reason.", "A2 · Priya’s paragraph"),
  slotAsk("rao", "Slot 4 — a real example from college life:", A2, 3, [a5("For example,"), p2("Students can switch off")], "Class groups and calendar apps support reason 2. The other example is about attendance.", "A2 · Priya’s paragraph"),
  { say: "ravi", mood: "confused", text: "But phones distract us all the time!" },
  slotAsk("priya", "Slot 5 — mention the other side briefly:", A2, 4, [p2("Firstly,"), p2("Learning apps also")], "However, I agree … admits the other view: stress and distraction.", "A2 · Priya’s paragraph"),
  slotAsk("rao", "Slot 6 — answer the other side:", A2, 5, [p2("Endless notifications"), p2("Secondly,")], "The problem comes from careless use, not the device: this answers the other side.", "A2 · Priya’s paragraph"),
  slotAsk("priya", "Slot 7 — conclusion that restates the opinion:", A2, 6, [p2("A student can search"), p2("However, I agree")], "Therefore, I believe … restates the stand. Marks: a clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1).", "A2 · Priya’s paragraph"),
  { say: "ravi", text: "My turn. Ms. Rao gave me the A3 model: “Can recorded lectures replace live classes?”", board: model("lectures", "A3 model · 154 words") },
  {
    ask: "rao",
    text: "Which sentence states the writer’s stand?",
    options: [l3("Some people believe"), l3("Recorded lectures are certainly"), l3("Colleges should continue")],
    answer: 0,
    why: "… but I disagree: the stand is in the first sentence.",
    then: model("lectures", "A3 model · 154 words", l3("Some people believe"), "topic"),
  },
  { say: "priya", text: "And the A5 model: “Should attendance be compulsory?”", board: model("attendance", "A5 model · 157 words") },
  {
    ask: "ravi",
    text: "Where does the writer mention the other side?",
    options: [a5("However, some people"), a5("For example,"), a5("In class,")],
    answer: 0,
    why: "However, some people argue … introduces the other side.",
    then: model("attendance", "A5 model · 157 words", a5("However, some people"), "support"),
  },
  {
    ask: "priya",
    text: "How does the writer answer it?",
    options: [a5("This is a fair point"), a5("Regular attendance"), a5("Attendance also helps")],
    answer: 0,
    why: "It accepts the point and answers it: allow leave for illness and emergencies.",
    then: model("attendance", "A5 model · 157 words", a5("This is a fair point"), "support"),
  },
];

export function OpinionDemo() {
  return (
    <ScenePlayer
      topicId="enparagraph"
      conceptId="en-pa-opinion"
      title="Debate club"
      place="classroom"
      time="2:00 pm"
      cast={["rao", "priya", "ravi"]}
      script={OPINION_SCRIPT}
      end={{ who: "rao", great: "Clear stand, reasons, example, the other side answered, and a conclusion — motion carried!", keep: "Stand → reasons → example → other side → conclusion. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "An opinion paragraph must first…", options: ["state a clear stand", "list facts only"], answer: 0, explain: "It must state a clear stand." },
        { kind: "choice", prompt: "What do you do with the other side?", options: ["Mention it briefly and answer it", "Ignore it"], answer: 0, explain: "Mention the other side briefly and answer it." },
        { kind: "choice", prompt: "When an opinion paragraph is marked out of 5, a clear opinion carries…", options: ["1 mark", "2 marks"], answer: 0, explain: "A clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Comparison paragraph (A4) — library or home? */

const CMP_BOXES: BBox[] = [
  { id: "lib-s", label: "Library: strength", tone: 1 },
  { id: "lib-c", label: "Library: challenge", tone: 2 },
  { id: "home-s", label: "Home: strength", tone: 3 },
  { id: "home-c", label: "Home: challenge", tone: 4 },
];
const CMP_OPTS = ["Library: strength", "Library: challenge", "Home: strength", "Home: challenge"];
type Point = { text: string; short: string; home: boolean; challenge: boolean; why: string };
const POINTS: Point[] = [
  { text: "A quiet, disciplined atmosphere with reference books, journals and free internet.", short: "quiet, books", home: false, challenge: false, why: "Reference books and journals are in the college library." },
  { text: "Fixed timings and limited seats during exam weeks.", short: "fixed timings", home: false, challenge: true, why: "Timings and seats are library rules." },
  { text: "Comfortable and flexible: study late at night, take short breaks, save travel time.", short: "flexible", home: true, challenge: false, why: "No travel and your own timings: this is home." },
  { text: "Distractions such as television, mobile phones and family conversations.", short: "distractions", home: true, challenge: true, why: "Television and family conversations happen at home." },
  { text: "Rules that do not allow group discussion.", short: "no group talk", home: false, challenge: true, why: "Silence rules belong to the library." },
];
const boxOf = (p: Point) => `${p.home ? "home" : "lib"}-${p.challenge ? "c" : "s"}`;

function pointBoard(i: number, done: boolean): Board {
  const sorted: Record<string, string[]> = {};
  POINTS.slice(0, i).forEach((p) => (sorted[boxOf(p)] = [...(sorted[boxOf(p)] ?? []), p.short]));
  const boxes = CMP_BOXES.map((b) => ({ ...b, items: sorted[b.id] ?? [] }));
  const p = POINTS[i];
  return board(`[${p.text}]`, { label: "A4 · quick comparison table", boxes, para: true, marks: { [key(p.text)]: done ? { box: boxOf(p), tag: CMP_OPTS[CMP_BOXES.findIndex((b) => b.id === boxOf(p))] } : { glow: true } } });
}

const PREF = `${sen("library", "I prefer")} ${sen("library", "However, I use")}`
  .replace("I prefer studying in the library", "[I prefer studying in the library]")
  .replace("because the silent environment helps me concentrate", "[because the silent environment helps me concentrate]");
const prefBoard = (lit: string[]) => board(PREF, { label: "A4 model · the preference", para: true, marks: Object.fromEntries(lit.map((k, i) => [k, { tone: (i === 0 ? 1 : 3) as Tone, enter: i === lit.length - 1 }])) });

const COMPARE_SCRIPT: Beat[] = [
  { say: "kiran", mood: "thinking", text: "Exams are coming. Should I study in the college library or here at home?", board: pointBoard(0, false) },
  { say: "meera", text: "Make a quick table first! A comparison paragraph must cover the strengths and challenges of both options in a balanced way and then give a clear personal preference with reasons." },
  ...POINTS.map((p, i): Beat => ({
    ask: (["priya", "meera", "kiran", "priya", "meera"] as CastId[])[i],
    text: i === 0 ? "Where does this point go in the table?" : "And this one?",
    options: CMP_OPTS,
    answer: CMP_BOXES.findIndex((b) => b.id === boxOf(p)),
    why: `${p.why} ${p.challenge ? "It makes studying harder." : "It makes studying easier."}`,
    ...(i > 0 ? { board: pointBoard(i, false) } : {}),
    then: pointBoard(i, true),
  })),
  { say: "priya", text: "Both sides covered. Now the A4 model’s preference:", board: prefBoard([]) },
  {
    ask: "kiran",
    text: "Does this give a clear personal preference?",
    options: ["Yes: I prefer studying in the library", "No: it only lists facts"],
    answer: 0,
    why: "I prefer … states the choice clearly.",
    then: prefBoard(["I prefer studying in the library"]),
  },
  {
    ask: "meera",
    text: "What is the reason?",
    options: ["The silent environment helps me concentrate", "The library has free internet", "Home is far away"],
    answer: 0,
    why: "because the silent environment helps me concentrate and complete my targets on time. The second sentence adds how home study is still used: balance.",
    then: prefBoard(["I prefer studying in the library", "because the silent environment helps me concentrate"]),
  },
];

export function CompareDemo() {
  return (
    <ScenePlayer
      topicId="enparagraph"
      conceptId="en-pa-compare"
      title="Library or home?"
      place="hostel"
      time="8:00 pm"
      cast={["kiran", "priya", "meera"]}
      script={COMPARE_SCRIPT}
      end={{ who: "kiran", great: "Balanced table, clear choice — library it is (and home for light revision)!", keep: "Strengths and challenges of both, then a clear preference with a reason. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A comparison paragraph covers both options…", options: ["in a balanced way", "only the one you like"], answer: 0, explain: "It must cover the strengths and challenges of both options in a balanced way." },
        { kind: "choice", prompt: "After comparing, you must give…", options: ["a clear personal preference with reasons", "a new topic"], answer: 0, explain: "Then give a clear personal preference with reasons." },
        { kind: "choice", prompt: "Which is a challenge of studying at home?", options: ["Distractions such as television and mobile phones", "Fixed timings"], answer: 0, explain: "Its challenges are distractions such as television, mobile phones and family conversations." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 6. Word limit and marks — exam tips at the notice board */

const BAND_BOXES: BBox[] = [
  { id: "below", label: "Below 150", tone: 3 },
  { id: "inside", label: "Inside 150–170", tone: 4 },
  { id: "above", label: "Above 170", tone: 2 },
];
const LIMIT = ["Below the limit (fewer than 150)", "Inside the limit (150–170)", "Above the limit (more than 170)"];
type Count = { what: string; n: number; source: string };
const COUNTS: Count[] = [
  { what: "The A1 model paragraph on physical exercise", n: 156, source: "A1 (Word count: 156)" },
  { what: "A draft paragraph", n: 148, source: "Word limit" },
  { what: "The A3 model paragraph on recorded lectures", n: 154, source: "A3 (Word count: 154)" },
];
const band = (n: number) => (n < 150 ? 0 : n > 170 ? 2 : 1);

function countBoard(i: number, done: boolean): Board {
  const sorted: Record<string, string[]> = {};
  COUNTS.slice(0, i).forEach((c) => (sorted[BAND_BOXES[band(c.n)].id] = [...(sorted[BAND_BOXES[band(c.n)].id] ?? []), `${c.n}`]));
  const c = COUNTS[i];
  const k = `${c.n} words`;
  return board(`${c.what}: [${k}]`, { label: c.source, boxes: BAND_BOXES.map((b) => ({ ...b, items: sorted[b.id] ?? [] })), marks: { [k]: done ? { box: BAND_BOXES[band(c.n)].id } : { glow: true } } });
}

const MARKS_T = "Topic paragraph: [relevant content (2)], [a suitable example (1)], organisation and coherence (1), grammar, vocabulary and mechanics (1).";
const MARKS_O = "Opinion paragraph: a clear opinion (1), [relevant reasons and examples (2)], organisation and coherence (1), grammar, vocabulary and mechanics (1).";
const MARKS_C = "Comparison paragraph: [comparison of strengths and challenges (2)], a clear personal preference with reasons (1), logical development and examples (1), grammar, vocabulary and mechanics (1).";
const marksBoard = (text: string, label: string, lit: string[]) => board(text, { label, para: true, marks: Object.fromEntries(lit.map((k) => [k, { tone: 4 as Tone, enter: true }])) });

const MARKS_SCRIPT: Beat[] = [
  { say: "rao", text: "Exam tips on the notice board: every paragraph must stay within 150–170 words, and the 5 marks are split by paragraph type.", board: countBoard(0, false) },
  ...COUNTS.map((c, i): Beat => ({
    ask: (["arjun", "meera", "arjun"] as CastId[])[i],
    text: `This paragraph has ${c.n} words. Where is it?`,
    options: LIMIT,
    answer: band(c.n),
    why: `150 ≤ words ≤ 170. ${c.n} is ${["below 150: add a little more detail or an example", "inside the range", "above 170"][band(c.n)]}.`,
    ...(i > 0 ? { board: countBoard(i, false) } : {}),
    then: countBoard(i, true),
  })),
  { say: "meera", text: "Now the marks. What earns the 2-mark part in each type?", board: marksBoard(MARKS_T, "A1, A6, A7", []) },
  { ask: "meera", text: "In a topic paragraph, what carries 2 marks?", options: ["Relevant content", "A suitable example", "Grammar, vocabulary and mechanics"], answer: 0, why: "Relevant content (2).", then: marksBoard(MARKS_T, "A1, A6, A7", ["relevant content (2)"]) },
  { ask: "arjun", text: "How many marks for a suitable example?", options: ["1", "2", "0"], answer: 0, why: "A suitable example (1). Topic: content 2 + example 1 + organisation 1 + grammar 1 = 5.", then: marksBoard(MARKS_T, "A1, A6, A7", ["relevant content (2)", "a suitable example (1)"]) },
  {
    ask: "rao",
    text: "In an opinion paragraph, what carries 2 marks?",
    options: ["Relevant reasons and examples", "A clear opinion", "Organisation and coherence"],
    answer: 0,
    why: "Relevant reasons and examples (2); the clear opinion itself is 1.",
    board: marksBoard(MARKS_O, "A2, A3, A5", []),
    then: marksBoard(MARKS_O, "A2, A3, A5", ["relevant reasons and examples (2)"]),
  },
  {
    ask: "meera",
    text: "In a comparison paragraph, what carries 2 marks?",
    options: ["Comparison of strengths and challenges", "A clear personal preference", "Grammar"],
    answer: 0,
    why: "Comparison of strengths and challenges (2). Content and examples carry 3 of the 5 marks.",
    board: marksBoard(MARKS_C, "A4", []),
    then: marksBoard(MARKS_C, "A4", ["comparison of strengths and challenges (2)"]),
  },
];

export function WordCounterDemo() {
  return (
    <ScenePlayer
      topicId="enparagraph"
      conceptId="en-pa-marks"
      title="Exam tips: words and marks"
      place="noticeboard"
      time="5:30 pm"
      cast={["rao", "arjun", "meera"]}
      script={MARKS_SCRIPT}
      end={{ who: "arjun", great: "Within 150–170 words, and we know where the marks are!", keep: "Check the count (150–170) and where the 2 marks sit. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A paragraph of 148 words is…", options: ["Below the limit", "Inside the limit", "Above the limit"], answer: 0, explain: "The paragraph must stay within 150–170 words." },
        { kind: "choice", prompt: "For a topic paragraph, “a suitable example” earns…", options: ["1 mark", "2 marks"], answer: 0, explain: "Relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)." },
        { kind: "choice", prompt: "In a comparison paragraph, what carries 2 marks?", options: ["Comparison of strengths and challenges", "Grammar"], answer: 0, explain: "Comparison of strengths and challenges (2)." },
      ]}
    />
  );
}
