import { useState } from "react";
import { board, fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Articles (Malla Reddy): a or an by the first sound, a → the on the second mention, and the Set 1 Q1
 * fort-trip passage as an animated walk (fort, bridge, hill, garden, banyan tree, tunnel) where each blank
 * pops up at its place. Every word and reason comes from the question bank.
 * ---------------------------------------------------------------------------------------------- */

const SOUND_BOXES: BBox[] = [
  { id: "a", label: "a · consonant sound", tone: 1 },
  { id: "an", label: "an · vowel sound", tone: 2 },
];
const sb = (items: { a?: string[]; an?: string[] }) => SOUND_BOXES.map((b) => ({ ...b, items: items[b.id as "a" | "an"] ?? [] }));

/* ----------------------------------------------------------------- 1. a or an */

const SOUND_SCRIPT: Beat[] = [
  { say: "kiran", text: "I’m writing the notice for the workshop. Is it “a one-day workshop” or “an one-day workshop”? “o” is a vowel!", board: board("____ one-day workshop", { label: "F1 · a or an?", boxes: sb({}) }) },
  { say: "rao", text: "The choice depends on the first SOUND of the next word, not the first letter. a before a consonant sound; an before a vowel sound." },
  {
    ask: "kiran",
    text: "Say “one” aloud. What is its first sound?",
    options: ["“won”: a consonant sound", "“o”: a vowel sound"],
    answer: 0,
    why: "one sounds like “won”, which starts with a consonant sound.",
  },
  {
    ask: "rao",
    text: "So which article?",
    options: ["a one-day workshop", "an one-day workshop"],
    answer: 0,
    why: "a before a consonant sound: a one-day workshop (sounds like “won”).",
    then: board("a one-day workshop", { label: "F1 · a or an?", boxes: sb({}), marks: { a: { box: "a" } } }),
  },
  {
    ask: "priya",
    text: "Next on the notice: “Open to every student of ____ university.”",
    options: ["a", "an"],
    answer: 0,
    why: "university sounds like “you”: a consonant sound.",
    then: board("a university", { label: "F1 · a or an?", boxes: sb({ a: ["a one-day workshop"] }), marks: { a: { box: "a" } } }),
  },
  {
    ask: "kiran",
    text: "“The session lasts ____ hour.”",
    options: ["an", "a"],
    answer: 0,
    why: "an hour: the h is silent, so hour begins with a vowel sound.",
    then: board("an hour", { label: "F1 · a or an?", boxes: sb({ a: ["a one-day workshop", "a university"] }), marks: { an: { box: "an" } } }),
  },
  {
    ask: "priya",
    text: "And the fort trip: “We visited ____ old fort.”",
    options: ["an", "a"],
    answer: 0,
    why: "“old” begins with a vowel sound.",
    then: board("an old fort", { label: "F1 · a or an?", boxes: sb({ a: ["a one-day workshop", "a university"], an: ["an hour"] }), marks: { an: { box: "an" } } }),
  },
  { say: "rao", mood: "happy", text: "Good. Remember: an elderly guide, an exciting trip, an honest student — but a garden, a bridge, a university." },
];

const SOUNDS: { word: string; sound: "vowel" | "consonant"; hint: string }[] = [
  { word: "garden", sound: "consonant", hint: "g-sound" },
  { word: "bridge", sound: "consonant", hint: "b-sound" },
  { word: "university", sound: "consonant", hint: "sounds like “you”" },
  { word: "one-day workshop", sound: "consonant", hint: "sounds like “won”" },
  { word: "old fort", sound: "vowel", hint: "o-sound" },
  { word: "elderly guide", sound: "vowel", hint: "e-sound" },
  { word: "exciting trip", sound: "vowel", hint: "e-sound" },
  { word: "hour", sound: "vowel", hint: "the h is silent" },
  { word: "honest student", sound: "vowel", hint: "the h is silent" },
];

function SoundMeter() {
  const [i, setI] = useState<number | null>(null);
  const [key, replay] = useReplay();
  const w = i == null ? null : SOUNDS[i];
  return (
    <Lab title="The sound meter" note="Tap a word. The needle shows its first SOUND, and the article follows the sound, not the letter." onReplay={w ? replay : undefined}>
      <div className="mre-chiprow" role="group" aria-label="Words">
        {SOUNDS.map((s, k) => (
          <button key={s.word} type="button" className={k === i ? "mre-chipbtn is-on" : "mre-chipbtn"} aria-pressed={k === i} onClick={() => setI(k)}>
            {s.word}
          </button>
        ))}
      </div>
      <div className="mre-meter" aria-hidden="true">
        <span className="mre-meter-zone is-con">consonant sound → a</span>
        <span className="mre-meter-zone is-vow">vowel sound → an</span>
        <span key={key} className={`mre-needle${w ? ` is-${w.sound}` : ""}`} />
      </div>
      {w ? (
        <p className="mre-sentence" key={`${i}-${key}`}>
          <span className={`mre-art mre-pop is-${w.sound}`}>{w.sound === "vowel" ? "an" : "a"}</span> {w.word} <small className="mre-hint">({w.hint})</small>
        </p>
      ) : null}
      <Say ok={w ? true : null}>{w ? `${w.sound === "vowel" ? "an before a vowel sound" : "a before a consonant sound"}: ${w.sound === "vowel" ? "an" : "a"} ${w.word}.` : "Tap a word to hear (and see) its first sound."}</Say>
    </Lab>
  );
}

export function MrArtSoundDemo() {
  return (
    <ScenePlayer
      topicId="mrarticles"
      conceptId="en-mr-art-sound"
      title="Kiran’s workshop notice"
      place="noticeboard"
      time="12:30 pm"
      cast={["kiran", "priya", "rao"]}
      script={SOUND_SCRIPT}
      end={{ who: "kiran", great: "Say it aloud: the sound decides, not the letter!", keep: "Listen to the first sound, not the first letter. Try the practice." }}
      extra={<SoundMeter />}
      challenges={[
        { kind: "choice", prompt: "a or an is decided by the first…", options: ["sound of the next word", "letter of the next word"], answer: 0, explain: "The choice depends on the first SOUND of the next word, not the first letter." },
        { kind: "choice", prompt: "Choose: ___ honest student", options: ["an", "a"], answer: 0, explain: "an honest student: the h is silent." },
        { kind: "choice", prompt: "Choose: ___ one-day workshop", options: ["a", "an"], answer: 0, explain: "one sounds like “won”: a consonant sound." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. the: the second mention */

const THE_BOXES: BBox[] = [
  { id: "first", label: "a / an · first mention", tone: 1 },
  { id: "known", label: "the · we know which one", tone: 2 },
];
const T1 = "There was ____ beautiful garden.";
const T2 = "____ garden was very peaceful.";

const THE_SCRIPT: Beat[] = [
  { say: "priya", text: "Ravi, help me finish my trip diary: “There was ____ beautiful garden. ____ garden was very peaceful.”", board: fillBlanks(`${T1} ${T2}`, [], 0, { label: "F2 · a or the?", boxes: THE_BOXES }) },
  { say: "rao", text: "a / an: for any one thing, or when we mention something for the first time. the: for a specific thing that the listener already knows, something mentioned before, or something unique." },
  {
    ask: "ravi",
    text: "Blank 1: is this the first time the garden is mentioned?",
    options: ["Yes, the first mention", "No, we already know it"],
    answer: 0,
    why: "The reader hears about the garden here for the first time.",
  },
  {
    ask: "priya",
    text: "So blank 1 is…",
    options: ["a", "the", "an"],
    answer: 0,
    why: "First mention → a, and “beautiful” begins with a consonant sound.",
    then: fillBlanks(`${T1} ${T2}`, ["a"], 1, { label: "F2 · a or the?", boxes: THE_BOXES, box: ["first"], fresh: true }),
  },
  {
    ask: "ravi",
    text: "Blank 2: the garden again. Which article now?",
    options: ["The", "A"],
    answer: 0,
    why: "The second uses the, because now we know which garden.",
    then: fillBlanks(`${T1} ${T2}`, ["a", "The"], 2, { label: "F2 · a or the?", boxes: THE_BOXES, box: ["first", "known"], fresh: true, arrows: [["garden#2", "garden"]] }),
  },
  { say: "rao", mood: "happy", text: "Exactly: “There was a beautiful garden. The garden was very peaceful.” The first mention uses a; the second uses the." },
];

function GardenCard() {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [key, replay] = useReplay();
  return (
    <Lab title="First mention, second mention" note="Mention the garden once, then again. Watch “a” turn into “the”." onReplay={step ? replay : undefined}>
      <div className="mre-row">
        <button type="button" className="mre-btn" onClick={() => setStep(1)}>
          1st mention
        </button>
        <button type="button" className="mre-btn" onClick={() => setStep(2)} disabled={step === 0}>
          2nd mention
        </button>
      </div>
      <div className="mre-garden" key={`${step}-${key}`}>
        {step >= 1 ? (
          <p className="mre-garden-line mre-rise">
            There was <b className={step === 2 ? "mre-art is-vowel" : "mre-art is-consonant"}>a</b> beautiful garden.
          </p>
        ) : null}
        {step === 2 ? (
          <p className="mre-garden-line mre-rise">
            <span className="mre-flip">
              <span className="mre-flip-old">A</span>
              <b className="mre-art is-known mre-pop">The</b>
            </span>{" "}
            garden was very peaceful. <small className="mre-hint">✓ now we know which garden</small>
          </p>
        ) : null}
        {step === 0 ? <p className="mre-hint">Press “1st mention”.</p> : null}
      </div>
      <Say ok={step === 2 ? true : null}>{step === 2 ? "The first mention uses a; the second uses the, because now we know which garden." : step === 1 ? "First mention: a (any one garden, new to the reader)." : "a / an for the first mention, the after that."}</Say>
    </Lab>
  );
}

export function MrArtTheDemo() {
  return (
    <ScenePlayer
      topicId="mrarticles"
      conceptId="en-mr-art-the"
      title="Priya’s trip diary"
      place="canteen"
      time="1:15 pm"
      cast={["priya", "ravi", "rao"]}
      script={THE_SCRIPT}
      end={{ who: "priya", great: "First time a, next time the. My diary is perfect!", keep: "Ask: is it the first mention, or do we already know which one? Try the practice." }}
      extra={<GardenCard />}
      challenges={[
        { kind: "choice", prompt: "We use “the” for…", options: ["a specific thing the listener already knows", "any one thing mentioned for the first time"], answer: 0, explain: "the: for a specific thing that the listener already knows, something mentioned before, or something unique." },
        { kind: "choice", prompt: "There was a beautiful garden. ___ garden was very peaceful.", options: ["The", "A"], answer: 0, explain: "The second mention uses the." },
        { kind: "choice", prompt: "Which needs a / an?", options: ["the first mention of something", "something mentioned before"], answer: 0, explain: "a / an: for any one thing, or when we mention something for the first time." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. The fort-trip passage */

type TripBlank = { n: number; before: string; after: string; options: string[]; answer: number; why: string };
const TRIP: TripBlank[] = [
  { n: 1, before: "Last weekend, we visited", after: "old fort near our town.", options: ["a", "an", "the"], answer: 1, why: "“old” begins with a vowel sound and the fort is mentioned for the first time." },
  { n: 2, before: "We walked", after: "a narrow bridge", options: ["across", "among", "above"], answer: 0, why: "across = from one side of the bridge to the other." },
  { n: 3, before: "and climbed", after: "the hill.", options: ["up", "into", "under"], answer: 0, why: "up = moving to a higher place." },
  { n: 4, before: "At the top, there was", after: "beautiful garden", options: ["a", "an", "the"], answer: 0, why: "first mention of the garden, and “beautiful” begins with a consonant sound." },
  { n: 5, before: "full of", after: "flowers.", options: ["colour", "colourful", "colourfully"], answer: 1, why: "an adjective before the noun “flowers”." },
  { n: 6, before: "", after: "garden was very peaceful.", options: ["A", "An", "The"], answer: 2, why: "the garden has already been mentioned." },
  { n: 7, before: "We sat", after: "a large banyan tree and had our lunch.", options: ["between", "under", "onto"], answer: 1, why: "under = below the tree." },
  { n: 8, before: "Later,", after: "elderly guide", options: ["a", "an", "the"], answer: 1, why: "“elderly” begins with a vowel sound." },
  { n: 9, before: "led us", after: "a dark tunnel.", options: ["through", "over", "against"], answer: 0, why: "through = inside the tunnel from one end to the other." },
  { n: 10, before: "It was", after: "experience for all of us.", options: ["an exciting", "an excited", "a exciting"], answer: 0, why: "the experience causes the feeling (-ing), and “exciting” begins with a vowel sound." },
];
const STOPS: { name: string; icon: string; blanks: number[] }[] = [
  { name: "old fort", icon: "🏰", blanks: [1] },
  { name: "bridge", icon: "🌉", blanks: [2] },
  { name: "hill", icon: "⛰️", blanks: [3] },
  { name: "garden", icon: "🌸", blanks: [4, 5, 6] },
  { name: "banyan tree", icon: "🌳", blanks: [7] },
  { name: "tunnel", icon: "🚇", blanks: [8, 9, 10] },
];

function TripWalk() {
  const [stop, setStop] = useState(0);
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [key, replay] = useReplay();
  const here = STOPS[stop];
  const score = TRIP.filter((t) => picks[t.n] === t.answer).length;
  const done = Object.keys(picks).length;
  return (
    <Lab title="Walk the fort trip: each blank pops up at its place" note="Answer the blanks at each stop (one try each), then walk on. ½ mark per correct option." onReplay={replay}>
      <ol className="mre-trail" aria-label="Trip stops">
        {STOPS.map((s, k) => {
          const all = s.blanks.every((n) => picks[n] != null);
          return (
            <li key={s.name} className={[k === stop ? "is-here" : "", all ? "is-done" : ""].filter(Boolean).join(" ")}>
              <button type="button" onClick={() => setStop(k)} aria-current={k === stop ? "step" : undefined} aria-label={`${s.name}${all ? ", answered" : ""}`}>
                <span aria-hidden="true">{s.icon}</span>
                <small>{s.name}</small>
              </button>
            </li>
          );
        })}
        <span key={`${stop}-${key}`} className="mre-walker" style={{ left: `calc(${((stop + 0.5) / STOPS.length) * 100}% - 9px)` }} aria-hidden="true">
          🚶
        </span>
      </ol>
      <div className="mre-stop" key={`s${stop}-${key}`}>
        {here.blanks.map((n) => {
          const t = TRIP[n - 1];
          const pick = picks[n];
          const ok = pick == null ? null : pick === t.answer;
          return (
            <div key={n} className="mre-tripblank mre-rise">
              <p className="mre-sentence">
                {t.before} <span className={`mre-slot${ok == null ? "" : ok ? " is-ok" : " is-bad"}`}>({n}) {pick == null ? "______" : t.options[pick]}</span> {t.after}
              </p>
              {pick == null ? (
                <Picker label={`Blank ${n}`} options={t.options.map((o, i) => ({ value: String(i), label: o }))} value={null} onPick={(v) => setPicks((p) => ({ ...p, [n]: Number(v) }))} />
              ) : (
                <Say ok={ok}>{ok ? `(${n}) ${t.options[t.answer]}. Why: ${t.why}` : `You chose “${t.options[pick]}”, but the answer is “${t.options[t.answer]}”. Why: ${t.why}`}</Say>
              )}
            </div>
          );
        })}
      </div>
      <div className="mre-row mre-between">
        <button type="button" className="mre-btn" onClick={() => setStop((s) => Math.max(0, s - 1))} disabled={stop === 0}>
          ◀ Back
        </button>
        <span className="mre-count">
          {done}/10 answered · {score / 2} / 5 marks
        </span>
        <button type="button" className="mre-btn is-main" onClick={() => setStop((s) => Math.min(STOPS.length - 1, s + 1))} disabled={stop === STOPS.length - 1}>
          Walk on ▶
        </button>
      </div>
    </Lab>
  );
}

const P1 = "Last weekend, we visited ____ old fort near our town.";
const P6 = "At the top, there was a beautiful garden full of colourful flowers. ____ garden was very peaceful.";
const P8 = "Later, ____ elderly guide led us ____ a dark tunnel.";

const TRIP_SCRIPT: Beat[] = [
  { say: "rao", text: "Mid-2 Set 1, Question 1: the fort-trip passage. Ten blanks, half a mark each. Let’s walk through the tricky ones together." },
  { say: "arjun", text: "First line: “Last weekend, we visited ____ old fort near our town.” (a / an / the)", board: fillBlanks(P1, [], 0, { label: "Set 1 Q1 · blank (1)" }) },
  {
    ask: "arjun",
    text: "Which article for blank (1)?",
    options: ["an", "a", "the"],
    answer: 0,
    why: "“old” begins with a vowel sound and the fort is mentioned for the first time.",
    then: fillBlanks(P1, ["an"], 1, { label: "Set 1 Q1 · blank (1)", fresh: true, marks: { old: { clue: true } } }),
  },
  { say: "meera", text: "Then the garden: “At the top, there was a beautiful garden full of colourful flowers. ____ garden was very peaceful.”", board: fillBlanks(P6, [], 0, { label: "Set 1 Q1 · blank (6)" }) },
  {
    ask: "meera",
    text: "Blank (6): A, An or The?",
    options: ["The", "A", "An"],
    answer: 0,
    why: "the garden has already been mentioned.",
    then: fillBlanks(P6, ["The"], 1, { label: "Set 1 Q1 · blank (6)", fresh: true, arrows: [["____", "garden"]] }),
  },
  { say: "arjun", text: "Now the tunnel: “Later, ____ elderly guide led us ____ a dark tunnel.”", board: fillBlanks(P8, [], 0, { label: "Set 1 Q1 · blanks (8) and (9)" }) },
  {
    ask: "rao",
    text: "Blank (8): which article?",
    options: ["an", "a", "the"],
    answer: 0,
    why: "“elderly” begins with a vowel sound.",
    then: fillBlanks(P8, ["an"], 1, { label: "Set 1 Q1 · blanks (8) and (9)", fresh: true }),
  },
  {
    ask: "meera",
    text: "Blank (9): through, over or against?",
    options: ["through", "over", "against"],
    answer: 0,
    why: "through = inside the tunnel from one end to the other.",
    then: fillBlanks(P8, ["an", "through"], 2, { label: "Set 1 Q1 · blanks (8) and (9)", fresh: true }),
  },
  { say: "rao", mood: "happy", text: "The answers: (1) an; (2) across; (3) up; (4) a; (5) colourful; (6) The; (7) under; (8) an; (9) through; (10) an exciting. Walk the whole trip in the panel below." },
];

export function MrArtTripDemo() {
  return (
    <ScenePlayer
      topicId="mrarticles"
      conceptId="en-mr-art-trip"
      title="The fort trip, blank by blank"
      place="classroom"
      time="9:30 am"
      cast={["rao", "arjun", "meera"]}
      script={TRIP_SCRIPT}
      end={{ who: "arjun", great: "Sound, mention, movement — the passage is easy now!", keep: "Check the sound, the mention and the movement for each blank. Try the trip below." }}
      extra={<TripWalk />}
      challenges={[
        { kind: "choice", prompt: "Blank (4): At the top, there was ___ beautiful garden.", context: "From a passage about a school trip: “Last weekend, we visited an old fort near our town. We walked (2) ___ a narrow bridge and climbed up the hill. At the top, there was (4) ___ beautiful garden full of colourful flowers. … We sat (7) ___ a large banyan tree and had our lunch.”", options: ["a", "an", "the"], answer: 0, explain: "The garden is mentioned here for the first time, and “beautiful” begins with a consonant sound, so a." },
        { kind: "choice", prompt: "Blank (7): We sat ___ a large banyan tree.", context: "From a passage about a school trip: “Last weekend, we visited an old fort near our town. We walked (2) ___ a narrow bridge and climbed up the hill. At the top, there was (4) ___ beautiful garden full of colourful flowers. … We sat (7) ___ a large banyan tree and had our lunch.”", options: ["under", "between", "onto"], answer: 0, explain: "under = below the tree." },
        { kind: "choice", prompt: "Blank (2): We walked ___ a narrow bridge.", context: "From a passage about a school trip: “Last weekend, we visited an old fort near our town. We walked (2) ___ a narrow bridge and climbed up the hill. At the top, there was (4) ___ beautiful garden full of colourful flowers. … We sat (7) ___ a large banyan tree and had our lunch.”", options: ["across", "among", "above"], answer: 0, explain: "across = from one side of the bridge to the other." },
      ]}
    />
  );
}
