import { PASSAGES } from "../data/enreading";
import type { CastId } from "./enCast";
import { board, ScenePlayer, type BBox, type Beat, type Board, type BWord, type Tone } from "./enScene";

/* ------------------------------------------------------------------------------------------------
 * Reading Comprehension, told as six short detective scenes with the English cast. The passage sits on the
 * card; a sweep runs down it while the characters skim or scan, and the magnifying glass 🔍 lights up the
 * line or phrase that proves each answer (green for True / fact, red for False / opinion) while the rest
 * of the passage dims. Every choice allows one attempt and explains why. Passages, statements and answers
 * are quoted from the question bank (F1–F4, A1–A4); sentences are looked up by their opening words.
 * ---------------------------------------------------------------------------------------------- */

type Key = keyof typeof PASSAGES;
const split = (p: string) => p.split(/(?<=[.!?”])\s+(?=[A-Z“])/);
const LINES = Object.fromEntries(Object.entries(PASSAGES).map(([k, paras]) => [k, paras.flatMap(split)])) as Record<Key, string[]>;

/** The passage sentence that starts with `start` (throws during development if the bank text changes). */
function line(key: Key, start: string): string {
  const found = LINES[key].find((s) => s.startsWith(start));
  if (!found) throw new Error(`No sentence in ${key} starting “${start}”`);
  return found;
}
const strip = (s: string) => s.replace(/[.,!?;:”"]+$/, "").replace(/^[“"]/, "");

type Lit = [string, Tone?];
/**
 * A passage card. `paras` picks paragraphs (a "…" goes between ones that are not next to each other).
 * `lit` sentences (by opening words) and `phrases` (exact text) are found with the magnifying glass,
 * optionally coloured; `sweep` runs the scanning band down the passage.
 */
function passage(key: Key, paras: number[], o: { label: string; lit?: Lit[]; phrases?: Lit[]; sweep?: boolean }): Board {
  const marks: Record<string, Partial<BWord>> = {};
  const parts: string[] = [];
  paras.forEach((pi, n) => {
    if (n > 0 && pi !== paras[n - 1] + 1) parts.push("…");
    for (let s of split(PASSAGES[key][pi])) {
      const lit = o.lit?.find(([start]) => s.startsWith(start));
      if (lit) {
        marks[strip(s)] = { lens: true, tone: lit[1] };
        parts.push(`[${s}]`);
        continue;
      }
      for (const [ph, tone] of o.phrases ?? []) {
        if (s.includes(ph)) {
          s = s.replace(ph, `[${ph}]`);
          marks[strip(ph)] = { lens: true, tone };
        }
      }
      parts.push(s);
    }
  });
  return board(parts.join(" "), { label: o.label, marks, para: true, sweep: o.sweep });
}

/** A short card holding one sentence (a task, a statement or an answer), optionally coloured. */
const card = (text: string, label: string, tone?: Tone) => board(`[${text}]`, { label, para: true, marks: tone ? { [strip(text)]: { tone, enter: true } } : {} });

/* ----------------------------------------------------------------- 1. Skimming and scanning — the library */

const READ_HOW = ["Skim: read quickly for the general idea", "Scan: search for one specific piece of information"];
const LOOK_FOR = ["The title, first lines and last lines", "A specific name, number or date"];
const SKIM_WHY = "We only need to know what it is about, so we skim.";
const SCAN_WHY = "We need one exact detail, so we scan.";
const REPAIR_SKIM = "A3 passage — first and last paragraphs";

const SKIM_SCRIPT: Beat[] = [
  { say: "priya", text: "Detective lesson one. Skimming means reading quickly to get the general idea: the title, first lines and last lines." },
  { say: "arjun", text: "And scanning 🔍 means searching for one specific piece of information, such as a name, number or date." },
  {
    ask: "ravi",
    text: "Task: quickly read a news article to know what it is about. Skim or scan?",
    options: READ_HOW,
    answer: 0,
    why: `${SKIM_WHY} Skimming: reading quickly to get the general idea.`,
    board: card("Task: Quickly read a news article to know what it is about.", "F1"),
  },
  {
    ask: "priya",
    text: "Task: find the date of the guest lecture in a notice. Skim or scan?",
    options: READ_HOW,
    answer: 1,
    why: SCAN_WHY,
    board: card("Task: Find the date of the guest lecture in a notice.", "F1"),
  },
  {
    ask: "arjun",
    text: "When we scan, what do our eyes look for?",
    options: LOOK_FOR,
    answer: 1,
    why: "Scanning means searching for one specific piece of information, such as a name, number or date.",
  },
  { say: "ravi", text: "A real passage now. A4 asks: how many students filled in the feedback form?", board: passage("digital", [2], { label: "A4 passage", sweep: true }) },
  { ask: "priya", text: "Skim or scan for that?", options: READ_HOW, answer: 1, why: SCAN_WHY },
  {
    ask: "arjun",
    text: "Scan for the number. What is it?",
    options: ["180", "300", "five"],
    answer: 0,
    why: "“At the end of the week, 180 students filled in a feedback form.” (300 is the survey, not the feedback form.)",
    then: passage("digital", [2], { label: "A4 passage", phrases: [["180 students", 1]] }),
  },
  { say: "priya", text: "Next, the repair café passage. Question: what is it mostly about?", board: passage("repair", [0, 4], { label: REPAIR_SKIM, sweep: true }) },
  { ask: "ravi", text: "Skim or scan?", options: READ_HOW, answer: 0, why: SKIM_WHY },
  { ask: "arjun", text: "So when skimming, we look at…", options: LOOK_FOR, answer: 0, why: "When skimming, we look at the title, first lines and last lines." },
  {
    ask: "priya",
    text: "From the first and last paragraphs, what is it mostly about?",
    options: ["Community repair events reduce waste and teach skills", "Gas appliances are too risky to repair", "How to make tea for neighbours"],
    answer: 0,
    why: "The first paragraph gives the waste problem; the last sums up what repair cafés do.",
    then: passage("repair", [0, 4], { label: REPAIR_SKIM, phrases: [["they help items last longer, teach useful skills and strengthen local communities", 1]] }),
  },
  { say: "ravi", text: "Last one: which items did most visitors bring to the repair café? Straight to the 🔍.", board: passage("repair", [3], { label: "A3 passage", sweep: true }) },
  {
    ask: "ravi",
    text: "Scan for the items. What did most visitors bring?",
    options: ["Small kitchen appliances", "Gas appliances", "Furniture"],
    answer: 0,
    why: "“The record showed that most visitors brought small kitchen appliances…”",
    then: passage("repair", [3], { label: "A3 passage", phrases: [["small kitchen appliances", 1]] }),
  },
  { say: "arjun", mood: "happy", text: "In a test: skim first to understand the passage, then scan to find each answer." },
];

export function SkimScanDemo() {
  return (
    <ScenePlayer
      topicId="enreading"
      conceptId="en-rc-skim"
      title="Skim or scan? Then find it"
      place="library"
      time="2:00 pm"
      cast={["priya", "arjun", "ravi"]}
      script={SKIM_SCRIPT}
      end={{ who: "priya", great: "Skim for the idea, scan for the fact — case closed!", keep: "Skim first, then scan for each answer. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Quickly reading a news article to know what it is about is…", options: ["Skimming", "Scanning"], answer: 0, explain: "Skimming: reading quickly to get the general idea." },
        { kind: "choice", prompt: "In a comprehension test, you should…", options: ["skim first, then scan for each answer", "scan first, then skim"], answer: 0, explain: "Skim first to understand the passage, then scan to find each answer." },
        { kind: "choice", prompt: "When skimming, we look at…", options: ["the title, first lines and last lines", "every word carefully"], answer: 0, explain: "We look at the title, first lines and last lines." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. True / False — the library */

const TF = ["True: the passage says the same thing", "False: a part differs"];
const DIG = [0, 1, 2];
const A4 = "A4 passage — Digital Balance Week";
const dig = (lit?: Lit, sweep?: boolean) => passage("digital", DIG, { label: A4, lit: lit ? [lit] : [], sweep });
const d = (s: string) => line("digital", s);

const TF_SCRIPT: Beat[] = [
  { say: "meera", text: "True/False questions check whether a statement matches the passage exactly. Mark True only if the passage says the same thing.", board: dig(undefined, true) },
  { say: "kiran", text: "If any part differs, mark False. Watch for all or every — and no outside knowledge!" },
  {
    ask: "arjun",
    text: "(i) “The survey was conducted among 300 students.” Step 1: which key words must we check?",
    options: ["300 students", "conducted"],
    answer: 0,
    why: "“300 students” is the detail you must check in the passage. Underline key words (names, numbers, all, only, never).",
  },
  {
    ask: "meera",
    text: "Step 2: scan the passage. Which line matches?",
    options: [d("It conducted"), d("At the end of the week"), d("The results showed")],
    answer: 0,
    why: "This line talks about the same thing as the statement.",
    then: dig(["It conducted"]),
  },
  {
    ask: "kiran",
    text: "Step 3: compare every detail. True or False?",
    options: TF,
    answer: 0,
    why: "True — the club conducted a short survey of 300 students.",
    then: dig(["It conducted", 1]),
  },
  {
    ask: "arjun",
    text: "(ii) “Phones were collected from students during the Digital Balance Week.” Which line matches?",
    options: [d("Participation was voluntary"), d("Students were encouraged"), d("The club then organised")],
    answer: 0,
    why: "This line talks about the same thing as the statement: whether phones were taken.",
    board: dig(undefined, true),
    then: dig(["Participation was voluntary"]),
  },
  {
    ask: "meera",
    text: "True or False?",
    options: TF,
    answer: 1,
    why: "False — participation was voluntary and no phones were taken away.",
    then: dig(["Participation was voluntary", 3]),
  },
  {
    ask: "kiran",
    text: "(iii) “The college counsellor gave a short talk.” The 🔍 found this line. True or False?",
    options: TF,
    answer: 0,
    why: "True — the club arranged a short talk by the college counsellor.",
    board: dig(["The club put up posters"]),
    then: dig(["The club put up posters", 1]),
  },
  {
    ask: "arjun",
    text: "(iv) “All the students who took the survey filled in the feedback form.” Which key word must we check?",
    options: ["All", "feedback"],
    answer: 0,
    why: "“All” is the detail you must check: watch for all or every.",
    board: dig(undefined, true),
  },
  {
    ask: "meera",
    text: "Which line matches?",
    options: [d("At the end of the week"), d("It conducted"), d("It plans to repeat")],
    answer: 0,
    why: "This line gives the number who filled in the feedback form.",
    then: dig(["At the end of the week"]),
  },
  {
    ask: "kiran",
    text: "Compare: survey 300 … feedback 180. True or False?",
    options: TF,
    answer: 1,
    why: "False — 300 students took the survey, but only 180 filled in the feedback form.",
    then: passage("digital", DIG, { label: A4, lit: [["It conducted"], ["At the end of the week", 3]] }),
  },
  {
    ask: "arjun",
    text: "(v) “The club plans to repeat the programme next semester.” The 🔍 found this line. True or False?",
    options: TF,
    answer: 0,
    why: "True — the club plans to repeat the programme next semester.",
    board: dig(["It plans to repeat"]),
    then: dig(["It plans to repeat", 1]),
  },
];

export function TrueFalseDemo() {
  return (
    <ScenePlayer
      topicId="enreading"
      conceptId="en-rc-tf"
      title="True or False? Underline, scan, compare"
      place="library"
      time="3:30 pm"
      cast={["meera", "kiran", "arjun"]}
      script={TF_SCRIPT}
      end={{ who: "meera", great: "Every verdict proved by a line in the passage — great detective work!", keep: "Underline key words, scan for the line, compare every detail. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Mark True only if…", options: ["the passage says the same thing", "it sounds right to you"], answer: 0, explain: "If any part differs, mark False. Do not use outside knowledge." },
        { kind: "choice", prompt: "Which words should you underline in a statement?", options: ["names, numbers, all, only, never", "the, a, and"], answer: 0, explain: "Underline key words (names, numbers, all, only, never)." },
        { kind: "choice", prompt: "Can you use outside knowledge?", options: ["No", "Yes"], answer: 0, explain: "Do not use outside knowledge." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Fact or opinion — the canteen */

const FO_BOXES: BBox[] = [
  { id: "fact", label: "Fact (can be checked)", tone: 1 },
  { id: "opinion", label: "Opinion (personal belief)", tone: 3 },
];
const FO = ["Fact: it can be checked and proved true or false", "Opinion: a personal belief or feeling"];
/** `text` has the signal word or phrase in [brackets]. */
function foBoard(text: string, signal: string, source: string, fact?: boolean): Board {
  return board(text, { label: source, boxes: FO_BOXES, marks: fact === undefined ? {} : { [signal]: { box: fact ? "fact" : "opinion", clue: !fact } } });
}
function foAsk(who: CastId, text: string, signal: string, source: string, fact: boolean, why: string, q = "Fact or opinion?"): Beat {
  return {
    ask: who,
    text: q,
    options: FO,
    answer: fact ? 0 : 1,
    why: `${why} ${fact ? `“${signal}” is a checkable detail, not an opinion word.` : `“${signal}” shows a personal view.`}`,
    board: foBoard(text, signal, source),
    then: foBoard(text, signal, source, fact),
  };
}

const FACT_SCRIPT: Beat[] = [
  { say: "ravi", text: "A fact is a statement that can be checked and proved true or false." },
  { say: "priya", text: "An opinion is a personal belief or feeling that cannot be proved. It often uses words like I think, best, should, beautiful." },
  foAsk("kiran", "The survey was conducted among [300 students].", "300 students", "F3", true, "You could check the survey records: 300 is a number.", "“The survey was conducted among 300 students.” Fact or opinion?"),
  foAsk("ravi", "Online classes are the [best] way to learn.", "best", "F3", false, "Best for whom? It is a belief and cannot be proved.", "“Online classes are the best way to learn.”"),
  {
    ask: "priya",
    text: "And does it use an opinion word (I think, best, should, beautiful, In my opinion)?",
    options: ["Yes, it has an opinion word", "No opinion word"],
    answer: 0,
    why: "“best” shows a personal view.",
  },
  foAsk("kiran", "At the end of the week, [180 students] filled in a feedback form.", "180 students", "A4 passage", true, "The forms can be counted.", "From the A4 passage:"),
  foAsk("ravi", "Students [should] choose activities that fit their timetable.", "should", "A1 passage", false, "It is advice: a view about what is right.", "From the A1 passage:"),
  foAsk("priya", "The cafeteria introduced [half portions].", "half portions", "A2 passage", true, "You could see whether half portions were introduced.", "From the A2 passage:"),
  foAsk("kiran", "[In my opinion], recorded lectures work best as a support tool.", "In my opinion", "Paragraph A3 model", false, "The writer says it is their opinion.", "And from a paragraph model:"),
  { say: "ravi", mood: "happy", text: "Telling them apart helps us answer using only what the passage states." },
];

export function FactOpinionDemo() {
  return (
    <ScenePlayer
      topicId="enreading"
      conceptId="en-rc-fact"
      title="Fact or opinion? Can you prove it?"
      place="canteen"
      time="1:00 pm"
      cast={["ravi", "priya", "kiran"]}
      script={FACT_SCRIPT}
      end={{ who: "priya", great: "Checkable facts in green, opinion words circled — sharp eyes!", keep: "Ask: could I check it? Look for I think, best, should. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "A fact is a statement that…", options: ["can be checked and proved true or false", "uses the word best"], answer: 0, explain: "A fact can be checked and proved true or false." },
        { kind: "choice", prompt: "Which is an opinion word?", options: ["should", "300", "feedback"], answer: 0, explain: "Opinions often use I think, best, should, beautiful." },
        { kind: "choice", prompt: "Why tell facts and opinions apart?", options: ["To answer using only what the passage states", "To write longer answers"], answer: 0, explain: "It helps us answer comprehension questions using only what the passage states." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Main idea — the library */

const REP = "F4 / A3 passage — first and last paragraphs";
const VOL = "A1 passage";

const MAIN_SCRIPT: Beat[] = [
  { say: "rao", text: "The main idea is the central point the writer wants to communicate; all other sentences support it." },
  { say: "priya", text: "Read the first paragraph — it is often stated there — and the last, which usually sums up.", board: passage("repair", [0, 4], { label: REP, sweep: true }) },
  {
    ask: "ravi",
    text: "Step 1: the first paragraph sets up…",
    options: ["A problem: useful items are thrown away and fill landfills", "A recipe", "The history of one town"],
    answer: 0,
    why: "Items are discarded although a small fix could keep them working.",
    then: passage("repair", [0, 4], { label: REP, lit: [["Discarded goods fill landfills", 2]] }),
  },
  {
    ask: "priya",
    text: "Step 2: the last paragraph sums up…",
    options: ["What repair cafés do: items last longer, skills, communities", "That repair cafés replace repair shops", "That gas repairs are risky"],
    answer: 0,
    why: "“Still, they help items last longer, teach useful skills and strengthen local communities.”",
    then: passage("repair", [0, 4], { label: REP, lit: [["Discarded goods fill landfills", 2], ["Still, they help", 2]] }),
  },
  {
    ask: "rao",
    text: "Step 3: what is the passage mostly about? One sentence.",
    options: ["Community repair events reduce waste and teach skills.", "Many repairs fail because spare parts are missing.", "Visitors stay for tea and conversation."],
    answer: 0,
    why: "It covers the whole passage; the others are single details.",
    then: card("Community repair events reduce waste and teach skills.", "Main idea", 1),
  },
  { say: "ravi", text: "Now the volunteering passage. Same method.", board: passage("volunteering", [0], { label: VOL, sweep: true }) },
  {
    ask: "priya",
    text: "Step 1: what is the opening point?",
    options: ["Volunteering is more than charity work", "Blood donation camps need planning", "Exams are stressful"],
    answer: 0,
    why: "“Volunteering is no longer seen only as charity work.”",
    then: passage("volunteering", [0], { label: VOL, lit: [["Volunteering is no longer", 2]] }),
  },
  {
    ask: "ravi",
    text: "Step 2: what does the concluding sentence say?",
    options: ["Planned sensibly, it benefits both the community and the volunteer", "Employers dislike volunteering", "Students should stop studying"],
    answer: 0,
    why: "“When it is planned sensibly, volunteering benefits both the community and the volunteer.”",
    then: passage("volunteering", [0], { label: VOL, lit: [["Volunteering is no longer", 2], ["When it is planned", 2]] }),
  },
  {
    ask: "rao",
    text: "Step 3: combine them. Which is the main idea?",
    options: [
      "Volunteering builds skills employers value and gives purpose, but it should fit the timetable so it benefits both the community and the student.",
      "Students who teach computer skills learn patience.",
      "Universities run blood donation camps.",
    ],
    answer: 0,
    why: "For the main idea, combine the opening point and the concluding sentence in your own words.",
    then: card("Volunteering builds skills employers value and gives purpose, but it should fit the timetable so it benefits both the community and the student.", "Main idea", 1),
  },
  { say: "priya", mood: "happy", text: "Opening point + concluding sentence = the main idea (2 marks in A1). Details support it; they are not the main idea." },
];

export function MainIdeaDemo() {
  return (
    <ScenePlayer
      topicId="enreading"
      conceptId="en-rc-main"
      title="First lines, last lines, one sentence"
      place="library"
      time="11:30 am"
      cast={["rao", "priya", "ravi"]}
      script={MAIN_SCRIPT}
      end={{ who: "rao", great: "The whole passage in one sentence — that’s the main idea!", keep: "Ask, “What is the passage mostly about?” Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "The main idea is…", options: ["the central point the writer wants to communicate", "the longest sentence"], answer: 0, explain: "All other sentences support it." },
        { kind: "choice", prompt: "Which question helps you find it?", options: ["“What is the passage mostly about?”", "“What is the first word?”"], answer: 0, explain: "Ask, “What is the passage mostly about?” and answer in one sentence." },
        { kind: "choice", prompt: "A good title covers…", options: ["the whole passage, not one detail", "one interesting detail"], answer: 0, explain: "Choose a short phrase that covers the whole passage, not one detail." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 5. Vocabulary from context and title (A1) — the classroom */

const v = (s: string) => line("volunteering", s);
const vol = (lit: Lit[], phrases: Lit[] = [], sweep = false) => passage("volunteering", [0], { label: VOL, lit, phrases, sweep });
const meaning = (word: string, m: string) => board(`[${word}] = [${m}]`, { label: "Word meaning", marks: { [word]: { tone: 2 }, [m]: { tone: 1, enter: true } }, para: true });

const VOCAB_SCRIPT: Beat[] = [
  { say: "meera", text: "Word detectives: read the sentence around the word, look for clues, and replace it with a simple word that keeps the meaning.", board: vol([], [], true) },
  { say: "kiran", text: "Answers come from the passage, not from outside knowledge. First word: initiative.", board: vol([], [["initiative"]]) },
  {
    ask: "arjun",
    text: "Step 1: which sentence is it in?",
    options: [v("Employers value"), v("Those who help")],
    answer: 0,
    why: "“Employers value these experiences because they show initiative and responsibility.”",
    then: vol([["Employers value", 2]]),
  },
  {
    ask: "meera",
    text: "Step 2: clue — what did the students do in the sentences before?",
    options: ["They chose to teach and organise camps without being told", "They wrote exams", "They complained to employers"],
    answer: 0,
    why: "Teaching schoolchildren and organising camps are things they started on their own.",
    then: vol([["Students who teach", 1], ["Those who help", 1], ["Employers value", 2]]),
  },
  {
    ask: "kiran",
    text: "Step 3: so initiative means…",
    options: ["the ability to start or do useful things on your own without being told", "a type of certificate", "fear of responsibility"],
    answer: 0,
    why: "It fits the clue and keeps the meaning of the sentence.",
    then: meaning("initiative", "the ability to start or do useful things on your own without being told"),
  },
  { say: "arjun", text: "Second: “planned sensibly”. Look at the sentence just before it.", board: vol([], [["sensibly"]]) },
  {
    ask: "meera",
    text: "Step 1: what does the sentence before warn about?",
    options: ["Choose activities that fit the timetable so studies are not affected", "Volunteer as much as possible", "Avoid volunteering"],
    answer: 0,
    why: "The warning is about balance: volunteering should not hurt studies.",
    then: vol([["However, students should", 1]], [["sensibly", 2]]),
  },
  {
    ask: "kiran",
    text: "Step 2: so “planned sensibly” means planned…",
    options: ["wisely and practically, in a balanced way", "quickly and carelessly", "secretly"],
    answer: 0,
    why: "It matches the balance described just before.",
    then: meaning("sensibly", "wisely and practically, in a balanced way"),
  },
  {
    ask: "arjun",
    text: "Last: which title covers the whole passage, not one detail?",
    options: ["Volunteering: Good for the Community and the Student", "Blood Donation Camps", "Teaching Computer Skills"],
    answer: 0,
    why: "Blood donation camps and computer skills are single examples; the passage is about volunteering helping both sides.",
    board: vol([], [], true),
    then: card("Title: Volunteering: Good for the Community and the Student", "A1 (a)", 1),
  },
  { say: "meera", mood: "happy", text: "Marks: title (1), two word meanings (2), main idea (2)." },
];

export function VocabDemo() {
  return (
    <ScenePlayer
      topicId="enreading"
      conceptId="en-rc-vocab"
      title="Read around the word"
      place="classroom"
      time="10:15 am"
      cast={["meera", "kiran", "arjun"]}
      script={VOCAB_SCRIPT}
      end={{ who: "kiran", great: "Clues found, meanings cracked, title chosen — all from the passage!", keep: "Read the sentences around the word for clues. Try the practice." }}
      challenges={[
        { kind: "choice", context: "From a passage: “Volunteering is no longer seen only as charity work. … Those who help organise blood donation camps develop planning and teamwork skills. … When it is planned sensibly, volunteering benefits both the community and the volunteer.” The task asks for a title, the meanings of two words and the main idea.", prompt: "The best title for this passage is…", options: ["Volunteering: Good for the Community and the Student", "Blood Donation Camps"], answer: 0, explain: "A title should cover the whole passage, not one detail: blood donation camps are only one example, while the passage is about how volunteering helps both the community and the volunteer." },
        { kind: "choice", context: "From a passage: “Volunteering is no longer seen only as charity work. … Those who help organise blood donation camps develop planning and teamwork skills. … When it is planned sensibly, volunteering benefits both the community and the volunteer.” The task asks for a title, the meanings of two words and the main idea.", prompt: "This task is marked out of 5. The two word meanings carry…", options: ["2 marks", "1 mark"], answer: 0, explain: "Marks: title (1), two word meanings (2), main idea (2)." },
        { kind: "choice", context: "From a passage: “Volunteering is no longer seen only as charity work. … Those who help organise blood donation camps develop planning and teamwork skills. … When it is planned sensibly, volunteering benefits both the community and the volunteer.” The task asks for a title, the meanings of two words and the main idea.", prompt: "For the main idea, you combine…", options: ["the opening point and the concluding sentence", "two random sentences"], answer: 0, explain: "Combine the opening point and the concluding sentence in your own words." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 6. Case study (A2): Part A and Part B — the canteen */

const f = (s: string) => line("food", s);
const FOOD = [0, 1, 2, 3];
const A2 = "A2 case study — campus food waste";
const food = (lit: Lit[] = [], sweep = false) => passage("food", FOOD, { label: A2, lit, sweep });

/** A Part A statement: the 🔍 lights its proof line, then True/False colours it. */
function caseTF(who: CastId, n: string, statement: string, proof: string, isTrue: boolean, reason: string): Beat {
  return {
    ask: who,
    text: `${n} “${statement}” The 🔍 found this line. True or False?`,
    options: TF,
    answer: isTrue ? 0 : 1,
    why: `${isTrue ? "True" : "False"} — ${reason}`,
    board: food([[proof]]),
    then: food([[proof, isTrue ? 1 : 3]]),
  };
}
/** Part B: find the line, then pick the best 2-mark answer. */
function caseShort(who: [CastId, CastId], question: string, where: string, best: string, weak: [string, string], why: string): Beat[] {
  const opts = [f(where), f("The team also set up"), f("At Riverdale University")].filter((o, i, a) => a.indexOf(o) === i);
  return [
    { ask: who[0], text: `${question} Which line holds the answer?`, options: opts, answer: 0, why: "Find the relevant sentences first.", board: food([], true), then: food([[where]]) },
    { ask: who[1], text: "Which is the best 2-mark answer?", options: [best, ...weak], answer: 0, why, then: card(best, "Your 2-mark answer", 1) },
  ];
}

const CASE_SCRIPT: Beat[] = [
  { say: "rao", text: "Case study time. Part A (5 × 1) checks exact facts through True/False statements, each supported by a reason from the passage.", board: food([], true) },
  { say: "meera", text: "Part B (5 × 2) needs short, complete answers: 1–2 sentences in our own words, using passage details. Answers come only from the passage." },
  {
    ask: "arjun",
    text: "A (i) “The student council formed a team that included cafeteria staff and university facilities staff.” Which line matches?",
    options: [f("The council formed a team"), f("The team first recorded"), f("The team also set up")],
    answer: 0,
    why: "This line talks about the same thing as the statement: who was in the team.",
    then: food([["The council formed a team"]]),
  },
  {
    ask: "meera",
    text: "Compare every detail. True or False?",
    options: TF,
    answer: 0,
    why: "True — the team included cafeteria staff, student volunteers and the university’s facilities office.",
    then: food([["The council formed a team", 1]]),
  },
  caseTF("rao", "A (ii)", "Students said they wanted larger portions and fewer ingredient details.", "The feedback showed", false, "students wanted smaller portions and clearer information about ingredients."),
  caseTF("arjun", "A (iii)", "The cafeteria offered a discounted meal during the final hour of service.", "In response", true, "the cafeteria offered a discounted meal during the final hour of service."),
  caseTF("meera", "A (iv)", "Students were allowed to distribute surplus food without staff supervision.", "Students were not allowed", false, "students were not allowed to handle or distribute food without staff supervision."),
  caseTF("rao", "A (v)", "The university is considering a collection point near the library.", "The university is now considering", true, "the university is considering adding a collection point near the library."),
  { say: "arjun", mood: "happy", text: "Part A done — every answer backed by a line. Now Part B: complete sentences, passage details." },
  ...caseShort(
    ["meera", "rao"],
    "B (ii) Name two changes the cafeteria made in response to student feedback.",
    "In response",
    "The cafeteria introduced half portions and displayed ingredient labels. It also offered a discounted meal during the final hour of service.",
    ["Half portions.", "The cafeteria should have served better food."],
    "Complete sentences with details from the passage. One word is not enough; an opinion is not in the passage.",
  ),
  ...caseShort(
    ["arjun", "meera"],
    "B (iv) What difficulty continued after three months?",
    "However, the team found",
    "Some students continued to buy packaged meals because they had limited time between classes.",
    ["Packaged meals.", "Students did not like the cafeteria food at all."],
    "It gives the difficulty and the reason, as the passage says. The third option is not stated in the passage.",
  ),
];

export function CaseStudyDemo() {
  return (
    <ScenePlayer
      topicId="enreading"
      conceptId="en-rc-case"
      title="Case study: Part A facts, Part B answers"
      place="canteen"
      time="12:45 pm"
      cast={["rao", "meera", "arjun"]}
      script={CASE_SCRIPT}
      end={{ who: "meera", great: "Every fact proved and every answer in full sentences — case solved!", keep: "Recheck numbers, names and words such as all or only. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "Part A of a case study is worth…", options: ["5 × 1 = 5 marks", "5 × 2 = 10 marks"], answer: 0, explain: "Part A (5 × 1) checks exact facts through True/False statements." },
        { kind: "choice", prompt: "A Part B answer should be…", options: ["1–2 complete sentences in your own words", "one word"], answer: 0, explain: "Write 1–2 complete sentences in your own words." },
        { kind: "choice", prompt: "Each True/False answer should be supported by…", options: ["a reason from the passage", "your opinion"], answer: 0, explain: "Each answer should be supported by a reason from the passage." },
      ]}
    />
  );
}
