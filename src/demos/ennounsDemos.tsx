import { useState, type ReactNode } from "react";
import { DemoFrame, Readout } from "../components/DemoControls";
import { ChoiceFrame, ErrorFixFrame, ModeSwitch, type ChoiceItem, type FixItem } from "./enFrames";
import { BlankText, GroupSorter, Legend, Line, Verdict, Word, type BlankSpec, type Tone } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";

/* ----------------------------------------------------------------- 1. Types of nouns */

type NounType = "common" | "proper" | "collective" | "abstract";
const NOUN_TONE: Record<NounType, Tone> = { common: 1, proper: 2, collective: 3, abstract: 4 };
const NOUN_RULE: Record<NounType, string> = {
  common: "Common noun: a general name for any person, place or thing.",
  proper: "Proper noun: the special name of one particular person, place or thing; it always begins with a capital letter.",
  collective: "Collective noun: a name for a group taken as one unit.",
  abstract: "Abstract noun: the name of a quality, feeling or idea that we cannot touch.",
};
const NOUN_WORDS: { text: string; type?: NounType }[] = [
  { text: "The" },
  { text: "team", type: "collective" },
  { text: "from" },
  { text: "Chennai", type: "proper" },
  { text: "showed" },
  { text: "great" },
  { text: "courage", type: "abstract" },
  { text: "in" },
  { text: "the" },
  { text: "match", type: "common" },
];

const NOUN_PREDICT: PredictSpec = {
  question: "What type of noun is courage?",
  options: ["Common", "Abstract", "Proper"],
  answer: 1,
  explain: "Courage is a quality we cannot touch, so it is an abstract noun.",
};

export function NounTypesDemo() {
  const [active, setActive] = useState(1);
  const [picks, setPicks] = useState<Record<number, NounType>>({});
  const [notNoun, setNotNoun] = useState<number | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const word = NOUN_WORDS[active];
  const picked = picks[active] ?? null;
  const ok = picked ? picked === word.type : null;
  const right = NOUN_WORDS.filter((item, index) => item.type && picks[index] === item.type).length;
  const labelled = NOUN_WORDS.map((item, index) => (item.type && picks[index] === item.type ? `${item.text} (${item.type})` : item.text)).join(" ") + ".";

  return (
    <>
      <DemoFrame
        title="Tap a noun, name its type"
        caption="This is the F2 sentence. Tap a noun, then pick its type. A right pick gives the noun a coloured label."
        controls={
          <>
            <Chips
              label={`Type of “${word.text}”`}
              options={(["common", "proper", "collective", "abstract"] as NounType[]).map((type) => ({ value: type, label: type[0].toUpperCase() + type.slice(1) }))}
              value={picked}
              onChange={(value) => {
                setPicks({ ...picks, [active]: value as NounType });
                setNotNoun(null);
              }}
            />
            <Readout>{`${right} of 4 nouns labelled`}</Readout>
            <PredictHint spec={NOUN_PREDICT} guess={guess} onGuess={setGuess} revealed={picks[6] != null} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${labelled}\n— ${ok && word.type ? NOUN_RULE[word.type] : "A noun is a naming word for a person, place, thing or idea."}`} highlights={NOUN_WORDS.filter((item, index) => item.type && picks[index] === item.type).map((item) => `${item.text} (${item.type})`)} />}
      >
        <Line label="Sentence">
          {NOUN_WORDS.map((item, index) => {
            const pick = picks[index];
            const good = item.type && pick === item.type;
            return (
              <span key={index}>
                {index > 0 ? " " : ""}
                <Word
                  tone={good && item.type ? NOUN_TONE[item.type] : undefined}
                  tag={good ? item.type : pick ? "✕ try again" : index === active && item.type ? "pick a type" : undefined}
                  state={pick && !good ? "bad" : index === active ? "on" : notNoun === index ? "clue" : null}
                  pressed={index === active}
                  onClick={() => {
                    if (item.type) {
                      setActive(index);
                      setNotNoun(null);
                    } else setNotNoun(index);
                  }}
                >
                  {item.text}
                </Word>
              </span>
            );
          })}
          <span className="en-punct">.</span>
        </Line>
        <Verdict ok={notNoun != null ? null : ok}>
          {notNoun != null
            ? `“${NOUN_WORDS[notNoun].text}” is not a noun. Tap a naming word.`
            : ok == null
              ? `Tap a noun, then pick the type of “${word.text}”.`
              : ok && word.type
                ? NOUN_RULE[word.type]
                : "Not this type. Ask: is it any one thing, one special name, a group, or something we cannot touch?"}
        </Verdict>
        <Legend items={(["common", "proper", "collective", "abstract"] as NounType[]).map((type) => ({ tone: NOUN_TONE[type], label: type }))} />
      </DemoFrame>
      <PracticeDock
        topicId="ennouns"
        conceptId="en-nn-types"
        revealed={right > 0}
        items={[
          { kind: "choice", prompt: "Which noun always begins with a capital letter?", options: ["Proper noun", "Common noun", "Abstract noun"], answer: 0, explain: "A proper noun is the special name of one particular person, place or thing: Hyderabad, Priya, Monday." },
          { kind: "choice", prompt: "committee is a…", options: ["Collective noun", "Abstract noun", "Proper noun"], answer: 0, explain: "A collective noun names a group taken as one unit: team, class, committee." },
          { kind: "choice", prompt: "Which is an abstract noun?", options: ["knowledge", "book", "city"], answer: 0, explain: "knowledge is an idea we cannot touch." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Pronouns */

const PRONOUN_ITEMS = [
  { id: "she", label: "she", group: "personal" },
  { id: "they", label: "they", group: "personal" },
  { id: "mine", label: "mine", group: "possessive" },
  { id: "theirs", label: "theirs", group: "possessive" },
  { id: "herself", label: "herself", group: "reflexive" },
  { id: "themselves", label: "themselves", group: "reflexive" },
  { id: "this", label: "this", group: "demonstrative" },
  { id: "those", label: "those", group: "demonstrative" },
];
const PRONOUN_GROUPS: { id: string; label: string; tone: Tone; hint: string }[] = [
  { id: "personal", label: "Personal", tone: 1, hint: "She writes neatly." },
  { id: "possessive", label: "Possessive", tone: 2, hint: "This pen is mine." },
  { id: "reflexive", label: "Reflexive", tone: 3, hint: "He hurt himself." },
  { id: "demonstrative", label: "Demonstrative", tone: 4, hint: "This is my laptop." },
];

const PRONOUN_PREDICT: PredictSpec = {
  question: "Which word replaces the second “Ravi”?",
  options: ["he", "him", "his"],
  answer: 0,
  explain: "Ravi is the one who missed the bus (the doer), so he replaces him: Ravi is late because he missed the bus.",
};

export function PronounsDemo() {
  const [replaced, setReplaced] = useState(false);
  const [placed, setPlaced] = useState<Record<string, string | null>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const right = PRONOUN_ITEMS.filter((item) => placed[item.id] === item.group).length;
  const sentence = `Ravi is late because ${replaced ? "he" : "Ravi"} missed the bus.`;

  return (
    <>
      <DemoFrame
        title="Replace the noun, then sort the pronouns"
        caption="The noun Ravi repeats. Replace it with a pronoun. Then sort the F1 pronouns into their four types: tap a word and tap its group, or drag it."
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setReplaced((value) => !value)}>
              {replaced ? "Show the repeated noun" : "Replace with a pronoun"}
            </button>
            <Readout>{`${right} of ${PRONOUN_ITEMS.length} pronouns sorted`}</Readout>
            <PredictHint spec={PRONOUN_PREDICT} guess={guess} onGuess={setGuess} revealed={replaced} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${sentence}\n— A pronoun is a word used in place of a noun so that we do not repeat the noun again and again.`} highlights={[replaced ? "he" : ""]} />}
      >
        <Line state={replaced ? "ok" : null} label="Sentence">
          <Word tone={1} tag="noun">
            Ravi
          </Word>{" "}
          is late because{" "}
          {replaced ? (
            <Word state="ok" tag="pronoun">
              he
            </Word>
          ) : (
            <Word state="clue" tag="repeated">
              Ravi
            </Word>
          )}{" "}
          missed the bus.
        </Line>
        <GroupSorter items={PRONOUN_ITEMS} groups={PRONOUN_GROUPS} placed={placed} onPlace={setPlaced} />
      </DemoFrame>
      <PracticeDock
        topicId="ennouns"
        conceptId="en-nn-pronouns"
        revealed={replaced || right > 0}
        items={[
          { kind: "choice", prompt: "“He hurt himself.” himself is a…", options: ["Reflexive pronoun", "Personal pronoun", "Demonstrative pronoun"], answer: 0, explain: "myself, herself, themselves, himself are reflexive pronouns." },
          { kind: "choice", prompt: "Which is a demonstrative pronoun?", options: ["these", "yours", "she"], answer: 0, explain: "this, that, these, those are demonstrative pronouns." },
          { kind: "choice", prompt: "Why do we use pronouns?", options: ["So that we do not repeat the noun again and again", "To show the action"], answer: 0, explain: "A pronoun is used in place of a noun so that we do not repeat it." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Word function */

type Job = "Noun" | "Verb" | "Adjective";
const FUNCTION_ITEMS: (ChoiceItem & { job: Job })[] = [
  { id: "i", label: "(i)", before: "The ", after: " in the lab is too dim.", options: ["light"], answer: "light", reason: "", clue: ["The"], job: "Noun" },
  { id: "ii", label: "(ii)", before: "Please ", after: " the lamp before the guests arrive.", options: ["light"], answer: "light", reason: "", clue: ["Please"], job: "Verb" },
  { id: "iii", label: "(iii)", before: "She carried a ", after: " bag to college.", options: ["light"], answer: "light", reason: "", clue: ["bag"], job: "Adjective" },
  { id: "r1", label: "record 1", before: "The team will ", after: " the meeting.", options: ["record"], answer: "record", reason: "", clue: ["will"], job: "Verb" },
  { id: "r2", label: "record 2", before: "The ", after: " will be shared with everyone.", options: ["record"], answer: "record", reason: "", clue: ["The"], job: "Noun" },
];
const FUNCTION_REASON: Record<string, string> = {
  i: "Noun — light names a thing and comes after the article the; it is the subject of the sentence.",
  ii: "Verb — light shows the action of the sentence (to switch on or set fire to the lamp).",
  iii: "Adjective — light describes the noun bag and means “not heavy”.",
  r1: "record is a verb — it shows the action and comes after the helping verb will.",
  r2: "record is a noun — it names a thing and comes after the article the.",
};
const JOB_TONE: Record<Job, Tone> = { Noun: 1, Verb: 2, Adjective: 3 };

const FUNCTION_PREDICT: PredictSpec = {
  question: "In “She carried a light bag”, what is light?",
  options: ["Noun", "Verb", "Adjective"],
  answer: 2,
  explain: "light describes the noun bag (not heavy), so it is an adjective.",
};

export function WordFunctionDemo() {
  const [current, setCurrent] = useState("i");
  const [jobs, setJobs] = useState<Record<string, Job>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const item = FUNCTION_ITEMS.find((entry) => entry.id === current) ?? FUNCTION_ITEMS[0];
  const picked = jobs[item.id] ?? null;
  const ok = picked ? picked === item.job : null;
  const right = FUNCTION_ITEMS.filter((entry) => jobs[entry.id] === entry.job).length;
  const clue = item.clue?.[0] ?? "";
  const target = item.answer;

  const renderPart = (text: string) =>
    text.split(new RegExp(`\\b(${clue})\\b`)).map((piece, index) =>
      piece === clue ? (
        <Word key={index} state="clue" tag="clue">
          {piece}
        </Word>
      ) : (
        <span key={index}>{piece}</span>
      ),
    );

  return (
    <>
      <DemoFrame
        title="Same word, different job"
        caption="Pick a sentence and choose what the boxed word is doing. The clue word around it (the, Please, will, bag) is highlighted."
        controls={
          <>
            <Chips
              label="Sentence"
              options={FUNCTION_ITEMS.map((entry) => ({ value: entry.id, label: jobs[entry.id] === entry.job ? `${entry.label} ✓` : entry.label }))}
              value={current}
              onChange={setCurrent}
            />
            <Chips label={`“${target}” is a…`} options={(["Noun", "Verb", "Adjective"] as Job[]).map((job) => ({ value: job, label: job }))} value={picked} onChange={(value) => setJobs({ ...jobs, [item.id]: value as Job })} />
            <Readout>{`${right} of ${FUNCTION_ITEMS.length} right`}</Readout>
            <PredictHint spec={FUNCTION_PREDICT} guess={guess} onGuess={setGuess} revealed={jobs.iii != null} />
          </>
        }
        footer={
          <PromptPanel
            label="Rule"
            code={`${item.before}${target}${item.after}\n— ${ok ? FUNCTION_REASON[item.id] : "Tip: a noun usually follows a/an/the/my; a verb usually follows the subject or a helping verb."}`}
            highlights={[target]}
          />
        }
      >
        <Line state={ok == null ? null : ok ? "ok" : "bad"} label="Sentence">
          {renderPart(item.before)}
          <Word tone={ok ? JOB_TONE[item.job] : undefined} state={ok == null ? "on" : ok ? "ok" : "bad"} tag={ok ? item.job.toLowerCase() : picked ? "✕" : "?"}>
            {target}
          </Word>
          {renderPart(item.after)}
        </Line>
        <Verdict ok={ok}>{ok == null ? "Choose noun, verb or adjective." : ok ? FUNCTION_REASON[item.id] : `Not a ${picked?.toLowerCase()}. Look at the clue word next to it.`}</Verdict>
        <Legend items={[{ tone: 1, label: "noun" }, { tone: 2, label: "verb" }, { tone: 3, label: "adjective" }]} />
      </DemoFrame>
      <PracticeDock
        topicId="ennouns"
        conceptId="en-nn-function"
        revealed={right > 0}
        items={[
          { kind: "choice", prompt: "“The teacher will record our attendance every morning.” record is a…", options: ["Verb", "Noun"], answer: 0, explain: "It comes after the helping verb will and shows the action." },
          { kind: "choice", prompt: "“I keep a record of my daily expenses.” record is a…", options: ["Noun", "Verb"], answer: 0, explain: "It comes after a and names a thing." },
          { kind: "choice", prompt: "A noun usually follows…", options: ["a/an/the/my", "a helping verb"], answer: 0, explain: "A noun usually follows a/an/the/my; a verb usually follows the subject or a helping verb." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Pronoun forms (A1, F5) and the A3 paragraph */

const FORM_FIXES: FixItem[] = [
  { id: "i", label: "(i)", words: ["Me", "and", "Ravi", "completed", "the", "lab", "report", "."], err: [0, 2], options: ["Ravi and I", "Ravi and me", "Myself and Ravi"], answer: "Ravi and I", reason: "The pronoun is part of the subject, so use I; politely, we name the other person first.", look: "The pronoun is part of the subject." },
  { id: "ii", label: "(ii)", words: ["The", "teacher", "gave", "the", "books", "to", "Priya", "and", "I", "."], err: [8, 8], options: ["me", "myself", "mine"], answer: "me", reason: "After the preposition to, we need the object form me.", look: "Look at the pronoun after to." },
  { id: "iii", label: "(iii)", words: ["The", "company", "announced", "it’s", "new", "leave", "policy", "."], err: [3, 3], options: ["its", "it is", "its’"], answer: "its", reason: "its shows possession; it’s means “it is”.", look: "Which word should show possession?" },
  { id: "iv", label: "(iv)", words: ["The", "girls", "prepared", "the", "poster", "by", "themself", "."], err: [6, 6], options: ["themselves", "herself", "theirself"], answer: "themselves", reason: "The subject girls is plural, so the reflexive is themselves; “themself” is not standard.", look: "Check the reflexive pronoun." },
  { id: "v", label: "(v)", words: ["This", "laptop", "is", "her’s", "."], err: [3, 3], options: ["hers", "her", "she’s"], answer: "hers", reason: "Possessive pronouns never take an apostrophe (hers, yours, theirs).", look: "Look for an apostrophe that should not be there." },
  { id: "a", label: "F5 a", words: ["The", "manager", "asked", "the", "interns", "to", "submit", "his", "reports", "by", "Friday", "."], err: [7, 7], options: ["their", "her", "its"], answer: "their", reason: "“Their” is correct because the reports belong to the interns, who are many (plural).", look: "Whose reports are they?" },
  { id: "b", label: "F5 b", words: ["Maira", "explained", "the", "presentation", "topic", "to", "the", "group", "ourselves", "."], err: [8, 8], options: ["herself", "themselves", "myself"], answer: "herself", reason: "“Herself” refers to Maira, the female singular subject. A reflexive pronoun must match its subject.", look: "A reflexive pronoun must match its subject." },
];

const ARJUN_BLANKS: BlankSpec[] = [
  { id: "a", answer: "he", job: "subject of attends", cap: true },
  { id: "b", answer: "him", job: "object after help" },
  { id: "c", answer: "his", job: "possession: Arjun’s ideas" },
  { id: "d", answer: "they", job: "plural subject: the members" },
  { id: "e", answer: "himself", job: "reflexive: Arjun alone" },
];
const ARJUN_PARTS = [
  "Arjun joined a coding club last month. ",
  { blank: "a" },
  " attends every session because the sessions help ",
  { blank: "b" },
  " learn quickly. The club members respect ",
  { blank: "c" },
  " ideas, and ",
  { blank: "d" },
  " often ask him to lead group tasks. Arjun prepared the final presentation all by ",
  { blank: "e" },
  ".",
];

const FORMS_PREDICT: PredictSpec = {
  question: "(ii) The teacher gave the books to Priya and ___. Which form fits?",
  options: ["I", "me"],
  answer: 1,
  explain: "After the preposition to, we need the object form me.",
};

function ArjunFrame({ headAction, onFill }: { headAction: ReactNode; onFill: (right: number) => void }) {
  const [filled, setFilled] = useState<Record<string, string | null>>({});
  const right = ARJUN_BLANKS.filter((blank) => filled[blank.id] === blank.answer).length;
  const text = ARJUN_PARTS.map((part) => {
    if (typeof part === "string") return part;
    const blank = ARJUN_BLANKS.find((entry) => entry.id === part.blank)!;
    const word = filled[blank.id];
    return word ? (blank.cap ? word[0].toUpperCase() + word.slice(1) : word) : `(${blank.id}) ____`;
  }).join("");
  return (
    <DemoFrame
      title="Complete the Arjun paragraph"
      caption="This is the A3 paragraph. Tap a pronoun to put it in the active blank, or drag it onto any blank. Each right word shows its job."
      headAction={headAction}
      controls={
        <>
          <Readout>{`${right} of 5 blanks right`}</Readout>
          <p className="panel-note">Ask for each blank: does it refer to Arjun or the club members? Is it a subject, an object, a possessive or a reflexive position?</p>
          <button type="button" className="button button-small ai-run" onClick={() => { setFilled({}); onFill(0); }}>
            Clear the blanks
          </button>
        </>
      }
      footer={<PromptPanel label={right === 5 ? "Completed paragraph" : "Paragraph"} code={text} highlights={ARJUN_BLANKS.filter((blank) => filled[blank.id] === blank.answer).map((blank) => (blank.cap ? "He" : blank.answer))} />}
    >
      <BlankText
        parts={ARJUN_PARTS}
        blanks={ARJUN_BLANKS}
        bank={["he", "him", "his", "himself", "they"]}
        filled={filled}
        onFill={(next) => {
          setFilled(next);
          onFill(ARJUN_BLANKS.filter((blank) => next[blank.id] === blank.answer).length);
        }}
      />
    </DemoFrame>
  );
}

export function PronounFormsDemo() {
  const [mode, setMode] = useState<"fix" | "para">("fix");
  const [used, setUsed] = useState(false);
  const modes = (
    <ModeSwitch
      value={mode}
      options={[
        { value: "fix", label: "Fix the errors (A1, F5)" },
        { value: "para", label: "Paragraph (A3)" },
      ]}
      onChange={setMode}
    />
  );
  return (
    <>
      {mode === "fix" ? (
        <ErrorFixFrame
          title="Tap the wrong pronoun, pick the fix"
          caption="These are the five A1 sentences and the two F5 sentences. Tap the wrong pronoun, then pick the right form."
          items={FORM_FIXES}
          headAction={modes}
          predict={FORMS_PREDICT}
          revealAt="ii"
          onChange={(fixed) => fixed > 0 && setUsed(true)}
        />
      ) : (
        <ArjunFrame headAction={modes} onFill={(right) => right > 0 && setUsed(true)} />
      )}
      <PracticeDock
        topicId="ennouns"
        conceptId="en-nn-forms"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Which form goes before the verb?", options: ["Subject form (I, he, they)", "Object form (me, him, them)"], answer: 0, explain: "Subject form before the verb; object form after a verb or preposition." },
          { kind: "choice", prompt: "it’s means…", options: ["it is", "belonging to it"], answer: 0, explain: "its shows possession; it’s means “it is”." },
          { kind: "choice", prompt: "Arjun prepared the presentation all by ___.", options: ["himself", "him", "his"], answer: 0, explain: "himself is reflexive: the doer and receiver are the same person." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Possessive adjectives vs pronouns */

const POSS_ITEMS: (ChoiceItem & { next: string | null })[] = [
  { id: "i", label: "(i)", before: "This notebook is ", after: ".", options: ["my", "mine"], answer: "mine", reason: "No noun follows, so the pronoun is used.", next: null },
  { id: "ii", label: "(ii)", before: "", after: " project won the first prize.", options: ["Their", "Theirs"], answer: "Their", reason: "The noun project follows, so the adjective is used.", next: "project" },
  { id: "iii", label: "(iii)", before: "Is this charger ", after: "?", options: ["your", "yours"], answer: "yours", reason: "No noun follows, so the pronoun is used.", next: null },
  { id: "t1", label: "table 1", before: "This is ", after: " notebook.", options: ["my", "mine"], answer: "my", reason: "A possessive adjective needs a noun after it: my notebook.", next: "notebook" },
  { id: "t2", label: "table 2", before: "That car is ", after: ".", options: ["their", "theirs"], answer: "theirs", reason: "A possessive pronoun stands alone: That car is theirs.", next: null },
];

const POSS_PREDICT: PredictSpec = {
  question: "(ii) ___ project won the first prize. Which word?",
  options: ["Their", "Theirs"],
  answer: 0,
  explain: "The noun project follows, so the possessive adjective Their is used.",
};

export function PossessiveDemo() {
  const [used, setUsed] = useState(false);
  return (
    <>
      <ChoiceFrame
        title="my or mine? Look at the word after"
        caption="Pick a sentence, then toggle between the two words. The “noun after?” sign shows why one is right."
        items={POSS_ITEMS}
        optionLabel="Toggle the word"
        predict={POSS_PREDICT}
        revealAt="ii"
        onPick={() => setUsed(true)}
        extra={(item) => {
          const next = POSS_ITEMS.find((entry) => entry.id === item.id)?.next ?? null;
          return (
            <p className={next ? "en-sign is-yes" : "en-sign is-no"}>
              <span className="field-label">Noun after?</span>{" "}
              {next ? (
                <>
                  <strong>Yes: {next}</strong> → possessive adjective ({item.options[0].toLowerCase()})
                </>
              ) : (
                <>
                  <strong>No: the blank ends the phrase</strong> → possessive pronoun ({item.options[1].toLowerCase()})
                </>
              )}
            </p>
          );
        }}
      />
      <PracticeDock
        topicId="ennouns"
        conceptId="en-nn-possessive"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Which is wrong?", options: ["This is mine book.", "This book is mine.", "This is my book."], answer: 0, explain: "mine stands alone; before a noun we use my." },
          { kind: "choice", prompt: "A possessive adjective always comes…", options: ["before a noun", "at the end of the sentence"], answer: 0, explain: "my book, their car: the adjective comes before a noun." },
          { kind: "choice", prompt: "That car is ___.", options: ["theirs", "their"], answer: 0, explain: "No noun follows, so the possessive pronoun is used." },
        ]}
      />
    </>
  );
}
