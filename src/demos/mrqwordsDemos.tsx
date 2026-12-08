import { useMemo, useState } from "react";
import { BUS_TIMETABLE } from "../data/mrqwords";
import { board, ScenePlayer, type BBox, type Beat } from "./enScene";
import { displayOrder } from "./genaiPractice";
import { Lab, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Question Words (Malla Reddy): the bus stop on the first day. Meera, a new student, asks Kiran about the
 * buses. Students build questions from word chips (question word + does + the bus + base verb), and the
 * matching cell of the Set 1 Q2 timetable glows; How long shows 7:30 → 8:20 = 50 minutes.
 * ---------------------------------------------------------------------------------------------- */

const QW_BOXES: BBox[] = [
  { id: "qw", label: "Question word", tone: 1 },
  { id: "aux", label: "do / does", tone: 2 },
  { id: "subj", label: "Subject", tone: 3 },
  { id: "verb", label: "Base verb", tone: 4 },
];

/* ----------------------------------------------------------------- shared: question builder + timetable */

type Cell = [number, number];
type BuildItem = { tokens: string[]; extra?: string[]; answer?: string; cells?: Cell[]; calc?: boolean; note: string };

function Timetable({ glow }: { glow: Cell[] }) {
  const on = (r: number, c: number) => glow.some(([gr, gc]) => gr === r && gc === c);
  return (
    <div className="mre-tt-wrap">
      <table className="mre-tt">
        <thead>
          <tr>
            {BUS_TIMETABLE.headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {BUS_TIMETABLE.rows.map((row, r) => (
            <tr key={row[0]}>
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row" className={on(r, c) ? "is-glow mre-glow" : undefined}>
                    {cell}
                  </th>
                ) : (
                  <td key={c} className={on(r, c) ? "is-glow mre-glow" : undefined}>
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function HowLong() {
  return (
    <div className="mre-calc mre-rise" aria-label="7:30 a.m. to 8:20 a.m. is 50 minutes">
      <span className="mre-calc-bar">
        <span className="mre-calc-a">7:30 → 8:00 · 30 min</span>
        <span className="mre-calc-b">8:00 → 8:20 · 20 min</span>
      </span>
      <b>30 + 20 = 50 minutes</b>
    </div>
  );
}

/** Two pieces joined with exactly one full stop between them. */
const sentence = (a: string, b: string) => `${a}${/[.?!]$/.test(a) ? "" : "."} ${b}`;

function QuestionBuilder({ items, table = false }: { items: BuildItem[]; table?: boolean }) {
  const [k, setK] = useState(0);
  const [built, setBuilt] = useState<string[]>([]);
  const [key, replay] = useReplay();
  const item = items[k];
  const pool = useMemo(() => {
    const all = [...item.tokens, ...(item.extra ?? [])];
    return displayOrder(all.join("|"), all.length).map((i) => all[i]);
  }, [item]);
  const left = pool.filter((t) => !built.includes(t));
  const full = built.length === item.tokens.length;
  const ok = full ? built.join(" ") === item.tokens.join(" ") : null;
  const go = (n: number) => {
    setK(n);
    setBuilt([]);
  };
  return (
    <>
      <div className="mre-row" role="group" aria-label="Question">
        {items.map((it, i) => (
          <button key={i} type="button" className={i === k ? "mre-chipbtn is-on" : "mre-chipbtn"} aria-pressed={i === k} onClick={() => go(i)}>
            {i + 1}. {it.tokens[0]}
          </button>
        ))}
      </div>
      <div className={`mre-build${ok == null ? "" : ok ? " is-ok" : " is-bad"}`} aria-live="polite">
        {built.length ? (
          built.map((t, i) => (
            <span key={`${t}${i}`} className="mre-build-chip mre-pop">
              {t}
            </span>
          ))
        ) : (
          <span className="mre-hint">Tap the chips in order to build the question.</span>
        )}
      </div>
      {!full ? (
        <div className="mre-chiprow" role="group" aria-label="Word chips">
          {left.map((t, i) => (
            <button key={`${t}${i}`} type="button" className="mre-chipbtn" onClick={() => setBuilt((b) => [...b, t])}>
              {t}
            </button>
          ))}
        </div>
      ) : null}
      <div className="mre-row">
        <button type="button" className="mre-btn is-quiet" onClick={() => setBuilt((b) => b.slice(0, -1))} disabled={!built.length}>
          ↶ Undo
        </button>
        <button type="button" className="mre-btn is-quiet" onClick={() => setBuilt([])} disabled={!built.length}>
          Clear
        </button>
        {ok ? (
          <button type="button" className="mre-btn is-quiet" onClick={replay}>
            ↻ Replay
          </button>
        ) : null}
        {k < items.length - 1 && ok ? (
          <button type="button" className="mre-btn is-main" onClick={() => go(k + 1)}>
            Next question ▶
          </button>
        ) : null}
      </div>
      {ok != null ? <Say ok={ok}>{ok ? sentence(`${item.tokens.join(" ")}${item.answer ? ` → ${item.answer}` : ""}`, item.note) : sentence(`Not quite: ${built.join(" ")}`, `${item.note} Tap Clear and try again.`)}</Say> : null}
      {table ? (
        <div key={`${k}-${ok}-${key}`}>
          <Timetable glow={ok ? item.cells ?? [] : []} />
          {ok && item.calc ? <HowLong /> : null}
        </div>
      ) : null}
    </>
  );
}

/* ----------------------------------------------------------------- 1. What each question word asks */

const WORDS_SCRIPT: Beat[] = [
  { say: "meera", mood: "confused", text: "It’s my first day and I have so many questions about the buses! Which question word do I use?" },
  { say: "kiran", text: "Each question word asks about one thing. Tell me what you want to know, and we’ll pick the word." },
  {
    ask: "kiran",
    text: "You want the clock time the bus leaves. Which question word?",
    options: ["What time", "When", "How long"],
    answer: 0,
    why: "What time asks about clock time: What time does the bus leave?",
    then: board("What time does the bus leave?", { label: "F1 · clock time", boxes: QW_BOXES, marks: { "What": { box: "qw" } } }),
  },
  {
    ask: "meera",
    text: "I want to know the person behind the wheel.",
    options: ["Who", "Whose", "Which"],
    answer: 0,
    why: "Who asks about a person: Who drives the bus?",
    then: board("Who drives the bus?", { label: "F1 · a person", boxes: QW_BOXES, marks: { Who: { box: "qw" } } }),
  },
  {
    ask: "kiran",
    text: "Someone left a bag at the stop. You want to know the owner.",
    options: ["Whose", "Who", "What"],
    answer: 0,
    why: "Whose asks about the owner: Whose bag is this?",
    then: board("Whose bag is this?", { label: "F1 · the owner", boxes: QW_BOXES, marks: { Whose: { box: "qw" } } }),
  },
  {
    ask: "meera",
    text: "I want to know the duration of the journey.",
    options: ["How long", "How many", "When"],
    answer: 0,
    why: "How long asks about duration: How long does the journey take?",
    then: board("How long does the journey take?", { label: "F1 · duration", boxes: QW_BOXES, marks: { How: { box: "qw" }, long: { box: "qw" } } }),
  },
  {
    ask: "kiran",
    text: "There are three buses. You want to choose one from the group.",
    options: ["Which", "What", "Where"],
    answer: 0,
    why: "Which asks about a choice from a group: Which bus arrives first?",
    then: board("Which bus arrives first?", { label: "F1 · a choice from a group", boxes: QW_BOXES, marks: { Which: { box: "qw" } } }),
  },
  { say: "kiran", mood: "happy", text: "And: Where (a place), When (a time or day), Why (a reason), How (the way or condition), How many (a number of countable things)." },
];

const WORDS: [string, string, string][] = [
  ["What", "a thing or information", "What is your name?"],
  ["What time", "clock time", "What time does the bus leave?"],
  ["Where", "a place", "Where do you live?"],
  ["When", "a time or day", "When is the exam?"],
  ["Who", "a person", "Who drives the bus?"],
  ["Whose", "the owner", "Whose bag is this?"],
  ["Which", "a choice from a group", "Which bus arrives first?"],
  ["Why", "a reason", "Why are you late?"],
  ["How", "the way or condition", "How do you travel to college?"],
  ["How many", "a number of countable things", "How many students came?"],
  ["How long", "duration", "How long does the journey take?"],
];

function WordCards() {
  const [i, setI] = useState<number | null>(null);
  const [key, replay] = useReplay();
  return (
    <Lab title="Question-word cards" note="Tap a question word to see what it asks about, with an example." onReplay={i != null ? replay : undefined}>
      <div className="mre-chiprow" role="group" aria-label="Question words">
        {WORDS.map(([w], k) => (
          <button key={w} type="button" className={k === i ? "mre-chipbtn is-on" : "mre-chipbtn"} aria-pressed={k === i} onClick={() => setI(k)}>
            {w}
          </button>
        ))}
      </div>
      {i != null ? (
        <div className="mre-qcard mre-pop" key={`${i}-${key}`}>
          <b>{WORDS[i][0]}</b>
          <span>asks about {WORDS[i][1]}</span>
          <em>{WORDS[i][2]}</em>
        </div>
      ) : (
        <Say>Each question word asks about one kind of information.</Say>
      )}
    </Lab>
  );
}

export function MrQwWordsDemo() {
  return (
    <ScenePlayer
      topicId="mrqwords"
      conceptId="en-mr-qw-words"
      title="Meera’s first day at the bus stop"
      place="busstop"
      time="7:10 am"
      cast={["meera", "kiran"]}
      script={WORDS_SCRIPT}
      end={{ who: "meera", great: "Now I know which word to use for every question!", keep: "Ask yourself: a person, a place, a time, a choice or a duration? Try the practice." }}
      extra={<WordCards />}
      challenges={[
        { kind: "choice", prompt: "Which question word asks about a reason?", options: ["Why", "How", "What"], answer: 0, explain: "Why asks about a reason: Why are you late?" },
        { kind: "choice", prompt: "How many asks about…", options: ["a number of countable things", "duration", "the way or condition"], answer: 0, explain: "How many: a number of countable things. How many students came?" },
        { kind: "choice", prompt: "When asks about…", options: ["a time or day", "clock time only", "a place"], answer: 0, explain: "When: a time or day. When is the exam?" },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Word order */

const ORDER_SCRIPT: Beat[] = [
  { say: "meera", text: "Kiran, “Where the bus departs?”", board: board("Where the bus departs?", { label: "F2 · word order", boxes: QW_BOXES, marks: { departs: { bad: true } } }) },
  { say: "kiran", text: "Close! In the Present Simple a Wh- question goes: Question word + do/does + subject + base verb?" },
  {
    ask: "kiran",
    text: "Step 1: after “Where”, which helper word comes for “the Route 1 bus” (singular)?",
    options: ["does", "do", "is"],
    answer: 0,
    why: "The subject is singular (the bus), so does.",
    then: board("Where does …", { label: "F2 · word order", boxes: QW_BOXES, marks: { Where: { box: "qw" }, does: { box: "aux" } } }),
  },
  {
    ask: "meera",
    text: "Step 2: after does, which verb form?",
    options: ["depart (base verb)", "departs", "departed"],
    answer: 0,
    why: "After do/does the verb goes back to its base form.",
    then: board("Where does [the Route 1 bus] depart from?", { label: "F2 · word order", boxes: QW_BOXES, marks: { Where: { box: "qw" }, does: { box: "aux" }, "the Route 1 bus": { box: "subj" }, depart: { box: "verb" } } }),
  },
  {
    ask: "kiran",
    text: "With “be” there is no do/does. Which is right?",
    options: ["Where is the library?", "Where does the library is?", "Where the library is?"],
    answer: 0,
    why: "With “be”, use: Question word + am/is/are + subject? Where is the library?",
    then: board("Where is [the library]?", { label: "F2 · with be", boxes: QW_BOXES, marks: { Where: { box: "qw" }, "the library": { box: "subj" } } }),
  },
  {
    ask: "meera",
    text: "And when I ask about the driver?",
    options: ["Who drives the Uppal bus?", "Who does drive the Uppal bus?", "Who the Uppal bus drives?"],
    answer: 0,
    why: "When the question word is the subject, no do/does is needed: Who drives the Uppal bus?",
    then: board("Who drives [the Uppal bus]?", { label: "F2 · question word = subject", boxes: QW_BOXES, marks: { Who: { box: "qw", tag: "subject" } } }),
  },
];

export function MrQwOrderDemo() {
  return (
    <ScenePlayer
      topicId="mrqwords"
      conceptId="en-mr-qw-order"
      title="Where does the bus depart from?"
      place="busstop"
      time="7:12 am"
      cast={["meera", "kiran"]}
      script={ORDER_SCRIPT}
      end={{ who: "kiran", great: "Question word, does, subject, base verb — perfect order!", keep: "Remember: does takes the -s, the main verb stays in its base form. Try the practice." }}
      extra={
        <Lab title="Build the question" note="Tap the chips in the right order. Watch out for the extra chip.">
          <QuestionBuilder
            items={[
              { tokens: ["Where", "does", "the Route 1 bus", "depart from?"], extra: ["departs from?"], note: "Question word + do/does + subject + base verb?" },
              { tokens: ["Where", "is", "the library?"], extra: ["does"], note: "With be: Question word + am/is/are + subject?" },
              { tokens: ["Who", "drives", "the Uppal bus?"], extra: ["does"], note: "Who is the subject, so no do/does is needed." },
            ]}
          />
        </Lab>
      }
      challenges={[
        { kind: "choice", prompt: "The word order of a Wh- question in the Present Simple is…", options: ["Question word + do/does + subject + base verb?", "Question word + subject + verb-s?"], answer: 0, explain: "Question word + do/does + subject + base verb?" },
        { kind: "choice", prompt: "Which is correct?", options: ["Where does the Route 1 bus depart from?", "Where the bus departs?"], answer: 0, explain: "not “Where the bus departs?”" },
        { kind: "choice", prompt: "Why is there no does in “Who drives the Uppal bus?”", options: ["The question word is the subject", "drives is a base verb", "It uses be"], answer: 0, explain: "When the question word is the subject, no do/does is needed." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. The bus timetable (Set 1 Q2) */

const BUS_SCRIPT: Beat[] = [
  { say: "rao", text: "Mid-2 Set 1, Question 2: study the college bus timetable and frame five questions with different question words, each with its answer. Half a mark for the question, half for the answer." },
  { say: "meera", text: "My first question: “What time does the Secunderabad bus depart?”", board: board("What time does [the Secunderabad bus] depart?", { label: "Set 1 Q2 · (1)", boxes: QW_BOXES, marks: { What: { box: "qw" }, time: { box: "qw" }, does: { box: "aux" }, "the Secunderabad bus": { box: "subj" }, depart: { box: "verb" } } }) },
  {
    ask: "kiran",
    text: "Look at the Departure column for Route 1. The answer?",
    options: ["7:15 a.m.", "8:30 a.m.", "7:00 a.m."],
    answer: 0,
    why: "Route 1 – Secunderabad departs at 7:15 a.m.",
  },
  { say: "meera", text: "Question 2: “Which bus arrives at college first?”", board: board("Which bus arrives at college first?", { label: "Set 1 Q2 · (2)", boxes: QW_BOXES, marks: { Which: { box: "qw" }, bus: { box: "qw" } } }) },
  {
    ask: "kiran",
    text: "Compare the arrival times 8:30, 8:20 and 8:35. Which bus is first?",
    options: ["Route 2, the Kompally bus", "Route 1, the Secunderabad bus", "Route 3, the Uppal bus"],
    answer: 0,
    why: "8:20 a.m. is the earliest arrival: Route 2, the Kompally bus.",
  },
  { say: "meera", text: "Question 4: “How long does the Kompally bus take to reach college?”", board: board("How long does [the Kompally bus] take to reach college?", { label: "Set 1 Q2 · (4)", boxes: QW_BOXES, marks: { How: { box: "qw" }, long: { box: "qw" }, does: { box: "aux" }, "the Kompally bus": { box: "subj" }, take: { box: "verb" } } }) },
  {
    ask: "rao",
    text: "Kompally departs at 7:30 a.m. and arrives at 8:20 a.m. How long is the journey?",
    options: ["50 minutes", "1 hour 20 minutes", "20 minutes"],
    answer: 0,
    why: "Kompally departs at 7:30 a.m. and arrives at 8:20 a.m., so the journey takes 50 minutes.",
  },
  {
    ask: "kiran",
    text: "Which question is framed correctly for the driver of the Uppal bus?",
    options: ["Who drives the Uppal bus?", "Who does drives the Uppal bus?", "Whose drives the Uppal bus?"],
    answer: 0,
    why: "Who asks about a person, and as the subject it needs no do/does. The answer: Mr Imran.",
  },
  { say: "rao", mood: "happy", text: "And (5): “Where does the Route 1 bus depart from? Secunderabad.” Build all five below and watch the timetable." },
];

const BUS_CONTEXT =
  "Exam task (Set 1 Q2): frame five questions about this college bus timetable, each with its answer. Route 1 – Secunderabad: departs 7:15 a.m., arrives at college 8:30 a.m., driver Mr Ravi. Route 2 – Kompally: 7:30 a.m., 8:20 a.m., Mr Suresh. Route 3 – Uppal: 7:00 a.m., 8:35 a.m., Mr Imran.";

const BUS_ITEMS: BuildItem[] = [
  { tokens: ["What time", "does", "the Secunderabad bus", "depart?"], extra: ["departs?"], answer: "7:15 a.m.", cells: [[0, 0], [0, 1]], note: "Read the Departure column for Route 1." },
  { tokens: ["Which bus", "arrives", "at college", "first?"], extra: ["does"], answer: "Route 2, the Kompally bus.", cells: [[1, 0], [1, 2]], note: "8:20 a.m. is the earliest arrival." },
  { tokens: ["Who", "drives", "the Uppal bus?"], extra: ["does"], answer: "Mr Imran.", cells: [[2, 0], [2, 3]], note: "Who is the subject: no do/does." },
  { tokens: ["How long", "does", "the Kompally bus", "take", "to reach college?"], extra: ["takes"], answer: "50 minutes.", cells: [[1, 1], [1, 2]], calc: true, note: "7:30 a.m. → 8:20 a.m." },
  { tokens: ["Where", "does", "the Route 1 bus", "depart from?"], extra: ["departs from?"], answer: "Secunderabad.", cells: [[0, 0]], note: "The route name tells you where it starts." },
];

export function MrQwBusDemo() {
  return (
    <ScenePlayer
      topicId="mrqwords"
      conceptId="en-mr-qw-bus"
      title="The college bus timetable"
      place="busstop"
      time="7:20 am"
      cast={["rao", "meera", "kiran"]}
      script={BUS_SCRIPT}
      startProp="bus"
      end={{ who: "meera", great: "Five questions, five answers — full marks on the bus question!", keep: "Frame the question carefully, then read the answer from the table. Try the builder below." }}
      extra={
        <Lab title="Build the five questions, then find the answer" note="Tap the chips in order. When the question is right, its answer glows in the timetable.">
          <QuestionBuilder items={BUS_ITEMS} table />
        </Lab>
      }
      challenges={[
        { kind: "choice", prompt: "What time does the Secunderabad bus depart?", context: BUS_CONTEXT, options: ["7:15 a.m.", "8:30 a.m."], answer: 0, explain: "Route 1 – Secunderabad: Departure 7:15 a.m. (8:30 a.m. is when it arrives at college)." },
        { kind: "choice", prompt: "Who drives the Uppal bus?", context: BUS_CONTEXT, options: ["Mr Imran", "Mr Suresh", "Mr Ravi"], answer: 0, explain: "Route 3 – Uppal: Driver Mr Imran." },
        { kind: "choice", prompt: "How are the marks given for each question–answer pair?", context: BUS_CONTEXT, options: ["½ for the question, ½ for the answer", "1 for the answer only"], answer: 0, explain: "For each pair, award ½ for a correctly framed question and ½ for an accurate answer." },
      ]}
    />
  );
}
