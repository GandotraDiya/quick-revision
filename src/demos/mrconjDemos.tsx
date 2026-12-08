import { useState } from "react";
import { CONJ_PAIRS } from "../data/mrconj";
import { board, fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Conjunctions (Malla Reddy): a busy exam week told through small scenes, a “which conjunction?” panel
 * for the eight meanings, a comma tapper, and sentence cards that snap together (with the label and the
 * comma) for the five Set 1 Q4 pairs. Sentences come from the question bank (F1–F3, A1).
 * ---------------------------------------------------------------------------------------------- */

const CONJ_BOXES: BBox[] = [
  { id: "conj", label: "Conjunction", tone: 3 },
  { id: "meaning", label: "Meaning clue", tone: 2 },
];

type FillItem = { before: string; after: string; answer: string; meaning: string };

/** A sentence with one gap; pick the conjunction. One try per sentence; Next moves on. */
function ConjFill({ title, items, options }: { title: string; items: FillItem[]; options: string[] }) {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const it = items[i];
  const ok = pick === it.answer;
  return (
    <Lab title={title} note="Pick the conjunction that gives the right meaning. One try per sentence.">
      <p className="mre-sentence" key={i}>
        {it.before}
        <span className={pick ? `mre-slot mre-pop ${ok ? "is-ok" : "is-bad"}` : "mre-slot"}>{pick ? it.answer : "____"}</span>
        {it.after}
      </p>
      <Picker label="Conjunction" options={options.map((o) => ({ value: o, label: o }))} value={pick} onPick={(v) => !pick && setPick(v)} states={pick ? { [pick]: ok ? "ok" : "bad" } : undefined} />
      {pick ? <Say ok={ok}>{ok ? `${it.answer}: ${it.meaning}.` : `You chose ${pick}. It is ${it.answer}: ${it.meaning}.`}</Say> : <Say>Sentence {i + 1} of {items.length}.</Say>}
      {pick ? (
        <div className="mre-row">
          <button
            type="button"
            className="mre-btn is-main"
            onClick={() => {
              setI((v) => (v + 1) % items.length);
              setPick(null);
            }}
          >
            {i + 1 < items.length ? "Next sentence" : "Start again"}
          </button>
        </div>
      ) : null}
    </Lab>
  );
}

/* ----------------------------------------------------------------- 1. and, but, or, so */

const S1 = "The main road was blocked, ____ we took a longer route.";
const SIMPLE_SCRIPT: Beat[] = [
  { say: "ravi", text: "I was late for the seminar today. “The main road was blocked, ____ we took a longer route.”", board: fillBlanks(S1, [], 0, { label: "F1 · and, but, or, so", boxes: CONJ_BOXES }) },
  { say: "rao", text: "and adds an idea. but shows contrast. or gives a choice. so shows a result." },
  {
    ask: "arjun",
    text: "Taking a longer route is the result of the blocked road. Which conjunction?",
    options: ["so", "but", "or"],
    answer: 0,
    why: "so shows a result: The main road was blocked, so we took a longer route.",
    then: fillBlanks(S1, ["so"], 1, { label: "so → shows a result", boxes: CONJ_BOXES, box: ["conj"], fresh: true, marks: { blocked: { box: "meaning" } } }),
  },
  {
    ask: "ravi",
    text: "“I wanted to attend the seminar, ____ I had an exam that day.” Which one shows contrast?",
    options: ["but", "and", "so"],
    answer: 0,
    why: "but shows contrast.",
    then: fillBlanks("I wanted to attend the seminar, ____ I had an exam that day.", ["but"], 1, { label: "but → shows contrast", boxes: CONJ_BOXES, box: ["conj"], fresh: true }),
  },
  {
    ask: "rao",
    text: "“You can call me ____ send a message.” Which one gives a choice?",
    options: ["or", "and", "but"],
    answer: 0,
    why: "or gives a choice.",
    then: fillBlanks("You can call me ____ send a message.", ["or"], 1, { label: "or → gives a choice", boxes: CONJ_BOXES, box: ["conj"], fresh: true }),
  },
  { say: "arjun", mood: "happy", text: "And “I attend lectures and take notes”: and just adds an idea." },
];

const SIMPLE_ITEMS: FillItem[] = [
  { before: "I attend lectures ", after: " take notes.", answer: "and", meaning: "adds an idea" },
  { before: "I wanted to attend the seminar, ", after: " I had an exam that day.", answer: "but", meaning: "shows contrast" },
  { before: "You can call me ", after: " send a message.", answer: "or", meaning: "gives a choice" },
  { before: "The main road was blocked, ", after: " we took a longer route.", answer: "so", meaning: "shows a result" },
];

export function MrConjSimpleDemo() {
  return (
    <ScenePlayer
      topicId="mrconj"
      conceptId="en-mr-conj-simple"
      title="A blocked road on seminar day"
      place="busstop"
      time="8:40 am"
      cast={["ravi", "arjun", "rao"]}
      script={SIMPLE_SCRIPT}
      end={{ who: "arjun", great: "Adds, contrast, choice, result!", keep: "Ask what the second part does to the first. Try the practice." }}
      extra={<ConjFill title="Which conjunction?" items={SIMPLE_ITEMS} options={["and", "but", "or", "so"]} />}
      challenges={[
        { kind: "choice", prompt: "“but” shows…", options: ["contrast", "a result", "a choice"], answer: 0, explain: "but: shows contrast." },
        { kind: "choice", prompt: "“so” shows…", options: ["a result", "a reason", "a choice"], answer: 0, explain: "so: shows a result." },
        { kind: "choice", prompt: "“You can call me ____ send a message.”", options: ["or", "so", "but"], answer: 0, explain: "or: gives a choice." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. because, although, unless, until */

const M1 = "You will miss the bus ____ you leave now.";
const MORE_SCRIPT: Beat[] = [
  { say: "kiran", text: "Ms. Rao called out at the bus stop: “You will miss the bus ____ you leave now.”", board: fillBlanks(M1, [], 0, { label: "F2 · because, although, unless, until", boxes: CONJ_BOXES }) },
  { say: "rao", text: "because gives a reason. although shows contrast, something unexpected. unless means “if not”. until means up to a time." },
  {
    ask: "meera",
    text: "“You will miss the bus if you do not leave now.” Which word means “if not”?",
    options: ["unless", "until", "because"],
    answer: 0,
    why: "unless means “if not”.",
    then: fillBlanks(M1, ["unless"], 1, { label: "unless → if not", boxes: CONJ_BOXES, box: ["conj"], fresh: true }),
  },
  {
    ask: "kiran",
    text: "“He stayed at home ____ he had a high fever.” The fever is the reason. Which word?",
    options: ["because", "although", "unless"],
    answer: 0,
    why: "because gives a reason.",
    then: fillBlanks("He stayed at home ____ he had a high fever.", ["because"], 1, { label: "because → gives a reason", boxes: CONJ_BOXES, box: ["conj"], fresh: true, marks: { fever: { box: "meaning" } } }),
  },
  {
    ask: "rao",
    text: "“____ she was very tired, she completed her assignment.” Tired, yet she finished: unexpected. Which word?",
    options: ["Although", "Because", "Until"],
    answer: 0,
    why: "although shows contrast (something unexpected).",
    then: fillBlanks("____ she was very tired, she completed her assignment.", ["Although"], 1, { label: "although → something unexpected", boxes: CONJ_BOXES, box: ["conj"], fresh: true }),
  },
  { say: "meera", mood: "happy", text: "And until is up to a time: Wait here until the bell rings." },
];

const MORE_ITEMS: FillItem[] = [
  { before: "He stayed at home ", after: " he had a high fever.", answer: "because", meaning: "gives a reason" },
  { before: "", after: " she was very tired, she completed her assignment.", answer: "Although", meaning: "shows contrast (something unexpected)" },
  { before: "You will miss the bus ", after: " you leave now.", answer: "unless", meaning: "means “if not”" },
  { before: "Wait here ", after: " the bell rings.", answer: "until", meaning: "up to a time" },
];

export function MrConjMoreDemo() {
  return (
    <ScenePlayer
      topicId="mrconj"
      conceptId="en-mr-conj-more"
      title="Hurry, or miss the bus"
      place="busstop"
      time="8:10 am"
      cast={["kiran", "meera", "rao"]}
      script={MORE_SCRIPT}
      end={{ who: "meera", great: "Reason, surprise, if not, up to a time!", keep: "unless = if not; until = up to a time. Try the practice." }}
      extra={
        <ConjFill
          title="Which conjunction?"
          items={MORE_ITEMS}
          options={["because", "Although", "unless", "until"]}
        />
      }
      challenges={[
        { kind: "choice", prompt: "“Wait here ____ the bell rings.”", options: ["until", "unless", "although"], answer: 0, explain: "until: up to a time." },
        { kind: "choice", prompt: "Which conjunction gives a reason?", options: ["because", "although", "or"], answer: 0, explain: "because: gives a reason." },
        { kind: "choice", prompt: "“although” shows…", options: ["contrast (something unexpected)", "a reason", "a choice"], answer: 0, explain: "although: shows contrast (something unexpected)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Commas */

const C1 = "The road was blocked, so we took a longer route.";
const COMMA_SCRIPT: Beat[] = [
  { say: "priya", text: "My draft: “The road was blocked so we took a longer route.” Ms. Rao circled it. Why?" },
  {
    ask: "rao",
    text: "so joins two full sentences here. Where does the comma go?",
    options: ["before so", "after so", "no comma"],
    answer: 0,
    why: "Put a comma before but and so when they join two full sentences.",
    then: board(C1, { label: "F3 · comma before so", boxes: CONJ_BOXES, marks: { so: { box: "conj" } } }),
  },
  {
    ask: "priya",
    text: "“Although she was tired she completed her work.” Where does the comma go?",
    options: ["after the first part: …tired, she…", "before Although", "after Although"],
    answer: 0,
    why: "When a sentence starts with Although, put a comma after the first part.",
    then: board("Although she was tired, she completed her work.", { label: "Comma after the Although part", boxes: CONJ_BOXES, marks: { Although: { box: "conj" } } }),
  },
  {
    ask: "rao",
    text: "“He stayed at home because he had a high fever.” Do we need a comma before because?",
    options: ["No", "Yes, before because"],
    answer: 0,
    why: "No comma is needed before because in most sentences.",
    then: board("He stayed at home because he had a high fever.", { label: "No comma before because", boxes: CONJ_BOXES, marks: { because: { box: "conj" } } }),
  },
];

const COMMA_SETS: { words: string[]; answer: number; why: string }[] = [
  { words: ["The", "road", "was", "blocked", "so", "we", "took", "a", "longer", "route."], answer: 4, why: "A comma before so: The road was blocked, so we took a longer route." },
  { words: ["Although", "she", "was", "tired", "she", "completed", "her", "work."], answer: 4, why: "After the first part: Although she was tired, she completed her work." },
  { words: ["I", "wanted", "to", "attend", "the", "seminar", "but", "I", "had", "an", "exam", "that", "day."], answer: 6, why: "A comma before but: I wanted to attend the seminar, but I had an exam that day." },
];

function CommaTapper() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const set = COMMA_SETS[i];
  const ok = pick === set.answer;
  return (
    <Lab title="Tap where the comma goes" note="Tap the gap for the comma. One try per sentence.">
      <p className="mre-sentence mre-gapline">
        {set.words.map((w, k) => (
          <span key={`${i}-${k}`} className="mre-gapword">
            {k > 0 ? (
              pick === k || (pick != null && k === set.answer) ? (
                <span className={`mre-comma mre-pop ${k === set.answer ? "is-ok" : "is-bad"}`}>,</span>
              ) : (
                <button type="button" className="mre-gap" disabled={pick != null} aria-label={`Comma before “${w}”`} onClick={() => setPick(k)}>
                  ,
                </button>
              )
            ) : null}
            <span>{w}</span>
          </span>
        ))}
      </p>
      {pick != null ? <Say ok={ok}>{ok ? set.why : `Not there. ${set.why}`}</Say> : <Say>Sentence {i + 1} of {COMMA_SETS.length}.</Say>}
      {pick != null ? (
        <div className="mre-row">
          <button
            type="button"
            className="mre-btn is-main"
            onClick={() => {
              setI((v) => (v + 1) % COMMA_SETS.length);
              setPick(null);
            }}
          >
            {i + 1 < COMMA_SETS.length ? "Next sentence" : "Start again"}
          </button>
        </div>
      ) : null}
    </Lab>
  );
}

export function MrConjCommaDemo() {
  return (
    <ScenePlayer
      topicId="mrconj"
      conceptId="en-mr-conj-comma"
      title="Ms. Rao’s red circles"
      place="classroom"
      time="10:00 am"
      cast={["priya", "rao"]}
      script={COMMA_SCRIPT}
      end={{ who: "priya", great: "Comma before but and so, after the Although part!", keep: "but/so: comma before. because: no comma. Try the practice." }}
      extra={<CommaTapper />}
      challenges={[
        { kind: "choice", prompt: "Which needs a comma before the conjunction?", options: ["so (joining two full sentences)", "because", "and in “lectures and notes”"], answer: 0, explain: "Put a comma before but and so when they join two full sentences." },
        { kind: "choice", prompt: "Choose the correct sentence.", options: ["Although she was tired, she completed her work.", "Although, she was tired she completed her work."], answer: 0, explain: "When a sentence starts with Although, put a comma after the first part." },
        { kind: "choice", prompt: "Choose the correct sentence.", options: ["He stayed at home because he had a high fever.", "He stayed at home, because, he had a high fever."], answer: 0, explain: "No comma is needed before because in most sentences." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Set 1 Q4: sentence cards */

const L = "abcde";
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const stop = (s: string) => s.replace(/\.$/, "");

const JOIN_CONTEXT = "Exam task (Set 1 Q4): join each pair of sentences into one sentence, using the conjunction given in brackets.";

const JOIN_SCRIPT: Beat[] = [
  { say: "rao", text: "Set 1 Q4: combine each pair into one sentence, using the conjunction in brackets. One mark each." },
  {
    ask: "arjun",
    text: "(b) “The main road was blocked. We took a longer route.” (so) Which is right?",
    options: ["The main road was blocked, so we took a longer route.", "The main road was blocked so. We took a longer route.", "So the main road was blocked, we took a longer route."],
    answer: 0,
    why: "Drop the full stop, add a comma and so; “We” becomes “we”.",
    then: board(CONJ_PAIRS[1].answer, { label: "(b) so → result", boxes: CONJ_BOXES, marks: { so: { box: "conj" } } }),
  },
  {
    ask: "kiran",
    text: "(d) “She was very tired. She completed her assignment.” (although) Where does Although go?",
    options: ["At the start, with a comma after the first part", "In the middle, after a full stop", "At the end"],
    answer: 0,
    why: "Although she was very tired, she completed her assignment.",
    then: board(CONJ_PAIRS[3].answer, { label: "(d) although → unexpected", boxes: CONJ_BOXES, marks: { Although: { box: "conj" } } }),
  },
  {
    ask: "arjun",
    text: "(c) “You will miss the bus. You leave now.” (unless) Which is right?",
    options: ["You will miss the bus unless you leave now.", "You will miss the bus, unless. You leave now.", "Unless you will miss the bus you leave now."],
    answer: 0,
    why: "unless = if not: You will miss the bus unless you leave now.",
    then: board(CONJ_PAIRS[2].answer, { label: "(c) unless → if not", boxes: CONJ_BOXES, marks: { unless: { box: "conj" } } }),
  },
];

function CardSnap() {
  const [p, setP] = useState(0);
  const [joined, setJoined] = useState(false);
  const [key, replay] = useReplay();
  const pair = CONJ_PAIRS[p];
  const first = pair.conj === "although";
  const comma = pair.conj === "but" || pair.conj === "so" || first;
  return (
    <Lab title="Snap the sentence cards together" note="Pick a pair, then press Join. Watch the full stop go, the conjunction arrive and the comma appear." onReplay={joined ? replay : undefined}>
      <Picker
        label="Pair"
        options={CONJ_PAIRS.map((x, i) => ({ value: String(i), label: `(${L[i]}) ${x.conj}` }))}
        value={String(p)}
        onPick={(v) => {
          setP(Number(v));
          setJoined(false);
        }}
      />
      {!joined ? (
        <div className="mre-cards" key={`a-${p}`}>
          <span className="mre-card mre-rise">{pair.a}</span>
          <span className="mre-card mre-rise">{pair.b}</span>
          <span className="mre-card is-conj mre-pop">({pair.conj})</span>
        </div>
      ) : (
        <p className="mre-sentence mre-snap" key={`j-${p}-${key}`}>
          {first ? (
            <>
              <b className="mre-cj mre-pop">Although</b> {lower(stop(pair.a))}
              <b className="mre-comma is-ok mre-pop">,</b> {lower(pair.b)}
            </>
          ) : (
            <>
              <span className="mre-snap-l">{stop(pair.a)}</span>
              {comma ? <b className="mre-comma is-ok mre-pop">,</b> : null} <b className="mre-cj mre-pop">{pair.conj}</b> <span className="mre-snap-r">{lower(pair.b)}</span>
            </>
          )}
        </p>
      )}
      <div className="mre-row">
        <button type="button" className="mre-btn is-main" onClick={() => setJoined((v) => !v)}>
          {joined ? "Split again" : "Join"}
        </button>
        {joined ? <span className="mre-count">{comma ? (first ? "Although first; comma after the first part" : `comma before ${pair.conj}`) : `no comma before ${pair.conj}`}</span> : null}
      </div>
      {joined ? <Say ok={true}>({L[p]}) {pair.answer}</Say> : null}
    </Lab>
  );
}

export function MrConjJoinDemo() {
  return (
    <ScenePlayer
      topicId="mrconj"
      conceptId="en-mr-conj-join"
      title="Five pairs, five conjunctions"
      place="classroom"
      time="12:00 pm"
      cast={["arjun", "kiran", "rao"]}
      script={JOIN_SCRIPT}
      end={{ who: "kiran", great: "Full stop out, conjunction in, comma where it belongs!", keep: "Use exactly the conjunction in brackets. Try the practice." }}
      extra={<CardSnap />}
      challenges={[
        { kind: "choice", prompt: "(a) I wanted to attend the seminar. I had an exam that day. (but)", context: JOIN_CONTEXT, options: ["I wanted to attend the seminar, but I had an exam that day.", "I wanted to attend the seminar but, I had an exam that day.", "But I wanted to attend the seminar, I had an exam that day."], answer: 0, explain: "(a) I wanted to attend the seminar, but I had an exam that day." },
        { kind: "choice", prompt: "(e) He stayed at home. He had a high fever. (because)", context: JOIN_CONTEXT, options: ["He stayed at home because he had a high fever.", "He stayed at home, because. He had a high fever.", "Because he stayed at home he had a high fever."], answer: 0, explain: "(e) He stayed at home because he had a high fever." },
        { kind: "choice", prompt: "How many marks for each combined sentence in Q4?", context: JOIN_CONTEXT, options: ["1", "½", "2"], answer: 0, explain: "1 per grammatical sentence using the specified conjunction and preserving the intended meaning." },
      ]}
    />
  );
}
