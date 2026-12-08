import type { CastId } from "./enCast";
import { bk, board, fillBlanks, ScenePlayer, type BBox, type Beat, type Board } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Subject-Verb Agreement, told as six short scenes with the English cast. The detective steps (find the
 * verb, find the real subject, singular or plural, choose the verb) are questions the characters ask; the
 * sentence card acts it out: an arrow runs from the verb back to its real subject, distracting phrases are
 * marked "ignore", wrong verbs wobble and the right verb slides in. Examples come from F1–F3 and A1–A3.
 * ---------------------------------------------------------------------------------------------- */

const NUM_BOXES: BBox[] = [
  { id: "singular", label: "Singular subject → singular verb", tone: 1 },
  { id: "plural", label: "Plural subject → plural verb", tone: 2 },
];
const SING_PLURAL = ["Singular (one)", "Plural (more than one)"];
const nb = (items: Partial<Record<string, string[]>>) => NUM_BOXES.map((b) => ({ ...b, items: items[b.id] ?? [] }));
const SUBJ = (n: "singular" | "plural") => ({ box: n, tag: n });

/* ----------------------------------------------------------------- 1. The basic rule — the classroom */

const W1 = "[The student] ____ neatly.";
const W2 = "[The students] ____ neatly.";

const BASIC_SCRIPT: Beat[] = [
  { say: "rao", text: "Handwriting check! Ravi, fill in my sentence: “The student ____ neatly.” Choose write or writes.", board: fillBlanks(W1, [], 0, { label: "F1 · write / writes", boxes: NUM_BOXES }) },
  { say: "priya", text: "Rule: the verb must match its subject in number. A singular subject takes a singular verb; a plural subject takes a plural verb." },
  {
    ask: "ravi",
    text: "Step 1: who is doing the action? (the subject)",
    options: ["The student", "neatly"],
    answer: 0,
    why: "Ask “who writes?” — the student.",
    then: fillBlanks(W1, [], 0, { label: "F1 · write / writes", boxes: NUM_BOXES, marks: { "The student": { clue: true } } }),
  },
  {
    ask: "priya",
    text: "Step 2: is the subject singular or plural?",
    options: SING_PLURAL,
    answer: 0,
    why: "student = one person.",
    then: fillBlanks(W1, [], 0, { label: "F1 · write / writes", boxes: NUM_BOXES, marks: { "The student": SUBJ("singular") } }),
  },
  {
    ask: "rao",
    text: "Step 3: choose the verb.",
    options: ["writes", "write"],
    answer: 0,
    why: "Singular subject → singular verb; in the simple present it ends in -s.",
    then: fillBlanks(W1, ["writes"], 1, { label: "F1 · write / writes", boxes: NUM_BOXES, fresh: true, marks: { "The student": SUBJ("singular") }, arrows: [[bk(0), "The student"]] }),
  },
  { say: "ravi", mood: "happy", text: "Now the whole class: “The students ____ neatly.”", board: fillBlanks(W2, [], 0, { label: "F1 · write / writes", boxes: nb({ singular: ["The student"] }), marks: { "The students": { clue: true } } }) },
  {
    ask: "priya",
    text: "Is “The students” singular or plural?",
    options: SING_PLURAL,
    answer: 1,
    why: "students ends in -s here because it is a plural noun: many people.",
    then: fillBlanks(W2, [], 0, { label: "F1 · write / writes", boxes: nb({ singular: ["The student"] }), marks: { "The students": SUBJ("plural") } }),
  },
  {
    ask: "ravi",
    text: "So which verb?",
    options: ["write", "writes"],
    answer: 0,
    why: "Plural subject → plural verb, with no -s. One student writes; many students write.",
    then: fillBlanks(W2, ["write"], 1, { label: "F1 · write / writes", boxes: nb({ singular: ["The student"] }), fresh: true, marks: { "The students": SUBJ("plural") }, arrows: [[bk(0), "The students"]] }),
  },
  { say: "rao", text: "One more from a student’s note: “She don’t like late submissions.”", board: board("She don’t like late submissions.", { label: "A2 (ii)", boxes: nb({ singular: ["The student"], plural: ["The students"] }), marks: { "don’t": { bad: true } } }) },
  {
    ask: "priya",
    text: "She is third person singular (he, she, it). Pick the correct verb.",
    options: ["doesn’t", "don’t", "do not"],
    answer: 0,
    why: "she is third person singular, so does not / doesn’t.",
    then: board("She doesn’t like late submissions.", { label: "A2 (ii)", boxes: nb({ singular: ["The student"], plural: ["The students"] }), marks: { She: SUBJ("singular"), "doesn’t": { was: "don’t", tone: 4 } }, arrows: [["doesn’t", "She"]] }),
  },
];

export function BasicRuleDemo() {
  return (
    <ScenePlayer
      topicId="ensva"
      conceptId="en-sva-basic"
      title="Ms. Rao’s handwriting check"
      place="classroom"
      time="9:00 am"
      cast={["rao", "ravi", "priya"]}
      script={BASIC_SCRIPT}
      end={{ who: "ravi", great: "Subject first, then the verb — they all agree now!", keep: "Find the subject, count it, then choose the verb. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A singular subject takes…", options: ["a singular verb", "a plural verb"], answer: 0, explain: "A singular subject takes a singular verb, and a plural subject takes a plural verb." },
        { kind: "choice", prompt: "In the simple present tense, a singular verb usually ends in…", options: ["-s or -es", "-ed", "-ing"], answer: 0, explain: "The student writes: the singular verb ends in -s." },
        { kind: "choice", prompt: "The students ___ neatly.", options: ["write", "writes"], answer: 0, explain: "Plural subject → plural verb." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. neither … nor, either … or — before the seminar */

function nearer(text: string, first: string, near: string, n: number, fill: string, label: string, plural: boolean, sorted: Partial<Record<string, string[]>>, step: "both" | "near" | "num" | "done"): Board {
  const marks: Record<string, { clue?: boolean; glow?: boolean; box?: string; tag?: string }> = {};
  if (step === "both") {
    marks[first] = { clue: true };
    marks[near] = { clue: true };
  } else if (step === "near") marks[near] = { clue: true, tag: "nearer" };
  else marks[near] = { ...SUBJ(plural ? "plural" : "singular"), tag: `nearer · ${plural ? "plural" : "singular"}` };
  return fillBlanks(text, [fill], n, { label, boxes: nb(sorted), marks, fresh: step === "done", arrows: step === "done" ? [[bk(0), near]] : step === "near" ? [[bk(0), near]] : [] });
}

const N1 = "Neither [the teacher] nor [the students] ____ late for the seminar.";
const N2 = "Neither [the students] nor [the teacher] ____ late.";
const N3 = "Either Ravi or [his friends] ____ the keys.";
const N4 = "Neither [the boys] nor [the girl] ____ absent.";

const NEARER_SCRIPT: Beat[] = [
  { say: "kiran", text: "The seminar report says: “Neither the teacher nor the students ____ late for the seminar.” was or were?", board: fillBlanks(N1, [], 0, { label: "F2 (i) · was / were", boxes: NUM_BOXES }) },
  { say: "rao", text: "With neither … nor and either … or, the verb agrees with the subject nearer to it. Look left from the verb: the first subject you meet decides." },
  {
    ask: "meera",
    text: "Step 1: which two subjects are joined by neither … nor?",
    options: ["the teacher and the students", "the students only"],
    answer: 0,
    why: "The two subjects are the teacher and the students.",
    then: nearer(N1, "the teacher", "the students", 0, "were", "F2 (i) · was / were", true, {}, "both"),
  },
  {
    ask: "kiran",
    text: "Step 2: look left from the blank. Which subject is nearer to the verb?",
    options: ["the students", "the teacher"],
    answer: 0,
    why: "the students comes just before the verb, so it decides.",
    then: nearer(N1, "the teacher", "the students", 0, "were", "F2 (i) · was / were", true, {}, "near"),
  },
  {
    ask: "rao",
    text: "Step 3: is “the students” singular or plural?",
    options: SING_PLURAL,
    answer: 1,
    why: "the students is plural.",
    then: nearer(N1, "the teacher", "the students", 0, "were", "F2 (i) · was / were", true, {}, "num"),
  },
  {
    ask: "meera",
    text: "Step 4: choose the verb.",
    options: ["was", "were"],
    answer: 1,
    why: "The verb agrees with the nearer subject (the students), which is plural: were.",
    then: nearer(N1, "the teacher", "the students", 1, "were", "F2 (i) · was / were", true, {}, "done"),
  },
  { say: "kiran", mood: "happy", text: "Watch this — I’ll swap the two subjects: “Neither the students nor the teacher ____ late.”", board: nearer(N2, "the students", "the teacher", 0, "was", "F2 note · was / were", false, { plural: ["the students"] }, "both") },
  {
    ask: "kiran",
    text: "Now which subject is nearer to the verb?",
    options: ["the teacher", "the students"],
    answer: 0,
    why: "the teacher comes just before the verb, so it decides.",
    then: nearer(N2, "the students", "the teacher", 0, "was", "F2 note · was / were", false, { plural: ["the students"] }, "near"),
  },
  {
    ask: "rao",
    text: "So the verb becomes…",
    options: ["was", "were"],
    answer: 0,
    why: "The same subjects swapped: now the nearer subject is teacher (singular), so was.",
    then: nearer(N2, "the students", "the teacher", 1, "was", "F2 note · was / were", false, { plural: ["the students"] }, "done"),
  },
  {
    ask: "meera",
    text: "Ravi can’t find the lab keys: “Either Ravi or his friends ____ the keys.”",
    options: ["have", "has"],
    answer: 0,
    why: "The nearer subject is friends (plural), so have (either … or rule).",
    board: nearer(N3, "Ravi", "his friends", 0, "have", "A1 (ii) · has / have", true, { singular: ["the teacher"], plural: ["the students"] }, "near"),
    then: nearer(N3, "Ravi", "his friends", 1, "have", "A1 (ii) · has / have", true, { singular: ["the teacher"], plural: ["the students"] }, "done"),
  },
  {
    ask: "kiran",
    text: "Attendance: “Neither the boys nor the girl ____ absent.”",
    options: ["is", "are"],
    answer: 0,
    why: "The nearer subject is girl (singular), so is.",
    board: nearer(N4, "the boys", "the girl", 0, "is", "A1 rule · is / are", false, { singular: ["the teacher"], plural: ["the students", "his friends"] }, "near"),
    then: nearer(N4, "the boys", "the girl", 1, "is", "A1 rule · is / are", false, { singular: ["the teacher"], plural: ["the students", "his friends"] }, "done"),
  },
];

export function NearerSubjectDemo() {
  return (
    <ScenePlayer
      topicId="ensva"
      conceptId="en-sva-nearer"
      title="Before the seminar"
      place="placement"
      time="10:30 am"
      cast={["kiran", "meera", "rao"]}
      script={NEARER_SCRIPT}
      end={{ who: "kiran", great: "Look left from the verb — the nearer subject wins every time!", keep: "Look left from the verb: the first subject you meet decides. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Either Ravi or his friends ___ the keys.", options: ["have", "has"], answer: 0, explain: "The nearer subject is friends (plural), so have." },
        { kind: "choice", prompt: "Neither the boys nor the girl ___ absent.", options: ["is", "are"], answer: 0, explain: "The nearer subject is girl (singular), so is." },
        { kind: "choice", prompt: "With neither … nor, the verb agrees with…", options: ["the subject nearer to it", "the first subject"], answer: 0, explain: "The verb agrees with the subject nearer to it." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. each / every and "and" — the bus stop */

const STARTS = ["Each or Every (one at a time)", "Two nouns joined by and, with no each/every"];
const E1 = "[Each] [of the graduate students] ____ a weekly seminar.";
const E2 = "[The professor and her assistant] ____ the research topic together.";
const E3 = "[Every boy and girl] ____ given a certificate.";
const E4 = "[Every student and teacher] ____ present.";
const IGNORE = { tag: "ignore", tone: 3 as const };

const EACH_SCRIPT: Beat[] = [
  { say: "meera", text: "My cousin’s university notice: “Each of the graduate students ____ a weekly seminar.” attend or attends?", board: fillBlanks(E1, [], 0, { label: "F3 (a) · attend / attends", boxes: NUM_BOXES }) },
  { say: "kiran", text: "Two subjects joined by and make a plural subject. But subjects starting with each or every take a singular verb." },
  {
    ask: "ravi",
    text: "Step 1: what is the real subject — the word that does the action?",
    options: ["Each", "students"],
    answer: 0,
    why: "The real subject is Each (one at a time). The words of the graduate students do not change this.",
    then: fillBlanks(E1, [], 0, { label: "F3 (a) · attend / attends", boxes: NUM_BOXES, marks: { Each: { clue: true }, "of the graduate students": IGNORE } }),
  },
  {
    ask: "meera",
    text: "So is the subject singular or plural?",
    options: SING_PLURAL,
    answer: 0,
    why: "each / every make the subject singular, even with and or of ….",
    then: fillBlanks(E1, [], 0, { label: "F3 (a) · attend / attends", boxes: NUM_BOXES, marks: { Each: SUBJ("singular"), "of the graduate students": IGNORE } }),
  },
  {
    ask: "kiran",
    text: "Choose the verb.",
    options: ["attends", "attend"],
    answer: 0,
    why: "The real subject is Each (one at a time), which is singular, so attends.",
    then: fillBlanks(E1, ["attends"], 1, { label: "F3 (a) · attend / attends", boxes: NUM_BOXES, fresh: true, marks: { Each: SUBJ("singular"), "of the graduate students": IGNORE }, arrows: [[bk(0), "Each"]] }),
  },
  { say: "ravi", text: "Next line: “The professor and her assistant ____ the research topic together.”", board: fillBlanks(E2, [], 0, { label: "F3 (b) · explain / explains", boxes: nb({ singular: ["Each"] }), marks: { "The professor and her assistant": { clue: true } } }) },
  {
    ask: "meera",
    text: "How does this subject begin?",
    options: STARTS,
    answer: 1,
    why: "Two people joined by and, with no each or every in front.",
  },
  {
    ask: "ravi",
    text: "So which verb?",
    options: ["explain", "explains"],
    answer: 0,
    why: "Two subjects joined by and make a plural subject, so explain.",
    then: fillBlanks(E2, ["explain"], 1, { label: "F3 (b) · explain / explains", boxes: nb({ singular: ["Each"] }), fresh: true, marks: { "The professor and her assistant": SUBJ("plural") }, arrows: [[bk(0), "The professor and her assistant"]] }),
  },
  {
    ask: "kiran",
    text: "Prize day news: “Every boy and girl ____ given a certificate.” It has and — but look at the first word!",
    options: ["was", "were"],
    answer: 0,
    why: "every makes the subject singular (each/every rule), so was.",
    board: fillBlanks(E3, [], 0, { label: "A1 (iii) · was / were", boxes: nb({ singular: ["Each"], plural: ["The professor and her assistant"] }), marks: { "Every boy and girl": { clue: true } } }),
    then: fillBlanks(E3, ["was"], 1, { label: "A1 (iii) · was / were", boxes: nb({ singular: ["Each"], plural: ["The professor and her assistant"] }), fresh: true, marks: { "Every boy and girl": SUBJ("singular") }, arrows: [[bk(0), "Every boy and girl"]] }),
  },
  {
    ask: "meera",
    text: "Last one: “Every student and teacher ____ present.”",
    options: ["was", "were"],
    answer: 0,
    why: "every makes the subject singular, even with and.",
    board: fillBlanks(E4, [], 0, { label: "A1 rule · was / were", boxes: nb({ singular: ["Each", "Every boy and girl"], plural: ["The professor and her assistant"] }), marks: { "Every student and teacher": { clue: true } } }),
    then: fillBlanks(E4, ["was"], 1, { label: "A1 rule · was / were", boxes: nb({ singular: ["Each", "Every boy and girl"], plural: ["The professor and her assistant"] }), fresh: true, marks: { "Every student and teacher": SUBJ("singular") }, arrows: [[bk(0), "Every student and teacher"]] }),
  },
];

export function EachEveryDemo() {
  return (
    <ScenePlayer
      topicId="ensva"
      conceptId="en-sva-each"
      title="Notices on the way to college"
      place="busstop"
      time="8:15 am"
      cast={["meera", "kiran", "ravi"]}
      script={EACH_SCRIPT}
      end={{ who: "meera", great: "and adds up to plural — unless each or every comes first!", keep: "Check how the subject begins: each/every → singular. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Every student and teacher ___ present.", options: ["was", "were"], answer: 0, explain: "every makes the subject singular, even with and." },
        { kind: "choice", prompt: "Two subjects joined by and (without each/every) make a…", options: ["plural subject", "singular subject"], answer: 0, explain: "The professor and her assistant explain." },
        { kind: "choice", prompt: "In “Each of the graduate students attends”, the real subject is…", options: ["Each", "students"], answer: 0, explain: "The words of the graduate students do not change this." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Special subjects — canteen TV and chat */

const TRAP_BOXES: BBox[] = [
  { id: "collective", label: "Collective noun (one unit)", tone: 1 },
  { id: "name", label: "-s name of one subject", tone: 2 },
  { id: "news", label: "Uncountable singular (news)", tone: 3 },
];
const TRAPS = ["It names a group of people acting as one unit", "It ends in -s but is the name of one subject", "It ends in -s but is an uncountable singular noun"];
const TRAP_IDS = ["collective", "name", "news"];
const TRAP_TAG = ["one unit", "one subject", "uncountable"];
const VERB_WHY = ["Collective nouns acting as one unit take a singular verb.", "A subject name ending in -s takes a singular verb.", "news is an uncountable singular noun."];

function trapBoard(text: string, subject: string, trap: number, n: number, sorted: Partial<Record<string, string[]>>, label: string, step: "ask" | "trap" | "done"): Board {
  const tb = TRAP_BOXES.map((b) => ({ ...b, items: sorted[b.id] ?? [] }));
  const marks = { [subject]: step === "ask" ? { clue: true } : { box: TRAP_IDS[trap], tag: TRAP_TAG[trap] } };
  return fillBlanks(text, ["is"], n, { label, boxes: tb, marks, fresh: step === "done", arrows: step === "done" ? [[bk(0), subject]] : [] });
}

function trapAsk(who: CastId, text: string, subject: string, trap: number, sorted: Partial<Record<string, string[]>>, label: string, withTrapStep: boolean): Beat[] {
  const verb: Beat = {
    ask: who,
    text: withTrapStep ? "So which verb?" : `“${text.replace(/[[\]]/g, "")}” is or are?`,
    options: ["is", "are"],
    answer: 0,
    why: VERB_WHY[trap],
    ...(withTrapStep ? {} : { board: trapBoard(text, subject, trap, 0, sorted, label, "trap") }),
    then: trapBoard(text, subject, trap, 1, sorted, label, "done"),
  };
  if (!withTrapStep) return [verb];
  return [
    {
      ask: who,
      text: `“${text.replace(/[[\]]/g, "")}” Why could “${subject}” trick you?`,
      options: TRAPS,
      answer: trap,
      why: TRAPS[trap] + ".",
      board: trapBoard(text, subject, trap, 0, sorted, label, "ask"),
      then: trapBoard(text, subject, trap, 0, sorted, label, "trap"),
    },
    verb,
  ];
}

const SPECIAL_SCRIPT: Beat[] = [
  { say: "ravi", mood: "happy", text: "The canteen TV is showing the cricket! “The team ____ ready for the final match.”" },
  { say: "priya", text: "Careful — some subjects look plural, or like many people, but act singular. Spot the trap first." },
  ...trapAsk("arjun", "[The team] ____ ready for the final match.", "The team", 0, {}, "A1 (i) · is / are", true),
  ...trapAsk("priya", "[The class] ____ quiet.", "The class", 0, { collective: ["The team"] }, "A1 rule · is / are", false),
  { say: "arjun", text: "Speaking of class… “Mathematics ____ my favourite subject.”" },
  ...trapAsk("ravi", "Mathematics ____ my favourite subject.", "Mathematics", 1, { collective: ["The team", "The class"] }, "F2 (ii) · is / are", true),
  ...trapAsk("arjun", "Physics ____ interesting.", "Physics", 1, { collective: ["The team", "The class"], name: ["Mathematics"] }, "F2 note · is / are", false),
  { say: "ravi", mood: "confused", text: "Wait, breaking news on the TV… “The news ____ very surprising.”" },
  ...trapAsk("priya", "[The news] ____ very surprising.", "The news", 2, { collective: ["The team", "The class"], name: ["Mathematics", "Physics"] }, "A2 (iv) · is / are", true),
];

export function SpecialSubjectsDemo() {
  return (
    <ScenePlayer
      topicId="ensva"
      conceptId="en-sva-special"
      title="Cricket and news on the canteen TV"
      place="canteen"
      time="1:00 pm"
      cast={["ravi", "arjun", "priya"]}
      script={SPECIAL_SCRIPT}
      end={{ who: "priya", great: "Looks plural, acts singular — no trap fooled you!", keep: "Name the trap first: one unit, one subject, or uncountable. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "The committee (acting as one unit) ___ ready.", options: ["is", "are"], answer: 0, explain: "Collective nouns acting as one unit take a singular verb." },
        { kind: "choice", prompt: "Why is “The news is very surprising” correct?", options: ["news is an uncountable singular noun", "news is plural"], answer: 0, explain: "news ends in -s but is singular." },
        { kind: "choice", prompt: "Physics ___ interesting.", options: ["is", "are"], answer: 0, explain: "It ends in -s but is the name of one subject." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Finding the real subject — fixing the notice board live */

type Fix = { text: string; verb: string; real: string; ignore?: string; fixed: string; to: string; fixes: string[]; why: string };
const FIXES: Fix[] = [
  { text: "[The list] [of items] are on the table.", verb: "are", real: "The list", ignore: "of items", fixed: "[The list] [of items] is on the table.", to: "is", fixes: ["is", "are", "were"], why: "the subject is list (singular), not items." },
  { text: "One [of my friends] live in Hyderabad.", verb: "live", real: "One", ignore: "of my friends", fixed: "One [of my friends] lives in Hyderabad.", to: "lives", fixes: ["lives", "live", "living"], why: "the subject is One (singular)." },
  { text: "[The news] are very surprising.", verb: "are", real: "The news", fixed: "[The news] is very surprising.", to: "is", fixes: ["is", "are", "were"], why: "news is an uncountable singular noun." },
  { text: "[My brother and sister] studies in Chennai.", verb: "studies", real: "My brother and sister", fixed: "[My brother and sister] study in Chennai.", to: "study", fixes: ["study", "studies", "studying"], why: "two subjects joined by and need a plural verb." },
];

function notice(f: Fix, step: "bad" | "verb" | "real" | "done", label: string): Board {
  if (step === "done") {
    return board(f.fixed, { label, marks: { [f.to]: { was: f.verb, tone: 4 }, [f.real]: { clue: true }, ...(f.ignore ? { [f.ignore]: IGNORE } : {}) }, arrows: [[f.to, f.real]] });
  }
  const marks: Record<string, { bad?: boolean; glow?: boolean; clue?: boolean; tag?: string; tone?: 3 }> = { [f.verb]: step === "bad" ? { bad: true } : { glow: true, tag: "verb" } };
  if (step === "real") {
    marks[f.real] = { clue: true };
    if (f.ignore) marks[f.ignore] = IGNORE;
  }
  return board(f.text, { label, marks, arrows: step === "real" ? [[f.verb, f.real]] : [] });
}

const REAL_SCRIPT: Beat[] = [
  { say: "rao", text: "Someone put up notices with agreement errors. Let’s fix them live! The verb must agree with the real subject, not with a nearby noun.", board: notice(FIXES[0], "bad", "Notice 1 (A2)") },
  {
    ask: "meera",
    text: "“The list of items are on the table.” Step 1: find the verb.",
    options: ["are", "items"],
    answer: 0,
    why: "are is the linking word (the verb).",
    then: notice(FIXES[0], "verb", "Notice 1 (A2)"),
  },
  {
    ask: "arjun",
    text: "Step 2: ask “what are on the table?” and cover the of-phrase. What is the real subject?",
    options: ["The list", "items"],
    answer: 0,
    why: "items is only a nearby noun inside the phrase of items; the real subject is list.",
    then: notice(FIXES[0], "real", "Notice 1 (A2)"),
  },
  {
    ask: "rao",
    text: "list is singular. Pick the correct verb.",
    options: FIXES[0].fixes,
    answer: 0,
    why: "The subject is list (singular), not items, so is.",
    then: notice(FIXES[0], "done", "Notice 1 (A2)"),
  },
  { say: "meera", mood: "happy", text: "Fixed! Notice 2: “One of my friends live in Hyderabad.”", board: notice(FIXES[1], "verb", "Notice 2 (A2)") },
  {
    ask: "arjun",
    text: "Who lives in Hyderabad? Cover “of my friends”. What is the real subject?",
    options: ["One", "friends"],
    answer: 0,
    why: "friends is only a nearby noun; the real subject is One.",
    then: notice(FIXES[1], "real", "Notice 2 (A2)"),
  },
  {
    ask: "meera",
    text: "Pick the correct verb.",
    options: FIXES[1].fixes,
    answer: 0,
    why: "The subject is One (singular), so lives.",
    then: notice(FIXES[1], "done", "Notice 2 (A2)"),
  },
  {
    ask: "rao",
    text: "Notice 3: “The news are very surprising.” Pick the correct verb.",
    options: FIXES[2].fixes,
    answer: 0,
    why: "news is an uncountable singular noun, so is.",
    board: notice(FIXES[2], "real", "Notice 3 (A2)"),
    then: notice(FIXES[2], "done", "Notice 3 (A2)"),
  },
  { say: "arjun", text: "Last notice: “My brother and sister studies in Chennai.”", board: notice(FIXES[3], "verb", "Notice 4 (A2)") },
  {
    ask: "meera",
    text: "Who studies in Chennai? What is the real subject?",
    options: ["My brother and sister", "sister"],
    answer: 0,
    why: "sister is only part of it: the subject is my brother and sister, two people joined by and.",
    then: notice(FIXES[3], "real", "Notice 4 (A2)"),
  },
  {
    ask: "arjun",
    text: "Pick the correct verb.",
    options: FIXES[3].fixes,
    answer: 0,
    why: "Two subjects joined by and need a plural verb, so study.",
    then: notice(FIXES[3], "done", "Notice 4 (A2)"),
  },
];

export function RealSubjectDemo() {
  return (
    <ScenePlayer
      topicId="ensva"
      conceptId="en-sva-real"
      title="Fixing the notices"
      place="noticeboard"
      time="4:00 pm"
      cast={["rao", "meera", "arjun"]}
      script={REAL_SCRIPT}
      end={{ who: "rao", great: "Every notice fixed — you found the real subject each time!", keep: "Find the verb, ask “who or what?”, cover the of-phrase. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "To find the real subject, ask…", options: ["“who or what?” before the verb", "which noun is nearest the verb"], answer: 0, explain: "Ask “who or what?” before the verb to find the real subject." },
        { kind: "choice", prompt: "Which phrases do we ignore?", options: ["Phrases starting with of, with or along with", "The first noun"], answer: 0, explain: "Ignore phrases starting with of, with or along with." },
        { kind: "choice", prompt: "The list of items ___ on the table.", options: ["is", "are"], answer: 0, explain: "The subject is list (singular), not items." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 6. Singular to plural — one student becomes many */

/** A sentence where the first `n` changes are made (the newest slides in) and change `n` glows. */
function morph(template: string, pairs: [string, string][], n: number, label: string): Board {
  let text = template;
  const marks: Record<string, { tone?: 1; was?: string; glow?: boolean }> = {};
  pairs.forEach(([from, to], i) => {
    if (i < n) {
      text = text.replace(new RegExp(`(^|\\s)${from}(?=[\\s.,]|$)`), `$1${to}`);
      marks[to] = i === n - 1 ? { tone: 1, was: from } : { tone: 1 };
    }
  });
  if (n < pairs.length) marks[pairs[n][0]] = { glow: true };
  return board(text, { label, marks });
}

const P2: [string, string][] = [["He", "They"], ["goes", "go"], ["reads", "read"]];
const P3: [string, string][] = [["He", "They"], ["has", "have"], ["attends", "attend"]];
const P4: [string, string][] = [["he", "they"], ["plays", "play"], ["writes", "write"], ["his", "their"]];
const T2 = "He goes to the library and reads for an hour.";
const T3 = "He has breakfast at eight and then attends classes.";
const T4 = "In the evening, he plays cricket and writes his notes.";

const verbAsk = (who: CastId, from: string, to: string, extra: string, b: Board, t: Board): Beat => ({
  ask: who,
  text: `“${from}” must agree with the plural subject. It becomes…`,
  options: [to, from, extra],
  answer: 0,
  why: from === "has" ? "has becomes have." : `Plural present-tense verbs lose the -s/-es: ${from} → ${to}.`,
  board: b,
  then: t,
});

const PLURAL_SCRIPT: Beat[] = [
  { say: "kiran", text: "I wrote “A day in the life of a student” for the newsletter. Ms. Rao wants it about all the students: change “The student” to “The students”." },
  { say: "priya", text: "Then every verb and pronoun linked to it must change too: singular verbs lose their -s/-es, has becomes have, he/his become they/their.", board: morph("The student wakes up at six.", [["student", "students"], ["wakes", "wake"]], 0, "A3 sentence 1") },
  {
    ask: "arjun",
    text: "Sentence 1: the subject becomes plural. Which is the new subject?",
    options: ["The students", "The student’s", "They student"],
    answer: 0,
    why: "Change the subject: The student → The students.",
    then: morph("The student wakes up at six.", [["student", "students"], ["wakes", "wake"]], 1, "A3 sentence 1"),
  },
  verbAsk("kiran", "wakes", "wake", "woke", morph("The student wakes up at six.", [["student", "students"], ["wakes", "wake"]], 1, "A3 sentence 1"), morph("The student wakes up at six.", [["student", "students"], ["wakes", "wake"]], 2, "A3 sentence 1")),
  { say: "kiran", mood: "happy", text: "Sentence 2: “He goes to the library and reads for an hour.”", board: morph(T2, P2, 0, "A3 sentence 2") },
  {
    ask: "priya",
    text: "“He” stands for the student. In the plural it becomes…",
    options: ["They", "Them", "Their"],
    answer: 0,
    why: "he → they (subject pronoun).",
    then: morph(T2, P2, 1, "A3 sentence 2"),
  },
  verbAsk("arjun", "goes", "go", "went", morph(T2, P2, 1, "A3 sentence 2"), morph(T2, P2, 2, "A3 sentence 2")),
  verbAsk("kiran", "reads", "read", "reading", morph(T2, P2, 2, "A3 sentence 2"), morph(T2, P2, 3, "A3 sentence 2")),
  { say: "priya", text: "Sentence 3: He → They again. Now the verbs.", board: morph(T3, P3, 1, "A3 sentence 3") },
  verbAsk("priya", "has", "have", "had", morph(T3, P3, 1, "A3 sentence 3"), morph(T3, P3, 2, "A3 sentence 3")),
  verbAsk("arjun", "attends", "attend", "attending", morph(T3, P3, 2, "A3 sentence 3"), morph(T3, P3, 3, "A3 sentence 3")),
  { say: "kiran", text: "Last sentence: “In the evening, he plays cricket and writes his notes.” he → they, plays → play, writes → write…", board: morph(T4, P4, 3, "A3 sentence 4") },
  {
    ask: "kiran",
    text: "“his notes” — the notes now belong to many students. his becomes…",
    options: ["their", "they", "theirs"],
    answer: 0,
    why: "his → their: a possessive adjective before the noun notes.",
    then: morph(T4, P4, 4, "A3 sentence 4"),
  },
  { say: "priya", mood: "happy", text: "Whole paragraph: 7 verbs and 4 pronouns changed, and every verb now agrees with the plural subject." },
];

export function PluralDemo() {
  return (
    <ScenePlayer
      topicId="ensva"
      conceptId="en-sva-plural"
      title="One student becomes many"
      place="hostel"
      time="9:30 pm"
      cast={["kiran", "priya", "arjun"]}
      script={PLURAL_SCRIPT}
      end={{ who: "kiran", great: "Newsletter ready — every verb and pronoun changed with the subject!", keep: "Change the subject, then every linked verb and pronoun. Try the practice." }}
      challenges={[
        { kind: "choice", context: "A paragraph is rewritten by changing the subject “The student” to “The students”. Every verb and pronoun linked to it must change too.", prompt: "has becomes…", options: ["have", "haves", "had"], answer: 0, explain: "With the plural subject The students, has becomes have." },
        { kind: "choice", context: "A paragraph is rewritten by changing the subject “The student” to “The students”. Every verb and pronoun linked to it must change too.", prompt: "his becomes…", options: ["their", "theirs", "they"], answer: 0, explain: "For many students, he → they and his → their." },
        { kind: "choice", context: "A paragraph is rewritten by changing the subject “The student” to “The students”. Every verb and pronoun linked to it must change too.", prompt: "Plural present-tense verbs…", options: ["lose the -s/-es ending", "add -s"], answer: 0, explain: "Singular present-tense verbs ending in -s/-es lose the ending." },
      ]}
    />
  );
}
