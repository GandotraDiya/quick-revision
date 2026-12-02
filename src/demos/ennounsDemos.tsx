import { board, ScenePlayer, type BBox, type Beat, type Board } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Nouns, Pronouns and Word Functions, told as five short scenes with the English cast. The detective steps
 * are questions the characters ask; the board animates the answer (words fly into boxes, wrong pronouns
 * wobble and get swapped, arrows run from a pronoun back to its noun). All examples, answers and reasons
 * come from the question bank (F1–F5, A1–A3) and the topic notes.
 * ---------------------------------------------------------------------------------------------- */

/* ----------------------------------------------------------------- 1. Types of nouns — the match poster */

const NOUN_BOXES: BBox[] = [
  { id: "common", label: "Common", tone: 1 },
  { id: "proper", label: "Proper", tone: 2 },
  { id: "collective", label: "Collective", tone: 3 },
  { id: "abstract", label: "Abstract", tone: 4 },
];
const POSTER = "The team from Chennai showed great courage in the match.";
const NOUN_OF: Record<string, string> = { team: "collective", Chennai: "proper", courage: "abstract", match: "common" };

function poster(done: string[], glow?: string, build = false): Board {
  const marks: Record<string, { box?: string; glow?: boolean }> = {};
  for (const w of done) marks[w] = { box: NOUN_OF[w] };
  if (glow) marks[glow] = { glow: true };
  return board(POSTER, { label: "Match poster (F2)", boxes: NOUN_BOXES, marks, build });
}

const TYPES_SCRIPT: Beat[] = [
  { say: "priya", mood: "happy", text: "Ravi, look at our match poster: “The team from Chennai showed great courage in the match.”", board: poster([], undefined, true) },
  { say: "ravi", text: "Ms. Rao wants every noun in the right box. A noun is a naming word for a person, place, thing or idea." },
  { say: "rao", text: "Be detectives! Ask: Can you see or touch it? Is it a group taken as one unit? Is it the special name of one particular person, place or thing?" },
  {
    ask: "ravi",
    text: "Let’s start. Is “team” a common noun or a collective noun?",
    options: ["Collective noun", "Common noun"],
    answer: 0,
    why: "A team is a group of players taken as one unit, so it is a collective noun.",
    yes: "Yes! A team is a group of players taken as one unit — into the Collective box it goes.",
    board: poster([], "team"),
    then: poster(["team"]),
  },
  {
    ask: "priya",
    text: "Chennai starts with a capital C. Which box is it?",
    options: ["Proper: the special name of one particular city", "Common: a general name for any city", "Collective: a group"],
    answer: 0,
    why: "Chennai is the special name of one particular city, so it is a proper noun and begins with a capital letter.",
    board: poster(["team"], "Chennai"),
    then: poster(["team", "Chennai"]),
  },
  {
    ask: "ravi",
    text: "Courage next. Can you see or touch courage?",
    options: ["No — it is a quality", "Yes — you can touch it"],
    answer: 0,
    why: "Courage is a quality. You cannot see or touch it, so it is an abstract noun.",
    board: poster(["team", "Chennai"], "courage"),
    then: poster(["team", "Chennai", "courage"]),
  },
  {
    ask: "priya",
    text: "And “match”? It is not a group, and it has no capital letter…",
    options: ["Common: a general name for any game", "Proper: a special name", "Abstract: an idea"],
    answer: 0,
    why: "match is a general name for any game, so it has no capital letter: it is a common noun.",
    board: poster(["team", "Chennai", "courage"], "match"),
    then: poster(["team", "Chennai", "courage", "match"]),
  },
  {
    say: "rao",
    mood: "happy",
    text: "Lovely poster! Two words from my list to finish: committee and honesty.",
    board: board("committee · honesty", {
      label: "Ms. Rao’s list",
      marks: { committee: { glow: true } },
      boxes: NOUN_BOXES.map((b) => ({ ...b, items: Object.keys(NOUN_OF).filter((w) => NOUN_OF[w] === b.id) })),
    }),
  },
  {
    ask: "rao",
    text: "Is “committee” a collective noun or an abstract noun?",
    options: ["Collective noun", "Abstract noun", "Proper noun"],
    answer: 0,
    why: "A committee is a group of people taken as one unit, so it is a collective noun.",
    then: board("committee · honesty", {
      label: "Ms. Rao’s list",
      marks: { committee: { box: "collective" }, honesty: { glow: true } },
      boxes: NOUN_BOXES.map((b) => ({ ...b, items: Object.keys(NOUN_OF).filter((w) => NOUN_OF[w] === b.id) })),
    }),
  },
  {
    ask: "rao",
    text: "And “honesty”?",
    options: ["Abstract noun", "Common noun", "Collective noun"],
    answer: 0,
    why: "Honesty is a quality. You cannot see or touch it, so it is an abstract noun.",
    then: board("committee · honesty", {
      label: "Ms. Rao’s list",
      marks: { committee: { box: "collective" }, honesty: { box: "abstract" } },
      boxes: NOUN_BOXES.map((b) => ({ ...b, items: Object.keys(NOUN_OF).filter((w) => NOUN_OF[w] === b.id) })),
    }),
  },
];

export function NounTypesDemo() {
  return (
    <ScenePlayer
      voice
      topicId="ennouns"
      conceptId="en-nn-types"
      title="Priya and Ravi’s match poster"
      place="noticeboard"
      time="4:30 pm"
      cast={["priya", "ravi", "rao"]}
      script={TYPES_SCRIPT}
      end={{ who: "priya", great: "Poster done — every noun found its box!", keep: "Every noun has a box now. Try the three detective questions again in the practice." }}
      challenges={[
        { kind: "choice", prompt: "Which noun always begins with a capital letter?", options: ["Proper noun", "Common noun", "Abstract noun"], answer: 0, explain: "A proper noun is the special name of one particular person, place or thing: Hyderabad, Priya, Monday." },
        { kind: "choice", prompt: "committee is a…", options: ["Collective noun", "Abstract noun", "Proper noun"], answer: 0, explain: "A collective noun names a group taken as one unit: team, class, committee." },
        { kind: "choice", prompt: "Which is an abstract noun?", options: ["knowledge", "book", "city"], answer: 0, explain: "knowledge is an idea we cannot touch." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Pronouns — waiting at the bus stop */

const PRONOUN_BOXES: BBox[] = [
  { id: "personal", label: "Personal", tone: 1 },
  { id: "possessive", label: "Possessive", tone: 2 },
  { id: "reflexive", label: "Reflexive", tone: 3 },
  { id: "demonstrative", label: "Demonstrative", tone: 4 },
];
const LATE = "Ravi is late because Ravi missed the bus.";
const pb = (items: Partial<Record<string, string[]>>) => PRONOUN_BOXES.map((b) => ({ ...b, items: items[b.id] ?? [] }));

const PRONOUNS_SCRIPT: Beat[] = [
  { say: "priya", mood: "confused", text: "Where is Ravi? I typed: “Ravi is late because Ravi missed the bus.”", board: board(LATE, { label: "Priya’s message", build: true }) },
  {
    ask: "kiran",
    text: "That sounds odd. Which word is said twice?",
    options: ["Ravi", "late", "bus"],
    answer: 0,
    why: "The noun Ravi is used twice, so the second one can be replaced.",
    then: board(LATE, { label: "Priya’s message", marks: { Ravi: { glow: true }, "Ravi#2": { glow: true } } }),
  },
  {
    ask: "priya",
    text: "So which word should replace the second “Ravi”?",
    options: ["he", "him", "his"],
    answer: 0,
    why: "Ravi is the one who missed the bus (the doer), so we use he.",
    then: board("Ravi is late because he missed the bus.", { label: "Priya’s message", marks: { he: { was: "Ravi", tone: 1 } }, arrows: [["he", "Ravi"]] }),
  },
  { say: "kiran", text: "That’s a pronoun: a word used in place of a noun, so that we do not repeat the noun again and again." },
  { say: "ravi", mood: "happy", text: "Made it! Ms. Rao gave me four pronoun examples to sort. Help me?", board: board("She writes neatly.", { label: "Example 1", boxes: pb({}), marks: { She: { glow: true } } }) },
  {
    ask: "ravi",
    text: "“She writes neatly.” She stands for a person. Which type is it?",
    options: ["Personal", "Possessive", "Reflexive", "Demonstrative"],
    answer: 0,
    why: "She is a personal pronoun, like I, you, he, she, they.",
    then: board("She writes neatly.", { label: "Example 1", boxes: pb({}), marks: { She: { box: "personal" } } }),
  },
  {
    ask: "kiran",
    text: "“This pen is mine.” What does mine show?",
    options: ["Who owns the pen", "A person doing something", "Something we point at"],
    answer: 0,
    why: "mine tells us who owns the pen, so it is a possessive pronoun, like mine, yours, hers, theirs.",
    board: board("This pen is mine.", { label: "Example 2", boxes: pb({ personal: ["She"] }), marks: { mine: { glow: true } } }),
    then: board("This pen is mine.", { label: "Example 2", boxes: pb({ personal: ["She"] }), marks: { mine: { box: "possessive" } } }),
  },
  {
    ask: "priya",
    text: "“He hurt himself.” Look at himself. Which type?",
    options: ["Reflexive", "Possessive", "Personal"],
    answer: 0,
    why: "himself ends in -self: the doer and the receiver are the same person, so it is a reflexive pronoun, like myself, herself, themselves.",
    board: board("He hurt himself.", { label: "Example 3", boxes: pb({ personal: ["She"], possessive: ["mine"] }), marks: { himself: { glow: true } } }),
    then: board("He hurt himself.", { label: "Example 3", boxes: pb({ personal: ["She"], possessive: ["mine"] }), marks: { himself: { box: "reflexive" } }, arrows: [["himself", "He"]] }),
  },
  {
    ask: "ravi",
    text: "Last one: “This is my laptop.” Which word points at something?",
    options: ["This", "my", "laptop"],
    answer: 0,
    why: "This points at the laptop, so it is a demonstrative pronoun, like this, that, these, those.",
    board: board("This is my laptop.", { label: "Example 4", boxes: pb({ personal: ["She"], possessive: ["mine"], reflexive: ["himself"] }) }),
    then: board("This is my laptop.", { label: "Example 4", boxes: pb({ personal: ["She"], possessive: ["mine"], reflexive: ["himself"] }), marks: { This: { box: "demonstrative" } }, prop: "bus" }),
  },
];

export function PronounsDemo() {
  return (
    <ScenePlayer
      voice
      topicId="ennouns"
      conceptId="en-nn-pronouns"
      title="Late for the bus"
      place="busstop"
      time="8:40 am"
      cast={["priya", "kiran", "ravi"]}
      script={PRONOUNS_SCRIPT}
      end={{ who: "kiran", great: "The bus is here — and so are all four pronoun types!", keep: "The bus is here! Look at the four types once more in the practice." }}
      challenges={[
        { kind: "choice", prompt: "“He hurt himself.” himself is a…", options: ["Reflexive pronoun", "Personal pronoun", "Demonstrative pronoun"], answer: 0, explain: "myself, herself, themselves, himself are reflexive pronouns." },
        { kind: "choice", prompt: "Which is a demonstrative pronoun?", options: ["these", "yours", "she"], answer: 0, explain: "this, that, these, those are demonstrative pronouns." },
        { kind: "choice", prompt: "Why do we use pronouns?", options: ["So that we do not repeat the noun again and again", "To show the action"], answer: 0, explain: "A pronoun is used in place of a noun so that we do not repeat it." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Word function — the light in the lab */

const JOB_BOXES: BBox[] = [
  { id: "noun", label: "Noun", tone: 1 },
  { id: "verb", label: "Verb", tone: 2 },
  { id: "adjective", label: "Adjective", tone: 3 },
];
const jb = (items: Partial<Record<string, string[]>>) => JOB_BOXES.map((b) => ({ ...b, items: items[b.id] ?? [] }));
const L1 = "The light in the lab is too dim.";
const L2 = "Please light the lamp before the guests arrive.";
const L3 = "She carried a light bag to college.";
const REC = "The team will record the meeting, and the record will be shared with everyone.";

const FUNCTION_SCRIPT: Beat[] = [
  { say: "rao", text: "It’s so dark in here. “The light in the lab is too dim.”", board: board(L1, { label: "Sentence (i)", boxes: jb({}), build: true, marks: { light: { glow: true } }, prop: "dim" }) },
  {
    ask: "rao",
    text: "Look just before light: the article The. So what job does light do here?",
    options: ["Noun", "Verb", "Adjective"],
    answer: 0,
    why: "light names a thing and comes after the article the; it is the subject of the sentence, so it is a noun.",
    explainer: "meera",
    then: board(L1, { label: "Sentence (i)", boxes: jb({}), marks: { light: { box: "noun" }, The: { clue: true } }, arrows: [["The", "light"]] }),
  },
  { say: "meera", text: "Ms. Rao, “Please light the lamp before the guests arrive.”", board: board(L2, { label: "Sentence (ii)", boxes: jb({ noun: ["light"] }), marks: { light: { glow: true } } }) },
  {
    ask: "rao",
    text: "Meera asked me to do something. In her sentence, light is a…",
    options: ["Noun", "Verb", "Adjective"],
    answer: 1,
    why: "light shows the action of the sentence (to switch on or set fire to the lamp), so it is a verb.",
    explainer: "arjun",
    then: board(L2, { label: "Sentence (ii)", boxes: jb({ noun: ["light"] }), marks: { light: { box: "verb" }, Please: { clue: true } }, arrows: [["Please", "light"]], prop: "lit" }),
  },
  { say: "rao", mood: "happy", text: "There — lamp on, lab bright!" },
  { say: "arjun", text: "My turn: “She carried a light bag to college.”", board: board(L3, { label: "Sentence (iii)", boxes: jb({ noun: ["light"], verb: ["light"] }), marks: { light: { glow: true } }, prop: "lit" }) },
  {
    ask: "arjun",
    text: "A noun comes right after light: bag. Is light a noun, a verb or an adjective here?",
    options: ["Noun", "Verb", "Adjective"],
    answer: 2,
    why: "light describes the noun bag and means “not heavy”, so it is an adjective.",
    then: board(L3, { label: "Sentence (iii)", boxes: jb({ noun: ["light"], verb: ["light"] }), marks: { light: { box: "adjective" }, bag: { clue: true } }, arrows: [["bag", "light"]], prop: "lit", act: { who: "meera", item: "bag" } }),
  },
  { say: "rao", text: "Now the word record: “The team will record the meeting, and the record will be shared with everyone.”", board: board(REC, { label: "F4", boxes: jb({}), marks: { record: { glow: true }, "record#2": { glow: true } }, prop: "lit" }) },
  {
    ask: "meera",
    text: "The first record comes after will. What is it?",
    options: ["Verb", "Noun"],
    answer: 0,
    why: "It shows the action and comes after the helping verb will, so it is a verb.",
    then: board(REC, { label: "F4", boxes: jb({}), marks: { record: { box: "verb" }, will: { clue: true }, "record#2": { glow: true } }, arrows: [["will", "record"]], prop: "lit" }),
  },
  {
    ask: "arjun",
    text: "And the second record, after the?",
    options: ["Noun", "Verb"],
    answer: 0,
    why: "It names a thing and comes after the article the, so it is a noun.",
    then: board(REC, { label: "F4", boxes: jb({}), marks: { record: { box: "verb" }, "record#2": { box: "noun" }, "the#2": { clue: true } }, arrows: [["the#2", "record#2"]], prop: "lit" }),
  },
  { say: "rao", text: "Tip: a noun usually follows a/an/the/my; a verb usually follows the subject or a helping verb." },
];

export function WordFunctionDemo() {
  return (
    <ScenePlayer
      voice
      topicId="ennouns"
      conceptId="en-nn-function"
      title="Ms. Rao and the light in the lab"
      place="lab"
      startProp="dim"
      time="11:00 am"
      cast={["rao", "meera", "arjun"]}
      script={FUNCTION_SCRIPT}
      end={{ who: "rao", great: "Bright lab, bright students: same word, different jobs!", keep: "Look at the word just before it — then try the practice questions." }}
      challenges={[
        { kind: "choice", prompt: "“The teacher will record our attendance every morning.” record is a…", options: ["Verb", "Noun"], answer: 0, explain: "It comes after the helping verb will and shows the action." },
        { kind: "choice", prompt: "“I keep a record of my daily expenses.” record is a…", options: ["Noun", "Verb"], answer: 0, explain: "It comes after a and names a thing." },
        { kind: "choice", prompt: "A noun usually follows…", options: ["a/an/the/my", "a helping verb"], answer: 0, explain: "A noun usually follows a/an/the/my; a verb usually follows the subject or a helping verb." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Pronoun forms — Arjun's coding club and the worksheet */

const PARA = "Arjun joined a coding club last month. ____ attends every session because the sessions help ____ learn quickly. The club members respect ____ ideas, and ____ often ask him to lead group tasks. Arjun prepared the final presentation all by ____.";
const FILLS = ["He", "him", "his", "they", "himself"];
const POINTS_TO = ["Arjun", "Arjun", "Arjun", "members", "Arjun#2"];
const BOX_WORDS = ["he", "him", "his", "himself", "they"];

/** The A3 paragraph with the first `n` blanks filled. `fresh` animates the newest word and its arrow. */
function para(n: number, fresh: boolean): Board {
  let i = 0;
  const text = PARA.replace(/____/g, () => (i++ < n ? FILLS[i - 1] : "____"));
  const marks: Record<string, { tone?: 1; was?: string; glow?: boolean }> = {};
  FILLS.slice(0, n).forEach((w, k) => (marks[w] = fresh && k === n - 1 ? { tone: 1, was: "____" } : { tone: 1 }));
  if (n < FILLS.length) marks["____"] = { glow: true };
  return board(text, { label: `Kiran’s newsletter draft · Box: ${BOX_WORDS.join(", ")}`, marks, arrows: fresh && n > 0 ? [[FILLS[n - 1], POINTS_TO[n - 1]]] : [] });
}

const blankAsk = (who: "kiran" | "meera", n: number, text: string, why: string): Beat => ({
  ask: who,
  text,
  options: BOX_WORDS.map((w) => (n === 0 && w === "he" ? "He" : w)),
  answer: BOX_WORDS.indexOf(FILLS[n].toLowerCase()),
  why,
  board: para(n, false),
  then: para(n + 1, true),
});

const FORMS_SCRIPT: Beat[] = [
  { say: "arjun", mood: "happy", text: "Kiran is writing about my coding club for the college newsletter!" },
  { say: "kiran", text: "I left five blanks. The box has he, him, his, himself, they — each word is used once. Help me fill them?", board: para(0, false) },
  blankAsk("kiran", 0, "First blank: “____ attends every session…”", "He is the subject of the verb attends, and it refers to Arjun."),
  blankAsk("meera", 1, "“…because the sessions help ____ learn quickly.”", "him is the object after the verb help."),
  blankAsk("kiran", 2, "“The club members respect ____ ideas…”", "his shows that the ideas belong to Arjun."),
  blankAsk("meera", 3, "“…and ____ often ask him to lead group tasks.”", "they is a plural subject referring to the club members."),
  blankAsk("kiran", 4, "Last one: “Arjun prepared the final presentation all by ____.”", "himself is reflexive: Arjun did the work alone, so the doer and the receiver are the same person."),
  { say: "meera", text: "Now Ms. Rao’s worksheet: each sentence has a pronoun error. Let’s fix them!", board: board("[Me and Ravi] completed the lab report.", { label: "A1 (i)", marks: { "Me and Ravi": { bad: true } } }) },
  {
    ask: "meera",
    text: "“Me and Ravi completed the lab report.” The pronoun is part of the subject. How should it begin?",
    options: ["Ravi and I", "Ravi and me", "Myself and Ravi"],
    answer: 0,
    why: "The pronoun is part of the subject, so we use I; politely, we name the other person first.",
    then: board("[Ravi and I] completed the lab report.", { label: "A1 (i)", marks: { "Ravi and I": { was: "Me and Ravi", tone: 4 } } }),
  },
  {
    ask: "kiran",
    text: "“The teacher gave the books to Priya and I.” Look at the word to. Which is right?",
    options: ["Priya and me", "Priya and I", "Priya and myself"],
    answer: 0,
    why: "After the preposition to, we need the object form me.",
    board: board("The teacher gave the books to [Priya and I].", { label: "A1 (ii)", marks: { "Priya and I": { bad: true } } }),
    then: board("The teacher gave the books to [Priya and me].", { label: "A1 (ii)", marks: { "Priya and me": { was: "Priya and I", tone: 4 }, to: { clue: true } }, arrows: [["to", "Priya and me"]] }),
  },
  {
    ask: "meera",
    text: "“The company announced it’s new leave policy.” it’s or its?",
    options: ["its", "it’s", "its’"],
    answer: 0,
    why: "its shows possession; it’s means “it is”.",
    board: board("The company announced it’s new leave policy.", { label: "A1 (iii)", marks: { "it’s": { bad: true } } }),
    then: board("The company announced its new leave policy.", { label: "A1 (iii)", marks: { its: { was: "it’s", tone: 4 } } }),
  },
];

export function PronounFormsDemo() {
  return (
    <ScenePlayer
      voice
      topicId="ennouns"
      conceptId="en-nn-forms"
      title="Arjun’s coding club newsletter"
      place="hostel"
      time="9:00 pm"
      cast={["arjun", "kiran", "meera"]}
      script={FORMS_SCRIPT}
      end={{ who: "arjun", great: "Newsletter ready — every pronoun is doing its job!", keep: "Check each pronoun’s job: subject, object, possessive or reflexive. Then try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Which form goes before the verb?", options: ["Subject form (I, he, they)", "Object form (me, him, them)"], answer: 0, explain: "Subject form before the verb; object form after a verb or preposition." },
        { kind: "choice", prompt: "it’s means…", options: ["it is", "belonging to it"], answer: 0, explain: "its shows possession; it’s means “it is”." },
        { kind: "choice", prompt: "Arjun prepared the presentation all by ___.", options: ["himself", "him", "his"], answer: 0, explain: "himself is reflexive: the doer and receiver are the same person." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Possessives — the library lost and found */

const POSS_BOXES = (adj: string[], pron: string[]): BBox[] => [
  { id: "adj", label: "Possessive adjective (+ noun)", tone: 1, items: adj },
  { id: "pron", label: "Possessive pronoun (stands alone)", tone: 2, items: pron },
];

/** [question board, answered board]: the right word swaps into the blank and flies into its box. */
function lost(text: string, word: string, box: "adj" | "pron", adj: string[], pron: string[], noun?: string): [Board, Board] {
  const ask = board(text, { label: "Lost and found", boxes: POSS_BOXES(adj, pron), marks: { ____: { glow: true } } });
  const done = board(text.replace("____", word), {
    label: "Lost and found",
    boxes: POSS_BOXES(adj, pron),
    marks: { [word]: { was: "____", box }, ...(noun ? { [noun]: { clue: true } } : {}) },
    arrows: noun ? [[noun, word]] : [],
  });
  return [ask, done];
}

const [nb1, nb1d] = lost("This notebook is ____.", "mine", "pron", [], []);
const [nb2, nb2d] = lost("Is this charger ____?", "yours", "pron", [], ["mine"]);
const [nb3, nb3d] = lost("____ project won the first prize.", "Their", "adj", [], ["mine", "yours"], "project");
const [nb4, nb4d] = lost("This is ____ notebook.", "my", "adj", ["Their"], ["mine", "yours"], "notebook");
const [nb5, nb5d] = lost("That car is ____.", "theirs", "pron", ["Their", "my"], ["mine", "yours"]);

const POSS_SCRIPT: Beat[] = [
  { say: "meera", mood: "happy", text: "Lost-and-found time at the library desk! Let’s give everything back to its owner." },
  { say: "priya", text: "The trick: look at the word just after the blank. If a noun follows, use my, your, their. If nothing follows, use mine, yours, theirs.", board: nb1 },
  { ask: "priya", text: "“This notebook is ____.” my or mine?", options: ["my", "mine"], answer: 1, why: "No noun follows the blank, so we use the possessive pronoun mine.", board: nb1, then: nb1d },
  { ask: "ravi", text: "“Is this charger ____?” your or yours?", options: ["your", "yours"], answer: 1, why: "No noun follows the blank, so we use the possessive pronoun yours.", board: nb2, then: nb2d },
  { ask: "meera", text: "A certificate fell out: “____ project won the first prize.” Their or Theirs?", options: ["Their", "Theirs"], answer: 0, why: "The noun project follows, so we use the possessive adjective Their.", board: nb3, then: nb3d },
  { ask: "priya", text: "“This is ____ notebook.” my or mine?", options: ["my", "mine"], answer: 0, why: "The noun notebook follows, so we use the possessive adjective my.", board: nb4, then: nb4d },
  { ask: "ravi", text: "“That car is ____.” their or theirs?", options: ["their", "theirs"], answer: 1, why: "No noun follows, so we use the possessive pronoun theirs.", board: nb5, then: nb5d },
  {
    ask: "meera",
    text: "Someone wrote “This is mine book.” on a tag. Is that right?",
    options: ["No — before a noun we use my: This is my book.", "Yes, it is correct."],
    answer: 0,
    why: "mine stands alone; before a noun we use my. Knowing this difference helps us avoid errors like “This is mine book”.",
    board: board("This is mine book.", { label: "A tag on the desk", marks: { mine: { bad: true } } }),
    then: board("This is my book.", { label: "A tag on the desk", marks: { my: { was: "mine", tone: 1 }, book: { clue: true } }, arrows: [["book", "my"]] }),
  },
];

export function PossessiveDemo() {
  return (
    <ScenePlayer
      voice
      topicId="ennouns"
      conceptId="en-nn-possessive"
      title="The library lost and found"
      place="library"
      time="3:00 pm"
      cast={["meera", "priya", "ravi"]}
      script={POSS_SCRIPT}
      end={{ who: "meera", great: "Everything is back with its owner!", keep: "Remember: a noun after the blank → my, your, their. Nothing after → mine, yours, theirs." }}
      challenges={[
        { kind: "choice", prompt: "Which is wrong?", options: ["This is mine book.", "This book is mine.", "This is my book."], answer: 0, explain: "mine stands alone; before a noun we use my." },
        { kind: "choice", prompt: "A possessive adjective always comes…", options: ["before a noun", "at the end of the sentence"], answer: 0, explain: "my book, their car: the adjective comes before a noun." },
        { kind: "choice", prompt: "That car is ___.", options: ["theirs", "their"], answer: 0, explain: "No noun follows, so the possessive pronoun is used." },
      ]}
    />
  );
}
