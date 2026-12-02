import { useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { Legend, Line, Marked, Sortable, Verdict, Word, type Tone } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, useDelay, type PredictSpec } from "./genaiPractice";

const capFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/* ----------------------------------------------------------------- 1. SVO */

type Block = { id: string; text: string; role: string; tone: Tone };
const SVO: Block[] = [
  { id: "s", text: "Priya", role: "S · subject", tone: 1 },
  { id: "v", text: "wrote", role: "V · verb", tone: 2 },
  { id: "o", text: "a report", role: "O · object", tone: 3 },
  { id: "t", text: "yesterday", role: "time", tone: 4 },
];
const SVO_ORDER = ["s", "v", "o", "t"];

const SVO_PREDICT: PredictSpec = {
  question: "Swap Priya and a report. Is the sentence still right?",
  options: ["Yes, same meaning", "No: A report wrote Priya is wrong"],
  answer: 1,
  explain: "If we change the order (A report wrote Priya), the meaning becomes wrong.",
};

export function SvoDemo() {
  const [order, setOrder] = useState(SVO_ORDER);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const blocks = order.map((id) => SVO.find((block) => block.id === id)!);
  const ok = order.join() === SVO_ORDER.join();
  const sentence = `${capFirst(blocks.map((block) => block.text).join(" "))}.`;

  return (
    <>
      <DemoFrame
        title="Subject, verb, object: in that order"
        caption="Drag the blocks (or tap two to swap them). In SVO order the sentence is right; in the wrong order it turns red."
        controls={
          <>
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setOrder(["o", "v", "s", "t"]);
                setUsed(true);
              }}
            >
              Swap subject and object
            </button>
            <button type="button" className="button button-small ai-run" onClick={() => setOrder(SVO_ORDER)}>
              Back to SVO order
            </button>
            <Readout>{order.map((id) => SVO.find((block) => block.id === id)!.role.split(" ")[0]).join(" + ")}</Readout>
            <PredictHint spec={SVO_PREDICT} guess={guess} onGuess={setGuess} revealed={!ok} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${sentence}\n— ${ok ? "Priya (S) wrote (V) a report (O) yesterday (time)." : "If we change the order, the meaning becomes wrong."}`} highlights={[]} />}
      >
        <Sortable
          items={order}
          label="Sentence blocks"
          onChange={(next) => {
            setOrder(next);
            setUsed(true);
          }}
          states={Object.fromEntries(order.map((id) => [id, ok ? "ok" : "bad"]))}
          render={(id) => {
            const block = SVO.find((entry) => entry.id === id)!;
            return (
              <Word tone={block.tone} tag={block.role}>
                {block.text}
              </Word>
            );
          }}
        />
        <Line state={ok ? "ok" : "bad"}>{sentence}</Line>
        <Verdict ok={used ? ok : null}>{ok ? "Subject (the doer) + verb (the action) + object (the receiver) + time at the end." : `${capFirst(blocks[0].text)} is not the doer here. English normally follows the Subject–Verb–Object order.`}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensentence"
        conceptId="en-se-svo"
        revealed={used}
        items={[
          { kind: "choice", prompt: "The subject is…", options: ["the doer", "the action", "the receiver of the action"], answer: 0, explain: "A subject is the doer; the verb is the action; the object is the receiver." },
          { kind: "choice", prompt: "Where do extra details of time or place usually come?", options: ["At the end", "At the start", "Between subject and verb"], answer: 0, explain: "Extra details of time or place usually come at the end." },
          { kind: "choice", prompt: "Which follows SVO order?", options: ["Priya wrote a report.", "A report wrote Priya.", "Wrote Priya a report."], answer: 0, explain: "Subject (Priya) + verb (wrote) + object (a report)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Sentence types */

const TYPES = {
  declarative: { label: "Statement", name: "Declarative (statement)", body: "The exam starts at ten", mark: ".", markName: "a full stop", does: "gives information" },
  interrogative: { label: "Question", name: "Interrogative (question)", body: "Have you submitted the form", mark: "?", markName: "a question mark", does: "asks something" },
  imperative: { label: "Command", name: "Imperative (command/request)", body: "Please close the door", mark: ".", markName: "a full stop here", does: "gives an order or request" },
  exclamatory: { label: "Feeling", name: "Exclamatory", body: "What a wonderful performance", mark: "!", markName: "an exclamation mark", does: "shows strong feeling" },
};
type TypeKey = keyof typeof TYPES;
const MARKS = [".", "?", "!"];

const TYPES_PREDICT: PredictSpec = {
  question: "“What a wonderful performance___” Which mark ends it?",
  options: [".", "?", "!"],
  answer: 2,
  explain: "Exclamatory sentences show strong feeling and end with an exclamation mark.",
};

export function SentenceTypesDemo() {
  const [type, setType] = useState<TypeKey>("declarative");
  const [marks, setMarks] = useState<Record<string, string>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const spec = TYPES[type];
  const mark = marks[type] ?? spec.mark;
  const ok = mark === spec.mark;
  const sentence = `${spec.body}${mark}`;

  return (
    <>
      <DemoFrame
        title="Pick a purpose, watch the sentence change"
        caption="Choose what the sentence should do. The sentence and its end mark change. Try a different end mark to see a mismatch."
        controls={
          <>
            <Chips label="Purpose" options={(Object.keys(TYPES) as TypeKey[]).map((key) => ({ value: key, label: TYPES[key].label }))} value={type} onChange={(value) => setType(value as TypeKey)} />
            <Chips label="End mark" options={MARKS.map((value) => ({ value, label: value === "." ? "full stop ." : value === "?" ? "question mark ?" : "exclamation !" }))} value={mark} onChange={(value) => setMarks({ ...marks, [type]: value })} />
            <Readout>{`${spec.name}\n${spec.does}`}</Readout>
            <PredictHint spec={TYPES_PREDICT} guess={guess} onGuess={setGuess} revealed={type === "exclamatory"} />
          </>
        }
        footer={<PromptPanel label="Sentence" code={`${sentence}\n— ${spec.name}: ${spec.does}${spec.mark !== "." || type === "declarative" ? ` and ends with ${spec.markName}` : ""}.`} highlights={[]} />}
      >
        <Line state={ok ? "ok" : "bad"}>
          <span key={type} className="en-swap">
            {spec.body}
          </span>
          <Word state={ok ? "ok" : "bad"} tag={ok ? "end mark" : "✕"}>
            {mark}
          </Word>
        </Line>
        <p className="en-sign">
          <span className="field-label">Type</span> <strong>{spec.name}</strong> — {spec.does}
        </p>
        <Verdict ok={marks[type] ? ok : null}>{ok ? `${spec.name.split(" ")[0]} sentence.` : `This sentence ${spec.does}, so it should end with ${spec.markName}.`}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensentence"
        conceptId="en-se-types"
        revealed={type !== "declarative"}
        items={[
          { kind: "choice", prompt: "“Have you submitted the form?” is…", options: ["Interrogative", "Declarative", "Imperative"], answer: 0, explain: "It asks something and ends with a question mark." },
          { kind: "choice", prompt: "Which type gives an order or request?", options: ["Imperative", "Exclamatory"], answer: 0, explain: "Imperative (command/request): Please close the door." },
          { kind: "choice", prompt: "A declarative sentence ends with…", options: ["a full stop", "a question mark", "an exclamation mark"], answer: 0, explain: "Declarative (statement): gives information and ends with a full stop." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Rearranging phrases (F3) */

const REARRANGE = {
  a: {
    start: ["completed", "the students", "have", "their assignments"],
    answer: ["the students", "have", "completed", "their assignments"],
    roles: { "the students": "subject", have: "helping verb", completed: "main verb", "their assignments": "object" } as Record<string, string>,
    explain: "Subject (The students) + helping verb (have) + main verb (completed) + object (their assignments).",
  },
  b: {
    start: ["every Friday", "the coordinator", "the report", "reviews"],
    answer: ["the coordinator", "reviews", "the report", "every Friday"],
    roles: { "the coordinator": "subject", reviews: "verb", "the report": "object", "every Friday": "time phrase" } as Record<string, string>,
    explain: "Subject (The coordinator) + verb (reviews) + object (the report) + time phrase at the end (every Friday).",
  },
};
const ROLE_TONE: Record<string, Tone> = { subject: 1, "helping verb": 2, "main verb": 2, verb: 2, object: 3, "time phrase": 4 };

const REARRANGE_PREDICT: PredictSpec = {
  question: "(b) Where does “every Friday” go?",
  options: ["At the start", "At the end"],
  answer: 1,
  explain: "A time phrase goes at the end: The coordinator reviews the report every Friday.",
};

export function RearrangeDemo() {
  const [which, setWhich] = useState<"a" | "b">("a");
  const [orders, setOrders] = useState({ a: REARRANGE.a.start, b: REARRANGE.b.start });
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const spec = REARRANGE[which];
  const order = orders[which];
  const ok = order.join("|") === spec.answer.join("|");
  const placed = order.filter((item, index) => spec.answer[index] === item).length;
  const sentence = `${capFirst(order.join(" "))}.`;

  return (
    <>
      <DemoFrame
        title="Rearrange the phrases"
        caption="These are the F3 phrase blocks. Drag them into a meaningful order (or tap two to swap). The sentence below updates as you move them."
        controls={
          <>
            <Segmented
              label="Sentence"
              value={which}
              options={[
                { value: "a", label: "a. completed / …" },
                { value: "b", label: "b. every Friday / …" },
              ]}
              onChange={setWhich}
            />
            <Readout>{`${placed} of 4 blocks in place`}</Readout>
            <button type="button" className="button button-small ai-run" onClick={() => setOrders({ ...orders, [which]: spec.start })}>
              Jumble again
            </button>
            <PredictHint spec={REARRANGE_PREDICT} guess={guess} onGuess={setGuess} revealed={orders.b.join() !== REARRANGE.b.start.join()} />
          </>
        }
        footer={<PromptPanel label={ok ? "Meaningful sentence" : "Your order"} code={`${sentence}${ok ? `\n— ${spec.explain}` : ""}`} highlights={[]} />}
      >
        <Sortable
          items={order}
          label="Phrase blocks"
          onChange={(next) => {
            setOrders({ ...orders, [which]: next });
            setUsed(true);
          }}
          states={ok ? Object.fromEntries(order.map((item) => [item, "ok"])) : {}}
          render={(item) => (
            <Word tone={ok ? ROLE_TONE[spec.roles[item]] : undefined} tag={ok ? spec.roles[item] : undefined}>
              {item}
            </Word>
          )}
        />
        <Line state={ok ? "ok" : null}>{sentence}</Line>
        <Verdict ok={used || ok ? ok : null}>{ok ? `${spec.explain} It starts with a capital letter and ends with a full stop.` : "Not yet meaningful. Find the subject first, then the verb, then the object; time goes at the end."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensentence"
        conceptId="en-se-rearrange"
        revealed={used}
        items={[
          { kind: "choice", prompt: "In (a), which comes right after the subject?", options: ["have (helping verb)", "completed (main verb)"], answer: 0, explain: "Subject + helping verb + main verb + object." },
          { kind: "choice", prompt: "Each rearranged sentence…", options: ["starts with a capital letter and ends with a full stop", "starts with the time phrase"], answer: 0, explain: "Each sentence starts with a capital letter and ends with a full stop." },
          { kind: "choice", prompt: "What is the object in (b)?", options: ["the report", "the coordinator", "every Friday"], answer: 0, explain: "The coordinator (subject) reviews (verb) the report (object)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Paragraph order (A1) */

const CARDS: Record<string, string> = {
  A: "Finally, she submitted the report a day before the deadline.",
  B: "Meera was asked to prepare a report on campus recycling.",
  C: "Next, she visited the hostels and recorded how much waste they produced.",
  D: "First, she met the facilities manager to collect data.",
  E: "After that, she organised the data into tables and wrote her findings.",
};
const CARD_ANSWER = ["B", "D", "C", "E", "A"];
const SEQUENCE = ["First", "Next", "After that", "Finally"];

const ORDER_PREDICT: PredictSpec = {
  question: "Which sentence comes first?",
  options: ["(D) First, she met…", "(B) Meera was asked…"],
  answer: 1,
  explain: "The opening sentence introduces the person (Meera) and has no sequence word. she can only come after the name.",
};

export function ParagraphOrderDemo() {
  const [order, setOrder] = useState(["A", "B", "C", "D", "E"]);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const inPlace = order.filter((id, index) => CARD_ANSWER[index] === id).length;
  const ok = inPlace === 5;

  return (
    <>
      <DemoFrame
        title="Put the sentences in order"
        caption="These are the five A1 sentences. Drag the cards (or tap two to swap). The sequence words are highlighted. A card turns green when it is in its right place."
        controls={
          <>
            <Readout>{`Order: ${order.join(" → ")}\n${inPlace} of 5 in place`}</Readout>
            <p className="panel-note">The opening sentence introduces the person and has no sequence word. Then First → Next → After that → Finally.</p>
            <button type="button" className="button button-small ai-run" onClick={() => setOrder(["A", "B", "C", "D", "E"])}>
              Jumble again
            </button>
            <PredictHint spec={ORDER_PREDICT} guess={guess} onGuess={setGuess} revealed={order[0] === "B"} />
          </>
        }
        footer={<PromptPanel label={ok ? "Correct order: B → D → C → E → A" : "Paragraph"} code={order.map((id) => CARDS[id]).join(" ")} highlights={SEQUENCE.map((word) => `${word},`)} />}
      >
        <Sortable
          column
          items={order}
          label="Sentence cards"
          onChange={(next) => {
            setOrder(next);
            setUsed(true);
          }}
          states={Object.fromEntries(order.map((id, index) => [id, CARD_ANSWER[index] === id ? "ok" : undefined]))}
          render={(id) => (
            <span className="en-card">
              <strong className="en-card-id">({id})</strong> <Marked text={CARDS[id]} marks={[...SEQUENCE, "Meera"]} />
            </span>
          )}
        />
        <Verdict ok={used || ok ? ok : null}>{ok ? "B → D → C → E → A. The pronoun she comes after the name Meera is introduced." : "Find the opening sentence first, then follow First → Next → After that → Finally."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensentence"
        conceptId="en-se-order"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Which sequence word comes after Next?", options: ["After that", "First", "Finally"], answer: 0, explain: "First → Next → After that → Finally." },
          { kind: "choice", prompt: "The opening sentence…", options: ["introduces the person or topic and has no sequence word", "starts with First"], answer: 0, explain: "Find the opening sentence: it introduces the person or topic and has no sequence word." },
          { kind: "choice", prompt: "Why can’t (D) come before (B)?", options: ["she must come after the name Meera is introduced", "(D) is too long"], answer: 0, explain: "Pronouns come after the name is introduced." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Combining sentences (A2) */

type Conj = "and" | "or" | "so" | "because" | "although";
const LINK: Record<Conj, string> = { and: "addition", or: "choice", so: "result", because: "reason", although: "contrast" };
const PAIRS: { id: string; label: string; one: string; two: string; answer: Conj; combined: string; note: string }[] = [
  { id: "i", label: "(i)", one: "The bus was late.", two: "We reached college on time.", answer: "although", combined: "Although the bus was late, we reached college on time.", note: "(contrast)" },
  { id: "ii", label: "(ii)", one: "Ravi studied hard.", two: "He passed with distinction.", answer: "so", combined: "Ravi studied hard, so he passed with distinction.", note: "(result)" },
  { id: "iii", label: "(iii)", one: "The lab was closed.", two: "It was a holiday.", answer: "because", combined: "The lab was closed because it was a holiday.", note: "(reason)" },
  { id: "iv", label: "(iv)", one: "She can join the dance club.", two: "She can join the music club.", answer: "or", combined: "She can join the dance club or the music club.", note: "(choice; repeated words removed)" },
  { id: "v", label: "(v)", one: "Anil writes well.", two: "He is a good speaker.", answer: "and", combined: "Anil writes well and is a good speaker.", note: "(addition; repeated subject removed)" },
];

function joinWith(one: string, two: string, conj: Conj) {
  const a = one.replace(/\.$/, "");
  const b = two.charAt(0).toLowerCase() + two.slice(1);
  if (conj === "although") return `Although ${a.charAt(0).toLowerCase()}${a.slice(1)}, ${b}`;
  if (conj === "so") return `${a}, so ${b}`;
  return `${a} ${conj} ${b}`;
}

const COMBINE_PREDICT: PredictSpec = {
  question: "(iii) The lab was closed. It was a holiday. What is the link?",
  options: ["Reason", "Contrast", "Choice"],
  answer: 0,
  explain: "The holiday is the reason the lab was closed, so because.",
};

export function CombineDemo() {
  const [current, setCurrent] = useState("i");
  const [picks, setPicks] = useState<Record<string, Conj>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const pair = PAIRS.find((entry) => entry.id === current)!;
  const conj = picks[pair.id] ?? null;
  const ok = conj ? conj === pair.answer : null;
  const result = conj ? (ok ? pair.combined : joinWith(pair.one, pair.two, conj)) : null;
  const right = PAIRS.filter((entry) => picks[entry.id] === entry.answer).length;

  return (
    <>
      <DemoFrame
        title="Join two sentences"
        caption="These are the five A2 pairs. Pick a conjunction to see the combined sentence and the kind of link it makes."
        controls={
          <>
            <Chips label="Pair" options={PAIRS.map((entry) => ({ value: entry.id, label: picks[entry.id] === entry.answer ? `${entry.label} ✓` : entry.label }))} value={current} onChange={setCurrent} />
            <Chips label="Conjunction" options={(Object.keys(LINK) as Conj[]).map((value) => ({ value, label: value }))} value={conj} onChange={(value) => setPicks({ ...picks, [pair.id]: value as Conj })} />
            <Readout>{conj ? `${conj} → ${LINK[conj]}` : `${right} of 5 joined`}</Readout>
            <PredictHint spec={COMBINE_PREDICT} guess={guess} onGuess={setGuess} revealed={picks.iii != null} />
          </>
        }
        footer={<PromptPanel label={ok ? "Combined sentence" : "Two sentences"} code={ok ? `${pair.combined} ${pair.note}` : `${pair.one} ${pair.two}`} highlights={ok ? [pair.answer === "although" ? "Although" : pair.answer] : []} />}
      >
        <div className="en-pair">
          <p className="en-pair-one">{pair.one}</p>
          <p className="en-pair-two">{pair.two}</p>
        </div>
        <Line state={ok == null ? null : ok ? "ok" : "bad"}>
          {result ? (
            <Marked text={result} marks={[conj === "although" ? "Although" : conj ?? ""]} />
          ) : (
            <span className="en-muted">Pick a conjunction to join them.</span>
          )}
        </Line>
        <Verdict ok={ok}>
          {ok == null ? "Find the link: reason, result, contrast, choice or addition." : ok ? `${conj} shows ${LINK[conj!]}. ${pair.note}` : `${conj} shows ${LINK[conj!]}, but the link here is ${LINK[pair.answer]}.`}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="ensentence"
        conceptId="en-se-combine"
        revealed={Object.keys(picks).length > 0}
        items={[
          { kind: "choice", prompt: "Which conjunction shows a result?", options: ["so", "because", "although"], answer: 0, explain: "so shows result: Ravi studied hard, so he passed with distinction." },
          { kind: "choice", prompt: "Where does the comma go with so?", options: ["Before so", "After so"], answer: 0, explain: "Check punctuation: a comma before so." },
          { kind: "choice", prompt: "Why “Anil writes well and is a good speaker” (no “he”)?", options: ["The repeated subject is removed", "and cannot take he"], answer: 0, explain: "Remove repeated words so the sentence is not wordy." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Forming questions (A3) */

type Tok = { t: string; r?: "helper" | "subj" | "verb" | "wh" | "new" };
type QSpec = { id: string; label: string; ask: string; statement: Tok[]; steps: { note: string; toks: Tok[] }[] };
const Q_TONE: Record<string, Tone> = { subj: 1, helper: 2, verb: 3, wh: 4, new: 2 };
const Q_TAG: Record<string, string> = { subj: "subject", helper: "helping verb", verb: "main verb", wh: "wh- word", new: "added" };

const QUESTIONS: QSpec[] = [
  {
    id: "i",
    label: "(i)",
    ask: "Yes/No",
    statement: [{ t: "She", r: "subj" }, { t: "has", r: "helper" }, { t: "finished", r: "verb" }, { t: "the assignment." }],
    steps: [
      { note: "Find the helping verb: has.", toks: [{ t: "She", r: "subj" }, { t: "has", r: "helper" }, { t: "finished", r: "verb" }, { t: "the assignment." }] },
      { note: "Move it before the subject and end with a question mark.", toks: [{ t: "Has", r: "helper" }, { t: "she", r: "subj" }, { t: "finished", r: "verb" }, { t: "the assignment?" }] },
    ],
  },
  {
    id: "ii",
    label: "(ii)",
    ask: "Yes/No",
    statement: [{ t: "The students", r: "subj" }, { t: "attend", r: "verb" }, { t: "the workshop on Monday." }],
    steps: [
      { note: "No helping verb. The subject is plural, so use do.", toks: [{ t: "The students", r: "subj" }, { t: "attend", r: "verb" }, { t: "the workshop on Monday." }] },
      { note: "Do goes before the subject; attend is already the base form.", toks: [{ t: "Do", r: "new" }, { t: "the students", r: "subj" }, { t: "attend", r: "verb" }, { t: "the workshop on Monday?" }] },
    ],
  },
  {
    id: "iii",
    label: "(iii)",
    ask: "Where",
    statement: [{ t: "Rahul", r: "subj" }, { t: "lives", r: "verb" }, { t: "in Pune." }],
    steps: [
      { note: "No helping verb; Rahul is he, so use does. Where asks about the place (in Pune).", toks: [{ t: "Rahul", r: "subj" }, { t: "lives", r: "verb" }, { t: "in Pune." }] },
      { note: "Where first, then does + subject; lives goes back to live.", toks: [{ t: "Where", r: "wh" }, { t: "does", r: "new" }, { t: "Rahul", r: "subj" }, { t: "live?", r: "verb" }] },
    ],
  },
  {
    id: "iv",
    label: "(iv)",
    ask: "When",
    statement: [{ t: "The seminar", r: "subj" }, { t: "starts", r: "verb" }, { t: "at 10 a.m." }],
    steps: [
      { note: "No helping verb; the seminar is it, so use does. When asks about the time (at 10 a.m.).", toks: [{ t: "The seminar", r: "subj" }, { t: "starts", r: "verb" }, { t: "at 10 a.m." }] },
      { note: "When first, then does + subject; starts goes back to start.", toks: [{ t: "When", r: "wh" }, { t: "does", r: "new" }, { t: "the seminar", r: "subj" }, { t: "start?", r: "verb" }] },
    ],
  },
  {
    id: "v",
    label: "(v)",
    ask: "Yes/No",
    statement: [{ t: "They", r: "subj" }, { t: "went", r: "verb" }, { t: "to the library." }],
    steps: [
      { note: "No helping verb; went is past, so use did.", toks: [{ t: "They", r: "subj" }, { t: "went", r: "verb" }, { t: "to the library." }] },
      { note: "Did goes before the subject; went goes back to go.", toks: [{ t: "Did", r: "new" }, { t: "they", r: "subj" }, { t: "go", r: "verb" }, { t: "to the library?" }] },
    ],
  },
];

const Q_PREDICT: PredictSpec = {
  question: "(v) They went to the library. Which question is right?",
  options: ["Did they went to the library?", "Did they go to the library?"],
  answer: 1,
  explain: "After did, the main verb goes back to its base form: went → go.",
};

export function QuestionDemo() {
  const [current, setCurrent] = useState("i");
  const [step, setStep] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const spec = QUESTIONS.find((entry) => entry.id === current)!;
  useDelay(playing && step < spec.steps.length - 1, 900, () => setStep((value) => value + 1), step);
  useDelay(playing && step >= spec.steps.length - 1, 0, () => {
    setDone((value) => ({ ...value, [spec.id]: true }));
    setPlaying(false);
  }, step);
  const toks = step < 0 ? spec.statement : spec.steps[step].toks;
  const final = step === spec.steps.length - 1;
  const text = toks.map((tok) => tok.t).join(" ");

  return (
    <>
      <DemoFrame
        title="Turn a statement into a question"
        caption="These are the A3 statements. Press “Make it a question”: a helping verb moves to the front, or do/does/did is added and the main verb goes back to its base form."
        controls={
          <>
            <Chips
              label="Statement"
              options={QUESTIONS.map((entry) => ({ value: entry.id, label: done[entry.id] ? `${entry.label} ✓` : entry.label }))}
              value={current}
              onChange={(value) => {
                setCurrent(value);
                setStep(-1);
                setPlaying(false);
              }}
            />
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setStep(0);
                setPlaying(true);
              }}
            >
              {final ? "↻ Play again" : "Make it a question"}
            </button>
            <button type="button" className="button button-small ai-run" onClick={() => { setStep((value) => Math.min(spec.steps.length - 1, value + 1)); setPlaying(false); if (step + 1 >= spec.steps.length - 1) setDone({ ...done, [spec.id]: true }); }}>
              Step ▶
            </button>
            <Readout>{`Ask: ${spec.ask}\nStep ${Math.max(0, step + 1)} of ${spec.steps.length}`}</Readout>
            <PredictHint spec={Q_PREDICT} guess={guess} onGuess={setGuess} revealed={current === "v" && final} />
          </>
        }
        footer={<PromptPanel label={final ? "Question" : "Statement"} code={`${text}${step >= 0 ? `\n— ${spec.steps[step].note}` : ""}`} highlights={toks.filter((tok) => tok.r === "new" || tok.r === "wh" || (final && tok.r === "helper")).map((tok) => tok.t)} />}
      >
        <Line state={final ? "ok" : null} label={final ? "Question" : "Statement"}>
          {toks.map((tok, index) => (
            <span key={`${step}-${index}`} className={(tok.r === "new" || tok.r === "wh" || (final && tok.r === "helper" && index === 0)) && step >= 0 ? "en-move" : undefined}>
              {index > 0 ? " " : ""}
              {tok.r ? (
                <Word tone={Q_TONE[tok.r]} tag={Q_TAG[tok.r]}>
                  {tok.t}
                </Word>
              ) : (
                tok.t
              )}
            </span>
          ))}
        </Line>
        <Verdict ok={final ? true : null}>{step < 0 ? "Find the helping verb (has, is, can). If there is none, we add do/does/did." : spec.steps[step].note}</Verdict>
        <Legend
          items={[
            { tone: 1, label: "subject" },
            { tone: 2, label: "helping verb / do-does-did" },
            { tone: 3, label: "main verb" },
            { tone: 4, label: "wh- word" },
          ]}
        />
      </DemoFrame>
      <PracticeDock
        topicId="ensentence"
        conceptId="en-se-question"
        revealed={Object.keys(done).length > 0}
        items={[
          { kind: "choice", prompt: "She has finished the assignment. (Yes/No)", options: ["Has she finished the assignment?", "Does she has finished the assignment?"], answer: 0, explain: "There is a helping verb (has), so move it before the subject." },
          { kind: "choice", prompt: "Which do we use for he/she/it?", options: ["does", "do", "did"], answer: 0, explain: "do (plural/I/you), does (he/she/it) or did (past)." },
          { kind: "choice", prompt: "The seminar starts at 10 a.m. (When)", options: ["When does the seminar start?", "When does the seminar starts?", "When the seminar starts?"], answer: 0, explain: "When + does + subject + base form start." },
        ]}
      />
    </>
  );
}
