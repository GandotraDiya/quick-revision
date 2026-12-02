import { useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { ChoiceFrame, type ChoiceItem } from "./enFrames";
import { Legend, Line, Verdict, Word } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, useDelay, type PredictSpec } from "./genaiPractice";

/* ----------------------------------------------------------------- shared: subject ← verb link */

function AgreeLink({ subject, number, verb, ok }: { subject: string; number: "singular" | "plural"; verb: string | null; ok: boolean | null }) {
  return (
    <p className="en-link" aria-label={`The verb agrees with ${subject}, which is ${number}`}>
      <Word tone={1} tag={`subject · ${number}`}>
        {subject}
      </Word>
      <span className={ok == null ? "en-link-arrow" : ok ? "en-link-arrow is-ok" : "en-link-arrow is-bad"} aria-hidden="true">
        ◀────
      </span>
      <Word tone={2} state={ok == null ? "on" : ok ? "ok" : "bad"} tag="verb agrees">
        {verb ?? "?"}
      </Word>
    </p>
  );
}

/* ----------------------------------------------------------------- 1. Basic rule */

const BASIC_PREDICT: PredictSpec = {
  question: "Switch the subject to The students. What happens to writes?",
  options: ["It stays writes", "It becomes write"],
  answer: 1,
  explain: "A plural subject takes a plural verb: The students write neatly.",
};

export function BasicRuleDemo() {
  const [plural, setPlural] = useState(false);
  const [broken, setBroken] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const subject = plural ? "The students" : "The student";
  const right = plural ? "write" : "writes";
  const verb = broken ? (plural ? "writes" : "write") : right;
  const ok = !broken;
  const sentence = `${subject} ${verb} neatly.`;

  return (
    <>
      <DemoFrame
        title="Switch the subject, watch the verb"
        caption="Flip the subject between singular and plural. The verb changes with it. Press “Try the other verb” to see a mismatch."
        controls={
          <>
            <Segmented
              label="Subject"
              value={plural ? "plural" : "singular"}
              options={[
                { value: "singular", label: "The student" },
                { value: "plural", label: "The students" },
              ]}
              onChange={(value) => {
                setPlural(value === "plural");
                setBroken(false);
                setUsed(true);
              }}
            />
            <button type="button" className="button button-small ai-run" onClick={() => { setBroken((value) => !value); setUsed(true); }}>
              {broken ? "Use the matching verb" : "Try the other verb"}
            </button>
            <Readout>{`${plural ? "Plural" : "Singular"} subject → ${plural ? "plural" : "singular"} verb (${right})`}</Readout>
            <PredictHint spec={BASIC_PREDICT} guess={guess} onGuess={setGuess} revealed={plural} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${sentence}\n— ${ok ? "Subject-verb agreement means the verb must match its subject in number." : "Mismatch: the verb does not match its subject in number."}`} highlights={[verb]} />}
      >
        <Line state={ok ? "ok" : "bad"}>
          <Word tone={1} tag={plural ? "plural subject" : "singular subject"}>
            {subject}
          </Word>{" "}
          <Word tone={2} state={ok ? "ok" : "bad"} tag={ok ? (plural ? "plural verb" : "verb + s") : "✕ mismatch"}>
            {verb}
          </Word>{" "}
          neatly.
        </Line>
        <AgreeLink subject={subject} number={plural ? "plural" : "singular"} verb={verb} ok={ok} />
        <Verdict ok={used ? ok : null}>
          {ok
            ? plural
              ? "Plural: The students write neatly."
              : "Singular: The student writes neatly. In the simple present tense, a singular verb usually ends in -s or -es."
            : `${subject} is ${plural ? "plural" : "singular"}, so the verb must be ${right}.`}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensva"
        conceptId="en-sva-basic"
        revealed={used}
        items={[
          { kind: "choice", prompt: "A singular subject takes…", options: ["a singular verb", "a plural verb"], answer: 0, explain: "A singular subject takes a singular verb, and a plural subject takes a plural verb." },
          { kind: "choice", prompt: "In the simple present tense, a singular verb usually ends in…", options: ["-s or -es", "-ed", "-ing"], answer: 0, explain: "The student writes: the singular verb ends in -s." },
          { kind: "choice", prompt: "The students ___ neatly.", options: ["write", "writes"], answer: 0, explain: "Plural subject → plural verb." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Nearer subject */

const PAIRS = {
  neither: { a: { t: "the teacher", plural: false }, b: { t: "the students", plural: true }, join: ["Neither", "nor"], verbs: ["was", "were"], rest: "late for the seminar." },
  either: { a: { t: "Ravi", plural: false }, b: { t: "his friends", plural: true }, join: ["Either", "or"], verbs: ["has", "have"], rest: "the keys." },
};

const NEAR_PREDICT: PredictSpec = {
  question: "Swap to “Neither the students nor the teacher ___ late”. Which verb?",
  options: ["were", "was"],
  answer: 1,
  explain: "The nearer subject is now teacher (singular), so was: Neither the students nor the teacher was late.",
};

export function NearerSubjectDemo() {
  const [pair, setPair] = useState<"neither" | "either">("neither");
  const [swapped, setSwapped] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const spec = PAIRS[pair];
  const far = swapped ? spec.b : spec.a;
  const near = swapped ? spec.a : spec.b;
  const verb = near.plural ? spec.verbs[1] : spec.verbs[0];
  const sentence = `${spec.join[0]} ${far.t} ${spec.join[1]} ${near.t} ${verb} ${spec.rest}`;

  return (
    <>
      <DemoFrame
        title="The verb follows the nearer subject"
        caption="Swap the two subjects. The verb always agrees with the subject nearer to it, the one just before the verb."
        controls={
          <>
            <Segmented
              label="Pair"
              value={pair}
              options={[
                { value: "neither", label: "neither … nor" },
                { value: "either", label: "either … or" },
              ]}
              onChange={(value) => {
                setPair(value);
                setSwapped(false);
                setUsed(true);
              }}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => { setSwapped((value) => !value); setUsed(true); }}>
              ⇄ Swap the subjects
            </button>
            <Readout>{`Nearer subject: ${near.t} (${near.plural ? "plural" : "singular"}) → ${verb}`}</Readout>
            <PredictHint spec={NEAR_PREDICT} guess={guess} onGuess={setGuess} revealed={pair === "neither" && swapped} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${sentence}\n— With ${spec.join[0].toLowerCase()} … ${spec.join[1]}, the verb agrees with the subject nearer to it.`} highlights={[near.t, verb]} />}
      >
        <Line state="ok">
          {spec.join[0]}{" "}
          <Word dim tag="farther">
            {far.t}
          </Word>{" "}
          {spec.join[1]}{" "}
          <Word tone={1} tag={`nearer · ${near.plural ? "plural" : "singular"}`}>
            {near.t}
          </Word>{" "}
          <Word tone={2} state="ok" tag="verb">
            {verb}
          </Word>{" "}
          {spec.rest}
        </Line>
        <AgreeLink subject={near.t} number={near.plural ? "plural" : "singular"} verb={verb} ok />
        <Verdict ok={used ? true : null}>
          {`Here the nearer subject is ${near.t.replace(/^the /, "")} (${near.plural ? "plural" : "singular"}), so ${verb}.`}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensva"
        conceptId="en-sva-nearer"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Either Ravi or his friends ___ the keys.", options: ["have", "has"], answer: 0, explain: "The nearer subject is friends (plural), so have." },
          { kind: "choice", prompt: "Neither the boys nor the girl ___ absent.", options: ["is", "are"], answer: 0, explain: "The nearer subject is girl (singular), so is." },
          { kind: "choice", prompt: "With neither … nor, the verb agrees with…", options: ["the subject nearer to it", "the first subject"], answer: 0, explain: "The verb agrees with the subject nearer to it." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3 and 5. Real subject frame */

type Part = { t: string; r?: "subj" | "fade" };
type AgreeItem = { id: string; label: string; parts: Part[]; after: string; options: string[]; answer: string; reason: string; number: "singular" | "plural"; corrected?: string };

function AgreeFrame({
  title,
  caption,
  items,
  showStart,
  predict,
  revealAt,
  onUse,
}: {
  title: string;
  caption: string;
  items: AgreeItem[];
  showStart: boolean;
  predict: PredictSpec;
  revealAt: string;
  onUse: () => void;
}) {
  const [current, setCurrent] = useState(items[0].id);
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [show, setShow] = useState(showStart);
  const [guess, setGuess] = useState<number | null>(null);
  const item = items.find((entry) => entry.id === current) ?? items[0];
  const picked = picks[item.id] ?? null;
  const ok = picked ? picked === item.answer : null;
  const fading = show;
  const right = items.filter((entry) => picks[entry.id] === entry.answer).length;
  const subject = item.parts.filter((part) => part.r === "subj").map((part) => part.t.trim()).join(" ");
  const before = item.parts.map((part) => part.t).join("");
  const full = `${before} ${picked ?? "____"}${item.after}`;

  return (
    <DemoFrame
      title={title}
      caption={caption}
      controls={
        <>
          <Chips
            label="Sentence"
            options={items.map((entry) => ({ value: entry.id, label: picks[entry.id] === entry.answer ? `${entry.label} ✓` : entry.label }))}
            value={item.id}
            onChange={setCurrent}
          />
          <Segmented
            label="Extra words"
            value={fading ? "fade" : "show"}
            options={[
              { value: "show", label: "Show all" },
              { value: "fade", label: "Fade them" },
            ]}
            onChange={(value) => setShow(value === "fade")}
          />
          <Chips
            label="Pick the verb"
            options={item.options.map((option) => ({ value: option, label: option }))}
            value={picked}
            onChange={(value) => {
              setPicks({ ...picks, [item.id]: value });
              setShow(true);
              onUse();
            }}
          />
          <Readout>{`${right} of ${items.length} right`}</Readout>
          <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={picks[revealAt] != null} />
        </>
      }
      footer={<PromptPanel label={ok ? "Corrected" : "Sentence"} code={ok ? `${item.corrected ?? full}\n— ${item.reason}` : full} highlights={picked ? [picked] : []} />}
    >
      <Line state={ok == null ? null : ok ? "ok" : "bad"}>
        {item.parts.map((part, index) =>
          part.r === "subj" ? (
            <Word key={index} tone={fading ? 1 : undefined} tag={fading ? "real subject" : undefined}>
              {part.t.trim()}
            </Word>
          ) : part.r === "fade" ? (
            <span key={index} className={fading ? "en-fade is-on" : "en-fade"}>
              {part.t}
            </span>
          ) : (
            <span key={index}>{part.t}</span>
          ),
        )}
        {" "}
        <Word tone={2} state={ok == null ? "on" : ok ? "ok" : "bad"} tag={ok == null ? "verb?" : ok ? "✓" : "✕"}>
          {picked ?? item.options.join(" / ")}
        </Word>
        {item.after}
      </Line>
      {fading ? <AgreeLink subject={subject} number={item.number} verb={picked} ok={ok} /> : null}
      <Verdict ok={ok}>
        {ok == null
          ? fading
            ? `The real subject is ${subject} (${item.number}). Pick the verb.`
            : "Ask “who or what?” before the verb. Fade the extra words to find the real subject."
          : ok
            ? item.reason
            : `Not this one. The real subject is ${subject}, which is ${item.number}.`}
      </Verdict>
    </DemoFrame>
  );
}

/* ----------------------------------------------------------------- 3. Each / every and "and" */

const EACH_ITEMS: AgreeItem[] = [
  {
    id: "a",
    label: "F3 (a)",
    parts: [{ t: "Each", r: "subj" }, { t: " of the graduate students", r: "fade" }],
    after: " a weekly seminar.",
    options: ["attend", "attends"],
    answer: "attends",
    number: "singular",
    reason: "attends — the real subject is Each (one at a time), which is singular. The words of the graduate students do not change this, so the singular verb attends is used.",
  },
  {
    id: "b",
    label: "F3 (b)",
    parts: [{ t: "The professor and her assistant", r: "subj" }],
    after: " the research topic together.",
    options: ["explain", "explains"],
    answer: "explain",
    number: "plural",
    reason: "explain — two subjects joined by and (the professor and her assistant) make a plural subject, so the plural verb explain is used.",
  },
  {
    id: "c",
    label: "A1 (iii)",
    parts: [{ t: "Every boy and girl", r: "subj" }],
    after: " given a certificate.",
    options: ["was", "were"],
    answer: "was",
    number: "singular",
    reason: "Every boy and girl was given a certificate. — every makes the subject singular (each/every rule).",
  },
];

const EACH_PREDICT: PredictSpec = {
  question: "“Every boy and girl ___ given a certificate.” Two nouns joined by and. Which verb?",
  options: ["were", "was"],
  answer: 1,
  explain: "Subjects starting with each or every take a singular verb, even when two nouns are joined by and.",
};

export function EachEveryDemo() {
  const [used, setUsed] = useState(false);
  return (
    <>
      <AgreeFrame
        title="Each, every and “and”"
        caption="Pick a sentence and a verb. The arrow runs from the verb back to the real subject. Each and every make it singular; and alone makes it plural."
        items={EACH_ITEMS}
        showStart
        predict={EACH_PREDICT}
        revealAt="c"
        onUse={() => setUsed(true)}
      />
      <PracticeDock
        topicId="ensva"
        conceptId="en-sva-each"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Every student and teacher ___ present.", options: ["was", "were"], answer: 0, explain: "every makes the subject singular, even with and." },
          { kind: "choice", prompt: "Two subjects joined by and (without each/every) make a…", options: ["plural subject", "singular subject"], answer: 0, explain: "The professor and her assistant explain." },
          { kind: "choice", prompt: "In “Each of the graduate students attends”, the real subject is…", options: ["Each", "students"], answer: 0, explain: "The words of the graduate students do not change this." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Special subjects */

const SPECIAL_ITEMS: (ChoiceItem & { rule: string })[] = [
  { id: "team", label: "team", before: "The team ", after: " ready for the final match.", options: ["is", "are"], answer: "is", reason: "team acts as one unit (collective noun rule).", clue: ["team"], rule: "Collective noun acting as one unit → singular" },
  { id: "class", label: "class", before: "The class ", after: " quiet.", options: ["is", "are"], answer: "is", reason: "Collective nouns (team, class, committee) acting as one unit take a singular verb.", clue: ["class"], rule: "Collective noun acting as one unit → singular" },
  { id: "maths", label: "Mathematics", before: "Mathematics ", after: " my favourite subject.", options: ["is", "are"], answer: "is", reason: "Mathematics ends in -s but is the name of one subject, so it takes a singular verb.", clue: ["Mathematics"], rule: "Ends in -s but names one subject → singular" },
  { id: "physics", label: "Physics", before: "Physics ", after: " interesting.", options: ["is", "are"], answer: "is", reason: "Physics is interesting: the name of one subject.", clue: ["Physics"], rule: "Ends in -s but names one subject → singular" },
  { id: "news", label: "news", before: "The news ", after: " very surprising.", options: ["is", "are"], answer: "is", reason: "news is an uncountable singular noun.", clue: ["news"], rule: "Uncountable singular noun → singular" },
];

const SPECIAL_PREDICT: PredictSpec = {
  question: "Mathematics ends in -s. Mathematics ___ my favourite subject.",
  options: ["are", "is"],
  answer: 1,
  explain: "Mathematics ends in -s but is the name of one subject, so it takes a singular verb.",
};

export function SpecialSubjectsDemo() {
  const [used, setUsed] = useState(false);
  return (
    <>
      <ChoiceFrame
        title="Looks plural, acts singular"
        caption="These subjects look plural or name a group, but each acts as one. Pick the verb; the rule card says why."
        items={SPECIAL_ITEMS}
        optionLabel="Pick the verb"
        predict={SPECIAL_PREDICT}
        revealAt="maths"
        onPick={() => setUsed(true)}
        extra={(item) => (
          <p className="en-sign">
            <span className="field-label">Rule</span> <strong>{SPECIAL_ITEMS.find((entry) => entry.id === item.id)?.rule}</strong>
          </p>
        )}
      />
      <PracticeDock
        topicId="ensva"
        conceptId="en-sva-special"
        revealed={used}
        items={[
          { kind: "choice", prompt: "The committee (acting as one unit) ___ ready.", options: ["is", "are"], answer: 0, explain: "Collective nouns acting as one unit take a singular verb." },
          { kind: "choice", prompt: "Why is “The news is very surprising” correct?", options: ["news is an uncountable singular noun", "news is plural"], answer: 0, explain: "news ends in -s but is singular." },
          { kind: "choice", prompt: "Physics ___ interesting.", options: ["is", "are"], answer: 0, explain: "It ends in -s but is the name of one subject." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Finding the real subject (A2) */

const REAL_ITEMS: AgreeItem[] = [
  { id: "i", label: "(i)", parts: [{ t: "The list", r: "subj" }, { t: " of items", r: "fade" }], after: " on the table.", options: ["is", "are"], answer: "is", number: "singular", reason: "the subject is list (singular), not items.", corrected: "The list of items is on the table." },
  { id: "ii", label: "(ii)", parts: [{ t: "She", r: "subj" }], after: " like late submissions.", options: ["doesn’t", "don’t"], answer: "doesn’t", number: "singular", reason: "she is third person singular, so does not / doesn’t.", corrected: "She doesn’t like late submissions." },
  { id: "iii", label: "(iii)", parts: [{ t: "One", r: "subj" }, { t: " of my friends", r: "fade" }], after: " in Hyderabad.", options: ["lives", "live"], answer: "lives", number: "singular", reason: "the subject is One (singular).", corrected: "One of my friends lives in Hyderabad." },
  { id: "iv", label: "(iv)", parts: [{ t: "The news", r: "subj" }], after: " very surprising.", options: ["is", "are"], answer: "is", number: "singular", reason: "news is an uncountable singular noun.", corrected: "The news is very surprising." },
  { id: "v", label: "(v)", parts: [{ t: "My brother and sister", r: "subj" }], after: " in Chennai.", options: ["study", "studies"], answer: "study", number: "plural", reason: "two subjects joined by and need a plural verb.", corrected: "My brother and sister study in Chennai." },
];

const REAL_PREDICT: PredictSpec = {
  question: "(iii) One of my friends ___ in Hyderabad. The noun just before the verb is friends. Which verb?",
  options: ["live", "lives"],
  answer: 1,
  explain: "The real subject is One (singular); of my friends does not change it.",
};

export function RealSubjectDemo() {
  const [used, setUsed] = useState(false);
  return (
    <>
      <AgreeFrame
        title="Find the real subject"
        caption="These are the five A2 sentences. Fade the of-phrase to see the real subject, then pick the verb that agrees with it."
        items={REAL_ITEMS}
        showStart={false}
        predict={REAL_PREDICT}
        revealAt="iii"
        onUse={() => setUsed(true)}
      />
      <PracticeDock
        topicId="ensva"
        conceptId="en-sva-real"
        revealed={used}
        items={[
          { kind: "choice", prompt: "To find the real subject, ask…", options: ["“who or what?” before the verb", "which noun is nearest the verb"], answer: 0, explain: "Ask “who or what?” before the verb to find the real subject." },
          { kind: "choice", prompt: "Which phrases do we ignore?", options: ["Phrases starting with of, with or along with", "The first noun"], answer: 0, explain: "Ignore phrases starting with of, with or along with." },
          { kind: "choice", prompt: "The list of items ___ on the table.", options: ["is", "are"], answer: 0, explain: "The subject is list (singular), not items." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Singular to plural (A3) */

type Seg = string | { s: string; p: string; k: "subj" | "verb" | "pron" };
const PARA: Seg[] = [
  "The ",
  { s: "student", p: "students", k: "subj" },
  " ",
  { s: "wakes", p: "wake", k: "verb" },
  " up at six. ",
  { s: "He", p: "They", k: "pron" },
  " ",
  { s: "goes", p: "go", k: "verb" },
  " to the library and ",
  { s: "reads", p: "read", k: "verb" },
  " for an hour. ",
  { s: "He", p: "They", k: "pron" },
  " ",
  { s: "has", p: "have", k: "verb" },
  " breakfast at eight and then ",
  { s: "attends", p: "attend", k: "verb" },
  " classes. In the evening, ",
  { s: "he", p: "they", k: "pron" },
  " ",
  { s: "plays", p: "play", k: "verb" },
  " cricket and ",
  { s: "writes", p: "write", k: "verb" },
  " ",
  { s: "his", p: "their", k: "pron" },
  " notes.",
];
const CHANGES = PARA.filter((seg): seg is Exclude<Seg, string> => typeof seg !== "string");
const KIND_TONE = { subj: 1, verb: 2, pron: 4 } as const;
const KIND_TAG = { subj: "subject", verb: "verb", pron: "pronoun" } as const;

const PLURAL_PREDICT: PredictSpec = {
  question: "How many pronouns change when the subject becomes plural?",
  options: ["2", "4", "7"],
  answer: 1,
  explain: "He, He, he and his: 4 pronouns change (he → they, his → their).",
};

export function PluralDemo() {
  const [plural, setPlural] = useState(false);
  const [step, setStep] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  useDelay(plural && step < CHANGES.length, 420, () => setStep((value) => value + 1), step);

  const done = plural ? step : 0;
  const changed = CHANGES.slice(0, done);
  const verbs = changed.filter((seg) => seg.k === "verb").length;
  const prons = changed.filter((seg) => seg.k === "pron").length;
  let order = -1;
  const text = PARA.map((seg) => {
    if (typeof seg === "string") return seg;
    order += 1;
    return order < done ? seg.p : seg.s;
  }).join("");
  order = -1;

  return (
    <>
      <DemoFrame
        title="Make it plural"
        caption="This is the A3 paragraph. Turn on “Make it plural”: the subject changes, then each verb and pronoun changes one by one."
        controls={
          <>
            <Segmented
              label="Make it plural"
              value={plural ? "on" : "off"}
              options={[
                { value: "off", label: "The student" },
                { value: "on", label: "The students" },
              ]}
              onChange={(value) => {
                setPlural(value === "on");
                setStep(value === "on" ? 1 : 0);
              }}
            />
            <Readout>{`Verbs changed: ${verbs} of 7\nPronouns changed: ${prons} of 4`}</Readout>
            <button type="button" className="button button-small ai-run" onClick={() => { setPlural(true); setStep(1); }}>
              ↻ Replay the changes
            </button>
            <PredictHint spec={PLURAL_PREDICT} guess={guess} onGuess={setGuess} revealed={plural && step >= CHANGES.length} />
          </>
        }
        footer={
          <PromptPanel
            label={done >= CHANGES.length ? "Plural paragraph" : "Paragraph"}
            code={`${text}${done >= CHANGES.length ? "\n— Result: 7 verbs and 4 pronouns changed, and every verb now agrees with the plural subject." : ""}`}
            highlights={changed.map((seg) => seg.p)}
          />
        }
      >
        <p className="en-para" aria-live="polite">
          {PARA.map((seg, index) => {
            if (typeof seg === "string") return <span key={index}>{seg}</span>;
            order += 1;
            const isChanged = order < done;
            const isLatest = order === done - 1 && plural && step < CHANGES.length + 1;
            return (
              <Word key={index} tone={isChanged ? KIND_TONE[seg.k] : undefined} state={isLatest ? "on" : null} tag={isChanged ? KIND_TAG[seg.k] : undefined}>
                {isChanged ? seg.p : seg.s}
              </Word>
            );
          })}
        </p>
        <Legend
          items={[
            { tone: 1, label: "subject" },
            { tone: 2, label: "verb" },
            { tone: 4, label: "pronoun" },
          ]}
        />
      </DemoFrame>
      <PracticeDock
        topicId="ensva"
        conceptId="en-sva-plural"
        revealed={plural && step >= CHANGES.length}
        items={[
          { kind: "choice", prompt: "has becomes…", options: ["have", "haves", "had"], answer: 0, explain: "has becomes have." },
          { kind: "choice", prompt: "his becomes…", options: ["their", "theirs", "they"], answer: 0, explain: "he → they, his → their." },
          { kind: "choice", prompt: "Plural present-tense verbs…", options: ["lose the -s/-es ending", "add -s"], answer: 0, explain: "Singular present-tense verbs ending in -s/-es lose the ending." },
        ]}
      />
    </>
  );
}
