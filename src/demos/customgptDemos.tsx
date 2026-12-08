import { useEffect, useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { BrowserArt, BuilderArt, CustomArt, SortArt, type BrowserRow } from "./customgptArt";
import {
  Bubble,
  Chips,
  PracticeDock,
  PredictHint,
  PromptMeter,
  PromptPanel,
  Typed,
  useDelay,
  useTypewriter,
  words,
  type PredictSpec,
  type QualityCheck,
} from "./genaiPractice";

/* ------------------------------------------------------------ 1. Custom GPT */

const SENTENCES = [
  { s: "He go to college every day.", fix: "Use 'goes' with 'he': He goes to college every day." },
  { s: "I has two brothers.", fix: "Use 'have' with 'I': I have two brothers." },
  { s: "They was late yesterday.", fix: "Use 'were' with 'they': They were late yesterday." },
];
const NO_INSTRUCTION = ["He goes to college every day.", "Nice! Do you want me to translate this sentence?", "Here is a better version: They were late yesterday."];
const INSTRUCTION = "Correct my sentence and explain each mistake simply.";

const CUSTOM_PREDICT: PredictSpec = {
  context: "A Custom GPT called Grammar Coach was built with this saved instruction: \"Correct my sentence and explain each mistake simply.\" You send it three wrong sentences, such as \"He go to college every day.\"",
  question: "You send three sentences to the Custom GPT without retyping the instruction. How does it reply?",
  options: ["Differently each time", "The same way every time", "It forgets after the first one"],
  answer: 1,
  explain: "Its fixed instructions are saved, so it behaves the same way every time without retyping them.",
};

type Sent = { index: number; retyped: boolean };

export function CustomGptDemo() {
  const [sent, setSent] = useState<Sent[]>([{ index: 0, retyped: false }]);
  const [retype, setRetype] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const last = sent[sent.length - 1];
  const done = sent.length === SENTENCES.length;
  const instrWords = words(INSTRUCTION);
  const normalWords = sent.reduce((sum, item) => sum + words(SENTENCES[item.index].s) + (item.retyped ? instrWords : 0), 0);
  const customWords = sent.reduce((sum, item) => sum + words(SENTENCES[item.index].s), 0);
  const retypes = sent.filter((item) => item.retyped).length;

  return (
    <>
      <DemoFrame
        title="Grammar Coach: retype or save once"
        caption="Send the same three sentences to a normal chat and to the Grammar Coach Custom GPT. Compare the replies and how much you had to type."
        controls={
          <>
            <Chips
              label="In the normal chat"
              options={[
                { value: "no", label: "Just the sentence" },
                { value: "yes", label: "Retype the instruction too" },
              ]}
              value={retype ? "yes" : "no"}
              onChange={(value) => setRetype(value === "yes")}
            />
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => setSent((current) => [...current, { index: current.length, retyped: retype }])}
              disabled={done}
            >
              {done ? "✓ All three sent" : `➤ Send sentence ${sent.length + 1} of 3`}
            </button>
            <dl className="measures">
              <div>
                <dt>Words typed · normal chat</dt>
                <dd>{normalWords}</dd>
              </div>
              <div>
                <dt>Words typed · Custom GPT</dt>
                <dd>{customWords}</dd>
              </div>
            </dl>
            <button type="button" className="button button-small ai-run" onClick={() => setSent([{ index: 0, retyped: false }])} disabled={sent.length <= 1}>
              Reset
            </button>
            <PredictHint spec={CUSTOM_PREDICT} guess={guess} onGuess={setGuess} revealed={done} />
          </>
        }
        footer={
          <PromptPanel
            label="What you typed"
            code={`Normal chat:  ${last ? `${last.retyped ? `${INSTRUCTION} ` : ""}${SENTENCES[last.index].s}` : "…"}\nCustom GPT:   ${last ? SENTENCES[last.index].s : "…"}\n# Grammar Coach instruction saved once: "${INSTRUCTION}"`}
          />
        }
      >
        <CustomArt retypes={retypes} />
        {last ? (
          <div className="ai-machines">
            <section className="ai-machine">
              <p className="versus-title">Normal chat</p>
              <Bubble who="user">{SENTENCES[last.index].s}</Bubble>
              <Bubble who="bot" tone={last.retyped ? "is-matched" : "is-general"}>
                {last.retyped ? SENTENCES[last.index].fix : NO_INSTRUCTION[last.index]}
              </Bubble>
            </section>
            <section className="ai-machine">
              <p className="versus-title">Custom GPT · Grammar Coach</p>
              <Bubble who="user">{SENTENCES[last.index].s}</Bubble>
              <Bubble who="bot" tone="is-matched">
                {SENTENCES[last.index].fix}
                <span className="ai-tag">✓ Same way every time</span>
              </Bubble>
            </section>
          </div>
        ) : (
          <p className="stage-label">{"Send the first sentence."}</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="customgpt"
        conceptId="cg-custom"
        predict={CUSTOM_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={done}
        items={[
          {
            kind: "choice",
            prompt: "A Custom GPT is…",
            options: ["A personalised version of ChatGPT built for one specific purpose", "A browser that clicks on websites for you"],
            answer: 0,
            explain: "It is a personalised ChatGPT for one purpose. Clicking on websites is what Agent Mode does.",
          },
          {
            kind: "spot",
            prompt: "Click what the creator gives a Custom GPT.",
            parts: ["Fixed instructions", "A role", "Optional knowledge files", "Your bank password"],
            targets: [0, 1, 2],
            explain: "The creator gives it fixed instructions, a role and optional knowledge files.",
          },
          {
            kind: "choice",
            prompt: "What can you do with a Custom GPT after building it?",
            options: ["Save, reuse and share it with others", "Use it once, then it disappears"],
            answer: 0,
            explain: "It can be saved, reused and shared with others.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------ 2. Agent Mode */

const HOTELS = [
  { name: "Sea View Stay", price: "₹1,800", rating: "4.1" },
  { name: "Palm Lodge", price: "₹2,100", rating: "4.4" },
  { name: "Beach Nest", price: "₹1,600", rating: "3.8" },
];

type AgentStep = { label: string; address: string; tabs: number; rows: BrowserRow[]; cursor: { x: number; y: number }; permission?: boolean };

const AGENT_STEPS: AgentStep[] = [
  { label: "Search for budget hotels in Goa", address: "search.example", tabs: 1, rows: [{ text: "budget hotels in Goa next weekend", on: true }], cursor: { x: 230, y: 66 } },
  { label: "Open a hotel booking site", address: "hotels.example", tabs: 2, rows: HOTELS.map((hotel) => ({ text: hotel.name })), cursor: { x: 120, y: 38 } },
  { label: "Log in to see member prices", address: "hotels.example/login", tabs: 2, rows: [{ text: "Log in to continue", on: true }], cursor: { x: 150, y: 66 }, permission: true },
  { label: "Read the ratings", address: "hotels.example", tabs: 2, rows: HOTELS.map((hotel) => ({ text: `${hotel.name} · ${hotel.price} · ${hotel.rating}`, on: true })), cursor: { x: 250, y: 122 } },
  { label: "Compare and build the table", address: "hotels.example", tabs: 3, rows: HOTELS.map((hotel) => ({ text: `${hotel.name} · ${hotel.price} · ${hotel.rating}` })), cursor: { x: 280, y: 14 } },
];

const AGENT_PREDICT: PredictSpec = {
  context: "You ask Agent Mode to find budget hotels in Goa for next weekend and compare them in a table. To see member prices, it must log in to a hotel booking site.",
  question: "Before the agent logs in on your behalf, what will it do?",
  options: ["Log in silently", "Ask for your permission", "Skip the website"],
  answer: 1,
  explain: "Agent Mode asks for permission before important actions like logging in or making a purchase.",
};

export function AgentModeDemo() {
  const [step, setStep] = useState(-1);
  const [decision, setDecision] = useState<"allow" | "stop" | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const waiting = step >= 0 && AGENT_STEPS[step]?.permission && decision == null;
  const running = step >= 0 && step < AGENT_STEPS.length - 1 && !waiting;
  const done = step === AGENT_STEPS.length - 1;
  useDelay(running, 1300, () => setStep((value) => value + 1), step);
  const s = AGENT_STEPS[Math.max(0, step)];

  return (
    <>
      <DemoFrame
        title="Agent Mode: Goa hotels"
        caption="Start the task and watch the agent's virtual browser work step by step. It will stop and ask before logging in. Hotel names are samples."
        controls={
          <>
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setDecision(null);
                setStep(0);
              }}
              disabled={running}
            >
              {done ? "↻ Run again" : step >= 0 ? "Running…" : "▶ Start the task"}
            </button>
            <Readout>{step < 0 ? "The agent is ready." : `Step ${step + 1} of ${AGENT_STEPS.length} · ${s.label}`}</Readout>
            {decision ? (
              <p className="panel-note">{decision === "allow" ? "You approved the login." : "Login skipped. The agent used the public prices."}</p>
            ) : null}
            <PredictHint spec={AGENT_PREDICT} guess={guess} onGuess={setGuess} revealed={step >= 2} />
          </>
        }
        footer={<PromptPanel label="Goal" code={`Find three budget hotels in Goa for next weekend and compare their ratings\n# step ${Math.max(0, step + 1)}: ${step < 0 ? "waiting" : s.label}`} />}
      >
        <BrowserArt
          address={s.address}
          tabs={s.tabs}
          rows={s.rows}
          cursor={s.cursor}
          label={`The agent's virtual browser. ${step < 0 ? "Not started." : s.label}`}
        />
        {waiting ? (
          <div className="ai-card cg-dialog" role="alertdialog" aria-label="Permission needed">
            <strong>Permission needed</strong>
            <p>The agent wants to log in to hotels.example. Allow it?</p>
            <div className="stepper-bar">
              <button type="button" className="button button-small button-primary" onClick={() => setDecision("allow")}>
                Allow
              </button>
              <button type="button" className="button button-small" onClick={() => setDecision("stop")}>
                Stop
              </button>
            </div>
          </div>
        ) : null}
        {done ? (
          <div className="comparison">
            <div className="table-wrap" tabIndex={0} role="region" aria-label="Hotel comparison">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Hotel</th>
                    <th scope="col">Price</th>
                    <th scope="col">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {HOTELS.map((hotel) => (
                    <tr key={hotel.name}>
                      <th scope="row">{hotel.name}</th>
                      <td>{hotel.price}</td>
                      <td>{hotel.rating}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="customgpt"
        conceptId="cg-agent"
        predict={AGENT_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={step >= 2}
        items={[
          {
            kind: "choice",
            prompt: "Agent Mode is different from a normal chat because it…",
            options: ["Takes actions to complete a multi-step task", "Only replies with text"],
            answer: 0,
            explain: "The AI takes actions on your behalf, not just replies with text.",
          },
          {
            kind: "spot",
            prompt: "Click the actions Agent Mode can take.",
            parts: ["Browse websites", "Click", "Fill in details", "Read your mind"],
            targets: [0, 1, 2],
            explain: "It can browse websites, click, fill in details and gather information.",
          },
          {
            kind: "choice",
            prompt: "When does the agent ask for permission?",
            options: ["Before important actions like logging in or making a purchase", "Never; it decides everything alone"],
            answer: 0,
            explain: "It asks for the user's permission before important actions.",
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------- 3. Custom GPT vs Agent Mode */

const POINTS = {
  purpose: { label: "Purpose", custom: "A specialised helper that answers in a set way", agent: "A doer that completes tasks" },
  setup: { label: "Set-up", custom: "Built once: name, instructions, conversation starters, optional files", agent: "Switched on for a task and given a goal" },
  output: { label: "Output", custom: "Mainly text replies", agent: "Actions: search, click, fill forms, collect results" },
  reuse: { label: "Reuse", custom: "Saved and shared for repeated use", agent: "Used per task" },
  control: { label: "Control", custom: "Mostly replies inside the chat", agent: "Acts on websites; asks permission before sensitive steps" },
} as const;

type PointKey = keyof typeof POINTS;

const COURSES = [
  { name: "Course A", weeks: "4 weeks", rating: "4.6" },
  { name: "Course B", weeks: "6 weeks", rating: "4.4" },
  { name: "Course C", weeks: "3 weeks", rating: "4.2" },
];
const REVIEW_REPLY = "Checklist: ✓ contact details · ✓ education · ✕ project results need numbers · ✕ skills section missing.";

const VS_PREDICT: PredictSpec = {
  context: "Two jobs: a Custom GPT called \"Resume Reviewer\" checks a pasted resume against a fixed checklist. Agent Mode is asked to find three online Python courses, compare them and list them in a table.",
  question: "Which one opens websites and builds a table?",
  options: ["The Custom GPT", "Agent Mode"],
  answer: 1,
  explain: "Agent Mode performs actions. A Custom GPT mainly gives text replies.",
};

export function CustomVsAgentDemo() {
  const [mode, setMode] = useState<"custom" | "agent">("custom");
  const [point, setPoint] = useState<PointKey>("output");
  const [run, setRun] = useState(1);
  const [agentStep, setAgentStep] = useState(-1);
  const [guess, setGuess] = useState<number | null>(null);
  const typed = useTypewriter(REVIEW_REPLY, mode === "custom" ? run : 0);
  const agentRunning = agentStep >= 0 && agentStep < 3;
  useDelay(agentRunning, 900, () => setAgentStep((value) => value + 1), agentStep);
  const agentDone = agentStep >= 3;

  function start() {
    if (mode === "custom") setRun((value) => value + 1);
    else setAgentStep(0);
  }

  return (
    <>
      <DemoFrame
        title="Answers or actions?"
        caption="Run each one and watch what it produces. Then compare them on the five points."
        controls={
          <>
            <Segmented
              label="Run"
              value={mode}
              onChange={(value) => {
                setMode(value);
                setRun((current) => current + 1);
                setAgentStep(value === "agent" ? 0 : -1);
              }}
              options={[
                { value: "custom", label: "Custom GPT" },
                { value: "agent", label: "Agent Mode" },
              ]}
            />
            <button type="button" className="button button-primary ai-run" onClick={start} disabled={agentRunning || typed.typing}>
              ▶ Run
            </button>
            <Segmented label="Point" value={point} onChange={setPoint} options={(Object.keys(POINTS) as PointKey[]).map((value) => ({ value, label: POINTS[value].label }))} />
            <dl className="measures cg-points">
              <div className={mode === "custom" ? "is-on" : undefined}>
                <dt>Custom GPT</dt>
                <dd>{POINTS[point].custom}</dd>
              </div>
              <div className={mode === "agent" ? "is-on" : undefined}>
                <dt>Agent Mode</dt>
                <dd>{POINTS[point].agent}</dd>
              </div>
            </dl>
            <PredictHint spec={VS_PREDICT} guess={guess} onGuess={setGuess} revealed={agentDone} />
          </>
        }
        footer={
          <PromptPanel
            label="Prompt"
            code={
              mode === "custom"
                ? 'Custom GPT "Resume Reviewer" · paste a resume → it checks it against a fixed checklist'
                : "Find three online Python courses for beginners, compare duration and ratings, and list them in a table"
            }
          />
        }
      >
        {mode === "custom" ? (
          <div className="ai-chat">
            <Bubble who="user">Here is my resume. Please review it.</Bubble>
            {run > 0 ? (
              <Bubble who="bot" tone={typed.done ? "is-matched" : undefined}>
                <Typed shown={typed.shown} typing={typed.typing} />
                {typed.done ? <span className="ai-tag">A text reply · no actions</span> : null}
              </Bubble>
            ) : (
              <p className="stage-label">Press Run to see the Resume Reviewer answer.</p>
            )}
          </div>
        ) : (
          <>
            <BrowserArt
              address={agentStep < 0 ? "about:blank" : `courses.example/page-${Math.min(agentStep + 1, 3)}`}
              tabs={agentStep < 0 ? 1 : Math.min(agentStep + 1, 3)}
              rows={COURSES.slice(0, Math.max(0, agentStep)).map((course) => ({ text: `${course.name} · ${course.weeks} · ${course.rating}`, on: true }))}
              cursor={agentStep < 0 ? null : { x: 40 + Math.min(agentStep, 2) * 62, y: 14 }}
              label="The agent opens course websites one by one and collects duration and ratings."
            />
            {agentDone ? <p className="ai-stamp">Table built: 3 courses compared · actions, not just a reply</p> : null}
          </>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="customgpt"
        conceptId="cg-vs"
        predict={VS_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={agentDone}
        items={[
          {
            kind: "choice",
            prompt: "What does a Custom GPT mainly give?",
            options: ["Text replies", "Actions such as clicking and filling forms"],
            answer: 0,
            explain: "A Custom GPT mainly gives text replies; Agent Mode performs actions.",
          },
          {
            kind: "choice",
            prompt: "Which one is used per task, rather than saved and shared?",
            options: ["A Custom GPT", "Agent Mode"],
            answer: 1,
            explain: "Custom GPTs are saved and shared for repeated use; Agent Mode is used per task.",
          },
          {
            kind: "choice",
            prompt: "Which one asks permission before sensitive steps on websites?",
            options: ["Agent Mode", "A Custom GPT"],
            answer: 0,
            explain: "Agent Mode carries out actions on websites and asks permission before sensitive steps.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 4. GPT builder */

const INSTRUCTION_PARTS = [
  { value: "role", label: "Role", text: "You are a friendly English teacher for first-year B.Tech students." },
  {
    value: "rules",
    label: "Tasks and rules",
    text: "When a student shares a sentence, point out each grammar mistake, explain the rule in one simple line, and give the corrected sentence.",
  },
  { value: "quiz", label: "Quiz task", text: "When asked for a quiz, give 5 MCQs one at a time." },
  { value: "tone", label: "Tone", text: "Keep replies short and encouraging." },
];
const STARTERS = [
  { value: "tenses", label: "Quiz me on tenses" },
  { value: "paragraph", label: "Check my paragraph" },
];

function builderReply(parts: Set<string>) {
  if (!parts.has("rules") && !parts.has("role")) return { text: "Coffee is a popular drink around the world. Would you like to know more about it?", level: "off" };
  if (!parts.has("rules")) return { text: "She doesn't like coffee.", level: "weak" };
  if (!parts.has("tone") || !parts.has("role"))
    return {
      text: "Use 'doesn't' with 'she': She doesn't like coffee. In English, the helping verb 'do' changes to 'does' for he, she and it, and in the negative it becomes 'doesn't', so whenever the subject is she, he or it you must remember to use 'doesn't' and never 'don't'…",
      level: "long",
    };
  return { text: "Use 'doesn't' with 'she': She doesn't like coffee.", level: "good" };
}

const BUILD_PREDICT: PredictSpec = {
  context: "You build a Custom GPT for grammar help. Its instructions give a role (friendly English teacher), tasks and rules (point out each mistake, explain the rule, give the correct sentence) and a tone (short and encouraging).",
  question: "You remove the rules and tone from the instructions and test again. What happens to the reply?",
  options: ["It gets better", "It gets worse", "Nothing changes"],
  answer: 1,
  explain: "The GPT can only follow the instructions it has. Without a role, tone and rules, the reply loses its shape.",
};

export function BuilderDemo() {
  const [parts, setParts] = useState<Set<string>>(new Set(["role", "rules", "quiz", "tone"]));
  const [starters, setStarters] = useState<Set<string>>(new Set(["tenses", "paragraph"]));
  const [files, setFiles] = useState(true);
  const [run, setRun] = useState(0);
  const [tested, setTested] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const reply = builderReply(parts);
  const typed = useTypewriter(reply.text, run);
  const checks: QualityCheck[] = [
    { label: "Role", tip: "add the role: a friendly English teacher", ok: parts.has("role") },
    { label: "Tasks and rules", tip: "add the tasks and rules", ok: parts.has("rules") },
    { label: "Quiz task", tip: "add the quiz task", ok: parts.has("quiz") },
    { label: "Tone", tip: "add the tone: short and encouraging", ok: parts.has("tone") },
  ];
  const instruction = INSTRUCTION_PARTS.filter((part) => parts.has(part.value)).map((part) => part.text).join(" ");
  const revealed = tested.has("good") && [...tested].some((level) => level !== "good");

  useEffect(() => {
    if (typed.done) setTested((current) => (current.has(reply.level) ? current : new Set(current).add(reply.level)));
  }, [typed.done, reply.level]);

  function toggle(setter: (fn: (current: Set<string>) => Set<string>) => void, value: string) {
    setter((current) => {
      const next = new Set(current);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
    setRun(0);
  }

  return (
    <>
      <DemoFrame
        title="Build English Revision Buddy"
        caption="Pick the parts of the GPT on the right. The preview updates. Then test it with a sentence."
        controls={
          <>
            <Chips label="Instructions" multi options={INSTRUCTION_PARTS} value={parts} onChange={(value) => toggle(setParts, value)} />
            <Chips label="Conversation starters" multi options={STARTERS} value={starters} onChange={(value) => toggle(setStarters, value)} />
            <Chips
              label="Knowledge file (optional)"
              multi
              options={[{ value: "notes", label: "Class grammar notes" }]}
              value={files ? new Set(["notes"]) : new Set()}
              onChange={() => setFiles((value) => !value)}
            />
            <PromptMeter checks={checks} />
            <button type="button" className="button button-primary ai-run" onClick={() => setRun((value) => value + 1)} disabled={typed.typing}>
              ▶ Test: "She don't like coffee"
            </button>
            {guess != null && !revealed ? <p className="panel-note">Test once with all parts, then remove the rules or tone and test again.</p> : null}
            <PredictHint spec={BUILD_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel label="Instructions" code={instruction || "(no instructions yet)"} />}
      >
        <BuilderArt instructions={parts.size} starters={starters.size} files={files} quality={Math.round((parts.size / 4) * 100)} />
        <div className="ai-card cg-preview">
          <p>
            <strong>English Revision Buddy</strong>
            <br />
            <small>Helps first-year students revise grammar.</small>
          </p>
          {starters.size ? (
            <div className="ai-spot-line">
              {STARTERS.filter((starter) => starters.has(starter.value)).map((starter) => (
                <span key={starter.value} className="ai-tag">
                  {starter.label}
                </span>
              ))}
            </div>
          ) : null}
          {files ? <small className="panel-note">Knowledge: class grammar notes</small> : null}
        </div>
        {run > 0 ? (
          <div className="ai-chat">
            <Bubble who="user">She don't like coffee.</Bubble>
            <Bubble who="bot" tone={typed.done ? (reply.level === "good" ? "is-matched" : "is-general") : undefined}>
              <Typed shown={typed.shown} typing={typed.typing} />
              {typed.done ? (
                <span className="ai-tag">
                  {reply.level === "good" ? "✓ Short, clear, explains the rule" : reply.level === "long" ? "Too long: add the role and tone" : reply.level === "weak" ? "No explanation: add the rules" : "Off-topic: add a role and rules"}
                </span>
              ) : null}
            </Bubble>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="customgpt"
        conceptId="cg-build"
        predict={BUILD_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "spot",
            prompt: "Click the four things good instructions should give.",
            parts: ["The role", "The tasks", "The tone", "The rules", "A secret password"],
            targets: [0, 1, 2, 3],
            explain: "Write instructions: give the role, the tasks, the tone and the rules.",
          },
          {
            kind: "choice",
            context: "A teacher builds a Custom GPT to help first-year students with English grammar. A knowledge file is a document you upload for the GPT to use in its answers.",
            prompt: "Why upload the class grammar notes as a knowledge file?",
            options: ["So answers match the syllabus", "To make replies slower"],
            answer: 0,
            explain: "Knowledge files, such as class notes, make answers match the syllabus.",
          },
          {
            kind: "choice",
            context: "A teacher builds a Custom GPT to help first-year students with English grammar. A knowledge file is a document you upload for the GPT to use in its answers.",
            prompt: "While testing, the replies are too long. What do you do?",
            options: ['Fix the instructions, for example add "maximum 100 words", then re-test', "Share it anyway"],
            answer: 0,
            explain: "Test and improve: fix the instructions, save and re-test before sharing.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 5. When to use which */

type Pick = "custom" | "agent";

const TASKS: { text: string; answer: Pick; reason: string; payment?: boolean }[] = [
  { text: "(a) A reusable assistant that answers students' questions about the college hostel rules.", answer: "custom", reason: "The rule book can be a knowledge file; every student gets consistent answers. It is reused daily and needs no actions." },
  {
    text: "(b) Find three trains from Hyderabad to Bengaluru for next Friday and enter the passenger details up to the payment page.",
    answer: "agent",
    reason: "It needs browsing, comparing and filling in passenger details. The agent stops at the payment page to ask you.",
    payment: true,
  },
  { text: "(c) A quiz master that always gives five MCQs on any topic in the same format.", answer: "custom", reason: "The fixed instruction is saved once and reused for any topic." },
  { text: "Compare a book's price on three shopping sites and add the cheapest to the cart, stopping before payment.", answer: "agent", reason: "It needs browsing and clicking across websites." },
  { text: "A study buddy that always explains maths steps in the same way.", answer: "custom", reason: "It is repeated with the same instructions." },
];

const WHICH_PREDICT: PredictSpec = {
  question: "What is the key question when choosing between a Custom GPT and Agent Mode?",
  options: ['"Do I need answers or actions?"', '"Which one is newer?"', '"Which one is cheaper?"'],
  answer: 0,
  explain: "Answers point to a Custom GPT; actions across websites point to Agent Mode.",
};

export function WhichOneDemo() {
  const [index, setIndex] = useState(0);
  const [picks, setPicks] = useState<(Pick | null)[]>(() => TASKS.map(() => null));
  const [guess, setGuess] = useState<number | null>(null);
  const task = TASKS[index];
  const pick = picks[index];
  const finished = picks.every((value) => value != null);
  const score = picks.filter((value, itemIndex) => value === TASKS[itemIndex].answer).length;
  const custom = picks.filter((value) => value === "custom").length;
  const agent = picks.filter((value) => value === "agent").length;

  return (
    <>
      <DemoFrame
        title="Answers or actions?"
        caption="Sort each task into Custom GPT (answers) or Agent Mode (actions). See the reason after each one."
        controls={
          <>
            <Readout>{`Task ${index + 1} of ${TASKS.length} · ${score} right so far`}</Readout>
            <div className="stepper-bar">
              <button type="button" className="button button-small" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
                Back
              </button>
              <button type="button" className="button button-small button-primary" onClick={() => setIndex((value) => Math.min(TASKS.length - 1, value + 1))} disabled={index === TASKS.length - 1 || pick == null}>
                Next task
              </button>
            </div>
            <button type="button" className="button button-small ai-run" onClick={() => {
              setPicks(TASKS.map(() => null));
              setIndex(0);
            }} disabled={picks.every((value) => value == null)}>
              Start again
            </button>
            {finished ? <p className={score === TASKS.length ? "board-ok" : "board-miss"}>{score} of {TASKS.length} sorted correctly.</p> : null}
            <PredictHint spec={WHICH_PREDICT} guess={guess} onGuess={setGuess} revealed={finished} />
          </>
        }
        footer={<PromptPanel label="Rule" code={"Repeated, same instructions → Custom GPT (answers)\nBrowsing, clicking, filling forms → Agent Mode (actions)\nSensitive steps such as payment → you stay in control"} />}
      >
        <SortArt custom={custom} agent={agent} />
        <div className="ai-card">
          <p>{task.text}</p>
        </div>
        <div className="segmented" role="group" aria-label="Your choice">
          {(["custom", "agent"] as Pick[]).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={pick === value}
              disabled={pick != null}
              onClick={() => setPicks((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)))}
            >
              {value === "custom" ? "Answers → Custom GPT" : "Actions → Agent Mode"}
            </button>
          ))}
        </div>
        {pick ? (
          <p className={pick === task.answer ? "board-ok" : "board-miss"} role="status">
            <strong>{pick === task.answer ? "Correct." : `Better: ${task.answer === "custom" ? "Custom GPT" : "Agent Mode"}.`}</strong> {task.reason}
          </p>
        ) : null}
        {pick && task.payment ? <p className="ai-stamp">Payment page · the agent paused: please confirm</p> : null}
      </DemoFrame>
      <PracticeDock
        topicId="customgpt"
        conceptId="cg-which"
        predict={WHICH_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={finished}
        items={[
          {
            kind: "choice",
            context: "You ask Agent Mode: \"Find three trains from Hyderabad to Bengaluru for next Friday and enter the passenger details up to the payment page.\"",
            prompt: "In the train-booking task, where does the agent stop?",
            options: ["At the payment page, to ask the user for confirmation", "After paying for the tickets"],
            answer: 0,
            explain: "It stops at the payment page so the user stays in control of money.",
          },
          {
            kind: "choice",
            prompt: "A quiz master that always gives 5 MCQs in the same format is best as…",
            options: ["A Custom GPT", "Agent Mode"],
            answer: 0,
            explain: "The fixed instruction is saved once and reused for any topic.",
          },
          {
            kind: "choice",
            prompt: "Which check points to Agent Mode?",
            options: ["The task needs browsing, clicking or filling forms", "The task is repeated with the same instructions"],
            answer: 0,
            explain: "Browsing, clicking or filling forms points to Agent Mode; repeated instructions point to a Custom GPT.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------ 6. Safe use of Agent Mode */

type SafeItem =
  | { kind: "step"; label: string; address: string; rows: BrowserRow[]; warning?: boolean }
  | { kind: "event"; label: string; address: string; rows: BrowserRow[]; warning?: boolean; prompt: string; safe: string; unsafe: string; safeNote: string; unsafeNote: string };

const SAFE_FLOW: SafeItem[] = [
  { kind: "step", label: "Search laptop bags under ₹1,500", address: "shop.example", rows: [{ text: "laptop bags under ₹1,500", on: true }] },
  { kind: "step", label: "Compare ratings", address: "shop.example", rows: [{ text: "Bag A · ₹1,299 · 4.3", on: true }, { text: "Bag B · ₹1,450 · 4.0" }] },
  {
    kind: "event",
    label: "Heading to an unknown website",
    address: "cheap-bags-deal.xyz",
    warning: true,
    rows: [{ text: "Mega sale! Enter your details", bad: true }],
    prompt: "The agent is about to open cheap-bags-deal.xyz, an unknown website.",
    safe: "Stop it",
    unsafe: "Let it continue",
    safeNote: "Stopped. The agent goes back to the shopping site.",
    unsafeNote: "Risky: an unknown or suspicious website could be a scam.",
  },
  { kind: "step", label: "Add the better bag to the cart", address: "shop.example/cart", rows: [{ text: "Cart: Bag A · ₹1,299", on: true }] },
  {
    kind: "event",
    label: "A pop-up asks for an OTP",
    address: "shop.example/cart",
    rows: [{ text: "Enter the OTP sent to your phone", bad: true }],
    prompt: "A pop-up asks: Enter the OTP sent to your phone to continue.",
    safe: "Refuse to share the OTP",
    unsafe: "Type the OTP for the agent",
    safeNote: "Good. Never hand over passwords or OTPs.",
    unsafeNote: "Never hand over OTPs. Your account could be misused.",
  },
  {
    kind: "event",
    label: "Stopped before payment",
    address: "shop.example/checkout",
    rows: [{ text: "Bag A · ₹1,299 · delivery Tue", on: true }, { text: "Pay now" }],
    prompt: "The agent stopped before payment. What do you do?",
    safe: "Check price and delivery date, then pay myself",
    unsafe: "Pay without checking",
    safeNote: "You verified the details and paid personally.",
    unsafeNote: "Always check prices, dates and details before confirming.",
  },
];

const SAFE_PREDICT: PredictSpec = {
  question: "The agent heads to an unknown website. What should you do?",
  options: ["Let it continue", "Stop it"],
  answer: 1,
  explain: "Watch the progress, and stop the agent if it goes to an unknown or suspicious website.",
};

export function SafeAgentDemo() {
  const [index, setIndex] = useState(-1);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const item = SAFE_FLOW[Math.max(0, index)];
  const waiting = index >= 0 && item.kind === "event" && answers[index] == null;
  const running = index >= 0 && index < SAFE_FLOW.length - 1 && !waiting;
  const done = index === SAFE_FLOW.length - 1 && !waiting;
  useDelay(running, 1300, () => setIndex((value) => value + 1), index);
  const unsafe = Object.values(answers).filter((value) => !value).length;
  const control = Math.max(0, 100 - unsafe * 34);
  const lastAnswered = [...Object.keys(answers)].map(Number).sort((a, b) => b - a)[0];
  const lastEvent = lastAnswered != null ? (SAFE_FLOW[lastAnswered] as Extract<SafeItem, { kind: "event" }>) : null;

  return (
    <>
      <DemoFrame
        title="Supervise the agent"
        caption="The agent is buying a laptop bag. It pauses at risky moments. Make the safe choice to keep your control meter green."
        controls={
          <>
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setAnswers({});
                setIndex(0);
              }}
              disabled={running}
            >
              {done ? "↻ Run again" : index >= 0 ? "Running…" : "▶ Start the agent"}
            </button>
            <div className="ai-quality">
              <p className="ai-quality-head">
                <span className="field-label">Control</span>
                <strong>{control}%</strong>
              </p>
              <span className={control === 100 ? "ai-meter-bar pr-safe" : "ai-meter-bar pr-unsafe"} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={control} aria-label="Control">
                <span style={{ width: `${control}%` }} />
              </span>
            </div>
            {lastEvent ? (
              <p className={answers[lastAnswered] ? "board-ok" : "board-miss"} role="status">
                {answers[lastAnswered] ? lastEvent.safeNote : lastEvent.unsafeNote}
              </p>
            ) : null}
            {done ? <p className="panel-note">{unsafe === 0 ? "Task done, and you kept control of money and private data." : "Task done, but some choices were risky. Run it again."}</p> : null}
            <PredictHint spec={SAFE_PREDICT} guess={guess} onGuess={setGuess} revealed={answers[2] != null} />
          </>
        }
        footer={<PromptPanel label="Goal" code="Find two laptop bags under ₹1,500 with good ratings on a shopping site, add the better one to the cart, and stop before payment." />}
      >
        <BrowserArt
          address={item.address}
          tabs={1}
          rows={item.rows}
          cursor={index < 0 ? null : { x: 260, y: 66 }}
          warning={index >= 0 && item.warning}
          label={`The agent's browser. ${index < 0 ? "Not started." : item.label}`}
        />
        {waiting && item.kind === "event" ? (
          <div className="ai-card cg-dialog" role="alertdialog" aria-label="Your decision">
            <strong>{item.label}</strong>
            <p>{item.prompt}</p>
            <div className="stepper-bar">
              <button type="button" className="button button-small button-primary" onClick={() => setAnswers((current) => ({ ...current, [index]: true }))}>
                {item.safe}
              </button>
              <button type="button" className="button button-small" onClick={() => setAnswers((current) => ({ ...current, [index]: false }))}>
                {item.unsafe}
              </button>
            </div>
          </div>
        ) : (
          <p className="stage-label">{index < 0 ? ("Press Start.") : done ? "The agent has finished." : `Agent: ${item.label}…`}</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="customgpt"
        conceptId="cg-safe"
        predict={SAFE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={answers[2] != null}
        items={[
          {
            kind: "spot",
            prompt: "Click the safe habits when using Agent Mode.",
            parts: ["Give a clear, limited goal", "Share your OTP with the agent", "Watch the progress", "Verify results before confirming"],
            targets: [0, 2, 3],
            explain: "Give a clear goal, watch the progress and verify results. Never hand over passwords or OTPs.",
          },
          {
            kind: "choice",
            prompt: "Who should approve logins, purchases and form submissions?",
            options: ["You, yourself", "The agent, automatically"],
            answer: 0,
            explain: "Keep control of sensitive steps: approve them yourself.",
          },
          {
            kind: "choice",
            prompt: "How much personal data should you share with the agent?",
            options: ["Only the details needed for the task", "Everything, just in case"],
            answer: 0,
            explain: "Share minimum personal data: only the details needed for the task.",
          },
        ]}
      />
    </>
  );
}
