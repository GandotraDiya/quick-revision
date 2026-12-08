import type { CastId } from "./enCast";
import { bk, board, fillBlanks, ScenePlayer, type BBox, type Beat, type Board } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Determiners and Quantifiers, told as five short scenes with the English cast. The detective steps
 * (find the noun, test it, choose the word) are questions the characters ask; the sentence card acts out
 * the answer (the word slides into the blank and into its box, the noun is circled as the clue).
 * All examples, answers and reasons come from the topic notes and the question bank (F1–F3, A1–A3).
 * ---------------------------------------------------------------------------------------------- */

const withItems = (boxes: BBox[], items: Partial<Record<string, string[]>>) => boxes.map((b) => ({ ...b, items: items[b.id] ?? [] }));

/* ----------------------------------------------------------------- 1. Types of determiners — the classroom */

const TYPE_BOXES: BBox[] = [
  { id: "article", label: "Articles", tone: 1 },
  { id: "demonstrative", label: "Demonstratives", tone: 2 },
  { id: "possessive", label: "Possessives", tone: 3 },
  { id: "quantifier", label: "Quantifiers", tone: 4 },
];
const SHOWS = ["Which one (a, an, the)", "Which one, by pointing (this, that, these, those)", "Whose (my, your, her, their)", "How much / how many (some, many, much, few, every)"];
const TYPE_IDS = ["article", "demonstrative", "possessive", "quantifier"];
const TYPE_NAME = ["an article", "a demonstrative", "a possessive", "a quantifier"];

/** One phrase: the noun is circled, the determiner glows, then flies into its box. */
function phraseAsk(who: CastId, det: string, noun: string, kind: number, sorted: Partial<Record<string, string[]>>): Beat {
  const text = `${det} ${noun}`;
  return {
    ask: who,
    text: `“${text}”: what does ${det} tell us about the ${noun}?`,
    options: SHOWS,
    answer: kind,
    why: `${det} tells us ${SHOWS[kind].split(" (")[0].toLowerCase()}, so it is ${TYPE_NAME[kind]}.`,
    board: board(text, { label: "Example from F1", boxes: withItems(TYPE_BOXES, sorted), marks: { [det]: { glow: true }, [noun]: { clue: true } } }),
    then: board(text, { label: "Example from F1", boxes: withItems(TYPE_BOXES, sorted), marks: { [det]: { box: TYPE_IDS[kind] }, [noun]: { clue: true } }, arrows: [[noun, det]] }),
  };
}

const TYPES_SCRIPT: Beat[] = [
  { say: "rao", text: "Today’s word family: determiners. A determiner is a word placed before a noun to show which one, whose or how much/many.", board: board("an apple", { label: "Example from F1", boxes: TYPE_BOXES, build: true }) },
  { say: "priya", text: "Detective rule: find the noun first, then look at the word just before it." },
  {
    ask: "priya",
    text: "“an apple”: which word is the noun (the naming word)?",
    options: ["apple", "an"],
    answer: 0,
    why: "apple names a thing.",
    then: board("an apple", { label: "Example from F1", boxes: TYPE_BOXES, marks: { apple: { clue: true, tag: "noun" } } }),
  },
  {
    ask: "kiran",
    text: "So which word sits just before the noun?",
    options: ["an", "apple"],
    answer: 0,
    why: "an comes before apple, so an is the determiner.",
    then: board("an apple", { label: "Example from F1", boxes: TYPE_BOXES, marks: { apple: { clue: true }, an: { glow: true } }, arrows: [["apple", "an"]] }),
  },
  {
    ask: "rao",
    text: "What does “an” tell us about the apple?",
    options: SHOWS,
    answer: 0,
    why: "an tells us which one: it is an article (a, an, the).",
    then: board("an apple", { label: "Example from F1", boxes: TYPE_BOXES, marks: { apple: { clue: true }, an: { box: "article" } }, arrows: [["apple", "an"]] }),
  },
  { say: "kiran", mood: "happy", text: "Ms. Rao wrote more phrases on the board. Same rule: noun first, then the word before it!" },
  phraseAsk("kiran", "these", "chairs", 1, { article: ["an"] }),
  phraseAsk("priya", "their", "project", 2, { article: ["an"], demonstrative: ["these"] }),
  phraseAsk("rao", "many", "students", 3, { article: ["an"], demonstrative: ["these"], possessive: ["their"] }),
  phraseAsk("kiran", "some", "water", 3, { article: ["an"], demonstrative: ["these"], possessive: ["their"], quantifier: ["many"] }),
];

export function DeterminerTypesDemo() {
  return (
    <ScenePlayer
      topicId="endeterminers"
      conceptId="en-dt-types"
      title="Ms. Rao’s determiner board"
      place="classroom"
      time="10:00 am"
      cast={["rao", "priya", "kiran"]}
      script={TYPES_SCRIPT}
      end={{ who: "kiran", great: "Noun first, then the word before it — every determiner sorted!", keep: "Remember: find the noun, then the word just before it. Try the practice next." }}
      challenges={[
        { kind: "choice", prompt: "Where is a determiner placed?", options: ["Before a noun", "After a verb"], answer: 0, explain: "A determiner is a word placed before a noun." },
        { kind: "choice", prompt: "“these chairs”: these is a…", options: ["Demonstrative", "Quantifier"], answer: 0, explain: "Demonstratives: this, that, these, those." },
        { kind: "choice", prompt: "Which is a quantifier?", options: ["every", "the", "my"], answer: 0, explain: "Quantifiers: some, many, much, few, every." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Articles — the placement cell */

const ART_BOXES: BBox[] = [
  { id: "a", label: "a", tone: 1 },
  { id: "an", label: "an", tone: 2 },
  { id: "the", label: "the", tone: 3 },
];
const ANY_OR_SPECIFIC = ["Any one thing, mentioned for the first time", "A specific or unique thing"];
const S1 = "Kiran is ____ honest student.";
const S2 = "She bought ____ new laptop last week.";
const S3 = "____ sun rises in the east.";
const S4 = "____ laptop she bought is very fast.";

const ARTICLES_SCRIPT: Beat[] = [
  { say: "meera", text: "I’m filling in Kiran’s reference form for the placement cell: “Kiran is ____ honest student.”", board: fillBlanks(S1, [], 0, { label: "F2 (i)", boxes: ART_BOXES }) },
  { say: "rao", text: "Rule: a/an for any one thing (first mention); the for a specific or unique thing. For a/an, listen to the sound of the next word, not the letter." },
  {
    ask: "kiran",
    text: "Say “honest” aloud. What sound does it begin with?",
    options: ["A vowel sound (the h is silent: “onest”)", "A consonant sound (h)"],
    answer: 0,
    why: "The “h” in honest is silent, so the word begins with a vowel sound.",
    then: fillBlanks(S1, [], 0, { label: "F2 (i)", boxes: ART_BOXES, marks: { honest: { clue: true, tag: "vowel sound" } } }),
  },
  {
    ask: "meera",
    text: "We’re describing Kiran as one honest student. Which article?",
    options: ["an", "a", "the"],
    answer: 0,
    why: "an goes before a vowel sound, and honest begins with a vowel sound (the “h” is silent).",
    then: fillBlanks(S1, ["an"], 1, { label: "F2 (i)", boxes: ART_BOXES, box: ["an"], fresh: true, marks: { honest: { clue: true } }, arrows: [["honest", bk(0)]] }),
  },
  { say: "kiran", mood: "happy", text: "Thanks! Now Meera’s news: “She bought ____ new laptop last week.”", board: fillBlanks(S2, [], 0, { label: "F2 (ii)", boxes: withItems(ART_BOXES, { an: ["an"] }) }) },
  {
    ask: "rao",
    text: "Is the laptop any one laptop (first mention), or a specific / unique one?",
    options: ANY_OR_SPECIFIC,
    answer: 0,
    why: "The laptop is mentioned for the first time, so a or an.",
  },
  {
    ask: "kiran",
    text: "Say “new” aloud. Which article fits?",
    options: ["a", "an", "the"],
    answer: 0,
    why: "new begins with the consonant sound n, and a goes before a consonant sound.",
    then: fillBlanks(S2, ["a"], 1, { label: "F2 (ii)", boxes: withItems(ART_BOXES, { an: ["an"] }), box: ["a"], fresh: true, marks: { new: { clue: true, tag: "consonant sound" } }, arrows: [["new", bk(0)]] }),
  },
  { say: "meera", text: "The poster on the wall says: “____ sun rises in the east.”", board: fillBlanks(S3, [], 0, { label: "F2 (iii)", boxes: withItems(ART_BOXES, { an: ["an"], a: ["a"] }) }) },
  {
    ask: "kiran",
    text: "Is the sun any one sun, or a specific / unique thing?",
    options: ANY_OR_SPECIFIC,
    answer: 1,
    why: "There is only one sun: it is unique.",
  },
  {
    ask: "rao",
    text: "So which article?",
    options: ["The", "A", "An"],
    answer: 0,
    why: "There is only one sun, so we use the.",
    then: fillBlanks(S3, ["The"], 1, { label: "F2 (iii)", boxes: withItems(ART_BOXES, { an: ["an"], a: ["a"] }), box: ["the"], fresh: true, marks: { sun: { clue: true, tag: "only one" } }, arrows: [["sun", bk(0)]] }),
  },
  { say: "kiran", text: "And Meera’s second line: “____ laptop she bought is very fast.”", board: fillBlanks(S4, [], 0, { label: "F2 (iv)", boxes: withItems(ART_BOXES, { an: ["an"], a: ["a"], the: ["The"] }) }) },
  {
    ask: "meera",
    text: "We mean one particular laptop. What tells us which laptop?",
    options: ["The phrase “she bought”", "There is only one laptop in the world"],
    answer: 0,
    why: "The phrase she bought tells us which laptop, so it is a particular one.",
    then: board("____ laptop [she bought] is very fast.", { label: "F2 (iv)", boxes: withItems(ART_BOXES, { an: ["an"], a: ["a"], the: ["The"] }), marks: { "she bought": { clue: true } } }),
  },
  {
    ask: "kiran",
    text: "Choose the article.",
    options: ["The", "A", "An"],
    answer: 0,
    why: "the for a particular thing: the phrase she bought tells us which laptop.",
    then: fillBlanks("____ laptop [she bought] is very fast.", ["The"], 1, { label: "F2 (iv)", boxes: withItems(ART_BOXES, { an: ["an"], a: ["a"], the: ["The"] }), box: ["the"], fresh: true, marks: { "she bought": { clue: true } }, arrows: [["she bought", bk(0)]] }),
  },
];

export function ArticlesDemo() {
  return (
    <ScenePlayer
      topicId="endeterminers"
      conceptId="en-dt-articles"
      title="Kiran’s reference form"
      place="placement"
      time="12:00 pm"
      cast={["meera", "kiran", "rao"]}
      script={ARTICLES_SCRIPT}
      end={{ who: "meera", great: "Form done! Listen for the sound, then ask: any one, or a specific one?", keep: "Two questions decide it: any one or specific? Vowel sound or consonant sound? Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "a/an is used for…", options: ["Any one thing (first mention)", "A specific or unique thing"], answer: 0, explain: "Rule: a/an for any one thing (first mention); the for a specific or unique thing." },
        { kind: "choice", prompt: "Why “an honest student”?", options: ["honest begins with a vowel sound", "honest begins with the letter h"], answer: 0, explain: "The “h” is silent, so the word begins with a vowel sound." },
        { kind: "choice", prompt: "Why “The sun”?", options: ["There is only one sun", "It is mentioned first"], answer: 0, explain: "There is only one sun, so we use the." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. much/many, some/any — the library note */

const MUCH_BOXES: BBox[] = [
  { id: "much", label: "much (uncountable)", tone: 1 },
  { id: "many", label: "many (countable plural)", tone: 2 },
  { id: "some", label: "some (positive)", tone: 3 },
];
const NOTE = "The librarian has not received ____ funding this term, but she has ____ useful information about free online journals.";
const note = (n: number, extra: Partial<Parameters<typeof fillBlanks>[3]> = {}): Board =>
  fillBlanks(NOTE, ["much", "some"], n, { label: "The librarian’s note (F3)", boxes: MUCH_BOXES, box: ["much", "some"], ...extra });

const MUCH_SCRIPT: Beat[] = [
  { say: "meera", text: "Arjun, the librarian left a note on the desk with two blanks. Ms. Rao says we can fill it in.", board: note(0) },
  { say: "rao", text: "much goes with an uncountable noun; many only with countable plural nouns. some is used in positive sentences; any mainly in negative sentences and questions." },
  {
    ask: "arjun",
    text: "First blank. Which noun comes right after it?",
    options: ["funding", "librarian", "term"],
    answer: 0,
    why: "funding follows the blank.",
    then: note(0, { marks: { funding: { clue: true } } }),
  },
  {
    ask: "meera",
    text: "Count test: can you count funding (one, two, three…)?",
    options: ["No: funding is uncountable", "Yes: one funding, two fundings"],
    answer: 0,
    why: "We cannot say “two fundings”: funding is uncountable.",
    then: note(0, { marks: { funding: { clue: true, tag: "uncountable" } } }),
  },
  {
    ask: "rao",
    text: "So: much or many?",
    options: ["much", "many"],
    answer: 0,
    why: "funding is an uncountable noun, so we use much (it is common in negative sentences like this one: has not received). Many is used only with countable plural nouns, such as books.",
    then: note(1, { fresh: true, marks: { funding: { clue: true, tag: "uncountable" } }, arrows: [["funding", bk(0)]] }),
  },
  {
    ask: "arjun",
    text: "Second blank. Read just “…but she has ____ useful information”. Is this part positive, negative or a question?",
    options: ["Positive (she has)", "Negative (she has not)", "A question"],
    answer: 0,
    why: "“she has” is a positive statement.",
    then: note(1, { marks: { "has#2": { clue: true, tag: "positive" } } }),
  },
  {
    ask: "meera",
    text: "Which word fits a positive sentence?",
    options: ["some", "any"],
    answer: 0,
    why: "some is used in positive sentences. Any is used mainly in negative sentences and questions.",
    then: note(2, { fresh: true, marks: { "has#2": { clue: true, tag: "positive" } }, arrows: [["has#2", bk(1)]] }),
  },
  { say: "rao", mood: "happy", text: "Well done. One more for the shelf label: “____ books”.", board: fillBlanks("____ books", [], 0, { label: "F3 answer note", boxes: withItems(MUCH_BOXES, { much: ["much"], some: ["some"] }) }) },
  {
    ask: "rao",
    text: "Count test: can you count books?",
    options: ["Yes: one book, two books (countable plural)", "No: books is uncountable"],
    answer: 0,
    why: "books can be counted, and books is plural.",
    then: fillBlanks("____ books", [], 0, { label: "F3 answer note", boxes: withItems(MUCH_BOXES, { much: ["much"], some: ["some"] }), marks: { books: { clue: true, tag: "countable plural" } } }),
  },
  {
    ask: "arjun",
    text: "Then which word?",
    options: ["many", "much"],
    answer: 0,
    why: "Many is used only with countable plural nouns, such as books.",
    then: fillBlanks("____ books", ["many"], 1, { label: "F3 answer note", boxes: withItems(MUCH_BOXES, { much: ["much"], some: ["some"] }), box: ["many"], fresh: true, marks: { books: { clue: true, tag: "countable plural" } }, arrows: [["books", bk(0)]] }),
  },
];

export function MuchManyDemo() {
  return (
    <ScenePlayer
      topicId="endeterminers"
      conceptId="en-dt-much"
      title="The librarian’s note"
      place="library"
      time="2:00 pm"
      cast={["meera", "arjun", "rao"]}
      script={MUCH_SCRIPT}
      end={{ who: "arjun", great: "Note complete — count the noun, then check the sentence!", keep: "Count test first, then positive or negative. Try the practice questions." }}
      challenges={[
        { kind: "choice", prompt: "many is used only with…", options: ["Countable plural nouns", "Uncountable nouns"], answer: 0, explain: "Many is used only with countable plural nouns, such as books." },
        { kind: "choice", context: "The librarian has not received ____ funding this term, but she has ____ useful information about free online journals.", prompt: "Which word fills the second blank: “she has ___ useful information”?", options: ["some", "any"], answer: 0, explain: "This part is positive (she has), so we use some." },
        { kind: "choice", prompt: "any is used mainly in…", options: ["Negative sentences and questions", "Positive sentences"], answer: 0, explain: "Any is used mainly in negative sentences and questions." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. few / a few / little / a little — the canteen */

const FEW_BOXES: BBox[] = [
  { id: "few", label: "few", tone: 1 },
  { id: "afew", label: "a few", tone: 2 },
  { id: "little", label: "little", tone: 3 },
  { id: "alittle", label: "a little", tone: 4 },
];
const WORDS = ["few", "a few", "little", "a little"];
const FEW_IDS = ["few", "afew", "little", "alittle"];
const MILK = "There is ____ milk left, so [we cannot make tea] for everyone.";
const FRIENDS = "I have ____ friends in this city, so I [never feel lonely].";
const FEW1 = "____ students came, so [the class was cancelled].";
const FEW2 = "____ students came, so [we started the class].";
const TIME = "He has ____ time to rest. [(almost none)]";

/** The answer board for a few/little sentence: the word slides in and goes to its box; the noun and clue are circled. */
function fewDone(text: string, word: number, noun: string, clue: string, label: string, sorted: Partial<Record<string, string[]>>, cap = false): Board {
  const w = WORDS[word];
  return fillBlanks(text, [cap ? w[0].toUpperCase() + w.slice(1) : w], 1, { label, boxes: withItems(FEW_BOXES, sorted), box: [FEW_IDS[word]], fresh: true, marks: { [noun]: { clue: true }, [clue]: { clue: true } }, arrows: [[clue, bk(0)]] });
}
const fewAsk = (text: string, label: string, sorted: Partial<Record<string, string[]>>, marks: Record<string, { clue?: boolean; tag?: string }> = {}) =>
  fillBlanks(text, [], 0, { label, boxes: withItems(FEW_BOXES, sorted), marks });

const FEW_SCRIPT: Beat[] = [
  { say: "ravi", text: "Canteen rush! The tea counter has a sign: “There is ____ milk left, so we cannot make tea for everyone.”", board: fewAsk(MILK, "A1 (i)", {}) },
  { say: "rao", text: "Few and a few go with countable plural nouns; little and a little with uncountable nouns. Without a, the meaning is negative (almost none). With a, it is positive (some, enough)." },
  {
    ask: "priya",
    text: "Step 1: can you count milk (one, two, three…)?",
    options: ["No: milk is uncountable → little / a little", "Yes: milk is countable → few / a few"],
    answer: 0,
    why: "milk cannot be counted, so little or a little.",
    then: fewAsk(MILK, "A1 (i)", {}, { milk: { clue: true, tag: "uncountable" } }),
  },
  {
    ask: "ravi",
    text: "Step 2: read the clue “we cannot make tea”. Is the feeling negative (not enough) or positive (some, enough)?",
    options: ["Negative: almost none, not enough", "Positive: some, enough"],
    answer: 0,
    why: "“cannot make tea” shows a negative sense.",
    then: fewAsk(MILK, "A1 (i)", {}, { milk: { clue: true, tag: "uncountable" }, "we cannot make tea": { clue: true, tag: "negative" } }),
  },
  {
    ask: "rao",
    text: "Step 3: choose the word. (Add a → add hope.)",
    options: WORDS,
    answer: 2,
    why: "milk is uncountable and “cannot make tea” shows a negative sense, so little.",
    then: fewDone(MILK, 2, "milk", "we cannot make tea", "A1 (i)", {}),
  },
  { say: "priya", text: "While we wait, I’m texting my cousin: “I have ____ friends in this city, so I never feel lonely.”", board: fewAsk(FRIENDS, "A1 (ii)", { little: ["little"] }, { friends: { clue: true, tag: "countable" } }) },
  {
    ask: "ravi",
    text: "friends can be counted. Now read the clue “never feel lonely”: negative or positive?",
    options: ["Negative: almost none, not enough", "Positive: some, enough"],
    answer: 1,
    why: "“never feel lonely” shows a positive sense.",
  },
  {
    ask: "priya",
    text: "So which word?",
    options: WORDS,
    answer: 1,
    why: "friends is countable and “never feel lonely” shows a positive sense, so a few.",
    then: fewDone(FRIENDS, 1, "friends", "never feel lonely", "A1 (ii)", { little: ["little"] }),
  },
  { say: "rao", text: "Two club notices on the canteen wall. Same noun, different clue.", board: fewAsk(FEW1, "A1 table", { little: ["little"], afew: ["a few"] }, { students: { clue: true, tag: "countable" } }) },
  {
    ask: "rao",
    text: "“____ students came, so the class was cancelled.”",
    options: WORDS,
    answer: 0,
    why: "students is countable, and “the class was cancelled” is negative: few means almost none came.",
    then: fewDone(FEW1, 0, "students", "the class was cancelled", "A1 table", { little: ["little"], afew: ["a few"] }, true),
  },
  {
    ask: "ravi",
    text: "“____ students came, so we started the class.”",
    options: WORDS,
    answer: 1,
    why: "students is countable, and “we started the class” is positive: a few means some came, enough to start the class.",
    board: fewAsk(FEW2, "A1 table", { little: ["little"], afew: ["a few"], few: ["Few"] }, { students: { clue: true, tag: "countable" } }),
    then: fewDone(FEW2, 1, "students", "we started the class", "A1 table", { little: ["little"], afew: ["a few"], few: ["Few"] }, true),
  },
  {
    ask: "priya",
    text: "Last one, about the canteen manager: “He has ____ time to rest.” (almost none)",
    options: WORDS,
    answer: 2,
    why: "time is uncountable and he has almost none, so little.",
    board: fewAsk(TIME, "A1 table", { little: ["little"], afew: ["a few", "A few"], few: ["Few"] }, { time: { clue: true, tag: "uncountable" } }),
    then: fewDone(TIME, 2, "time", "(almost none)", "A1 table", { little: ["little"], afew: ["a few", "A few"], few: ["Few"] }),
  },
];

export function FewLittleDemo() {
  return (
    <ScenePlayer
      topicId="endeterminers"
      conceptId="en-dt-few"
      title="Lunch rush at the canteen"
      place="canteen"
      time="1:15 pm"
      cast={["ravi", "priya", "rao"]}
      script={FEW_SCRIPT}
      end={{ who: "ravi", great: "Count it, then feel it — and add a to add hope!", keep: "Two questions: can you count it? Does it feel negative or positive? Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "He has ___ time to rest. (almost none)", options: ["little", "a little", "few"], answer: 0, explain: "time is uncountable; almost none → little." },
        { kind: "choice", prompt: "___ students came, so we started the class.", options: ["A few", "Few", "A little"], answer: 0, explain: "students is countable; the class started → positive → a few." },
        { kind: "choice", prompt: "Add ___ sugar.", options: ["a little", "a few"], answer: 0, explain: "sugar is uncountable; some → a little." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Countable vs uncountable — planning the college fest report */

const FEST = "The college fest was a big success. ____ students took part in the events, and ____ department set up a stall. However, there was not ____ time to prepare, so the organisers worked late. Only ____ volunteers were available on the first day, but they finished the work with ____ help from the staff.";
const FEST_FILLS = ["Many", "every", "much", "a few", "a little"];
const FEST_NOUN = ["students", "department", "time", "volunteers", "help"];
const FEST_TYPE = ["countable plural", "singular countable", "uncountable", "countable plural", "uncountable"];
const BOX_LINE = "Box: much, many, a few, a little, every";

function fest(n: number, fresh: boolean, askTag = false): Board {
  const marks: Record<string, { clue?: boolean; tag?: string }> = {};
  for (let k = 0; k < n; k++) marks[FEST_NOUN[k]] = { tag: FEST_TYPE[k] };
  if (fresh && n > 0) marks[FEST_NOUN[n - 1]] = { clue: true, tag: FEST_TYPE[n - 1] };
  if (n < FEST_FILLS.length) marks[FEST_NOUN[n]] = { clue: true, ...(askTag ? { tag: FEST_TYPE[n] } : {}) };
  return fillBlanks(FEST, FEST_FILLS, n, { label: `Fest report (A2) · ${BOX_LINE}`, fresh, marks, arrows: fresh && n > 0 ? [[FEST_NOUN[n - 1], bk(n - 1)]] : [] });
}

const festAsk = (who: CastId, n: number, text: string, options: string[], why: string): Beat => ({
  ask: who,
  text,
  options,
  answer: 0,
  why,
  board: fest(n, false, true),
  then: fest(n + 1, true),
});

/** An A3 error: the wrong phrase wobbles, then the fix slides in. */
function fixAsk(who: CastId, wrong: string, right: string, phraseWrong: string, phraseRight: string, options: string[], why: string, k: number): Beat {
  return {
    ask: who,
    text: `Error ${k}: “${wrong.replace(/[[\]]/g, "")}” Pick the fix.`,
    options,
    answer: 0,
    why,
    board: board(wrong, { label: "A3 · fix the error", marks: { [phraseWrong]: { bad: true } } }),
    then: board(right, { label: "A3 · fix the error", marks: { [phraseRight]: { was: phraseWrong, tone: 4 } } }),
  };
}

const COUNT_SCRIPT: Beat[] = [
  { say: "arjun", mood: "happy", text: "The fest was a hit! I’m writing the report for the college magazine. Five blanks, and each box word is used once.", board: fest(0, false) },
  { say: "rao", text: "Quantifiers tell us how many or how much. Find the noun, decide what kind it is, then choose." },
  {
    ask: "meera",
    text: "Blank (a) comes before students. What kind of noun is students?",
    options: ["Countable plural (students, chairs)", "Uncountable (time, help, money, water, information)", "Singular countable (one department, one student)"],
    answer: 0,
    why: "students can be counted and is plural: a countable plural noun.",
    board: fest(0, false),
    then: fest(0, false, true),
  },
  festAsk("arjun", 0, "Then which box word fits blank (a)? The fest was a big success…", ["Many", "Much", "Every"], "students is countable plural, and the fest was a success, so a large number fits: Many."),
  festAsk("meera", 1, "Blank (b): “____ department set up a stall.”", ["every", "many", "a few"], "department is singular countable; every means each one."),
  festAsk("rao", 2, "Blank (c): “there was not ____ time to prepare.”", ["much", "many", "every"], "time is uncountable and the sentence is negative (not much)."),
  festAsk("arjun", 3, "Blank (d): “Only ____ volunteers were available…”", ["a few", "a little", "much"], "volunteers is countable plural; only a few means a small number."),
  festAsk("meera", 4, "Blank (e): “…with ____ help from the staff.”", ["a little", "a few", "many"], "help is uncountable; a little means some help."),
  { say: "rao", text: "Lovely report. Now the volunteers’ notes have five errors. Match the determiner to the noun!", board: board("She does not have [many money].", { label: "A3 · fix the error", marks: { "many money": { bad: true } } }) },
  fixAsk("rao", "She does not have [many money].", "She does not have [much money].", "many money", "much money", ["much money", "many moneys", "a money"], "money is uncountable, so much, not many.", 1),
  fixAsk("arjun", "[Every students] must carry an ID card.", "[Every student] must carry an ID card.", "Every students", "Every student", ["Every student", "Every studentes", "Much students"], "every is followed by a singular noun.", 2),
  fixAsk("meera", "I need [an information] about the exam.", "I need [some information] about the exam.", "an information", "some information", ["some information", "an informations", "many information"], "information is uncountable and cannot take an.", 3),
  fixAsk("rao", "There are [less chairs] in the hall today.", "There are [fewer chairs] in the hall today.", "less chairs", "fewer chairs", ["fewer chairs", "less chair", "little chairs"], "chairs is countable, so fewer, not less.", 4),
  fixAsk("arjun", "Can you give me [a few water]?", "Can you give me [a little water]?", "a few water", "a little water", ["a little water", "a few waters", "many water"], "water is uncountable, so a little, not a few.", 5),
];

export function CountableDemo() {
  return (
    <ScenePlayer
      topicId="endeterminers"
      conceptId="en-dt-count"
      title="Writing up the college fest"
      place="hostel"
      time="7:00 pm"
      cast={["arjun", "meera", "rao"]}
      script={COUNT_SCRIPT}
      end={{ who: "arjun", great: "Report filled and every error fixed — off to the magazine!", keep: "Find the noun, decide its kind, then choose. Try the practice questions." }}
      challenges={[
        { kind: "choice", prompt: "every goes with…", options: ["A singular countable noun", "A plural noun", "An uncountable noun"], answer: 0, explain: "every with a singular countable noun: every department." },
        { kind: "choice", prompt: "Which nouns are uncountable?", options: ["money, information, water", "chairs, students, books"], answer: 0, explain: "Uncountable nouns (money, information, water) cannot take many, a/an, few." },
        { kind: "choice", prompt: "fewer is used with…", options: ["countable nouns", "uncountable nouns"], answer: 0, explain: "fewer with countable nouns; less with uncountable nouns." },
      ]}
    />
  );
}
