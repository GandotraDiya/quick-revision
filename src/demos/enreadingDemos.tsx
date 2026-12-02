import { useRef, useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { PASSAGES } from "../data/enreading";
import { GroupSorter, Marked, Verdict, escapeRe, type Tone } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";

const sentencesOf = (paragraph: string) => paragraph.split(/(?<=[.!?]|[.!?]”)\s+(?=[A-Z“])/);

/* ----------------------------------------------------------------- 1. Skim vs scan */

const VOL_TITLE = "Volunteering: Good for the Community and the Student";
const SCAN_WORDS = ["initiative", "blood donation", "timetable", "employers"];

const SKIM_PREDICT: PredictSpec = {
  question: "To find what initiative means, should you skim or scan?",
  options: ["Skim", "Scan"],
  answer: 1,
  explain: "You are looking for one specific word, so you scan for it, then read the sentence around it.",
};

export function SkimScanDemo() {
  const [mode, setMode] = useState<"skim" | "scan">("skim");
  const [query, setQuery] = useState("initiative");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const sentences = sentencesOf(PASSAGES.volunteering[0]);
  const q = query.trim();
  const hits = q ? sentences.filter((sentence) => new RegExp(`\\b${escapeRe(q)}`, "i").test(sentence)) : [];

  function jump(word: string) {
    setQuery(word);
    setMode("scan");
    setUsed(true);
    window.setTimeout(() => box.current?.querySelector("mark")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 30);
  }

  return (
    <>
      <DemoFrame
        title="Skim for the idea, scan for the detail"
        caption="The A1 volunteering passage. Skim lights up the title and the first and last lines. Scan finds a word you type and jumps to it."
        controls={
          <>
            <Segmented
              label="Reading mode"
              value={mode}
              options={[
                { value: "skim", label: "Skim" },
                { value: "scan", label: "Scan" },
              ]}
              onChange={(value) => {
                setMode(value);
                setUsed(true);
              }}
            />
            <label className="field">
              <span className="field-label">Scan for a word</span>
              <input className="ai-textarea en-input" value={query} onChange={(event) => { setQuery(event.target.value); setMode("scan"); setUsed(true); }} />
            </label>
            <Chips label="Try" options={SCAN_WORDS.map((value) => ({ value, label: value }))} value={mode === "scan" ? query : null} onChange={jump} />
            <Readout>{mode === "skim" ? "Skim: title + first line + last line" : `Scan: ${hits.length} ${hits.length === 1 ? "match" : "matches"} for “${q}”`}</Readout>
            <PredictHint spec={SKIM_PREDICT} guess={guess} onGuess={setGuess} revealed={mode === "scan"} />
          </>
        }
        footer={
          <PromptPanel
            label={mode === "skim" ? "Skim: the main point" : "Scan: the matching line"}
            code={mode === "skim" ? `${VOL_TITLE}\n${sentences[0]}\n…\n${sentences[sentences.length - 1]}` : hits.length ? hits.join("\n") : `No line contains “${q}”.`}
            highlights={mode === "scan" && q ? [q] : []}
          />
        }
      >
        <div className="en-passage" ref={box}>
          <p className={mode === "skim" ? "en-passage-title is-lit" : "en-passage-title"}>{VOL_TITLE}</p>
          <p>
            {sentences.map((sentence, index) => {
              const edge = index === 0 || index === sentences.length - 1;
              const cls = mode === "skim" ? (edge ? "en-skim is-lit" : "en-skim is-dim") : "en-skim";
              return (
                <span key={index} className={cls}>
                  {mode === "scan" && q ? <Marked text={sentence} marks={[q]} /> : sentence}{" "}
                </span>
              );
            })}
          </p>
        </div>
        <Verdict ok={mode === "scan" ? (q ? hits.length > 0 : null) : null}>
          {mode === "skim" ? "Skimming: read quickly for the general idea — the title, first lines and last lines." : hits.length ? `Found in ${hits.length} ${hits.length === 1 ? "line" : "lines"}. Now read that line closely.` : q ? `“${q}” is not in the passage.` : "Type a word to scan for."}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enreading"
        conceptId="en-rc-skim"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Quickly reading a news article to know what it is about is…", options: ["Skimming", "Scanning"], answer: 0, explain: "Skimming: reading quickly to get the general idea." },
          { kind: "choice", prompt: "In a comprehension test, you should…", options: ["skim first, then scan for each answer", "scan first, then skim"], answer: 0, explain: "Skim first to understand the passage, then scan to find each answer." },
          { kind: "choice", prompt: "When skimming, we look at…", options: ["the title, first lines and last lines", "every word carefully"], answer: 0, explain: "We look at the title, first lines and last lines." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. True/False with evidence */

type Statement = { text: string; answer: boolean; evidence: string[]; reason: string };
const TF: Record<string, { label: string; paragraphs: string[]; statements: Statement[] }> = {
  food: {
    label: "Food waste (A2)",
    paragraphs: PASSAGES.food,
    statements: [
      { text: "The student council formed a team that included cafeteria staff and university facilities staff.", answer: true, evidence: ["The council formed a team with cafeteria staff"], reason: "the team included cafeteria staff, student volunteers and the university’s facilities office." },
      { text: "Students said they wanted larger portions and fewer ingredient details.", answer: false, evidence: ["The feedback showed that students wanted smaller portions"], reason: "students wanted smaller portions and clearer information about ingredients." },
      { text: "The cafeteria offered a discounted meal during the final hour of service.", answer: true, evidence: ["offered a discounted meal during the final hour of service"], reason: "the cafeteria offered a discounted meal during the final hour of service." },
      { text: "Students were allowed to distribute surplus food without staff supervision.", answer: false, evidence: ["Students were not allowed to handle or distribute food"], reason: "students were not allowed to handle or distribute food without staff supervision." },
      { text: "The university is considering a collection point near the library.", answer: true, evidence: ["The university is now considering adding a collection point near the library"], reason: "the university is considering adding a collection point near the library." },
    ],
  },
  repair: {
    label: "Repair cafés (A3)",
    paragraphs: PASSAGES.repair,
    statements: [
      { text: "Making new products uses energy, water and raw materials.", answer: true, evidence: ["making new products uses energy, water and raw materials"], reason: "the passage says making new products uses energy, water and raw materials." },
      { text: "At a repair café, visitors leave their items and collect them the following week.", answer: false, evidence: ["repairs it together with them", "The visitor watches each step"], reason: "a volunteer repairs the item together with the visitor, who watches each step." },
      { text: "Repairs on gas appliances are usually accepted at repair cafés.", answer: false, evidence: ["work on gas appliances, are too risky"], reason: "work on gas appliances is too risky and is not accepted." },
      { text: "The town’s record showed that many repairs failed because spare parts were not available.", answer: true, evidence: ["many repairs failed because spare parts were not available"], reason: "many repairs failed because spare parts were not available." },
      { text: "Repair cafés are meant to replace professional repair shops.", answer: false, evidence: ["they cannot replace professional repair shops"], reason: "the passage says repair cafés cannot replace professional repair shops." },
    ],
  },
  digital: {
    label: "Digital balance (A4)",
    paragraphs: PASSAGES.digital,
    statements: [
      { text: "The survey was conducted among 300 students.", answer: true, evidence: ["It conducted a short survey of 300 students."], reason: "the club conducted a short survey of 300 students." },
      { text: "Phones were collected from students during the Digital Balance Week.", answer: false, evidence: ["no phones were taken away"], reason: "participation was voluntary and no phones were taken away." },
      { text: "The college counsellor gave a short talk.", answer: true, evidence: ["arranged a short talk by the college counsellor"], reason: "the club arranged a short talk by the college counsellor." },
      { text: "All the students who took the survey filled in the feedback form.", answer: false, evidence: ["180 students filled in a feedback form"], reason: "300 students took the survey, but only 180 filled in the feedback form." },
      { text: "The club plans to repeat the programme next semester.", answer: true, evidence: ["It plans to repeat the programme next semester"], reason: "the club plans to repeat the programme next semester." },
    ],
  },
};
const EXTREME = ["all", "only", "every", "never", "always", "larger", "fewer"];
const ROMAN = ["i", "ii", "iii", "iv", "v"];

const TF_PREDICT: PredictSpec = {
  question: "“All the students who took the survey filled in the feedback form.” Which word should make you careful?",
  options: ["All", "survey", "form"],
  answer: 0,
  explain: "Extreme words like all or every often make a statement false: 300 took the survey but only 180 filled in the form.",
};

function TrueFalseFrame({ start, picker, conceptId }: { start: keyof typeof TF; picker: boolean; conceptId: string }) {
  const [which, setWhich] = useState<string>(start);
  const [current, setCurrent] = useState(0);
  const [tf, setTf] = useState<Record<string, boolean>>({});
  const [ev, setEv] = useState<Record<string, number>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const spec = TF[which];
  const st = spec.statements[current];
  const key = `${which}-${current}`;
  const flat = spec.paragraphs.map((paragraph) => sentencesOf(paragraph));
  const all = flat.flat();
  const proof = all.findIndex((sentence) => st.evidence.some((piece) => sentence.includes(piece)));
  const tfOk = tf[key] == null ? null : tf[key] === st.answer;
  const evOk = ev[key] == null ? null : st.evidence.some((piece) => all[ev[key]].includes(piece));
  const both = tfOk === true && evOk === true;
  const score = spec.statements.filter((s, index) => tf[`${which}-${index}`] === s.answer && ev[`${which}-${index}`] != null && s.evidence.some((piece) => all[ev[`${which}-${index}`]].includes(piece))).length;
  let n = -1;

  return (
    <>
      <DemoFrame
        title="True or False? Prove it"
        caption="For each statement, pick True or False, then tap the sentence in the passage that proves it. Extreme words in the statement are underlined."
        controls={
          <>
            {picker ? <Chips label="Passage" options={Object.entries(TF).map(([value, entry]) => ({ value, label: entry.label }))} value={which} onChange={(value) => { setWhich(value); setCurrent(0); }} /> : null}
            <Chips
              label="Statement"
              options={spec.statements.map((s, index) => {
                const k = `${which}-${index}`;
                const done = tf[k] === s.answer && ev[k] != null && s.evidence.some((piece) => all[ev[k]].includes(piece));
                return { value: String(index), label: done ? `${ROMAN[index]} ✓` : ROMAN[index] };
              })}
              value={String(current)}
              onChange={(value) => setCurrent(Number(value))}
            />
            <div className="en-statement">
              <span className="field-label">{ROMAN[current]}.</span>{" "}
              <Marked text={st.text} marks={EXTREME} className="en-extreme" />
            </div>
            <Segmented
              label="Your answer"
              value={tf[key] == null ? ("" as "true" | "false" | "") : tf[key] ? "true" : "false"}
              options={[
                { value: "true", label: "True" },
                { value: "false", label: "False" },
              ]}
              onChange={(value) => setTf({ ...tf, [key]: value === "true" })}
            />
            <Readout>{`${score} of 5 proved`}</Readout>
            <PredictHint spec={TF_PREDICT} guess={guess} onGuess={setGuess} revealed={which === "digital" && current === 3 && tf[key] != null} />
          </>
        }
        footer={
          <PromptPanel
            label={both ? "Answer with reason" : "Statement"}
            code={both ? `(${ROMAN[current]}) ${st.answer ? "True" : "False"} — ${st.reason}` : `${ROMAN[current]}. ${st.text}`}
            highlights={both ? [st.answer ? "True" : "False"] : []}
          />
        }
      >
        <div className="en-passage">
          {flat.map((paragraph, p) => (
            <p key={`${which}-${p}`}>
              {paragraph.map((sentence) => {
                n += 1;
                const index = n;
                const picked = ev[key] === index;
                const cls = ["en-evidence", picked ? (evOk ? "is-ok" : "is-bad") : "", both && index === proof ? "is-proof" : ""].filter(Boolean).join(" ");
                return (
                  <span
                    key={index}
                    role="button"
                    tabIndex={0}
                    className={cls}
                    onClick={() => setEv({ ...ev, [key]: index })}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setEv({ ...ev, [key]: index });
                      }
                    }}
                  >
                    {sentence}{" "}
                  </span>
                );
              })}
            </p>
          ))}
        </div>
        <Verdict ok={tfOk == null && evOk == null ? null : both ? true : tfOk === false || evOk === false ? false : null}>
          {both
            ? `${st.answer ? "True" : "False"} — ${st.reason}`
            : tfOk === false
              ? "Check again: mark True only if the passage says the same thing; if any part differs, mark False."
              : evOk === false
                ? "That sentence does not prove it. Scan for the key words of the statement."
                : tf[key] == null
                  ? "Pick True or False, then tap the proving sentence."
                  : "Now tap the sentence that proves it."}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enreading"
        conceptId={conceptId}
        revealed={Object.keys(tf).length > 0}
        items={
          conceptId === "en-rc-tf"
            ? [
                { kind: "choice", prompt: "Mark True only if…", options: ["the passage says the same thing", "it sounds right to you"], answer: 0, explain: "If any part differs, mark False. Do not use outside knowledge." },
                { kind: "choice", prompt: "Which words should you underline in a statement?", options: ["names, numbers, all, only, never", "the, a, and"], answer: 0, explain: "Underline key words (names, numbers, all, only, never)." },
                { kind: "choice", prompt: "Can you use outside knowledge?", options: ["No", "Yes"], answer: 0, explain: "Do not use outside knowledge." },
              ]
            : [
                { kind: "choice", prompt: "Part A of a case study is worth…", options: ["5 × 1 = 5 marks", "5 × 2 = 10 marks"], answer: 0, explain: "Part A (5 × 1) checks exact facts through True/False statements." },
                { kind: "choice", prompt: "A Part B answer should be…", options: ["1–2 complete sentences in your own words", "one word"], answer: 0, explain: "Write 1–2 complete sentences in your own words." },
                { kind: "choice", prompt: "Each True/False answer should be supported by…", options: ["a reason from the passage", "your opinion"], answer: 0, explain: "Each answer should be supported by a reason from the passage." },
              ]
        }
      />
    </>
  );
}

export function TrueFalseDemo() {
  return <TrueFalseFrame start="digital" picker={false} conceptId="en-rc-tf" />;
}

export function CaseStudyDemo() {
  return <TrueFalseFrame start="food" picker conceptId="en-rc-case" />;
}

/* ----------------------------------------------------------------- 3. Fact or opinion */

const FO_ITEMS = [
  { id: "f1", label: "The survey was conducted among 300 students.", group: "fact" },
  { id: "o1", label: "Online classes are the best way to learn.", group: "opinion" },
  { id: "f2", label: "At the end of the week, 180 students filled in a feedback form.", group: "fact" },
  { id: "o2", label: "Students should choose activities that fit their timetable.", group: "opinion" },
  { id: "f3", label: "The cafeteria introduced half portions.", group: "fact" },
  { id: "o3", label: "In my opinion, recorded lectures work best as a support tool.", group: "opinion" },
];
const FO_GROUPS: { id: string; label: string; tone: Tone; hint: string }[] = [
  { id: "fact", label: "Fact", tone: 1, hint: "can be checked and proved" },
  { id: "opinion", label: "Opinion", tone: 3, hint: "a personal belief or feeling" },
];
const OPINION_WORDS = ["I think", "best", "should", "beautiful", "In my opinion"];

const FO_PREDICT: PredictSpec = {
  question: "“Online classes are the best way to learn.” Fact or opinion?",
  options: ["Fact", "Opinion"],
  answer: 1,
  explain: "It cannot be proved, and it uses the opinion word best.",
};

export function FactOpinionDemo() {
  const [placed, setPlaced] = useState<Record<string, string | null>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const right = FO_ITEMS.filter((item) => placed[item.id] === item.group).length;

  return (
    <>
      <DemoFrame
        title="Fact or opinion?"
        caption="Sentences from F3 and the passages. Tap one, then tap Fact or Opinion (or drag it). The opinion words are highlighted in the panel below."
        controls={
          <>
            <Readout>{`${right} of ${FO_ITEMS.length} sorted`}</Readout>
            <p className="panel-note">Ask: can it be checked? Opinion words: I think, best, should, beautiful.</p>
            <PredictHint spec={FO_PREDICT} guess={guess} onGuess={setGuess} revealed={placed.o1 != null} />
          </>
        }
        footer={
          <PromptPanel
            label="Sentences"
            code={FO_ITEMS.map((item) => `[${placed[item.id] ? (placed[item.id] === item.group ? (item.group === "fact" ? "Fact" : "Opinion") : "✕") : "?"}] ${item.label}`).join("\n")}
            highlights={OPINION_WORDS}
          />
        }
      >
        <p className="en-sign">
          <span className="field-label">Opinion words</span> <Marked text={OPINION_WORDS.join(" · ")} marks={OPINION_WORDS} />
        </p>
        <GroupSorter items={FO_ITEMS} groups={FO_GROUPS} placed={placed} onPlace={setPlaced} />
      </DemoFrame>
      <PracticeDock
        topicId="enreading"
        conceptId="en-rc-fact"
        revealed={right > 0}
        items={[
          { kind: "choice", prompt: "A fact is a statement that…", options: ["can be checked and proved true or false", "uses the word best"], answer: 0, explain: "A fact can be checked and proved true or false." },
          { kind: "choice", prompt: "Which is an opinion word?", options: ["should", "300", "feedback"], answer: 0, explain: "Opinions often use I think, best, should, beautiful." },
          { kind: "choice", prompt: "Why tell facts and opinions apart?", options: ["To answer using only what the passage states", "To write longer answers"], answer: 0, explain: "It helps us answer comprehension questions using only what the passage states." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Main idea */

type MainSpec = { label: string; paragraphs: string[]; options: { text: string; ok: boolean; from: string }[]; support: string[] };
const MAIN: Record<string, MainSpec> = {
  repair: {
    label: "Repair cafés (A3)",
    paragraphs: PASSAGES.repair,
    options: [
      { text: "Visitors bring a lamp, a torn bag or a radio.", ok: false, from: "Visitors bring a lamp" },
      { text: "Community repair events reduce waste and teach skills.", ok: true, from: "" },
      { text: "Gas appliances are too risky to repair.", ok: false, from: "Some repairs, such as work on gas appliances" },
    ],
    support: ["Discarded goods fill landfills", "One response is the", "Still, they help items last longer", "Their success depends on"],
  },
  volunteering: {
    label: "Volunteering (A1)",
    paragraphs: PASSAGES.volunteering,
    options: [
      { text: "Volunteering: Good for the Community and the Student", ok: true, from: "" },
      { text: "Blood Donation Camps", ok: false, from: "Those who help organise blood donation camps" },
      { text: "A Break from Exams", ok: false, from: "Volunteering also gives students a sense of purpose" },
    ],
    support: ["Volunteering is no longer seen only as charity work.", "When it is planned sensibly"],
  },
};

const MAIN_PREDICT: PredictSpec = {
  question: "Which part of a passage usually sums up the idea?",
  options: ["The last paragraph", "A middle sentence"],
  answer: 0,
  explain: "Read the last paragraph, which usually sums up the idea.",
};

export function MainIdeaDemo() {
  const [which, setWhich] = useState("repair");
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const spec = MAIN[which];
  const picked = picks[which];
  const option = picked == null ? null : spec.options[picked];
  const ok = option ? option.ok : null;
  const lit = (sentence: string) => (ok ? spec.support.some((piece) => sentence.includes(piece)) : option && option.from ? sentence.includes(option.from) : false);

  return (
    <>
      <DemoFrame
        title="Pick the main idea"
        caption="Pick the best main idea or title from the three options. The parts of the passage that support your choice are highlighted. A detail lights up only one sentence."
        controls={
          <>
            <Chips label="Passage" options={Object.entries(MAIN).map(([value, entry]) => ({ value, label: entry.label }))} value={which} onChange={setWhich} />
            <div className="field">
              <span className="field-label">{which === "volunteering" ? "Best title" : "Best main idea"}</span>
              <div className="en-options" role="group" aria-label="Options">
                {spec.options.map((entry, index) => (
                  <button key={index} type="button" aria-pressed={picked === index} className={picked === index ? (entry.ok ? "is-ok" : "is-bad") : undefined} onClick={() => setPicks({ ...picks, [which]: index })}>
                    {String.fromCharCode(65 + index)}. {entry.text}
                  </button>
                ))}
              </div>
            </div>
            <PredictHint spec={MAIN_PREDICT} guess={guess} onGuess={setGuess} revealed={ok === true} />
          </>
        }
        footer={<PromptPanel label="Main idea" code={option ? `${option.text}\n— ${ok ? "It covers the whole passage: the opening point and the conclusion." : "This is one detail, not the whole passage."}` : "What is the passage mostly about? Answer in one sentence."} highlights={[]} />}
      >
        <div className="en-passage">
          {spec.paragraphs.map((paragraph, p) => (
            <p key={`${which}-${p}`}>
              {sentencesOf(paragraph).map((sentence, index) => (
                <span key={index} className={lit(sentence) ? (ok ? "en-evidence is-proof" : "en-evidence is-detail") : "en-evidence is-static"}>
                  {sentence}{" "}
                </span>
              ))}
            </p>
          ))}
        </div>
        <Verdict ok={ok}>{ok == null ? "Read the title, the first paragraph and the last paragraph, then pick." : ok ? "Right: it is supported by the opening and the closing parts of the passage." : "This is only a detail: it is supported by one sentence, not the whole passage."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enreading"
        conceptId="en-rc-main"
        revealed={picked != null}
        items={[
          { kind: "choice", prompt: "The main idea is…", options: ["the central point the writer wants to communicate", "the longest sentence"], answer: 0, explain: "All other sentences support it." },
          { kind: "choice", prompt: "Which question helps you find it?", options: ["“What is the passage mostly about?”", "“What is the first word?”"], answer: 0, explain: "Ask, “What is the passage mostly about?” and answer in one sentence." },
          { kind: "choice", prompt: "A good title covers…", options: ["the whole passage, not one detail", "one interesting detail"], answer: 0, explain: "Choose a short phrase that covers the whole passage, not one detail." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Word meaning from context */

const WORDS: Record<string, { sentence: string; options: { text: string; ok: boolean }[]; answer: string }> = {
  initiative: {
    sentence: "Employers value these experiences because they show initiative and responsibility.",
    options: [
      { text: "a large amount of money", ok: false },
      { text: "the ability to start or do useful things on your own without being told", ok: true },
      { text: "a feeling of being tired", ok: false },
    ],
    answer: "initiative — the ability to start or do useful things on your own without being told.",
  },
  sensibly: {
    sentence: "When it is planned sensibly, volunteering benefits both the community and the volunteer.",
    options: [
      { text: "quickly and carelessly", ok: false },
      { text: "loudly", ok: false },
      { text: "wisely and practically, in a balanced way", ok: true },
    ],
    answer: "sensibly — wisely and practically, in a balanced way.",
  },
};

const VOCAB_PREDICT: PredictSpec = {
  question: "Where do you look to find what “sensibly” means?",
  options: ["The sentence around it", "Outside knowledge only"],
  answer: 0,
  explain: "For each word, read the sentence around it and replace it with a simple word that keeps the meaning.",
};

export function VocabDemo() {
  const [word, setWord] = useState<keyof typeof WORDS>("initiative");
  const [picks, setPicks] = useState<Record<string, number>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const spec = WORDS[word];
  const picked = picks[word];
  const option = picked == null ? null : spec.options[picked];
  const ok = option ? option.ok : null;
  const tried = option ? spec.sentence.replace(new RegExp(`\\b${word}\\b`), `[${option.text}]`) : spec.sentence;

  return (
    <>
      <DemoFrame
        title="Meaning from the sentence around it"
        caption="The A1 words. The sentence around each word is highlighted in the passage. Pick the closest meaning and read it back inside the sentence."
        controls={
          <>
            <Segmented
              label="Word"
              value={word}
              options={[
                { value: "initiative", label: "initiative" },
                { value: "sensibly", label: "sensibly" },
              ]}
              onChange={setWord}
            />
            <div className="field">
              <span className="field-label">Closest meaning</span>
              <div className="en-options" role="group" aria-label="Meanings">
                {spec.options.map((entry, index) => (
                  <button key={index} type="button" aria-pressed={picked === index} className={picked === index ? (entry.ok ? "is-ok" : "is-bad") : undefined} onClick={() => setPicks({ ...picks, [word]: index })}>
                    {entry.text}
                  </button>
                ))}
              </div>
            </div>
            <PredictHint spec={VOCAB_PREDICT} guess={guess} onGuess={setGuess} revealed={picks.sensibly != null} />
          </>
        }
        footer={<PromptPanel label={ok ? "Meaning" : "Try it in the sentence"} code={ok ? `${spec.answer}\n${tried}` : tried} highlights={option ? [`[${option.text}]`] : [word]} />}
      >
        <div className="en-passage">
          <p>
            {sentencesOf(PASSAGES.volunteering[0]).map((sentence, index) => (
              <span key={index} className={sentence === spec.sentence ? "en-evidence is-context" : "en-evidence is-static"}>
                {sentence === spec.sentence ? <Marked text={sentence} marks={[word]} className="en-word" /> : sentence}{" "}
              </span>
            ))}
          </p>
        </div>
        <p className={ok == null ? "en-sign" : ok ? "en-sign is-ok" : "en-sign is-bad"}>
          <span className="field-label">In the sentence</span> {tried}
        </p>
        <Verdict ok={ok}>{ok == null ? "Pick a meaning; it replaces the word in the sentence." : ok ? spec.answer : "Read it back: does the sentence still make sense? Try another meaning."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enreading"
        conceptId="en-rc-vocab"
        revealed={picked != null}
        items={[
          { kind: "choice", prompt: "The best title for the A1 passage is…", options: ["Volunteering: Good for the Community and the Student", "Blood Donation Camps"], answer: 0, explain: "A title should cover the whole passage, not one detail." },
          { kind: "choice", prompt: "A1 marks: two word meanings carry…", options: ["2 marks", "1 mark"], answer: 0, explain: "Marks: title (1), two word meanings (2), main idea (2)." },
          { kind: "choice", prompt: "For the main idea, you combine…", options: ["the opening point and the concluding sentence", "two random sentences"], answer: 0, explain: "Combine the opening point and the concluding sentence in your own words." },
        ]}
      />
    </>
  );
}
