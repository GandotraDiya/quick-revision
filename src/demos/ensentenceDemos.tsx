import type { CastId } from "./enCast";
import { bk, board, fillBlanks, ScenePlayer, type BBox, type Beat, type Board } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Sentence Formation, told as six short scenes with the English cast. Sentences split into S / V / O
 * blocks, phrase tiles snap into slots, Meera's report cards fall into order, two sentences join with a
 * conjunction, and statements turn into questions in a quiz. Every choice allows one attempt and explains
 * why. Examples, answers and reasons come from F1–F3 and A1–A3.
 * ---------------------------------------------------------------------------------------------- */

/* ----------------------------------------------------------------- 1. Parts of a sentence (SVO) — the classroom */

const PRIYA = "Priya wrote [a report] yesterday.";
const COORD = "[The coordinator] reviews [the report] [every Friday].";
const svo = (text: string, roles: Record<string, string>, label: string, glow?: string, build = false): Board =>
  board(text, { label, build, marks: { ...Object.fromEntries(Object.entries(roles).map(([k, r]) => [k, { role: r, tone: ({ S: 1, V: 2, O: 3 } as Record<string, 1 | 2 | 3>)[r] ?? 4 }])), ...(glow ? { [glow]: { glow: true } } : {}) } });

const SVO_SCRIPT: Beat[] = [
  { say: "priya", text: "My diary line: “Priya wrote a report yesterday.” Ms. Rao says every simple sentence has a doer, an action and often a receiver.", board: svo(PRIYA, {}, "F1", undefined, true) },
  { say: "rao", text: "Subject = the doer, verb = the action, object = the receiver of the action. English normally follows Subject–Verb–Object." },
  {
    ask: "ravi",
    text: "Who or what is the doer? (Subject)",
    options: ["Priya", "wrote", "a report", "yesterday"],
    answer: 0,
    why: "Priya does the action.",
    then: svo(PRIYA, { Priya: "S" }, "F1"),
  },
  {
    ask: "priya",
    text: "What is the action? (Verb)",
    options: ["Priya", "wrote", "a report", "yesterday"],
    answer: 1,
    why: "wrote is the action.",
    then: svo(PRIYA, { Priya: "S", wrote: "V" }, "F1"),
  },
  {
    ask: "ravi",
    text: "Who or what receives the action? (Object)",
    options: ["Priya", "wrote", "a report", "yesterday"],
    answer: 2,
    why: "a report receives the action: Priya wrote what? a report.",
    then: svo(PRIYA, { Priya: "S", wrote: "V", "a report": "O" }, "F1"),
  },
  {
    ask: "rao",
    text: "What is “yesterday”, and where does it go?",
    options: ["A time detail: at the end", "The subject: at the start", "The verb: in the middle"],
    answer: 0,
    why: "Extra details of time or place usually come at the end.",
    then: svo(PRIYA, { Priya: "S", wrote: "V", "a report": "O", yesterday: "time" }, "F1"),
  },
  { say: "ravi", mood: "happy", text: "Another one from the notice: “The coordinator reviews the report every Friday.”", board: svo(COORD, { reviews: "V" }, "F3 (b)") },
  {
    ask: "priya",
    text: "reviews is the verb. Who does the reviewing? (Subject)",
    options: ["The coordinator", "the report", "every Friday"],
    answer: 0,
    why: "The coordinator does the action.",
    then: svo(COORD, { reviews: "V", "The coordinator": "S" }, "F3 (b)"),
  },
  {
    ask: "ravi",
    text: "And the object — reviews what?",
    options: ["the report", "The coordinator", "every Friday"],
    answer: 0,
    why: "the report receives the action; every Friday is a time detail at the end.",
    then: svo(COORD, { reviews: "V", "The coordinator": "S", "the report": "O", "every Friday": "time" }, "F3 (b)"),
  },
  { say: "rao", text: "Now see what happens if we change the order: “A report wrote Priya.”", board: board("[A report] wrote Priya.", { label: "F1 · jumbled", marks: { "A report": { bad: true } } }) },
  {
    ask: "rao",
    text: "Does this sentence make sense?",
    options: ["No: a report cannot write anything", "Yes: it has a subject, verb and object"],
    answer: 0,
    why: "If we change the order (A report wrote Priya), the meaning becomes wrong.",
  },
  {
    ask: "priya",
    text: "Put it back in SVO order.",
    options: ["Priya wrote a report.", "Wrote Priya a report.", "A report Priya wrote."],
    answer: 0,
    why: "Subject (Priya) + verb (wrote) + object (a report). The order of the words carries the meaning in English.",
    then: svo("Priya wrote [a report].", { Priya: "S", wrote: "V", "a report": "O" }, "F1 · fixed", undefined, true),
  },
];

export function SvoDemo() {
  return (
    <ScenePlayer
      topicId="ensentence"
      conceptId="en-se-svo"
      title="Doer, action, receiver"
      place="classroom"
      time="11:00 am"
      cast={["priya", "ravi", "rao"]}
      script={SVO_SCRIPT}
      end={{ who: "priya", great: "Subject, verb, object — and the time detail at the end!", keep: "Doer, action, receiver: in that order. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "The subject is…", options: ["the doer", "the action", "the receiver of the action"], answer: 0, explain: "A subject is the doer; the verb is the action; the object is the receiver." },
        { kind: "choice", prompt: "Where do extra details of time or place usually come?", options: ["At the end", "At the start", "Between subject and verb"], answer: 0, explain: "Extra details of time or place usually come at the end." },
        { kind: "choice", prompt: "Which follows SVO order?", options: ["Priya wrote a report.", "A report wrote Priya.", "Wrote Priya a report."], answer: 0, explain: "Subject (Priya) + verb (wrote) + object (a report)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Types of sentences — the placement cell */

const TYPE_BOXES: BBox[] = [
  { id: "declarative", label: "Declarative", tone: 1 },
  { id: "interrogative", label: "Interrogative", tone: 2 },
  { id: "imperative", label: "Imperative", tone: 3 },
  { id: "exclamatory", label: "Exclamatory", tone: 4 },
];
const TYPE_IDS = ["declarative", "interrogative", "imperative", "exclamatory"];
const TYPE_NAMES = ["Declarative", "Interrogative", "Imperative", "Exclamatory"];
const JOBS = ["Gives information", "Asks something", "Gives an order or request", "Shows strong feeling"];
const MARKS = ["Full stop (.)", "Question mark (?)", "Exclamation mark (!)"];
const MARK_CH = [".", "?", "!"];
const MARK_WHY = ["A statement or a request ends with a full stop.", "A question ends with a question mark.", "Strong feeling ends with an exclamation mark."];
const TYPE_WHY = ["Declarative (statement): gives information and ends with a full stop.", "Interrogative (question): asks something and ends with a question mark.", "Imperative (command/request): gives an order or request.", "Exclamatory: shows strong feeling and ends with an exclamation mark."];
type TypeItem = { text: string; job: number; mark: number; clue: string };
const TYPES: TypeItem[] = [
  { text: "The exam starts at ten", job: 0, mark: 0, clue: "It tells us a fact: when the exam starts." },
  { text: "Have you submitted the form", job: 1, mark: 1, clue: "It starts with the helping verb Have before the subject: it asks something." },
  { text: "Please close the door", job: 2, mark: 0, clue: "Please + an action word: it is a request." },
  { text: "What a wonderful performance", job: 3, mark: 2, clue: "“What a wonderful…” shows strong feeling (admiration)." },
];

function typeBoard(i: number, step: "ask" | "mark" | "done"): Board {
  const t = TYPES[i];
  const sorted = Object.fromEntries(TYPE_IDS.map((id) => [id, TYPES.slice(0, i).filter((x) => TYPE_IDS[x.job] === id).map((x) => x.text.split(" ").slice(0, 3).join(" ") + "…")]));
  const boxes = TYPE_BOXES.map((b) => ({ ...b, items: sorted[b.id] ?? [] }));
  if (step === "done") return board(`[${t.text}${MARK_CH[t.mark]}]`, { label: "F2", boxes, marks: { [t.text]: { box: TYPE_IDS[t.job], tag: TYPE_NAMES[t.job] } } });
  return fillBlanks(`${t.text}____`, [MARK_CH[t.mark]], step === "mark" ? 1 : 0, { label: "F2", boxes, tone: 2 });
}

function typeAsks(i: number, who: [CastId, CastId]): Beat[] {
  const t = TYPES[i];
  return [
    { ask: who[0], text: `“${t.text} ___” What is this sentence doing?`, options: JOBS, answer: t.job, why: t.clue, board: typeBoard(i, "ask") },
    { ask: who[1], text: "Which mark should end it — and so, which type is it?", options: MARKS, answer: t.mark, why: `${MARK_WHY[t.mark]} ${TYPE_WHY[t.job]}`, then: typeBoard(i, "done") },
  ];
}

const TYPES_SCRIPT: Beat[] = [
  { say: "meera", text: "The placement cell notices lost their end marks! Kiran, help me put them back.", board: typeBoard(0, "ask") },
  { say: "rao", text: "Sentences are grouped by purpose: declarative (statement), interrogative (question), imperative (command or request) and exclamatory (strong feeling)." },
  ...typeAsks(0, ["kiran", "meera"]),
  ...typeAsks(1, ["meera", "kiran"]),
  ...typeAsks(2, ["kiran", "rao"]),
  { say: "kiran", mood: "happy", text: "And the note someone wrote after the cultural night…" },
  ...typeAsks(3, ["meera", "kiran"]),
];

export function SentenceTypesDemo() {
  return (
    <ScenePlayer
      topicId="ensentence"
      conceptId="en-se-types"
      title="The notices that lost their end marks"
      place="placement"
      time="11:30 am"
      cast={["meera", "kiran", "rao"]}
      script={TYPES_SCRIPT}
      end={{ who: "meera", great: "Four jobs, four types, four end marks — all back in place!", keep: "Ask what the sentence is doing; the end mark follows. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "“Have you submitted the form?” is…", options: ["Interrogative", "Declarative", "Imperative"], answer: 0, explain: "It asks something and ends with a question mark." },
        { kind: "choice", prompt: "Which type gives an order or request?", options: ["Imperative", "Exclamatory"], answer: 0, explain: "Imperative (command/request): Please close the door." },
        { kind: "choice", prompt: "A declarative sentence ends with…", options: ["a full stop", "a question mark", "an exclamation mark"], answer: 0, explain: "Declarative (statement): gives information and ends with a full stop." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Rearranging phrases (F3) — tiles snap into slots */

const TILES_A = ["completed", "the students", "have", "their assignments"];
const FILL_A = ["The students", "have", "completed", "their assignments"];
const ROLE_A = ["S", "helping verb", "V", "O"];
const TILES_B = ["every Friday", "the coordinator", "the report", "reviews"];
const FILL_B = ["The coordinator", "reviews", "the report", "every Friday"];
const ROLE_B = ["S", "V", "O", "time"];
const SLOTS = "____ ____ ____ ____.";

function tiles(fills: string[], roles: string[], tileSet: string[], n: number, label: string): Board {
  const used = fills.slice(0, n).map((f) => f.toLowerCase());
  const left = tileSet.filter((t) => !used.includes(t.toLowerCase()));
  const marks = Object.fromEntries(roles.slice(0, n).map((r, k) => [bk(k), { role: r }]));
  return fillBlanks(SLOTS, fills, n, { label, fresh: n > 0, marks, boxes: [{ id: "left", label: "Tiles left", tone: 2, items: left }] });
}

function slotAsk(who: CastId, text: string, k: number, fills: string[], roles: string[], tileSet: string[], label: string, why: string): Beat {
  const options = tileSet;
  return { ask: who, text, options, answer: options.findIndex((o) => o.toLowerCase() === fills[k].toLowerCase()), why, then: tiles(fills, roles, tileSet, k + 1, label) };
}

const REARRANGE_SCRIPT: Beat[] = [
  { say: "arjun", text: "Ms. Rao cut two sentences into tiles: “completed / the students / have / their assignments”. Let’s snap them back together!", board: tiles(FILL_A, ROLE_A, TILES_A, 0, "F3 (a)") },
  { say: "meera", text: "Fill the slots in order: Subject, (helping verb), verb, object, and any time phrase at the end." },
  slotAsk("meera", "Slot 1 — Subject: who did it?", 0, FILL_A, ROLE_A, TILES_A, "F3 (a)", "the students did the action, so they come first (with a capital T)."),
  slotAsk("arjun", "Slot 2 — helping verb: what comes right after the subject?", 1, FILL_A, ROLE_A, TILES_A, "F3 (a)", "have is the helping verb; it comes before the main verb."),
  slotAsk("meera", "Slot 3 — main verb: what did they do?", 2, FILL_A, ROLE_A, TILES_A, "F3 (a)", "completed is the main verb."),
  slotAsk("arjun", "Slot 4 — object: completed what?", 3, FILL_A, ROLE_A, TILES_A, "F3 (a)", "their assignments receives the action; add a full stop. Subject + helping verb + main verb + object."),
  { say: "arjun", mood: "happy", text: "Second set: “every Friday / the coordinator / the report / reviews”.", board: tiles(FILL_B, ROLE_B, TILES_B, 0, "F3 (b)") },
  slotAsk("kiran", "Slot 1 — Subject: who does it?", 0, FILL_B, ROLE_B, TILES_B, "F3 (b)", "the coordinator does the action (capital T)."),
  slotAsk("meera", "Slot 2 — verb: what does the coordinator do?", 1, FILL_B, ROLE_B, TILES_B, "F3 (b)", "reviews is the verb."),
  slotAsk("kiran", "Slot 3 — object: reviews what?", 2, FILL_B, ROLE_B, TILES_B, "F3 (b)", "the report receives the action."),
  slotAsk("arjun", "Slot 4 — what is left, and where does it go?", 3, FILL_B, ROLE_B, TILES_B, "F3 (b)", "every Friday is a time phrase, so it goes at the end, followed by a full stop."),
];

export function RearrangeDemo() {
  return (
    <ScenePlayer
      topicId="ensentence"
      conceptId="en-se-rearrange"
      title="Snap the tiles together"
      place="library"
      time="12:30 pm"
      cast={["arjun", "meera", "kiran"]}
      script={REARRANGE_SCRIPT}
      end={{ who: "meera", great: "Both sentences rebuilt — capital letter at the start, full stop at the end!", keep: "Subject, (helping verb), verb, object, time. Try the practice." }}
      challenges={[
        { kind: "choice", context: "Each set of word groups is rearranged into one sentence. (a) completed / the students / have / their assignments (b) every Friday / the coordinator / the report / reviews", prompt: "In (a), which comes right after the subject?", options: ["have (helping verb)", "completed (main verb)"], answer: 0, explain: "Subject + helping verb + main verb + object." },
        { kind: "choice", context: "Each set of word groups is rearranged into one sentence. (a) completed / the students / have / their assignments (b) every Friday / the coordinator / the report / reviews", prompt: "Each rearranged sentence…", options: ["starts with a capital letter and ends with a full stop", "starts with the time phrase"], answer: 0, explain: "Each sentence starts with a capital letter and ends with a full stop." },
        { kind: "choice", context: "Each set of word groups is rearranged into one sentence. (a) completed / the students / have / their assignments (b) every Friday / the coordinator / the report / reviews", prompt: "What is the object in (b)?", options: ["the report", "the coordinator", "every Friday"], answer: 0, explain: "The coordinator (subject) reviews (verb) the report (object)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Ordering sentences into a paragraph (A1) — Meera's story cards */

const CARDS = {
  A: "(A) Finally, she submitted the report a day before the deadline.",
  B: "(B) Meera was asked to prepare a report on campus recycling.",
  C: "(C) Next, she visited the hostels and recorded how much waste they produced.",
  D: "(D) First, she met the facilities manager to collect data.",
  E: "(E) After that, she organised the data into tables and wrote her findings.",
};
const ORDER: (keyof typeof CARDS)[] = ["B", "D", "C", "E", "A"];

/** The paragraph so far: one block per card, the newest highlighted. */
function para(n: number): Board {
  const text = ORDER.slice(0, n).map((k) => `[${CARDS[k].slice(4)}]`).join(" ") || "____";
  const marks = Object.fromEntries(ORDER.slice(0, n).map((k, i) => [CARDS[k].slice(4).replace(/\.$/, ""), { tone: i === n - 1 ? (1 as const) : undefined }]));
  return board(text, { label: "Meera’s recycling report", marks });
}

const ORDER_SCRIPT: Beat[] = [
  { say: "meera", mood: "confused", text: "I dropped my report cards and now they’re jumbled! Five sentences, (A) to (E).", board: para(0) },
  { say: "rao", text: "A paragraph must follow a logical order. The first sentence introduces the situation and has no sequence word; then First → Next → After that → Finally." },
  { ask: "priya", text: "1st: which sentence introduces the person and has no sequence word?", options: Object.values(CARDS), answer: 1, why: "(B) introduces Meera and the task; it has no sequence word.", then: para(1) },
  { ask: "meera", text: "2nd: which sequence word starts the actions?", options: [CARDS.A, CARDS.C, CARDS.D, CARDS.E], answer: 2, why: "First comes first: (D).", then: para(2) },
  { ask: "priya", text: "3rd: after First comes…", options: [CARDS.A, CARDS.C, CARDS.E], answer: 1, why: "First → Next: (C).", then: para(3) },
  { ask: "meera", text: "4th: after Next comes…", options: [CARDS.A, CARDS.E], answer: 1, why: "Next → After that: (E).", then: para(4) },
  { ask: "priya", text: "Last: which sentence ends the paragraph?", options: [CARDS.A, "None — the paragraph is complete"], answer: 0, why: "Finally closes the sequence: (A). Correct order: B → D → C → E → A.", then: para(5) },
  {
    ask: "rao",
    text: "Check: why can’t (D) come before (B)?",
    options: ["she must come after the name Meera is introduced", "(D) is too long", "First must always be last"],
    answer: 0,
    why: "Pronouns come after the name is introduced; otherwise we do not know who she is.",
  },
];

export function ParagraphOrderDemo() {
  return (
    <ScenePlayer
      topicId="ensentence"
      conceptId="en-se-order"
      title="Meera’s jumbled report cards"
      place="library"
      time="4:30 pm"
      cast={["meera", "priya", "rao"]}
      script={ORDER_SCRIPT}
      end={{ who: "meera", great: "My report is back in order: B → D → C → E → A!", keep: "Opener first, then First → Next → After that → Finally. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Which sequence word comes after Next?", options: ["After that", "First", "Finally"], answer: 0, explain: "First → Next → After that → Finally." },
        { kind: "choice", prompt: "The opening sentence…", options: ["introduces the person or topic and has no sequence word", "starts with First"], answer: 0, explain: "Find the opening sentence: it introduces the person or topic and has no sequence word." },
        { kind: "choice", context: "Two of the jumbled sentences: (B) Meera was asked to prepare a report on campus recycling. (D) First, she met the facilities manager to collect data.", prompt: "Why can’t (D) come before (B)?", options: ["she must come after the name Meera is introduced", "(D) is too long"], answer: 0, explain: "(D) uses the pronoun she, and a pronoun comes only after the name (Meera, in B) is introduced." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Combining sentences (A2) — the bus stop */

const LINKS = ["Addition (one more fact)", "Choice (one or the other)", "Result (what happened because of it)", "Reason (why)", "Contrast (unexpected)"];
const JOINERS = ["and", "or", "so", "because", "although"];
const JOIN_WHY = ["And adds.", "Or gives a choice.", "So shows result.", "Because shows reason.", "Although shows contrast."];
const LINK_TAG = ["addition", "choice", "result", "reason", "contrast"];

const pair = (text: string, label = "A2") => board(text, { label });
const joined = (text: string, joiner: string, link: number, label = "A2") => board(text, { label, build: true, marks: { [joiner]: { tone: 2, tag: LINK_TAG[link] } } });

const COMBINE_SCRIPT: Beat[] = [
  { say: "ravi", text: "Phew, made it! Two sentences in my diary: “The bus was late. We reached college on time.”", board: pair("The bus was late. We reached college on time.") },
  { say: "kiran", text: "Join them! And adds, or gives a choice, so shows result, because shows reason and although shows contrast." },
  { ask: "priya", text: "Step 1: how are the two ideas linked?", options: LINKS, answer: 4, why: "Reaching on time is unexpected after a late bus: contrast." },
  { ask: "kiran", text: "Step 2: which joining word shows that link?", options: JOINERS, answer: 4, why: JOIN_WHY[4] },
  {
    ask: "ravi",
    text: "Step 3: pick the best combined sentence (punctuation, no repeated words).",
    options: ["Although the bus was late, we reached college on time.", "Although the bus was late we reached college on time.", "The bus was late, although, we reached college on time."],
    answer: 0,
    why: "although can start the sentence, with a comma after the first part.",
    then: joined("Although the bus was late, we reached college on time.", "Although", 4),
  },
  { say: "priya", mood: "happy", text: "My turn: “Ravi studied hard. He passed with distinction.”", board: pair("Ravi studied hard. He passed with distinction.") },
  { ask: "kiran", text: "Passing is the result of studying hard. Which joining word?", options: JOINERS, answer: 2, why: "Passing is the result of studying hard. So shows result." },
  {
    ask: "priya",
    text: "Where does the comma go?",
    options: ["Ravi studied hard, so he passed with distinction.", "Ravi studied hard so, he passed with distinction.", "So Ravi studied hard he passed with distinction."],
    answer: 0,
    why: "A comma goes before so.",
    then: joined("Ravi studied hard, so he passed with distinction.", "so", 2),
  },
  {
    ask: "ravi",
    text: "“The lab was closed. It was a holiday.” Which joining word?",
    options: JOINERS,
    answer: 3,
    why: "The holiday is the reason the lab was closed. Because shows reason (and needs no comma here).",
    board: pair("The lab was closed. It was a holiday."),
    then: joined("The lab was closed because it was a holiday.", "because", 3),
  },
  {
    ask: "kiran",
    text: "“She can join the dance club. She can join the music club.” Pick the best sentence.",
    options: ["She can join the dance club or the music club.", "She can join the dance club or she can join the music club.", "She can join the dance club, or club music."],
    answer: 0,
    why: "She can pick one of the two clubs (choice). Repeated words (She can join) are removed so the sentence is not wordy.",
    board: pair("She can join the dance club. She can join the music club."),
    then: joined("She can join the dance club or the music club.", "or", 1),
  },
  {
    ask: "priya",
    text: "Last: “Anil writes well. He is a good speaker.”",
    options: ["Anil writes well and is a good speaker.", "Anil writes well and he is a good speaker he.", "Anil and writes well is a good speaker."],
    answer: 0,
    why: "Being a good speaker is one more fact about Anil (addition). The repeated subject (he) is removed.",
    board: pair("Anil writes well. He is a good speaker."),
    then: joined("Anil writes well and is a good speaker.", "and", 0),
  },
];

export function CombineDemo() {
  return (
    <ScenePlayer
      topicId="ensentence"
      conceptId="en-se-combine"
      title="Joining sentences at the bus stop"
      place="busstop"
      time="5:15 pm"
      cast={["ravi", "kiran", "priya"]}
      script={COMBINE_SCRIPT}
      end={{ who: "kiran", great: "Find the link, pick the word, tidy up — smooth sentences every time!", keep: "Find the link first; then the joining word and the comma. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Which conjunction shows a result?", options: ["so", "because", "although"], answer: 0, explain: "so shows result: Ravi studied hard, so he passed with distinction." },
        { kind: "choice", prompt: "Where does the comma go with so?", options: ["Before so", "After so"], answer: 0, explain: "Check punctuation: a comma before so." },
        { kind: "choice", context: "“Anil writes well. He is a good speaker.” is joined into “Anil writes well and is a good speaker.”", prompt: "Why is there no “he” in the joined sentence?", options: ["The repeated subject is removed", "and cannot take he"], answer: 0, explain: "He means Anil, who is already the subject, so the repeated subject is removed and the sentence is not wordy." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 6. Forming questions (A3) — the quiz show */

const Q_BOXES: BBox[] = [
  { id: "move", label: "Move the helping verb", tone: 1 },
  { id: "add", label: "Add do / does / did", tone: 2 },
];
const HELPER_Q = "Is there a helping verb (has, is, can)?";
const qb = (items: Partial<Record<string, string[]>>) => Q_BOXES.map((b) => ({ ...b, items: items[b.id] ?? [] }));

/** Statement card, then the question card: the words rise into their new order and the helper goes into its box. */
const stmt = (text: string, label: string, sorted: Partial<Record<string, string[]>>, glow?: string) => board(text, { label, boxes: qb(sorted), marks: glow ? { [glow]: { glow: true, tag: "main verb" } } : {} });
const quest = (text: string, helper: string, box: "move" | "add", label: string, sorted: Partial<Record<string, string[]>>) => board(text, { label, boxes: qb(sorted), build: true, marks: { [helper]: { box } } });

const QUESTION_SCRIPT: Beat[] = [
  { say: "rao", mood: "happy", text: "Welcome to the quiz show! I read a statement; you turn it into a question.", board: stmt("She has finished the assignment.", "A3 (i) · Yes/No", {}) },
  { say: "arjun", text: "The helping verb comes before the subject. If there is no helping verb, add do (plural/I/you), does (he/she/it) or did (past), and the main verb goes back to its base form." },
  { ask: "kiran", text: `“She has finished the assignment.” ${HELPER_Q}`, options: ["Yes: has", "No: add do/does/did"], answer: 0, why: "has is a helping verb (finished is the main verb).", then: board("She has finished the assignment.", { label: "A3 (i) · Yes/No", boxes: qb({}), marks: { has: { clue: true, tag: "helping verb" } } }) },
  {
    ask: "rao",
    text: "Move it before the subject. Pick the question.",
    options: ["Has she finished the assignment?", "Does she has finished the assignment?", "She has finished the assignment?"],
    answer: 0,
    why: "There is a helping verb (has), so move it before the subject: helping verb + subject + main verb … + question mark.",
    then: quest("Has she finished the assignment?", "Has", "move", "A3 (i) · Yes/No", {}),
  },
  { say: "rao", text: "Round 2: “The students attend the workshop on Monday.”", board: stmt("The students attend the workshop on Monday.", "A3 (ii) · Yes/No", { move: ["Has"] }, "attend") },
  { ask: "arjun", text: "attend is the main verb and there is no helping verb. The students is plural, present tense. Which helper?", options: ["do", "does", "did"], answer: 0, why: "do for plural/I/you." },
  {
    ask: "kiran",
    text: "Pick the question.",
    options: ["Do the students attend the workshop on Monday?", "Does the students attend the workshop on Monday?", "Do the students attends the workshop on Monday?"],
    answer: 0,
    why: "Do + subject + base verb attend.",
    then: quest("Do the students attend the workshop on Monday?", "Do", "add", "A3 (ii) · Yes/No", { move: ["Has"] }),
  },
  { say: "rao", text: "Round 3, a Where question: “Rahul lives in Pune.”", board: stmt("Rahul lives [in Pune].", "A3 (iii) · Where", { move: ["Has"], add: ["Do"] }, "lives") },
  { ask: "kiran", text: "No helping verb, and Rahul is he. Which helper?", options: ["does", "do", "did"], answer: 0, why: "does for he/she/it." },
  {
    ask: "arjun",
    text: "Where replaces in Pune, and lives goes back to its base form. Pick the question.",
    options: ["Where does Rahul live?", "Where does Rahul lives?", "Where Rahul lives?"],
    answer: 0,
    why: "Question word first, then helper + subject + base verb (lives → live after does).",
    then: quest("Where does Rahul live?", "does", "add", "A3 (iii) · Where", { move: ["Has"], add: ["Do"] }),
  },
  {
    ask: "rao",
    text: "Round 4: “The seminar starts at 10 a.m.” Make a When question.",
    options: ["When does the seminar start?", "When does the seminar starts?", "When the seminar starts?"],
    answer: 0,
    why: "starts is the main verb and the seminar is it: When + does + subject + base form start.",
    board: stmt("The seminar starts [at 10 a.m.]", "A3 (iv) · When", { move: ["Has"], add: ["Do", "does"] }, "starts"),
    then: quest("When does the seminar start?", "does", "add", "A3 (iv) · When", { move: ["Has"], add: ["Do", "does"] }),
  },
  { say: "rao", text: "Final round: “They went to the library.”", board: stmt("They went to the library.", "A3 (v) · Yes/No", { move: ["Has"], add: ["Do", "does", "does"] }, "went") },
  { ask: "kiran", text: "went is past tense. Which helper — and what does went become after it?", options: ["did … go", "did … went", "do … went"], answer: 0, why: "did for the past, and the base form after did (went → go)." },
  {
    ask: "arjun",
    text: "Pick the question.",
    options: ["Did they go to the library?", "Did they went to the library?", "Do they went to the library?"],
    answer: 0,
    why: "Did + subject + base verb go + question mark.",
    then: quest("Did they go to the library?", "Did", "add", "A3 (v) · Yes/No", { move: ["Has"], add: ["Do", "does", "does"] }),
  },
];

export function QuestionDemo() {
  return (
    <ScenePlayer
      topicId="ensentence"
      conceptId="en-se-question"
      title="Ms. Rao’s quiz show"
      place="classroom"
      time="3:00 pm"
      cast={["rao", "arjun", "kiran"]}
      script={QUESTION_SCRIPT}
      end={{ who: "rao", great: "Quiz champions! Helping verb first — or add do, does or did.", keep: "Look for the helping verb; if there is none, add do/does/did. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "She has finished the assignment. (Yes/No)", options: ["Has she finished the assignment?", "Does she has finished the assignment?"], answer: 0, explain: "There is a helping verb (has), so move it before the subject." },
        { kind: "choice", prompt: "Which do we use for he/she/it?", options: ["does", "do", "did"], answer: 0, explain: "do (plural/I/you), does (he/she/it) or did (past)." },
        { kind: "choice", prompt: "The seminar starts at 10 a.m. (When)", options: ["When does the seminar start?", "When does the seminar starts?", "When the seminar starts?"], answer: 0, explain: "When + does + subject + base form start." },
      ]}
    />
  );
}
