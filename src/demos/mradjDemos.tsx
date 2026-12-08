import { useState } from "react";
import { Avatar } from "./enCast";
import { bk, board, fillBlanks, ScenePlayer, type BBox, type Beat } from "./enScene";
import { Lab, Picker, Say, useReplay } from "./mreKit";

/* ------------------------------------------------------------------------------------------------
 * Adjectives (Malla Reddy), told as four short scenes about the fort trip, with hands-on panels:
 * tap a noun to light up its adjective, slide between colour → colourful → colourfully, and watch a face
 * change between “exciting” and “excited”. Every sentence comes from the question bank (F1–F4).
 * ---------------------------------------------------------------------------------------------- */

const ADJ_BOXES: BBox[] = [
  { id: "adj", label: "Adjective", tone: 1 },
  { id: "noun", label: "Noun it describes", tone: 2 },
];

/* ----------------------------------------------------------------- 1. What an adjective is */

const F1 = "The tall boy carried a heavy bag to the new library.";
const f1 = (found: string[], arrows: [string, string][] = [], nouns = false) =>
  board(F1, {
    label: "F1 · find the adjectives",
    boxes: ADJ_BOXES,
    marks: {
      ...(nouns ? { boy: { clue: true }, bag: { clue: true }, library: { clue: true } } : {}),
      ...Object.fromEntries(found.map((w) => [w, { box: "adj" }])),
    },
    arrows,
  });

const WHAT_SCRIPT: Beat[] = [
  { say: "priya", text: "Look at my photo from the fort trip! I wrote a caption: “The tall boy carried a heavy bag to the new library.”", board: f1([]) },
  { say: "rao", text: "Nice caption, Priya. An adjective is a word that describes a noun. It tells us what kind, which one, how many or what something is like." },
  {
    ask: "ravi",
    text: "Step 1: find the nouns first. Which words are nouns?",
    options: ["boy, bag, library", "tall, heavy, new", "carried, to"],
    answer: 0,
    why: "boy, bag and library name a person, a thing and a place.",
    then: f1([], [], true),
  },
  {
    ask: "priya",
    text: "Step 2: which word describes “boy”?",
    options: ["tall", "carried", "The"],
    answer: 0,
    why: "tall tells us what the boy is like, so it is an adjective.",
    then: f1(["tall"], [["tall", "boy"]], true),
  },
  {
    ask: "ravi",
    text: "Which word describes “bag”?",
    options: ["heavy", "carried", "a"],
    answer: 0,
    why: "heavy tells us what the bag is like.",
    then: f1(["tall", "heavy"], [["heavy", "bag"]], true),
  },
  {
    ask: "rao",
    text: "And which word describes “library”?",
    options: ["new", "to", "the"],
    answer: 0,
    why: "new tells us what the library is like.",
    then: f1(["tall", "heavy", "new"], [["new", "library"]], true),
  },
  { say: "priya", mood: "happy", text: "Three adjectives: tall (describes boy), heavy (describes bag), new (describes library)." },
];

function TapNoun() {
  const pairs: Record<string, string> = { boy: "tall", bag: "heavy", library: "new" };
  const [noun, setNoun] = useState<string | null>(null);
  const [key, replay] = useReplay();
  const parts = ["The", "tall", "boy", "carried", "a", "heavy", "bag", "to", "the", "new", "library."];
  return (
    <Lab title="Tap a noun: its adjective lights up" note="Tap boy, bag or library. The word that describes it glows." onReplay={noun ? replay : undefined}>
      <p className="mre-sentence mre-tapline" key={key}>
        {parts.map((w, i) => {
          const bare = w.replace(".", "");
          if (pairs[bare]) {
            return (
              <button key={i} type="button" className={noun === bare ? "mre-noun is-on" : "mre-noun"} aria-pressed={noun === bare} onClick={() => setNoun(bare)}>
                {w}
              </button>
            );
          }
          const lit = noun && pairs[noun] === bare;
          return (
            <span key={i} className={lit ? "mre-adj is-lit mre-glow" : "mre-adj"}>
              {w}
              {lit ? <small className="mre-tag mre-pop">adjective</small> : null}
            </span>
          );
        })}
      </p>
      <Say ok={noun ? true : null}>{noun ? `${pairs[noun]} describes ${noun}: it tells us what the ${noun} is like.` : "Tap a noun to start."}</Say>
    </Lab>
  );
}

export function MrAdjWhatDemo() {
  return (
    <ScenePlayer
      topicId="mradj"
      conceptId="en-mr-adj-what"
      title="Priya’s fort-trip caption"
      place="canteen"
      time="4:00 pm"
      cast={["priya", "ravi", "rao"]}
      script={WHAT_SCRIPT}
      end={{ who: "priya", great: "Noun first, then the word that describes it. Easy!", keep: "Find the noun, then ask “what is it like?” Try the practice." }}
      extra={<TapNoun />}
      challenges={[
        { kind: "choice", prompt: "An adjective is a word that…", options: ["describes a noun", "names a person", "shows an action"], answer: 0, explain: "An adjective is a word that describes a noun." },
        { kind: "choice", prompt: "In “The tall boy carried a heavy bag”, which word does heavy describe?", options: ["bag", "boy", "carried"], answer: 0, explain: "heavy (describes bag)." },
        { kind: "choice", prompt: "Which word is the adjective in “to the new library”?", options: ["new", "library", "to"], answer: 0, explain: "new (describes library)." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Noun, adjective or adverb */

const F2 = "At the top, there was a beautiful garden full of ____ flowers.";
const FORM_BOXES: BBox[] = [
  { id: "noun", label: "Noun", tone: 2 },
  { id: "adj", label: "Adjective", tone: 1 },
  { id: "adv", label: "Adverb", tone: 3 },
];

const FORMS_SCRIPT: Beat[] = [
  { say: "meera", text: "The fort trip report has a blank: “At the top, there was a beautiful garden full of ____ flowers.” colour, colourful or colourfully?", board: fillBlanks(F2, [], 0, { label: "F2 · colour / colourful / colourfully", boxes: FORM_BOXES }) },
  {
    ask: "kiran",
    text: "Step 1: what comes just after the blank?",
    options: ["the noun “flowers”", "a verb", "the end of the sentence"],
    answer: 0,
    why: "The blank comes just before the noun flowers.",
    then: fillBlanks(F2, [], 0, { label: "F2 · colour / colourful / colourfully", boxes: FORM_BOXES, marks: { flowers: { clue: true, tag: "noun" } } }),
  },
  {
    ask: "meera",
    text: "Step 2: the word describes the flowers. So which kind of word do we need?",
    options: ["an adjective", "a noun", "an adverb"],
    answer: 0,
    why: "A word just before a noun that describes it is an adjective.",
  },
  {
    ask: "rao",
    text: "Step 3: choose the word.",
    options: ["colourful", "colour", "colourfully"],
    answer: 0,
    why: "colour is a noun and colourfully is an adverb (it describes how an action is done).",
    then: fillBlanks(F2, ["colourful"], 1, { label: "F2 · colour / colourful / colourfully", boxes: FORM_BOXES, box: ["adj"], fresh: true, arrows: [[bk(0), "flowers"]] }),
  },
  { say: "rao", text: "The same pattern works for other words: care → careful → carefully, speed → quick → quickly." },
  {
    ask: "kiran",
    text: "So which one is the adjective from “care”?",
    options: ["careful", "care", "carefully"],
    answer: 0,
    why: "care is the noun, careful the adjective, carefully the adverb.",
    then: board("care → careful → carefully", { label: "Noun → Adjective → Adverb", boxes: FORM_BOXES, marks: { care: { box: "noun" }, careful: { box: "adj" }, carefully: { box: "adv" } } }),
  },
];

const FORM_ROWS = [
  ["colour", "colourful", "colourfully"],
  ["care", "careful", "carefully"],
  ["speed", "quick", "quickly"],
];
const FORM_NAMES = ["Noun", "Adjective", "Adverb"];

function FormSlider() {
  const [i, setI] = useState(0);
  const [key, replay] = useReplay();
  const ok = i === 1;
  return (
    <Lab title="Slide between the three forms" note="Move the slider. Only one form fits just before the noun “flowers”." onReplay={replay}>
      <label className="mre-slide">
        <span className="field-label">Form</span>
        <input type="range" min={0} max={2} step={1} value={i} onChange={(e) => setI(Number(e.target.value))} aria-valuetext={`${FORM_ROWS[0][i]}, ${FORM_NAMES[i]}`} />
        <span className="mre-slide-ticks" aria-hidden="true">
          {FORM_NAMES.map((n, k) => (
            <b key={n} className={k === i ? "is-on" : undefined}>
              {n}
            </b>
          ))}
        </span>
      </label>
      <p className="mre-sentence" key={`${i}-${key}`}>
        At the top, there was a beautiful garden full of <span className={`mre-slot mre-pop ${ok ? "is-ok" : "is-bad"}`}>{FORM_ROWS[0][i]}</span> flowers.
      </p>
      <Say ok={ok}>{ok ? "colourful: an adjective, just before the noun flowers, describing it." : i === 0 ? "colour is a noun: it cannot describe flowers here." : "colourfully is an adverb: it describes how an action is done."}</Say>
      <table className="mre-forms">
        <thead>
          <tr>
            {FORM_NAMES.map((n, k) => (
              <th key={n} className={k === i ? "is-on" : undefined} scope="col">
                {n}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FORM_ROWS.map((row) => (
            <tr key={row[0]}>
              {row.map((w, k) => (
                <td key={w} className={k === i ? "is-on" : undefined}>
                  {w}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Lab>
  );
}

export function MrAdjFormsDemo() {
  return (
    <ScenePlayer
      topicId="mradj"
      conceptId="en-mr-adj-forms"
      title="The garden full of … flowers"
      place="library"
      time="11:00 am"
      cast={["meera", "kiran", "rao"]}
      script={FORMS_SCRIPT}
      end={{ who: "meera", great: "Before a noun, the adjective form. colourful flowers!", keep: "Look at the word after the blank. A noun there needs an adjective. Try the practice." }}
      extra={<FormSlider />}
      challenges={[
        { kind: "choice", prompt: "Which word is an adverb?", options: ["colourfully", "colourful", "colour"], answer: 0, explain: "colourfully is an adverb (it describes how an action is done)." },
        { kind: "choice", prompt: "speed → ___ → quickly. What is the adjective?", context: "Each line shows one idea in three forms: noun → adjective → adverb. Example: care → careful → carefully.", options: ["quick", "speedy", "quickly"], answer: 0, explain: "The adverb in the line is quickly, so the adjective that matches it is quick: speed → quick → quickly." },
        { kind: "choice", prompt: "Why is “colourful” right in “full of ___ flowers”?", options: ["It comes just before the noun flowers and describes it", "It is a noun", "It describes how an action is done"], answer: 0, explain: "The blank comes just before the noun flowers and describes it, so we need an adjective." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 3. exciting or excited */

const F3 = "It was ____ experience for all of us.";
const ING_BOXES: BBox[] = [
  { id: "ing", label: "-ing: causes the feeling", tone: 1 },
  { id: "ed", label: "-ed: how a person feels", tone: 2 },
];

const ING_SCRIPT: Beat[] = [
  { say: "arjun", text: "Last line of the trip report: “It was ____ experience for all of us.” an exciting, an excited or a exciting?", board: fillBlanks(F3, [], 0, { label: "F3 · an exciting / an excited / a exciting", boxes: ING_BOXES }) },
  { say: "rao", text: "-ing adjectives describe the thing that causes the feeling: an exciting trip, a boring film. -ed adjectives describe how a person feels: We were excited. The audience was bored." },
  {
    ask: "meera",
    text: "Step 1: what does the word describe here?",
    options: ["the experience (a thing)", "how a person feels"],
    answer: 0,
    why: "The experience caused the feeling, so we use exciting.",
    then: fillBlanks(F3, [], 0, { label: "F3 · an exciting / an excited / a exciting", boxes: ING_BOXES, marks: { experience: { clue: true } } }),
  },
  {
    ask: "arjun",
    text: "Step 2: “exciting” — a or an?",
    options: ["an", "a"],
    answer: 0,
    why: "“exciting” begins with a vowel sound, so we use an, not a.",
  },
  {
    ask: "rao",
    text: "So the answer is…",
    options: ["an exciting", "an excited", "a exciting"],
    answer: 0,
    why: "The experience caused the feeling (-ing), and exciting begins with a vowel sound (an).",
    then: fillBlanks(F3, ["an exciting"], 1, { label: "F3 · an exciting / an excited / a exciting", boxes: ING_BOXES, box: ["ing"], fresh: true }),
  },
  { say: "meera", text: "Now about us, the people: “We were ____.”", board: board("We were ____.", { label: "-ed: how a person feels", boxes: ING_BOXES, marks: { We: { clue: true } } }) },
  {
    ask: "meera",
    text: "exciting or excited?",
    options: ["excited", "exciting"],
    answer: 0,
    why: "-ed adjectives describe how a person feels: We were excited.",
    then: board("We were excited.", { label: "-ed: how a person feels", boxes: ING_BOXES, marks: { excited: { box: "ed" } }, arrows: [["excited", "We"]] }),
  },
  {
    ask: "arjun",
    text: "One more: the film was dull and the audience felt it. “The audience was ____.”",
    options: ["bored", "boring"],
    answer: 0,
    why: "The audience are people, and -ed describes how a person feels: The audience was bored.",
    then: board("The audience was bored.", { label: "-ed: how a person feels", boxes: ING_BOXES, marks: { bored: { box: "ed" } }, arrows: [["bored", "audience"]] }),
  },
];

type Feel = "exciting" | "excited";
const FACES: { lead: string; tail: string; who: "thing" | "person"; answer: Feel }[] = [
  { lead: "It was an", tail: "experience for all of us.", who: "thing", answer: "exciting" },
  { lead: "We were", tail: ".", who: "person", answer: "excited" },
];

function FeelingFace() {
  const [k, setK] = useState(0);
  const [pick, setPick] = useState<Feel | null>(null);
  const [key, replay] = useReplay();
  const s = FACES[k];
  const ok = pick == null ? null : pick === s.answer;
  return (
    <Lab title="exciting or excited? Watch Meera’s face" note="Pick the word. Meera smiles when the word fits the sentence." onReplay={pick ? replay : undefined}>
      <div className="mre-row">
        <Picker
          label="Sentence"
          options={[
            { value: "0", label: "The experience" },
            { value: "1", label: "We (people)" },
          ]}
          value={String(k)}
          onPick={(v) => {
            setK(Number(v));
            setPick(null);
          }}
        />
      </div>
      <div className="mre-face-row" key={`${k}-${pick}-${key}`}>
        <span className={pick ? "mre-face mre-pop" : "mre-face"}>
          <Avatar who="meera" mood={ok == null ? "thinking" : ok ? "happy" : "confused"} size={84} />
        </span>
        <p className="mre-sentence">
          {s.lead} <span className={`mre-slot${ok == null ? "" : ok ? " is-ok" : " is-bad"}`}>{pick ?? "______"}</span>
          {s.tail === "." ? "." : ` ${s.tail}`}
        </p>
      </div>
      <Picker
        label="Choose the word"
        options={[
          { value: "exciting", label: "exciting" },
          { value: "excited", label: "excited" },
        ]}
        value={pick}
        onPick={setPick}
        states={pick ? { [pick]: ok ? "ok" : "bad" } : undefined}
      />
      <Say ok={ok}>
        {ok == null ? (s.who === "thing" ? "This sentence is about a thing that causes the feeling." : "This sentence is about how people feel.") : ok ? (s.who === "thing" ? "The experience caused the feeling, so we use exciting." : "-ed adjectives describe how a person feels.") : s.who === "thing" ? "excited is for how a person feels. A thing that causes the feeling takes -ing." : "exciting is for the thing that causes the feeling. People are excited."}
      </Say>
    </Lab>
  );
}

export function MrAdjIngDemo() {
  return (
    <ScenePlayer
      topicId="mradj"
      conceptId="en-mr-adj-ing"
      title="Exciting or excited?"
      place="hostel"
      time="8:00 pm"
      cast={["arjun", "meera", "rao"]}
      script={ING_SCRIPT}
      end={{ who: "arjun", great: "Things are exciting, people are excited. Got it!", keep: "Ask: is it the thing that causes the feeling, or how a person feels? Try the practice." }}
      extra={<FeelingFace />}
      challenges={[
        { kind: "choice", prompt: "-ing adjectives describe…", options: ["the thing that causes the feeling", "how a person feels"], answer: 0, explain: "-ing adjectives describe the thing that causes the feeling: an exciting trip, a boring film." },
        { kind: "choice", prompt: "It was ___ experience for all of us.", options: ["an exciting", "an excited", "a exciting"], answer: 0, explain: "The experience caused the feeling, and exciting begins with a vowel sound." },
        { kind: "choice", prompt: "Which is correct?", options: ["a boring film", "a bored film"], answer: 0, explain: "The film causes the feeling: -ing." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 4. Where an adjective stands */

const PLACE_BOXES: BBox[] = [
  { id: "before", label: "Before a noun", tone: 1 },
  { id: "after", label: "After a linking verb", tone: 2 },
];

const PLACE_SCRIPT: Beat[] = [
  { say: "rao", text: "An adjective can stand in two places: before a noun, or after a linking verb such as is, was, looks, seems, feels." },
  { say: "kiran", text: "From the trip: “a peaceful garden”.", board: board("a peaceful garden", { label: "F4 · position 1", boxes: PLACE_BOXES, marks: { garden: { clue: true, tag: "noun" } } }) },
  {
    ask: "kiran",
    text: "Where is “peaceful” here?",
    options: ["Before a noun", "After a linking verb"],
    answer: 0,
    why: "peaceful comes just before the noun garden.",
    then: board("a peaceful garden", { label: "F4 · position 1", boxes: PLACE_BOXES, marks: { peaceful: { box: "before" }, garden: { tag: "noun" } }, arrows: [["peaceful", "garden"]] }),
  },
  { say: "priya", text: "And from the report: “The garden was peaceful.”", board: board("The garden was peaceful.", { label: "F4 · position 2", boxes: PLACE_BOXES }) },
  {
    ask: "priya",
    text: "Which word is the linking verb?",
    options: ["was", "garden", "peaceful"],
    answer: 0,
    why: "was is a linking verb, like is, looks, seems and feels.",
    then: board("The garden was peaceful.", { label: "F4 · position 2", boxes: PLACE_BOXES, marks: { was: { clue: true, tag: "linking verb" } } }),
  },
  {
    ask: "rao",
    text: "So where is “peaceful” now?",
    options: ["After a linking verb", "Before a noun"],
    answer: 0,
    why: "The garden was peaceful: the adjective stands after the linking verb was.",
    then: board("The garden was peaceful.", { label: "F4 · position 2", boxes: PLACE_BOXES, marks: { was: { tag: "linking verb" }, peaceful: { box: "after" } }, arrows: [["peaceful", "garden"]] }),
  },
  {
    ask: "kiran",
    text: "Last one: “She looks tired.” Where is the adjective “tired”?",
    options: ["After a linking verb", "Before a noun"],
    answer: 0,
    why: "looks is a linking verb, so tired stands after a linking verb.",
    then: board("She looks tired.", { label: "F4 · position 2", boxes: PLACE_BOXES, marks: { looks: { tag: "linking verb" }, tired: { box: "after" } } }),
  },
];

export function MrAdjPlaceDemo() {
  return (
    <ScenePlayer
      topicId="mradj"
      conceptId="en-mr-adj-place"
      title="Two places for an adjective"
      place="classroom"
      time="10:00 am"
      cast={["rao", "kiran", "priya"]}
      script={PLACE_SCRIPT}
      end={{ who: "kiran", great: "Before the noun, or after is, was, looks, seems, feels!", keep: "Look for a noun after it, or a linking verb before it. Try the practice." }}
      challenges={[
        { kind: "choice", prompt: "In “a narrow bridge”, the adjective stands…", options: ["before a noun", "after a linking verb"], answer: 0, explain: "Before a noun: a peaceful garden, a narrow bridge." },
        { kind: "choice", prompt: "Which is a linking verb?", options: ["seems", "carried", "climbed"], answer: 0, explain: "Linking verbs such as is, was, looks, seems, feels." },
        { kind: "choice", prompt: "Which sentence has the adjective after a linking verb?", options: ["The garden was peaceful.", "a peaceful garden"], answer: 0, explain: "After a linking verb: The garden was peaceful." },
      ]}
    />
  );
}
