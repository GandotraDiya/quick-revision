import { useState, type ReactNode } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { ChoiceFrame, ErrorFixFrame, ModeSwitch, type ChoiceItem, type FixItem } from "./enFrames";
import { BlankText, GroupSorter, Line, Verdict, Word, type BlankSpec, type SortItem, type Tone } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";

/* ----------------------------------------------------------------- 1. Types of determiners */

const DET_ITEMS: (SortItem & { det: string; noun: string })[] = [
  { id: "an apple", label: "an apple", group: "articles", det: "an", noun: "apple" },
  { id: "the book", label: "the book", group: "articles", det: "the", noun: "book" },
  { id: "these chairs", label: "these chairs", group: "demonstratives", det: "these", noun: "chairs" },
  { id: "their project", label: "their project", group: "possessives", det: "their", noun: "project" },
  { id: "my pen", label: "my pen", group: "possessives", det: "my", noun: "pen" },
  { id: "many students", label: "many students", group: "quantifiers", det: "many", noun: "students" },
  { id: "some water", label: "some water", group: "quantifiers", det: "some", noun: "water" },
];
const DET_GROUPS: { id: string; label: string; tone: Tone; hint: string }[] = [
  { id: "articles", label: "Articles", tone: 1, hint: "a, an, the" },
  { id: "demonstratives", label: "Demonstratives", tone: 2, hint: "this, that, these, those" },
  { id: "possessives", label: "Possessives", tone: 3, hint: "my, your, her, their" },
  { id: "quantifiers", label: "Quantifiers", tone: 4, hint: "some, many, much, few, every" },
];
const GROUP_SHOWS: Record<string, string> = { articles: "which one", demonstratives: "which one (pointing)", possessives: "whose", quantifiers: "how much / how many" };

const DET_PREDICT: PredictSpec = {
  question: "“their project”: which type is their?",
  options: ["Article", "Possessive", "Quantifier"],
  answer: 1,
  explain: "Possessives: my, your, her, their — their project.",
};

export function DeterminerTypesDemo() {
  const [placed, setPlaced] = useState<Record<string, string | null>>({});
  const [last, setLast] = useState<string>("the book");
  const [guess, setGuess] = useState<number | null>(null);
  const right = DET_ITEMS.filter((item) => placed[item.id] === item.group).length;
  const shown = DET_ITEMS.find((item) => item.id === last) ?? DET_ITEMS[1];
  const shownGroup = DET_GROUPS.find((group) => group.id === shown.group)!;

  return (
    <>
      <DemoFrame
        title="Sort the determiners"
        caption="Each phrase is a determiner + a noun. Tap a phrase, then tap its group, or drag it there. The line at the top shows the last phrase you placed."
        controls={
          <>
            <Readout>{`${right} of ${DET_ITEMS.length} sorted`}</Readout>
            <p className="panel-note">A determiner is placed before a noun to show which one, whose or how much/many.</p>
            <PredictHint spec={DET_PREDICT} guess={guess} onGuess={setGuess} revealed={placed["their project"] != null} />
          </>
        }
        footer={<PromptPanel label="Rule" code={`${shown.det} + ${shown.noun}\n— ${shownGroup.label}: ${shownGroup.hint} (shows ${GROUP_SHOWS[shown.group]})`} highlights={[shown.det]} />}
      >
        <Line label="Determiner and noun">
          <Word tone={shownGroup.tone} tag="determiner">
            {shown.det}
          </Word>{" "}
          <Word tag="noun">{shown.noun}</Word>
        </Line>
        <GroupSorter
          items={DET_ITEMS}
          groups={DET_GROUPS}
          placed={placed}
          onPlace={(next) => {
            const changed = Object.keys(next).find((key) => next[key] && next[key] !== placed[key]);
            if (changed) setLast(changed);
            setPlaced(next);
          }}
        />
      </DemoFrame>
      <PracticeDock
        topicId="endeterminers"
        conceptId="en-dt-types"
        revealed={right > 0}
        items={[
          { kind: "choice", prompt: "Where is a determiner placed?", options: ["Before a noun", "After a verb"], answer: 0, explain: "A determiner is a word placed before a noun." },
          { kind: "choice", prompt: "“these chairs”: these is a…", options: ["Demonstrative", "Quantifier"], answer: 0, explain: "Demonstratives: this, that, these, those." },
          { kind: "choice", prompt: "Which is a quantifier?", options: ["every", "the", "my"], answer: 0, explain: "Quantifiers: some, many, much, few, every." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Articles */

const ARTICLE_ITEMS: (ChoiceItem & { sound?: string; specific: string })[] = [
  { id: "i", label: "(i)", before: "Kiran is ", after: " honest student.", options: ["a", "an", "the"], answer: "an", reason: "honest begins with a vowel sound (the “h” is silent).", clue: ["honest"], sound: "honest → “onest”: a vowel sound", specific: "Any one honest student" },
  { id: "ii", label: "(ii)", before: "She bought ", after: " new laptop last week.", options: ["a", "an", "the"], answer: "a", reason: "new begins with a consonant sound, and the laptop is mentioned for the first time.", clue: ["new"], sound: "new → “n”: a consonant sound", specific: "First mention: any one laptop" },
  { id: "iii", label: "(iii)", before: "", after: " sun rises in the east.", options: ["a", "an", "the"], answer: "the", reason: "there is only one sun, so we use the.", clue: ["sun"], specific: "Only one sun: unique" },
  { id: "iv", label: "(iv)", before: "", after: " laptop she bought is very fast.", options: ["a", "an", "the"], answer: "the", reason: "the phrase she bought tells us which laptop, so it is a particular one.", clue: ["she bought"], specific: "she bought tells us which laptop: specific" },
];

const ARTICLE_PREDICT: PredictSpec = {
  question: "(i) Kiran is ___ honest student. h is a consonant letter. Which article?",
  options: ["a", "an"],
  answer: 1,
  explain: "We listen to the sound: the h in honest is silent, so it begins with a vowel sound → an.",
};

export function ArticlesDemo() {
  const [used, setUsed] = useState(false);
  return (
    <>
      <ChoiceFrame
        title="a, an or the?"
        caption="These are the four F2 blanks. Pick an article. The two clues show why: the sound of the next word, and whether it is any one thing or a specific one."
        items={ARTICLE_ITEMS}
        optionLabel="Pick the article"
        predict={ARTICLE_PREDICT}
        revealAt="i"
        onPick={() => setUsed(true)}
        extra={(item) => {
          const spec = ARTICLE_ITEMS.find((entry) => entry.id === item.id)!;
          return (
            <div className="en-clues">
              <p className={spec.sound ? "en-sign is-yes" : "en-sign is-no"}>
                <span className="field-label">Sound clue</span> <strong>{spec.sound ?? "Not needed: the thing is specific"}</strong>
              </p>
              <p className="en-sign">
                <span className="field-label">Only one / specific?</span> <strong>{spec.specific}</strong>
              </p>
            </div>
          );
        }}
      />
      <PracticeDock
        topicId="endeterminers"
        conceptId="en-dt-articles"
        revealed={used}
        items={[
          { kind: "choice", prompt: "a/an is used for…", options: ["Any one thing (first mention)", "A specific or unique thing"], answer: 0, explain: "Rule: a/an for any one thing (first mention); the for a specific or unique thing." },
          { kind: "choice", prompt: "Why “an honest student”?", options: ["honest begins with a vowel sound", "honest begins with the letter h"], answer: 0, explain: "The “h” is silent, so the word begins with a vowel sound." },
          { kind: "choice", prompt: "Why “The sun”?", options: ["There is only one sun", "It is mentioned first"], answer: 0, explain: "There is only one sun, so we use the." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. much/many and some/any */

const NOUNS: { noun: string; countable: boolean }[] = [
  { noun: "funding", countable: false },
  { noun: "books", countable: true },
  { noun: "water", countable: false },
  { noun: "students", countable: true },
];

const MUCH_PREDICT: PredictSpec = {
  question: "funding: much or many?",
  options: ["much", "many"],
  answer: 0,
  explain: "funding is an uncountable noun, so we use much.",
};

export function MuchManyDemo() {
  const [noun, setNoun] = useState("funding");
  const [claim, setClaim] = useState<"countable" | "uncountable">("uncountable");
  const [a, setA] = useState<"much" | "many" | null>(null);
  const [b, setB] = useState<"some" | "any" | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const spec = NOUNS.find((entry) => entry.noun === noun)!;
  const claimOk = (claim === "countable") === spec.countable;
  const lit = claim === "countable" ? "many" : "much";
  const aOk = a ? a === "much" : null;
  const bOk = b ? b === "some" : null;
  const passage = `The librarian has not received ${a ?? "(much / many)"} funding this term, but she has ${b ?? "(some / any)"} useful information about free online journals.`;

  return (
    <>
      <DemoFrame
        title="Countable or uncountable?"
        caption="Pick a noun and say whether you can count it. The matching word lights up. Then complete the F3 passage."
        controls={
          <>
            <Chips label="Noun" options={NOUNS.map((entry) => ({ value: entry.noun, label: entry.noun }))} value={noun} onChange={(value) => { setNoun(value); setTouched(true); }} />
            <Segmented
              label="This noun is…"
              value={claim}
              options={[
                { value: "countable", label: "Countable" },
                { value: "uncountable", label: "Uncountable" },
              ]}
              onChange={(value) => { setClaim(value); setTouched(true); }}
            />
            <Chips label="F3 (a)" options={["much", "many"].map((value) => ({ value, label: value }))} value={a} onChange={(value) => setA(value as "much" | "many")} />
            <Chips label="F3 (b)" options={["some", "any"].map((value) => ({ value, label: value }))} value={b} onChange={(value) => setB(value as "some" | "any")} />
            <PredictHint spec={MUCH_PREDICT} guess={guess} onGuess={setGuess} revealed={a != null} />
          </>
        }
        footer={<PromptPanel label="F3 passage" code={`${passage}${aOk && bOk ? "\n— much: funding is uncountable. some: this part is positive (she has)." : ""}`} highlights={[a ?? "", b ?? ""]} />}
      >
        <div className="en-lamps" aria-live="polite">
          {(["much", "many"] as const).map((word) => (
            <span key={word} className={word === lit ? (claimOk ? "en-lamp is-ok" : "en-lamp is-bad") : "en-lamp"}>
              <strong>{word}</strong> <small>{word === "much" ? "+ uncountable" : "+ countable plural"}</small>
            </span>
          ))}
        </div>
        <Line state={claimOk ? "ok" : "bad"}>
          not{" "}
          <Word state={claimOk ? "ok" : "bad"} tag={claimOk ? "✓" : "✕"}>
            {lit}
          </Word>{" "}
          <Word tone={spec.countable ? 1 : 3} tag={spec.countable ? "countable" : "uncountable"}>
            {noun}
          </Word>
        </Line>
        <Verdict ok={touched ? claimOk : null}>
          {claimOk
            ? `${noun} is ${spec.countable ? "a countable plural noun, so many" : "an uncountable noun, so much"}.`
            : `${noun} is ${spec.countable ? "countable: you can count them, so many" : "uncountable: you cannot count it, so much"}.`}
        </Verdict>
        <p className="en-para">
          The librarian has not received{" "}
          <Word state={aOk == null ? "on" : aOk ? "ok" : "bad"} tag="(a)">
            {a ?? "much / many"}
          </Word>{" "}
          funding this term, but she has{" "}
          <Word state={bOk == null ? "on" : bOk ? "ok" : "bad"} tag="(b)">
            {b ?? "some / any"}
          </Word>{" "}
          useful information about free online journals.
        </p>
      </DemoFrame>
      <PracticeDock
        topicId="endeterminers"
        conceptId="en-dt-much"
        revealed={a != null || b != null}
        items={[
          { kind: "choice", prompt: "many is used only with…", options: ["Countable plural nouns", "Uncountable nouns"], answer: 0, explain: "Many is used only with countable plural nouns, such as books." },
          { kind: "choice", prompt: "“she has ___ useful information”", options: ["some", "any"], answer: 0, explain: "This part is positive (she has), so we use some." },
          { kind: "choice", prompt: "any is used mainly in…", options: ["Negative sentences and questions", "Positive sentences"], answer: 0, explain: "Any is used mainly in negative sentences and questions." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. few/a few and little/a little */

type Small = "few" | "a few" | "little" | "a little";
const SMALL_INFO: Record<Small, { countable: boolean; level: number; meaning: string }> = {
  few: { countable: true, level: 12, meaning: "almost none" },
  "a few": { countable: true, level: 62, meaning: "some" },
  little: { countable: false, level: 12, meaning: "almost none" },
  "a little": { countable: false, level: 62, meaning: "some" },
};
const SMALL_SCENES = {
  milk: { countable: false, before: "There is ", after: " milk left, so we cannot make tea for everyone.", answer: "little" as Small, why: "milk is uncountable and “cannot make tea” shows a negative sense." },
  friends: { countable: true, before: "I have ", after: " friends in this city, so I never feel lonely.", answer: "a few" as Small, why: "friends is countable and “never feel lonely” shows a positive sense." },
};

const FEW_PREDICT: PredictSpec = {
  question: "“Few students came.” Did the class happen?",
  options: ["Yes: some came", "No: almost none came"],
  answer: 1,
  explain: "Without a, the meaning is negative: Few students came, so the class was cancelled.",
};

export function FewLittleDemo() {
  const [scene, setScene] = useState<"milk" | "friends">("milk");
  const [word, setWord] = useState<Small | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const spec = SMALL_SCENES[scene];
  const info = word ? SMALL_INFO[word] : null;
  const typeOk = info ? info.countable === spec.countable : null;
  const ok = word ? word === spec.answer : null;
  const level = info ? info.level : 0;
  const shown = word ?? "____";

  return (
    <>
      <DemoFrame
        title="Almost none, or some?"
        caption="Pick a scene and a word. The meter shows the meaning: without a it is almost none; with a it is some. The sentences are from A1."
        controls={
          <>
            <Segmented
              label="Scene"
              value={scene}
              options={[
                { value: "milk", label: "A glass of milk" },
                { value: "friends", label: "A group of friends" },
              ]}
              onChange={(value) => { setScene(value); setWord(null); }}
            />
            <Chips label="Pick the word" options={(["few", "a few", "little", "a little"] as Small[]).map((value) => ({ value, label: value }))} value={word} onChange={(value) => setWord(value as Small)} />
            <Readout>{info ? `${word}: ${info.countable ? "countable" : "uncountable"} · ${info.meaning}` : `${scene}: ${spec.countable ? "countable" : "uncountable"}`}</Readout>
            <PredictHint spec={FEW_PREDICT} guess={guess} onGuess={setGuess} revealed={word === "few"} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${spec.before}${shown}${spec.after}${ok ? `\n— ${spec.why}` : ""}`} highlights={[word ?? ""]} />}
      >
        <div className="en-scene">
          {scene === "milk" ? (
            <span className="en-glass" role="img" aria-label={`Glass of milk, ${info ? info.meaning : "full"}`}>
              <span style={{ height: `${word ? level : 90}%` }} />
            </span>
          ) : (
            <span className="en-people" role="img" aria-label={`Friends: ${info ? info.meaning : "a group"}`}>
              {Array.from({ length: 6 }, (_, index) => (
                <i key={index} className={!word || index < Math.round((level / 100) * 6) ? "is-on" : undefined} />
              ))}
            </span>
          )}
          <div className="en-scale">
            <span className="en-scale-bar">
              <span className="en-scale-dot" style={{ left: `${word ? level : 50}%`, opacity: word ? 1 : 0.35 }} />
            </span>
            <span className="en-scale-ends">
              <small>almost none</small>
              <small>some</small>
            </span>
          </div>
        </div>
        <Line state={ok == null ? null : ok ? "ok" : "bad"}>
          {spec.before}
          <Word state={ok == null ? "on" : ok ? "ok" : "bad"} tag={ok == null ? "pick" : ok ? "✓" : "✕"}>
            {shown}
          </Word>
          {spec.after}
        </Line>
        <Verdict ok={ok}>
          {ok == null
            ? `${scene} is ${spec.countable ? "countable" : "uncountable"}. Pick a word.`
            : ok
              ? spec.why
              : typeOk === false
                ? `${word} goes with ${info?.countable ? "countable plural nouns (friends, books)" : "uncountable nouns (milk, time)"}, but ${scene} is ${spec.countable ? "countable" : "uncountable"}.`
                : `Right noun type, wrong feeling: the sentence is ${spec.answer.startsWith("a ") ? "positive (some, enough)" : "negative (almost none, not enough)"}.`}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="endeterminers"
        conceptId="en-dt-few"
        revealed={word != null}
        items={[
          { kind: "choice", prompt: "He has ___ time to rest. (almost none)", options: ["little", "a little", "few"], answer: 0, explain: "time is uncountable; almost none → little." },
          { kind: "choice", prompt: "___ students came, so we started the class.", options: ["A few", "Few", "A little"], answer: 0, explain: "students is countable; the class started → positive → a few." },
          { kind: "choice", prompt: "Add ___ sugar.", options: ["a little", "a few"], answer: 0, explain: "sugar is uncountable; some → a little." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5 and 6. Quantifiers in a paragraph (A2) and errors (A3) */

const FEST_BLANKS: BlankSpec[] = [
  { id: "a", answer: "many", job: "students: countable plural", cap: true },
  { id: "b", answer: "every", job: "department: singular" },
  { id: "c", answer: "much", job: "time: uncountable, not much" },
  { id: "d", answer: "a few", job: "volunteers: small number" },
  { id: "e", answer: "a little", job: "help: uncountable" },
];
const FEST_PARTS = [
  "The college fest was a big success. ",
  { blank: "a" },
  " students took part in the events, and ",
  { blank: "b" },
  " department set up a stall. However, there was not ",
  { blank: "c" },
  " time to prepare, so the organisers worked late. Only ",
  { blank: "d" },
  " volunteers were available on the first day, but they finished the work with ",
  { blank: "e" },
  " help from the staff.",
];

const DET_FIXES: FixItem[] = [
  { id: "i", label: "(i)", words: ["She", "does", "not", "have", "many", "money", "."], err: [4, 4], options: ["much", "a few", "few"], answer: "much", reason: "money is uncountable, so much, not many.", look: "Look at the word before money." },
  { id: "ii", label: "(ii)", words: ["Every", "students", "must", "carry", "an", "ID", "card", "."], err: [1, 1], options: ["student", "studentes", "the students"], answer: "student", reason: "every is followed by a singular noun.", look: "What must follow every?" },
  { id: "iii", label: "(iii)", words: ["I", "need", "an", "information", "about", "the", "exam", "."], err: [2, 2], options: ["some", "many", "a"], answer: "some", reason: "information is uncountable and cannot take an.", look: "information is uncountable." },
  { id: "iv", label: "(iv)", words: ["There", "are", "less", "chairs", "in", "the", "hall", "today", "."], err: [2, 2], options: ["fewer", "little", "much"], answer: "fewer", reason: "chairs is countable, so fewer, not less.", look: "chairs is countable." },
  { id: "v", label: "(v)", words: ["Can", "you", "give", "me", "a", "few", "water", "?"], err: [4, 5], options: ["a little", "many", "a"], answer: "a little", reason: "water is uncountable, so a little, not a few.", look: "water is uncountable." },
];

const COUNT_PREDICT: PredictSpec = {
  question: "(c) “there was not ___ time to prepare”. Which word from the box?",
  options: ["many", "much", "every"],
  answer: 1,
  explain: "time is uncountable and the sentence is negative (not much).",
};

function FestFrame({ headAction, onUse }: { headAction: ReactNode; onUse: () => void }) {
  const [filled, setFilled] = useState<Record<string, string | null>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const right = FEST_BLANKS.filter((blank) => filled[blank.id] === blank.answer).length;
  const text = FEST_PARTS.map((part) => {
    if (typeof part === "string") return part;
    const blank = FEST_BLANKS.find((entry) => entry.id === part.blank)!;
    const word = filled[blank.id];
    return word ? (blank.cap ? word[0].toUpperCase() + word.slice(1) : word) : `(${blank.id}) ____`;
  }).join("");
  return (
    <DemoFrame
      title="Fill the college fest paragraph"
      caption="This is the A2 paragraph. Look at the noun after each blank. Tap a word to fill the active blank, or drag it onto any blank. Use each word once."
      headAction={headAction}
      controls={
        <>
          <Readout>{`${right} of 5 blanks right`}</Readout>
          <p className="panel-note">many / a few → countable plurals · much / a little → uncountable · every → singular countable.</p>
          <PredictHint spec={COUNT_PREDICT} guess={guess} onGuess={setGuess} revealed={filled.c != null} />
        </>
      }
      footer={<PromptPanel label={right === 5 ? "Final paragraph" : "Paragraph"} code={text} highlights={FEST_BLANKS.filter((blank) => filled[blank.id] === blank.answer).map((blank) => (blank.cap ? "Many" : blank.answer))} />}
    >
      <BlankText
        parts={FEST_PARTS}
        blanks={FEST_BLANKS}
        bank={["much", "many", "a few", "a little", "every"]}
        filled={filled}
        onFill={(next) => {
          setFilled(next);
          onUse();
        }}
      />
    </DemoFrame>
  );
}

export function CountableDemo() {
  const [mode, setMode] = useState<"para" | "fix">("para");
  const [used, setUsed] = useState(false);
  const modes = (
    <ModeSwitch
      value={mode}
      options={[
        { value: "para", label: "Paragraph (A2)" },
        { value: "fix", label: "Fix the errors (A3)" },
      ]}
      onChange={setMode}
    />
  );
  return (
    <>
      {mode === "para" ? (
        <FestFrame headAction={modes} onUse={() => setUsed(true)} />
      ) : (
        <ErrorFixFrame
          title="Tap the wrong word, pick the fix"
          caption="These are the five A3 sentences. Each determiner does not match its noun. Tap the wrong word, then pick the fix."
          items={DET_FIXES}
          headAction={modes}
          onChange={() => setUsed(true)}
        />
      )}
      <PracticeDock
        topicId="endeterminers"
        conceptId="en-dt-count"
        revealed={used}
        items={[
          { kind: "choice", prompt: "every goes with…", options: ["A singular countable noun", "A plural noun", "An uncountable noun"], answer: 0, explain: "every with a singular countable noun: every department." },
          { kind: "choice", prompt: "Which nouns are uncountable?", options: ["money, information, water", "chairs, students, books"], answer: 0, explain: "Uncountable nouns (money, information, water) cannot take many, a/an, few." },
          { kind: "choice", prompt: "fewer is used with…", options: ["countable nouns", "uncountable nouns"], answer: 0, explain: "fewer with countable nouns; less with uncountable nouns." },
        ]}
      />
    </>
  );
}
