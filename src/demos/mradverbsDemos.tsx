import { useState } from "react";
import { board, fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Adverbs (Malla Reddy): a sports-day scene where actions change with adverbs, an -ly maker with a
 * “late vs lately” mini-chat, and a frequency bar from never to always with the two places a frequency
 * adverb can go. Sentences come from the question bank (F1–F3).
 * ---------------------------------------------------------------------------------------------- */

const KIND_BOXES: BBox[] = [
  { id: "manner", label: "Manner (how)", tone: 1 },
  { id: "time", label: "Time (when)", tone: 2 },
  { id: "freq", label: "Frequency (how often)", tone: 3 },
  { id: "place", label: "Place (where)", tone: 4 },
];

/* ----------------------------------------------------------------- 1. Four kinds */

const K1 = "You presented our project brilliantly.";
const K2 = "After a long wait, the judges finally announced the results.";
const K3 = "Our mentor always believed in us.";

const KINDS_SCRIPT: Beat[] = [
  { say: "meera", text: "Sports day is over and the project results are on the board too! Arjun told Riya: “You presented our project brilliantly.”", board: board(K1, { label: "F1 · what is an adverb?", boxes: KIND_BOXES }) },
  { say: "rao", text: "An adverb describes a verb, an adjective or another adverb. It tells us how, when, where or how often." },
  {
    ask: "kiran",
    text: "“presented … brilliantly”: which question does brilliantly answer?",
    options: ["how?", "when?", "where?"],
    answer: 0,
    why: "brilliantly tells us how she presented: an adverb of manner.",
    then: board(K1, { label: "F1 · what is an adverb?", boxes: KIND_BOXES, marks: { presented: { clue: true, tag: "verb" }, brilliantly: { box: "manner" } }, arrows: [["brilliantly", "presented"]] }),
  },
  {
    ask: "meera",
    text: "“the judges finally announced the results.” What kind is finally?",
    options: ["Time (when)", "Place (where)", "Manner (how)"],
    answer: 0,
    why: "Time (when): finally, late, lately, yesterday, now.",
    then: board(K2, { label: "Kind of adverb", boxes: KIND_BOXES, marks: { announced: { clue: true, tag: "verb" }, finally: { box: "time" } }, arrows: [["finally", "announced"]] }),
  },
  {
    ask: "rao",
    text: "“Our mentor always believed in us.” What kind is always?",
    options: ["Frequency (how often)", "Time (when)", "Place (where)"],
    answer: 0,
    why: "Frequency (how often): always, usually, often, sometimes, rarely, never.",
    then: board(K3, { label: "Kind of adverb", boxes: KIND_BOXES, marks: { believed: { clue: true, tag: "verb" }, always: { box: "freq" } }, arrows: [["always", "believed"]] }),
  },
  {
    ask: "kiran",
    text: "Which of these is an adverb of place?",
    options: ["outside", "carefully", "yesterday"],
    answer: 0,
    why: "Place (where): here, there, outside, nearby.",
  },
  { say: "meera", mood: "happy", text: "Manner, time, frequency, place: how, when, how often, where." },
];

const RACE: { value: "quickly" | "slowly"; ms: number; label: string }[] = [
  { value: "quickly", ms: 300, label: "quickly" },
  { value: "slowly", ms: 600, label: "slowly" },
];
const SPEECH = ["fluently", "nervously"] as const;

function SportsDay() {
  const [run, setRun] = useState<"quickly" | "slowly">("quickly");
  const [talk, setTalk] = useState<(typeof SPEECH)[number]>("fluently");
  const [key, replay] = useReplay();
  const ms = RACE.find((r) => r.value === run)!.ms;
  return (
    <Lab title="Sports day: the adverb changes the action" note="Pick an adverb. Watch how the action changes: the adverb tells us how." onReplay={replay}>
      <div className="mre-track" aria-hidden="true">
        <span key={`${run}-${key}`} className="mre-runner" style={{ animationDuration: `${ms}ms` }}>
          🏃
        </span>
        <span className="mre-finish">🏁</span>
      </div>
      <Picker label="How does Ravi run?" options={RACE.map((r) => ({ value: r.value, label: r.label }))} value={run} onPick={setRun} />
      <p className="mre-sentence">
        Ravi runs <mark className="mre-hl is-verb">{run}</mark>.
      </p>
      <div className="mre-face-row">
        <span key={`${talk}-${key}`} className={talk === "fluently" ? "mre-mic mre-pop" : "mre-mic is-shaky"} aria-hidden="true">
          🎤
        </span>
        <Picker label="How does Priya speak?" options={SPEECH.map((s) => ({ value: s, label: s }))} value={talk} onPick={setTalk} />
      </div>
      <p className="mre-sentence">
        Priya speaks <mark className="mre-hl is-verb">{talk}</mark> at the prize-giving.
      </p>
      <Say>Both adverbs answer “how?”: they are adverbs of manner.</Say>
    </Lab>
  );
}

const SORT_WORDS: { w: string; kind: string }[] = [
  { w: "carefully", kind: "how" },
  { w: "yesterday", kind: "when" },
  { w: "nearby", kind: "where" },
  { w: "rarely", kind: "how often" },
];
const KIND_NAMES: Record<string, string> = { how: "manner", when: "time", where: "place", "how often": "frequency" };

function KindSorter() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const item = SORT_WORDS[i];
  const ok = pick === item.kind;
  return (
    <Lab title="Which question does it answer?" note="Pick the question each adverb answers.">
      <p className="mre-sentence">
        <mark key={item.w} className="mre-hl is-freq mre-pop">
          {item.w}
        </mark>
      </p>
      <Picker
        label={`Kind of ${item.w}`}
        options={["how", "when", "where", "how often"].map((k) => ({ value: k, label: `${k}?` }))}
        value={pick}
        onPick={(v) => setPick(v)}
        states={pick ? { [pick]: ok ? "ok" : "bad" } : undefined}
      />
      {pick ? (
        <Say ok={ok}>{ok ? `${item.w} answers “${item.kind}?”: an adverb of ${KIND_NAMES[item.kind]}.` : `Not quite: ${item.w} answers “${item.kind}?” (${KIND_NAMES[item.kind]}).`}</Say>
      ) : (
        <Say>Word {i + 1} of {SORT_WORDS.length}.</Say>
      )}
      {pick ? (
        <div className="mre-row">
          <button
            type="button"
            className="mre-btn is-main"
            onClick={() => {
              setI((v) => (v + 1) % SORT_WORDS.length);
              setPick(null);
            }}
          >
            {i + 1 < SORT_WORDS.length ? "Next word" : "Start again"}
          </button>
        </div>
      ) : null}
    </Lab>
  );
}

export function MrAdvKindsDemo() {
  return (
    <ScenePlayer
      topicId="mradverbs"
      conceptId="en-mr-adv-kinds"
      title="Sports day and the project results"
      place="noticeboard"
      time="3:30 pm"
      cast={["meera", "kiran", "rao"]}
      script={KINDS_SCRIPT}
      end={{ who: "meera", great: "How, when, how often, where. Four kinds!", keep: "Ask which question the adverb answers. Try the practice." }}
      extra={
        <>
          <SportsDay />
          <KindSorter />
        </>
      }
      challenges={[
        { kind: "choice", prompt: "An adverb describes…", options: ["a verb, an adjective or another adverb", "only a noun", "only a person"], answer: 0, explain: "An adverb describes a verb, an adjective or another adverb." },
        { kind: "choice", prompt: "Which is an adverb of frequency?", options: ["usually", "nearby", "quickly"], answer: 0, explain: "Frequency (how often): always, usually, often, sometimes, rarely, never." },
        { kind: "choice", prompt: "“finally” is an adverb of…", options: ["time", "place", "manner"], answer: 0, explain: "Time (when): finally, late, lately, yesterday, now." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. -ly and late vs lately */

const LY1 = "You should handle the sheets more ____.";
const LY_BOXES: BBox[] = [{ id: "adv", label: "Adverb of manner", tone: 1 }];

const LY_SCRIPT: Beat[] = [
  { say: "priya", text: "I cut my finger on a sheet of paper. Arjun said: “You should handle the sheets more ____.” care, careful or carefully?", board: fillBlanks(LY1, [], 0, { label: "F2 · adding -ly", boxes: LY_BOXES }) },
  { say: "rao", text: "Most adverbs of manner are formed by adding -ly to an adjective: careful → carefully, quick → quickly, fluent → fluently." },
  {
    ask: "ravi",
    text: "The blank tells us how to handle the sheets. Which word fits?",
    options: ["carefully", "careful", "care"],
    answer: 0,
    why: "careful + -ly = carefully, an adverb of manner (how).",
    then: fillBlanks(LY1, ["carefully"], 1, { label: "F2 · adding -ly", boxes: LY_BOXES, box: ["adv"], fresh: true }),
  },
  {
    ask: "priya",
    text: "Some words do not change. Which one stays the same as an adverb?",
    options: ["fast", "quick", "fluent"],
    answer: 0,
    why: "Some words do not change: fast, hard, late.",
  },
  { say: "rao", text: "Careful with late and lately. late means “not on time” or “at a late hour”. lately means “recently”." },
  {
    ask: "ravi",
    text: "“Don’t reach home too ____.” late or lately?",
    options: ["late", "lately"],
    answer: 0,
    why: "late = at a late hour: Don’t reach home too late.",
    then: fillBlanks("Don’t reach home too ____.", ["late"], 1, { label: "late = not on time / at a late hour", boxes: LY_BOXES, box: ["adv"], fresh: true }),
  },
  {
    ask: "priya",
    text: "“I haven’t seen him ____.” late or lately?",
    options: ["lately", "late"],
    answer: 0,
    why: "lately = recently: I haven’t seen him lately.",
    then: fillBlanks("I haven’t seen him ____.", ["lately"], 1, { label: "lately = recently", boxes: LY_BOXES, box: ["adv"], fresh: true }),
  },
];

const LY_WORDS: { adj: string; adv: string }[] = [
  { adj: "careful", adv: "carefully" },
  { adj: "quick", adv: "quickly" },
  { adj: "fluent", adv: "fluently" },
  { adj: "fast", adv: "fast" },
  { adj: "hard", adv: "hard" },
  { adj: "late", adv: "late" },
];

function LyMaker() {
  const [w, setW] = useState("careful");
  const [key, replay] = useReplay();
  const item = LY_WORDS.find((x) => x.adj === w)!;
  const same = item.adj === item.adv;
  return (
    <Lab title="The -ly maker" note="Pick an adjective. Watch -ly join it, or see that the word does not change." onReplay={replay}>
      <Picker label="Adjective" options={LY_WORDS.map((x) => ({ value: x.adj, label: x.adj }))} value={w} onPick={setW} />
      <p className="mre-sentence mre-lyline" key={`${w}-${key}`}>
        <span className="mre-slot">{item.adj}</span>
        <span aria-hidden="true"> → </span>
        {same ? (
          <span className="mre-slot is-ok mre-pop">{item.adv}</span>
        ) : (
          <span className="mre-slot is-ok">
            {item.adj}
            <b className="mre-ly mre-pop">ly</b>
          </span>
        )}
      </p>
      <Say ok={true}>{same ? `${item.adj} does not change: some words do not change: fast, hard, late.` : `${item.adj} → ${item.adv}: adding -ly makes an adverb of manner.`}</Say>
    </Lab>
  );
}

const CHAT: { who: string; text: [string, string]; answer: "late" | "lately"; why: string }[] = [
  { who: "Arjun", text: ["Let’s not reach home too ", " tonight, or our parents will worry."], answer: "late", why: "late = “at a late hour”." },
  { who: "Riya", text: ["I haven’t seen him ", "."], answer: "lately", why: "lately = “recently”." },
];

function LateChat() {
  const [picks, setPicks] = useState<(string | null)[]>(CHAT.map(() => null));
  return (
    <Lab title="Mini-chat: late or lately?" note="Fill each message. One try each.">
      <div className="mre-chat">
        {CHAT.map((m, i) => {
          const p = picks[i];
          const ok = p === m.answer;
          return (
            <div key={i} className={i % 2 ? "mre-bubble is-right mre-rise" : "mre-bubble mre-rise"}>
              <b>{m.who}</b>
              <p>
                {m.text[0]}
                <span className={p ? `mre-slot ${ok ? "is-ok" : "is-bad"}` : "mre-slot"}>{p ?? "____"}</span>
                {m.text[1]}
              </p>
              {p ? (
                <Say ok={ok}>{ok ? m.why : `It is “${m.answer}”: ${m.why}`}</Say>
              ) : (
                <Picker
                  label={`Message ${i + 1}`}
                  options={(["late", "lately"] as const).map((v) => ({ value: v, label: v }))}
                  value={null}
                  onPick={(v) => setPicks((s) => s.map((x, k) => (k === i ? v : x)))}
                />
              )}
            </div>
          );
        })}
      </div>
    </Lab>
  );
}

export function MrAdvLyDemo() {
  return (
    <ScenePlayer
      topicId="mradverbs"
      conceptId="en-mr-adv-ly"
      title="A paper cut, and late vs lately"
      place="library"
      time="5:00 pm"
      cast={["priya", "ravi", "rao"]}
      script={LY_SCRIPT}
      end={{ who: "priya", great: "careful → carefully, and lately means recently!", keep: "Add -ly for manner; late = not on time, lately = recently. Try the practice." }}
      extra={
        <>
          <LyMaker />
          <LateChat />
        </>
      }
      challenges={[
        { kind: "choice", prompt: "What is the adverb made from the adjective quick?", options: ["quickly", "quickful", "quick"], answer: 0, explain: "quick → quickly: add -ly to the adjective." },
        { kind: "choice", prompt: "Which word does not change as an adverb?", options: ["hard", "careful", "fluent"], answer: 0, explain: "Some words do not change: fast, hard, late." },
        { kind: "choice", prompt: "lately means…", options: ["recently", "not on time", "very late"], answer: 0, explain: "lately means “recently”: I haven’t seen him lately." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. Position of frequency adverbs */

const FQ1 = "Neha always revises her notes carefully before an exam.";
const FQ2 = "He is never late for meetings.";
const FQ_BOXES: BBox[] = [
  { id: "freq", label: "Frequency adverb", tone: 3 },
  { id: "verb", label: "Main verb / be", tone: 2 },
];

const FREQ_SCRIPT: Beat[] = [
  { say: "arjun", text: "Neha topped the test again. Her secret: “Neha always revises her notes carefully before an exam.”", board: board(FQ1, { label: "F3 · where does always go?", boxes: FQ_BOXES }) },
  {
    ask: "rao",
    text: "Where is always in this sentence?",
    options: ["before the main verb revises", "after the main verb", "at the end"],
    answer: 0,
    why: "Before the main verb: Neha always revises her notes carefully before an exam.",
    then: board(FQ1, { label: "Before the main verb", boxes: FQ_BOXES, marks: { always: { box: "freq" }, revises: { box: "verb" } }, arrows: [["always", "revises"]] }),
  },
  { say: "rao", text: "But with am / is / are / was / were, the frequency adverb comes after the verb." },
  {
    ask: "arjun",
    text: "Which sentence is correct?",
    options: ["He is never late for meetings.", "He never is late for meetings.", "Never he is late for meetings."],
    answer: 0,
    why: "After am / is / are / was / were: He is never late for meetings.",
    then: board(FQ2, { label: "After am / is / are / was / were", boxes: FQ_BOXES, marks: { is: { box: "verb" }, never: { box: "freq" } }, arrows: [["is", "never"]] }),
  },
  {
    ask: "rao",
    text: "“The library is ____ crowded on Sundays.” Which word goes in, and where?",
    options: ["rarely, after is", "rarely, before is", "rarely, at the start"],
    answer: 0,
    why: "The library is rarely crowded on Sundays: after is.",
    then: board("The library is rarely crowded on Sundays.", { label: "After is", boxes: FQ_BOXES, marks: { is: { box: "verb" }, rarely: { box: "freq" } }, arrows: [["is", "rarely"]] }),
  },
];

const FREQ = ["never", "rarely", "sometimes", "often", "usually", "always"] as const;
type Freq = (typeof FREQ)[number];

function FreqBar() {
  const [f, setF] = useState<Freq>("always");
  const [key, replay] = useReplay();
  const pct = (FREQ.indexOf(f) / (FREQ.length - 1)) * 100;
  return (
    <Lab title="The frequency bar: never → always" note="Pick an adverb. The bar shows how often." onReplay={replay}>
      <div className="mre-fbar" aria-hidden="true">
        <span key={key} className="mre-fbar-fill" style={{ width: `${Math.max(pct, 3)}%` }} />
      </div>
      <div className="mre-fbar-ticks" aria-hidden="true">
        <span>never</span>
        <span>always</span>
      </div>
      <Picker label="How often?" options={FREQ.map((x) => ({ value: x, label: x }))} value={f} onPick={setF} />
      <p className="mre-sentence" key={`${f}-${key}`}>
        Neha <mark className="mre-hl is-freq mre-pop">{f}</mark> revises her notes carefully before an exam.
      </p>
      <Say>Before the main verb revises.</Say>
    </Lab>
  );
}

const SLOT_SETS: { words: string[]; adv: string; answer: number; why: string }[] = [
  { words: ["He", "is", "late", "for", "meetings."], adv: "never", answer: 2, why: "After am / is / are / was / were: He is never late for meetings." },
  { words: ["Neha", "revises", "her", "notes."], adv: "always", answer: 1, why: "Before the main verb: Neha always revises her notes." },
];

function SlotPlacer() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const set = SLOT_SETS[i];
  const ok = pick === set.answer;
  return (
    <Lab title="Drop the adverb in the right gap" note={`Tap the gap where “${set.adv}” belongs. One try.`}>
      <p className="mre-sentence mre-gapline">
        {set.words.map((w, k) => (
          <span key={`${i}-${k}`} className="mre-gapword">
            {k > 0 ? (
              pick === k ? (
                <span className={`mre-slot mre-pop ${ok ? "is-ok" : "is-bad"}`}>{set.adv}</span>
              ) : (
                <button type="button" className="mre-gap" disabled={pick != null} aria-label={`Put ${set.adv} before “${w}”`} onClick={() => setPick(k)}>
                  ＋
                </button>
              )
            ) : null}
            <span>{w}</span>
          </span>
        ))}
      </p>
      {pick != null ? <Say ok={ok}>{ok ? set.why : `Not there. ${set.why}`}</Say> : <Say>Sentence {i + 1} of {SLOT_SETS.length}.</Say>}
      {pick != null ? (
        <div className="mre-row">
          <button
            type="button"
            className="mre-btn is-main"
            onClick={() => {
              setI((v) => (v + 1) % SLOT_SETS.length);
              setPick(null);
            }}
          >
            {i + 1 < SLOT_SETS.length ? "Next sentence" : "Start again"}
          </button>
        </div>
      ) : null}
    </Lab>
  );
}

export function MrAdvFreqDemo() {
  return (
    <ScenePlayer
      topicId="mradverbs"
      conceptId="en-mr-adv-freq"
      title="Neha’s revision secret"
      place="library"
      time="6:00 pm"
      cast={["arjun", "rao"]}
      script={FREQ_SCRIPT}
      end={{ who: "arjun", great: "Before the main verb, after is. Got it!", keep: "Before the action word, after am / is / are / was / were. Try the practice." }}
      extra={
        <>
          <FreqBar />
          <SlotPlacer />
        </>
      }
      challenges={[
        { kind: "choice", prompt: "Choose the correct sentence.", options: ["The library is rarely crowded on Sundays.", "The library rarely is crowded on Sundays."], answer: 0, explain: "After am / is / are / was / were: The library is rarely crowded on Sundays." },
        { kind: "choice", prompt: "Choose the correct sentence.", options: ["Neha always revises her notes.", "Neha revises always her notes."], answer: 0, explain: "Before the main verb: Neha always revises her notes carefully before an exam." },
        { kind: "choice", prompt: "Which adverb means “how often”?", options: ["sometimes", "carefully", "outside"], answer: 0, explain: "Frequency (how often): always, usually, often, sometimes, rarely, never." },
      ]}
    />
  );
}
