import { useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { PARAGRAPH_MODELS } from "../data/enparagraph";
import { BlankText, Checklist, GroupSorter, Legend, Marked, Sortable, Verdict, WordMeter, countWords, type BlankSpec, type Tone } from "./enKit";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";

export const splitSentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z])/);

/* ----------------------------------------------------------------- 1. Parts of a paragraph */

type Role = "topic" | "support" | "example" | "conclusion";
const ROLE_TONE: Record<Role, Tone> = { topic: 1, support: 4, example: 3, conclusion: 2 };
const ROLE_LABEL: Record<Role, string> = { topic: "Topic sentence", support: "Supporting sentence", example: "Example", conclusion: "Concluding sentence" };
const PART_MODELS: Record<string, { label: string; text: string; roles: Role[] }> = {
  exercise: { label: "Exercise (A1)", text: PARAGRAPH_MODELS.exercise, roles: ["topic", "support", "support", "example", "example", "support", "example", "support", "conclusion"] },
  time: { label: "Time management (A6)", text: PARAGRAPH_MODELS.time, roles: ["topic", "support", "support", "example", "support", "support", "support", "support", "conclusion"] },
};

const PARTS_PREDICT: PredictSpec = {
  question: "Which sentence sums up the idea?",
  options: ["The first one", "The last one, starting with Therefore"],
  answer: 1,
  explain: "Concluding sentence: the last sentence that sums up the idea.",
};

export function ParagraphPartsDemo() {
  const [model, setModel] = useState("exercise");
  const [show, setShow] = useState(false);
  const [active, setActive] = useState(0);
  const [labels, setLabels] = useState<Record<string, Role>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const spec = PART_MODELS[model];
  const sentences = splitSentences(spec.text);
  const key = (index: number) => `${model}-${index}`;
  const picked = labels[key(active)] ?? null;
  const ok = picked ? picked === spec.roles[active] : null;
  const right = sentences.filter((_, index) => labels[key(index)] === spec.roles[index]).length;

  return (
    <>
      <DemoFrame
        title="Show the structure"
        caption="A model paragraph from the question bank. Tap “Show structure” to colour every part, or tap one sentence and name its part yourself."
        controls={
          <>
            <Segmented
              label="Model paragraph"
              value={model}
              options={Object.entries(PART_MODELS).map(([value, entry]) => ({ value, label: entry.label }))}
              onChange={(value) => {
                setModel(value);
                setActive(0);
              }}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => setShow((value) => !value)}>
              {show ? "Hide structure" : "Show structure"}
            </button>
            <Chips
              label={`Sentence ${active + 1} is a…`}
              options={(Object.keys(ROLE_LABEL) as Role[]).map((role) => ({ value: role, label: ROLE_LABEL[role] }))}
              value={picked}
              onChange={(value) => setLabels({ ...labels, [key(active)]: value as Role })}
            />
            <Readout>{`${right} of ${sentences.length} sentences named`}</Readout>
            <PredictHint spec={PARTS_PREDICT} guess={guess} onGuess={setGuess} revealed={show || labels[key(sentences.length - 1)] != null} />
          </>
        }
        footer={
          <PromptPanel
            label="Structure"
            code={sentences.map((sentence, index) => `${index + 1}. [${show || labels[key(index)] === spec.roles[index] ? ROLE_LABEL[spec.roles[index]] : "?"}] ${sentence.slice(0, 48)}${sentence.length > 48 ? "…" : ""}`).join("\n")}
            highlights={show ? Object.values(ROLE_LABEL) : []}
          />
        }
      >
        <p className="en-para en-prose">
          {sentences.map((sentence, index) => {
            const role = spec.roles[index];
            const named = labels[key(index)];
            const visible = show || named === role;
            const cls = ["en-sent", visible ? `en-t${ROLE_TONE[role]}` : "", index === active ? "is-active" : "", named && named !== role && !show ? "is-bad" : ""].filter(Boolean).join(" ");
            return (
              <span
                key={key(index)}
                role="button"
                tabIndex={0}
                className={cls}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setActive(index);
                  }
                }}
              >
                {visible ? <small className="en-sent-tag">{ROLE_LABEL[role]}</small> : null}
                {sentence}{" "}
              </span>
            );
          })}
        </p>
        <Verdict ok={ok}>{ok == null ? `Sentence ${active + 1} is selected. Pick its part.` : ok ? `${ROLE_LABEL[spec.roles[active]]}.` : `Not a ${ROLE_LABEL[picked!].toLowerCase()}. Is it the main idea, a reason, an example, or the summing up?`}</Verdict>
        <Legend items={(Object.keys(ROLE_LABEL) as Role[]).map((role) => ({ tone: ROLE_TONE[role], label: ROLE_LABEL[role] }))} />
      </DemoFrame>
      <PracticeDock
        topicId="enparagraph"
        conceptId="en-pa-parts"
        revealed={show || right > 0}
        items={[
          { kind: "choice", prompt: "A paragraph is a group of sentences about…", options: ["one main idea", "many different ideas"], answer: 0, explain: "A paragraph is a group of sentences about one main idea." },
          { kind: "choice", prompt: "Supporting sentences give…", options: ["reasons, facts and examples", "only the conclusion"], answer: 0, explain: "Supporting sentences: reasons, facts and examples that explain the main idea." },
          { kind: "choice", prompt: "“Exercise is important for students.” is a…", options: ["Topic sentence", "Concluding sentence"], answer: 0, explain: "It states the main idea." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Linking words */

const LINK_BLANKS: BlankSpec[] = [
  { id: "1", answer: "Firstly", job: "to list points in order" },
  { id: "2", answer: "For example", job: "to give an example" },
  { id: "3", answer: "However", job: "to show a contrast" },
  { id: "4", answer: "Therefore", job: "to show a result or conclusion" },
];
const LINK_PARTS = [
  "Smartphones can make students’ lives better. ",
  { blank: "1" },
  ", they give quick and easy access to useful information. ",
  { blank: "2" },
  ", many college students use class groups to receive timetable changes. ",
  { blank: "3" },
  ", endless notifications can break concentration. ",
  { blank: "4" },
  ", students should control the phone instead of allowing the phone to control them.",
];

const LINK_PREDICT: PredictSpec = {
  question: "Which word fits before “endless notifications can break concentration”?",
  options: ["For example", "However", "Firstly"],
  answer: 1,
  explain: "The idea turns against phones, so we need a contrast: However.",
};

export function LinkingDemo() {
  const [filled, setFilled] = useState<Record<string, string | null>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const right = LINK_BLANKS.filter((blank) => filled[blank.id] === blank.answer).length;
  const text = LINK_PARTS.map((part) => (typeof part === "string" ? part : filled[part.blank] ?? "____")).join("");

  return (
    <>
      <DemoFrame
        title="Link the ideas"
        caption="A short paragraph built from the A2 model, with four blanks. Tap a linking word to fill the active blank, or drag it. Each right word shows its purpose."
        controls={
          <>
            <Readout>{`${right} of 4 linking words right`}</Readout>
            <p className="panel-note">Firstly lists · For example gives an example · However contrasts · Therefore concludes.</p>
            <button type="button" className="button button-small ai-run" onClick={() => setFilled({})}>
              Clear the blanks
            </button>
            <PredictHint spec={LINK_PREDICT} guess={guess} onGuess={setGuess} revealed={filled["3"] != null} />
          </>
        }
        footer={<PromptPanel label="Paragraph" code={text} highlights={LINK_BLANKS.filter((blank) => filled[blank.id] === blank.answer).map((blank) => blank.answer)} />}
      >
        <BlankText parts={LINK_PARTS} blanks={LINK_BLANKS} bank={["Firstly", "For example", "However", "Therefore"]} filled={filled} onFill={setFilled} />
      </DemoFrame>
      <PracticeDock
        topicId="enparagraph"
        conceptId="en-pa-linking"
        revealed={right > 0}
        items={[
          { kind: "choice", prompt: "Linking words make a paragraph…", options: ["flow smoothly", "longer only"], answer: 0, explain: "They connect ideas and sentences so that a paragraph flows smoothly." },
          { kind: "choice", prompt: "“Phones are useful. ___, they can distract students.”", options: ["However", "Therefore", "Firstly"], answer: 0, explain: "However — to show a contrast." },
          { kind: "choice", prompt: "Therefore shows…", options: ["a result or conclusion", "an example"], answer: 0, explain: "Therefore — to show a result or conclusion." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Paragraph builder */

const BUILD_ORDER: Role[] = ["topic", "support", "example", "conclusion"];
const BUILD: Record<string, { label: string; cards: Record<Role, string> }> = {
  exercise: {
    label: "Physical exercise",
    cards: {
      topic: "Physical exercise offers several benefits to students.",
      support: "Regular exercise also improves concentration and reduces stress caused by academic work.",
      example: "For example, a student who takes a brisk walk or plays a sport in the evening may feel more energetic while studying.",
      conclusion: "Therefore, physical exercise should become a regular part of every student’s daily routine, because a healthy body supports a sharp and active mind.",
    },
  },
  time: {
    label: "Time management",
    cards: {
      topic: "Time management is one of the most important skills for college students.",
      support: "Good time management helps them complete work on time and reduces stress.",
      example: "For example, a student who makes a weekly plan can divide a large project into small daily tasks instead of finishing everything the night before submission.",
      conclusion: "Therefore, every student should learn to plan the day, set priorities and avoid wasting time.",
    },
  },
  english: {
    label: "English for engineers",
    cards: {
      topic: "English is an essential skill for engineering students in India.",
      support: "Most textbooks, research papers, software guides and online courses are available in English, so students who read English well can learn faster and more independently.",
      example: "For example, a computer science student who understands English can follow official programming guides and solve errors by reading online forums.",
      conclusion: "Therefore, students should practise English daily by reading articles, writing short paragraphs and speaking in class.",
    },
  },
};
const BUILD_START: Role[] = ["conclusion", "example", "topic", "support"];

const BUILD_PREDICT: PredictSpec = {
  question: "Which card should come first?",
  options: ["The one starting with For example", "The one that introduces the topic", "The one starting with Therefore"],
  answer: 1,
  explain: "Start with a topic sentence that introduces the topic.",
};

export function ParagraphBuilderDemo() {
  const [topic, setTopic] = useState("exercise");
  const [orders, setOrders] = useState<Record<string, Role[]>>({ exercise: BUILD_START, time: BUILD_START, english: BUILD_START });
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const spec = BUILD[topic];
  const order = orders[topic];
  const inPlace = order.filter((role, index) => BUILD_ORDER[index] === role).length;
  const ok = inPlace === 4;

  return (
    <>
      <DemoFrame
        title="Build a topic paragraph"
        caption="Pick a topic, then arrange the cards into topic → support → example → conclusion. Drag a card, or tap two to swap them."
        controls={
          <>
            <Chips label="Topic" options={Object.entries(BUILD).map(([value, entry]) => ({ value, label: entry.label }))} value={topic} onChange={setTopic} />
            <Readout>{`${inPlace} of 4 cards in place`}</Readout>
            <button type="button" className="button button-small ai-run" onClick={() => setOrders({ ...orders, [topic]: BUILD_START })}>
              Shuffle again
            </button>
            <PredictHint spec={BUILD_PREDICT} guess={guess} onGuess={setGuess} revealed={order[0] === "topic"} />
          </>
        }
        footer={<PromptPanel label={ok ? "Finished paragraph" : "Your order"} code={order.map((role) => spec.cards[role]).join(" ")} highlights={ok ? ["For example,", "Therefore,"] : []} />}
      >
        <div className="en-build">
          <ol className="en-build-slots" aria-hidden="true">
            {BUILD_ORDER.map((role) => (
              <li key={role} className={`en-t${ROLE_TONE[role]}`}>
                {role === "support" ? "support" : role}
              </li>
            ))}
          </ol>
          <Sortable
            column
            items={order}
            label="Sentence cards"
            onChange={(next) => {
              setOrders({ ...orders, [topic]: next as Role[] });
              setUsed(true);
            }}
            states={Object.fromEntries(order.map((role, index) => [role, BUILD_ORDER[index] === role ? "ok" : undefined]))}
            render={(role) => <span className="en-card">{spec.cards[role as Role]}</span>}
          />
        </div>
        <Verdict ok={used || ok ? ok : null}>{ok ? "Topic sentence → supporting point → example → conclusion. The finished paragraph is in the panel below." : "Start with the topic sentence; the example begins with For example; the conclusion begins with Therefore."}</Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enparagraph"
        conceptId="en-pa-topic"
        revealed={used}
        items={[
          { kind: "choice", prompt: "A topic paragraph explains…", options: ["one subject clearly", "two opinions"], answer: 0, explain: "A topic paragraph explains one subject clearly with a topic sentence, supporting points with examples and a conclusion." },
          { kind: "choice", prompt: "What do you do after writing the conclusion?", options: ["Count the words (150–170)", "Add a new topic"], answer: 0, explain: "End with a concluding sentence, then count the words (150–170)." },
          { kind: "choice", prompt: "A1 (exercise) gives marks for “relevant content and benefits”. How many?", options: ["2", "1", "3"], answer: 0, explain: "Relevant content and benefits (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Opinion paragraph */

type Part = "opinion" | "reason" | "example" | "other" | "conclusion";
const PART_TONE: Record<Part, Tone> = { opinion: 1, reason: 4, example: 3, other: 2, conclusion: 1 };
const PART_LABEL: Record<Part, string> = { opinion: "Opinion", reason: "Reason", example: "Example", other: "Other side", conclusion: "Conclusion" };
const OPINIONS: Record<string, { label: string; claim: string; model: "Agree" | "Disagree"; text: string; parts: Part[] }> = {
  smartphones: {
    label: "Smartphones (A2)",
    claim: "Smartphones improve students’ lives.",
    model: "Agree",
    text: PARAGRAPH_MODELS.smartphones,
    parts: ["opinion", "reason", "reason", "reason", "example", "example", "other", "other", "other", "other", "conclusion"],
  },
  lectures: {
    label: "Recorded lectures (A3)",
    claim: "Recorded lectures can fully replace live classes.",
    model: "Disagree",
    text: PARAGRAPH_MODELS.lectures,
    parts: ["opinion", "other", "other", "other", "reason", "reason", "reason", "reason", "conclusion", "conclusion", "conclusion"],
  },
  attendance: {
    label: "Attendance (A5)",
    claim: "Attendance in college classes should be compulsory.",
    model: "Agree",
    text: PARAGRAPH_MODELS.attendance,
    parts: ["opinion", "reason", "reason", "example", "reason", "other", "other", "conclusion"],
  },
};

const OPINION_PREDICT: PredictSpec = {
  question: "In the smartphones model, which sentence starts the other side?",
  options: ["“Firstly, they give quick…”", "“However, I agree that smartphones can create stress…”"],
  answer: 1,
  explain: "However introduces the other side; the writer then answers it.",
};

export function OpinionDemo() {
  const [topic, setTopic] = useState("smartphones");
  const [stand, setStand] = useState<string | null>(null);
  const [focus, setFocus] = useState<Part | "all">("all");
  const [guess, setGuess] = useState<number | null>(null);
  const spec = OPINIONS[topic];
  const sentences = splitSentences(spec.text);
  const lit = stand != null;

  return (
    <>
      <DemoFrame
        title="Take a stand, see the parts"
        caption="Pick a topic and your stand. The model paragraph then highlights its opinion, reasons, example, the other side and the conclusion."
        controls={
          <>
            <Chips label="Topic" options={Object.entries(OPINIONS).map(([value, entry]) => ({ value, label: entry.label }))} value={topic} onChange={(value) => { setTopic(value); setStand(null); }} />
            <Chips label={`“${spec.claim}”`} options={["Agree", "Disagree", "Partly agree"].map((value) => ({ value, label: value }))} value={stand} onChange={setStand} />
            <Segmented
              label="Highlight"
              value={focus}
              options={[{ value: "all", label: "All" }, ...(Object.keys(PART_LABEL) as Part[]).map((part) => ({ value: part, label: PART_LABEL[part] }))]}
              onChange={setFocus}
            />
            <PredictHint spec={OPINION_PREDICT} guess={guess} onGuess={setGuess} revealed={topic === "smartphones" && lit} />
          </>
        }
        footer={
          <PromptPanel
            label="Opinion paragraph plan"
            code={`Stand: ${stand ?? "?"} — ${spec.claim}\nModel: ${spec.model}\nOpinion → reasons → example → other side + answer → conclusion (150–170 words)`}
            highlights={stand ? [stand] : []}
          />
        }
      >
        <p className="en-para en-prose">
          {sentences.map((sentence, index) => {
            const part = spec.parts[index];
            const on = lit && (focus === "all" || focus === part);
            return (
              <span key={`${topic}-${index}`} className={on ? `en-sent en-t${PART_TONE[part]}` : "en-sent is-plain"}>
                {on ? <small className="en-sent-tag">{PART_LABEL[part]}</small> : null}
                {sentence}{" "}
              </span>
            );
          })}
        </p>
        <Verdict ok={null}>
          {stand == null
            ? "Pick your stand to light up the parts of the model."
            : stand === spec.model
              ? `The model also says ${spec.model.toLowerCase()}. Its parts are highlighted.`
              : `The model says ${spec.model.toLowerCase()}. Your stand is ${stand.toLowerCase()}: any stand is fine if it is clear, with reasons, an example, the other side and a conclusion.`}
        </Verdict>
        {lit ? <Legend items={(["opinion", "reason", "example", "other"] as Part[]).map((part) => ({ tone: PART_TONE[part], label: PART_LABEL[part] }))} /> : null}
      </DemoFrame>
      <PracticeDock
        topicId="enparagraph"
        conceptId="en-pa-opinion"
        revealed={lit}
        items={[
          { kind: "choice", prompt: "An opinion paragraph must first…", options: ["state a clear stand", "list facts only"], answer: 0, explain: "It must state a clear stand." },
          { kind: "choice", prompt: "What do you do with the other side?", options: ["Mention it briefly and answer it", "Ignore it"], answer: 0, explain: "Mention the other side briefly and answer it." },
          { kind: "choice", prompt: "A clear opinion carries…", options: ["1 mark", "2 marks"], answer: 0, explain: "A clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Word counter and marking points */

type Kind = "topic" | "opinion" | "comparison";
const KIND_MODEL: Record<Kind, string> = { topic: PARAGRAPH_MODELS.exercise, opinion: PARAGRAPH_MODELS.smartphones, comparison: PARAGRAPH_MODELS.library };
const KIND_MARKS: Record<Kind, string> = {
  topic: "relevant content and benefits (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)",
  opinion: "a clear opinion (1), relevant reasons and examples (2), organisation and coherence (1), grammar, vocabulary and mechanics (1)",
  comparison: "comparison of strengths and challenges (2), a clear personal preference with reasons (1), logical development and examples (1), grammar, vocabulary and mechanics (1)",
};

function checks(kind: Kind, text: string, count: number) {
  const has = (re: RegExp) => re.test(text);
  const last = splitSentences(text.trim()).pop() ?? "";
  const common = [
    { label: "A suitable example (For example …)", ok: has(/\bfor (example|instance)\b/i) },
    { label: "Linking words (also, however, therefore …)", ok: has(/\b(firstly|secondly|also|however|therefore|moreover)\b/i) },
    { label: "Within 150–170 words", ok: count >= 150 && count <= 170 },
  ];
  if (kind === "topic") return [{ label: "Topic sentence first", ok: count > 0 && splitSentences(text.trim()).length > 1 }, ...common, { label: "Concluding sentence (Therefore …)", ok: /\b(therefore|in conclusion|thus)\b/i.test(last) }];
  if (kind === "opinion")
    return [
      { label: "A clear opinion (In my opinion / I believe …)", ok: has(/\b(in my opinion|i believe|i agree|i disagree|i think)\b/i) },
      ...common,
      { label: "The other side answered (However …)", ok: has(/\bhowever\b/i) },
      { label: "Conclusion restates the opinion", ok: /\b(therefore|in my opinion|i believe)\b/i.test(last) },
    ];
  return [
    { label: "Strengths and challenges of both", ok: has(/\bstrengths?\b/i) && has(/\bchallenges?\b/i) },
    { label: "Contrast (on the other hand)", ok: has(/\bon the other hand\b/i) },
    ...common,
    { label: "A clear preference with a reason (I prefer … because)", ok: has(/\bi prefer\b/i) && has(/\bbecause\b/i) },
  ];
}

export function WordCounterDemo() {
  const [kind, setKind] = useState<Kind>("topic");
  const [text, setText] = useState(PARAGRAPH_MODELS.exercise);
  const count = countWords(text);
  const list = checks(kind, text, count);
  const done = list.filter((item) => item.ok).length;

  return (
    <>
      <DemoFrame
        title="Count the words, tick the marks"
        caption="Type or edit a paragraph. The meter counts the words live and turns green inside 150–170. The checklist ticks the marking points for the type you pick."
        controls={
          <>
            <Segmented
              label="Paragraph type"
              value={kind}
              options={[
                { value: "topic", label: "Topic" },
                { value: "opinion", label: "Opinion" },
                { value: "comparison", label: "Comparison" },
              ]}
              onChange={setKind}
            />
            <WordMeter count={count} min={150} max={170} />
            <Checklist items={list} />
            <div className="en-row">
              <button type="button" className="button button-small ai-run" onClick={() => setText(KIND_MODEL[kind])}>
                Load the model
              </button>
              <button type="button" className="button button-small ai-run" onClick={() => setText("")}>
                Clear
              </button>
            </div>
          </>
        }
        footer={<PromptPanel label="Marks are given for" code={`${KIND_MARKS[kind]}\n— ${done} of ${list.length} points found · ${count} words`} highlights={["(2)"]} />}
      >
        <label className="en-editor">
          <span className="field-label">Your paragraph</span>
          <textarea className="ai-textarea en-textarea" rows={9} value={text} onChange={(event) => setText(event.target.value)} />
        </label>
      </DemoFrame>
      <PracticeDock
        topicId="enparagraph"
        conceptId="en-pa-marks"
        revealed={text !== PARAGRAPH_MODELS.exercise || kind !== "topic"}
        items={[
          { kind: "choice", prompt: "A paragraph of 148 words is…", options: ["Below the limit", "Inside the limit", "Above the limit"], answer: 0, explain: "The paragraph must stay within 150–170 words." },
          { kind: "choice", prompt: "For a topic paragraph, “a suitable example” earns…", options: ["1 mark", "2 marks"], answer: 0, explain: "Relevant content (2), a suitable example (1), organisation and coherence (1), grammar, vocabulary and mechanics (1)." },
          { kind: "choice", prompt: "In a comparison paragraph, what carries 2 marks?", options: ["Comparison of strengths and challenges", "Grammar"], answer: 0, explain: "Comparison of strengths and challenges (2)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Comparison: library vs home */

const COMPARE_ITEMS = [
  { id: "quiet", label: "a quiet, disciplined atmosphere", group: "lib-s" },
  { id: "books", label: "reference books, journals and free internet", group: "lib-s" },
  { id: "timings", label: "fixed timings", group: "lib-c" },
  { id: "seats", label: "limited seats during exam weeks", group: "lib-c" },
  { id: "flex", label: "comfortable and flexible", group: "home-s" },
  { id: "travel", label: "save travel time", group: "home-s" },
  { id: "tv", label: "television, mobile phones", group: "home-c" },
  { id: "family", label: "family conversations", group: "home-c" },
];
const COMPARE_GROUPS: { id: string; label: string; tone: Tone; hint: string }[] = [
  { id: "lib-s", label: "Library · strengths", tone: 1, hint: "why it helps" },
  { id: "lib-c", label: "Library · challenges", tone: 3, hint: "what makes it hard" },
  { id: "home-s", label: "Home · strengths", tone: 1, hint: "why it helps" },
  { id: "home-c", label: "Home · challenges", tone: 3, hint: "what makes it hard" },
];

const COMPARE_PREDICT: PredictSpec = {
  question: "Which phrase does the model use to switch from the library to home?",
  options: ["For example", "on the other hand", "Therefore"],
  answer: 1,
  explain: "Studying at home, on the other hand, is comfortable and flexible.",
};

export function CompareDemo() {
  const [placed, setPlaced] = useState<Record<string, string | null>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const right = COMPARE_ITEMS.filter((item) => placed[item.id] === item.group).length;
  const found = COMPARE_ITEMS.filter((item) => placed[item.id] === item.group);
  const marks = found.map((item) => item.label.split(",")[0]).concat(right === COMPARE_ITEMS.length ? ["on the other hand", "I prefer studying in the library"] : []);

  return (
    <>
      <DemoFrame
        title="Library vs home: fill the table"
        caption="Sort each point from the A4 model into the right cell. Each right point lights up in the model paragraph below."
        controls={
          <>
            <Readout>{`${right} of ${COMPARE_ITEMS.length} points placed`}</Readout>
            <p className="panel-note">Make a quick table first: strengths and challenges of the library, then of home. Then state your preference with a clear reason.</p>
            <PredictHint spec={COMPARE_PREDICT} guess={guess} onGuess={setGuess} revealed={right === COMPARE_ITEMS.length} />
          </>
        }
        footer={
          <div className="en-model-panel">
            <p className="field-label">A4 model paragraph</p>
            <p className="en-model-text">
              <Marked text={PARAGRAPH_MODELS.library} marks={marks} />
            </p>
          </div>
        }
      >
        <GroupSorter items={COMPARE_ITEMS} groups={COMPARE_GROUPS} placed={placed} onPlace={setPlaced} />
        <Verdict ok={right === COMPARE_ITEMS.length ? true : null}>
          {right === COMPARE_ITEMS.length ? "Balanced: both options have strengths and challenges. The model then says: I prefer studying in the library because the silent environment helps me concentrate." : "Tap a point, then tap the cell it belongs to (or drag it)."}
        </Verdict>
      </DemoFrame>
      <PracticeDock
        topicId="enparagraph"
        conceptId="en-pa-compare"
        revealed={right > 0}
        items={[
          { kind: "choice", prompt: "A comparison paragraph covers both options…", options: ["in a balanced way", "only the one you like"], answer: 0, explain: "It must cover the strengths and challenges of both options in a balanced way." },
          { kind: "choice", prompt: "After comparing, you must give…", options: ["a clear personal preference with reasons", "a new topic"], answer: 0, explain: "Then give a clear personal preference with reasons." },
          { kind: "choice", prompt: "Which is a challenge of studying at home?", options: ["Distractions such as television and mobile phones", "Fixed timings"], answer: 0, explain: "Its challenges are distractions such as television, mobile phones and family conversations." },
        ]}
      />
    </>
  );
}
