import { useState } from "react";
import { board, fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * have / has (Malla Reddy): a visit to the grandparents’ village: the mango orchard, two cows and the
 * neighbours’ pets. Pick have or has for each owner and watch the things appear; then switch one sentence
 * between statement, negative, question and past. Sentences come from the question bank (F1, F2).
 * ---------------------------------------------------------------------------------------------- */

const HAVE_BOXES: BBox[] = [
  { id: "owner", label: "Owner (subject)", tone: 2 },
  { id: "verb", label: "have / has", tone: 1 },
];

/* ----------------------------------------------------------------- 1. have or has */

const H1 = "He ____ a large mango orchard.";
const H2 = "My grandparents ____ two cows.";

const USE_SCRIPT: Beat[] = [
  { say: "kiran", text: "I visited my grandfather’s village this weekend. “He ____ a large mango orchard.”", board: fillBlanks(H1, [], 0, { label: "F1 · have or has?", boxes: HAVE_BOXES, marks: { He: { box: "owner" } } }) },
  { say: "rao", text: "have with I, you, we, they and plural nouns. has with he, she, it and singular nouns." },
  {
    ask: "priya",
    text: "The owner is “He”. have or has?",
    options: ["has", "have"],
    answer: 0,
    why: "has with he, she, it and singular nouns: He has a large mango orchard.",
    then: fillBlanks(H1, ["has"], 1, { label: "he → has", boxes: HAVE_BOXES, box: ["verb"], fresh: true, marks: { He: { box: "owner" } } }),
  },
  {
    ask: "kiran",
    text: "“My grandparents ____ two cows.” Grandparents are two people. have or has?",
    options: ["have", "has"],
    answer: 0,
    why: "have with plural nouns: My grandparents have two cows.",
    then: fillBlanks(H2, ["have"], 1, { label: "plural noun → have", boxes: HAVE_BOXES, box: ["verb"], fresh: true, marks: { grandparents: { box: "owner" } } }),
  },
  {
    ask: "rao",
    text: "“Our family ____ an old kite reel.” A family is one group. have or has?",
    options: ["has", "have"],
    answer: 0,
    why: "has with singular nouns: Our family has an old kite reel.",
    then: fillBlanks("Our family ____ an old kite reel.", ["has"], 1, { label: "singular noun → has", boxes: HAVE_BOXES, box: ["verb"], fresh: true, marks: { family: { box: "owner" } } }),
  },
  { say: "priya", mood: "happy", text: "And the neighbours? “Our neighbours have two dogs and a cat.” Plural, so have." },
];

const OWNERS: { who: string; rest: string; answer: "have" | "has"; items: string; why: string }[] = [
  { who: "He", rest: "a large mango orchard.", answer: "has", items: "🌳🥭🌳", why: "he → has." },
  { who: "My grandparents", rest: "two cows.", answer: "have", items: "🐄🐄", why: "plural noun → have." },
  { who: "Our neighbours", rest: "two dogs and a cat.", answer: "have", items: "🐕🐕🐈", why: "plural noun → have." },
  { who: "Our family", rest: "an old kite reel.", answer: "has", items: "🪁", why: "family is one group, a singular noun → has." },
];

function VillageOwners() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<"have" | "has" | null>(null);
  const [key, replay] = useReplay();
  const o = OWNERS[i];
  const ok = pick === o.answer;
  return (
    <Lab title="Who owns what in the village?" note="Pick have or has. One try per owner. The things appear when you choose." onReplay={pick ? replay : undefined}>
      <div className="mre-village" aria-hidden="true">
        <span className="mre-village-who">{o.who}</span>
        <span className="mre-village-things" key={`${i}-${pick}-${key}`}>
          {pick
            ? [...o.items].map((c, k) => (
                <span key={k} className="mre-pop" style={{ animationDelay: `${k * 90}ms` }}>
                  {c}
                </span>
              ))
            : "❔"}
        </span>
      </div>
      <p className="mre-sentence">
        {o.who} <span className={pick ? `mre-slot mre-pop ${ok ? "is-ok" : "is-bad"}` : "mre-slot"}>{pick ? o.answer : "____"}</span> {o.rest}
      </p>
      <Picker label="have or has" options={(["have", "has"] as const).map((v) => ({ value: v, label: v }))} value={pick} onPick={(v) => !pick && setPick(v)} states={pick ? { [pick]: ok ? "ok" : "bad" } : undefined} />
      {pick ? <Say ok={ok}>{ok ? `${o.who}: ${o.why}` : `You chose ${pick}. ${o.who}: ${o.why}`}</Say> : <Say>Owner {i + 1} of {OWNERS.length}.</Say>}
      {pick ? (
        <div className="mre-row">
          <button
            type="button"
            className="mre-btn is-main"
            onClick={() => {
              setI((v) => (v + 1) % OWNERS.length);
              setPick(null);
            }}
          >
            {i + 1 < OWNERS.length ? "Next owner" : "Start again"}
          </button>
        </div>
      ) : null}
    </Lab>
  );
}

export function MrHaveUseDemo() {
  return (
    <ScenePlayer
      topicId="mrhave"
      conceptId="en-mr-have-use"
      title="Kiran’s weekend in the village"
      place="canteen"
      time="1:00 pm"
      cast={["kiran", "priya", "rao"]}
      script={USE_SCRIPT}
      end={{ who: "kiran", great: "One owner has; many owners have!", keep: "he / she / it → has; I / you / we / they → have. Try the practice." }}
      extra={<VillageOwners />}
      challenges={[
        { kind: "choice", prompt: "He ____ a large mango orchard.", options: ["has", "have", "haves"], answer: 0, explain: "has with he, she, it and singular nouns." },
        { kind: "choice", prompt: "My grandparents ____ two cows.", options: ["have", "has", "is having"], answer: 0, explain: "have with I, you, we, they and plural nouns." },
        { kind: "choice", prompt: "Our family ____ an old kite reel.", options: ["has", "have", "having"], answer: 0, explain: "has with singular nouns: Our family has an old kite reel." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Negatives, questions, past */

const NEG_SCRIPT: Beat[] = [
  { say: "meera", text: "My cousin wrote: “She does not has a car.” Something looks wrong.", board: board("She does not has a car.", { label: "F2 · spot the mistake", boxes: HAVE_BOXES, marks: { has: { tag: "?" } } }) },
  {
    ask: "rao",
    text: "After does not, what form do we use?",
    options: ["have", "has", "had"],
    answer: 0,
    why: "Negative: do not have / does not have + noun. She does not have a car. (not “does not has”)",
    then: board("She does not have a car.", { label: "does not + have", boxes: HAVE_BOXES, marks: { does: { box: "verb" }, have: { box: "verb" } } }),
  },
  {
    ask: "arjun",
    text: "Make a question about a bike, with he. Which is right?",
    options: ["Does he have a bike?", "Does he has a bike?", "Has he a bike does?"],
    answer: 0,
    why: "Question: Do / Does + subject + have? Does he have a bike?",
    then: board("Does he have a bike?", { label: "Does + subject + have?", boxes: HAVE_BOXES, marks: { Does: { box: "verb" }, he: { box: "owner" }, have: { box: "verb" } } }),
  },
  {
    ask: "meera",
    text: "“Last year, we ____ a dog.” Which word for the past?",
    options: ["had", "have", "has"],
    answer: 0,
    why: "Past: had for all subjects.",
    then: fillBlanks("Last year, we ____ a dog.", ["had"], 1, { label: "Past → had", boxes: HAVE_BOXES, box: ["verb"], fresh: true }),
  },
];

type Form = "statement" | "negative" | "question" | "past";
const FORMS: { value: Form; label: string }[] = [
  { value: "statement", label: "Statement" },
  { value: "negative", label: "Negative" },
  { value: "question", label: "Question" },
  { value: "past", label: "Past" },
];
const SUBJ: { s: string; does: "do" | "does"; has: "have" | "has" }[] = [
  { s: "she", does: "does", has: "has" },
  { s: "you", does: "do", has: "have" },
];

function FormSwitch() {
  const [f, setF] = useState<Form>("statement");
  const [si, setSi] = useState(0);
  const [key, replay] = useReplay();
  const sub = SUBJ[si];
  const S = sub.s.charAt(0).toUpperCase() + sub.s.slice(1);
  const D = sub.does.charAt(0).toUpperCase() + sub.does.slice(1);
  const k = `${f}-${si}-${key}`;
  return (
    <Lab title="Switch the sentence" note="Pick a subject and a form. Watch do / does jump in and have go back to have." onReplay={replay}>
      <Picker label="Subject" options={SUBJ.map((x, i) => ({ value: String(i), label: x.s }))} value={String(si)} onPick={(v) => setSi(Number(v))} />
      <Picker label="Form" options={FORMS} value={f} onPick={setF} />
      <p className="mre-sentence" key={k}>
        {f === "statement" ? (
          <>
            {S} <b className="mre-hl is-verb">{sub.has}</b> a car.
          </>
        ) : f === "negative" ? (
          <>
            {S} <b className="mre-hl is-freq mre-pop">{sub.does} not</b> <b className="mre-hl is-verb">have</b> a car.
          </>
        ) : f === "question" ? (
          <>
            <b className="mre-hl is-freq mre-pop">{D}</b> {sub.s} <b className="mre-hl is-verb">have</b> a car?
          </>
        ) : (
          <>
            Last year, {sub.s} <b className="mre-hl is-verb mre-pop">had</b> a car.
          </>
        )}
      </p>
      <Say>
        {f === "statement"
          ? `${sub.s} → ${sub.has}.`
          : f === "negative"
            ? `${sub.does} not have + noun (not “${sub.does} not has”).`
            : f === "question"
              ? `${D} + subject + have?`
              : "Past: had for all subjects."}
      </Say>
    </Lab>
  );
}

const FIX = ["She", "does", "not", "has", "a", "car."];

function FixIt() {
  const [pick, setPick] = useState<number | null>(null);
  const ok = pick === 3;
  return (
    <Lab title="Tap the wrong word" note="One try.">
      <p className="mre-sentence mre-tapline">
        {FIX.map((w, i) => (
          <button key={i} type="button" className={pick === i ? (ok ? "mre-noun is-on" : "mre-noun is-bad") : "mre-noun"} disabled={pick != null} onClick={() => setPick(i)}>
            {pick != null && i === 3 ? (
              <>
                <s>has</s> <b className="mre-pop">have</b>
              </>
            ) : (
              w
            )}
          </button>
        ))}
      </p>
      {pick != null ? <Say ok={ok}>{ok ? "She does not have a car. (not “does not has”)" : "The wrong word is has: She does not have a car."}</Say> : null}
    </Lab>
  );
}

export function MrHaveNegDemo() {
  return (
    <ScenePlayer
      topicId="mrhave"
      conceptId="en-mr-have-neg"
      title="The cousin’s message"
      place="hostel"
      time="8:00 pm"
      cast={["meera", "arjun", "rao"]}
      script={NEG_SCRIPT}
      end={{ who: "meera", great: "does takes the -s, so have stays have!", keep: "does not have, Does … have?, had. Try the practice." }}
      extra={
        <>
          <FormSwitch />
          <FixIt />
        </>
      }
      challenges={[
        { kind: "choice", prompt: "Choose the correct question.", options: ["Do you have a pen?", "Does you have a pen?", "Do you has a pen?"], answer: 0, explain: "Question: Do / Does + subject + have? Do you have a pen?" },
        { kind: "choice", prompt: "Choose the correct negative.", options: ["She does not have a car.", "She does not has a car.", "She not has a car."], answer: 0, explain: "does not have + noun (not “does not has”)." },
        { kind: "choice", prompt: "Past of have for all subjects:", options: ["had", "haved", "has"], answer: 0, explain: "Past: had for all subjects. Last year, we had a dog." },
      ]}
    />
  );
}
