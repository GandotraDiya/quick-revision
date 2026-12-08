import { useEffect, useRef, useState, type DragEvent } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { CloudTripArt, DownloadArt, RaceArt, ScaleArt, ScenarioArt, ThinkArt, TrainArt } from "./aimodelsArt";
import {
  Bubble,
  Chips,
  More,
  PracticeDock,
  PredictHint,
  PromptPanel,
  reducedMotion,
  sampleOutput,
  Typed,
  useDelay,
  useTypewriter,
  type PredictSpec,
} from "./genaiPractice";

/* ------------------------------------------------------- 1. Open-source */

const OPEN_PREDICT: PredictSpec = {
  question: "Llama is installed on the hospital's own server. A question uses private records. Where do the records go?",
  options: ["To an outside company", "They stay inside the building", "To a public website"],
  answer: 1,
  explain: "An open-source model runs on your own computer or server, so private data does not have to be sent to an outside company.",
};

export function OpenSourceDemo() {
  const [place, setPlace] = useState<"hospital" | "college">("hospital");
  const [stage, setStage] = useState<"idle" | "moving" | "installed">("idle");
  const [asked, setAsked] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  useDelay(stage === "moving", 1000, () => setStage("installed"));
  const question = place === "hospital" ? "Summarise today's report for the patient in bed 12." : "What is my attendance in Physics?";

  return (
    <>
      <DemoFrame
        title="Download the model"
        caption="Llama's model files are public. Download them onto your own server, then ask a question that uses private records."
        controls={
          <>
            <Chips
              label="Building"
              options={[
                { value: "hospital", label: "Hospital" },
                { value: "college", label: "College" },
              ]}
              value={place}
              onChange={(value) => {
                setPlace(value as "hospital" | "college");
                setStage("idle");
                setAsked(false);
              }}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => setStage("moving")} disabled={stage !== "idle"}>
              {stage === "installed" ? "✓ Llama installed" : stage === "moving" ? "Downloading…" : "⬇ Download Llama"}
            </button>
            <button type="button" className="button ai-run" onClick={() => setAsked(true)} disabled={stage !== "installed" || asked}>
              Ask a question
            </button>
            <Readout>{asked ? "Data leaves the building: no" : stage === "installed" ? "Llama runs on your own server." : "Model files: free to download"}</Readout>
            <PredictHint spec={OPEN_PREDICT} guess={guess} onGuess={setGuess} revealed={asked} />
          </>
        }
        footer={
          <PromptPanel
            label="Example"
            code={`Model:    Llama (open-source, files publicly released)\nRuns on:  the ${place}'s own server\nRecords:  ${asked ? "stay inside the building" : "…"}`}
          />
        }
      >
        <DownloadArt place={place} stage={stage} asking={asked} />
        {asked ? (
          <div className="ai-chat">
            <Bubble who="user">{question}</Bubble>
            <Bubble who="bot" tone="is-matched">
              Answered from internal data on the {place}'s own server.
              <span className="ai-tag">✓ Nothing sent outside</span>
            </Bubble>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-open"
        predict={OPEN_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={asked}
        items={[
          {
            kind: "choice",
            prompt: "Which of these is an open-source model?",
            options: ["GPT-4", "Mistral", "Gemini"],
            answer: 1,
            explain: "Llama and Mistral are well-known open-source models.",
          },
          {
            kind: "spot",
            prompt: "Click the three features of open-source models.",
            parts: ["Free to use", "Run locally", "Only used through the company's app", "Customisable"],
            targets: [0, 1, 3],
            explain: "Open-source models are free to use, run locally and can be customised. The company's app is how you use closed-source models.",
          },
          {
            kind: "choice",
            context: "Llama is an open-source AI model. A hospital wants AI help with its patient records.",
            prompt: "What is one reason a hospital might choose Llama?",
            options: ["It has official company support", "Patient records do not have to be sent to an outside company", "It needs no setup at all"],
            answer: 1,
            explain: "It can run on the hospital's own server, so private data stays inside.",
          },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------- 2. Closed-source */

const CLOSED_PROMPTS = [
  { value: "Write a 2-line funny birthday wish for my friend Ravi", label: "Birthday wish" },
  { value: "Summarise this patient report for bed 12", label: "Patient report" },
];

const CLOSED_PREDICT: PredictSpec = {
  question: "You press Send in a closed-source app. Where does your prompt go?",
  options: ["It stays on your laptop", "To the company's servers, then the answer comes back", "To your college server"],
  answer: 1,
  explain: "Closed-source models run on the provider's servers. Your prompts are sent to the company.",
};

function closedReply(prompt: string) {
  if (/birthday/i.test(prompt)) return "Happy birthday, Ravi! Another year older, but still the first one at the cake table.";
  if (/patient|report/i.test(prompt)) return "Here is a short summary of the report you sent.";
  return sampleOutput(prompt).text;
}

export function ClosedSourceDemo() {
  const [prompt, setPrompt] = useState(CLOSED_PROMPTS[0].value);
  const [phase, setPhase] = useState<"idle" | "out" | "back" | "done">("idle");
  const [run, setRun] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  useDelay(phase === "out", 900, () => setPhase("back"));
  useDelay(phase === "back", 900, () => {
    setPhase("done");
    setRun((value) => value + 1);
  });
  const reply = closedReply(prompt);
  const typed = useTypewriter(reply, phase === "done" ? run : 0);
  const privateData = /patient|report|record|aadhaar|phone|password|bed \d/i.test(prompt);

  return (
    <>
      <DemoFrame
        title="Send a prompt to the cloud"
        caption="Pick a prompt and press Send. Watch it travel to the company's server and back."
        controls={
          <>
            <Chips
              label="Prompt"
              options={CLOSED_PROMPTS}
              value={prompt}
              onChange={(value) => {
                setPrompt(value);
                setPhase("idle");
              }}
            />
            <More label="Type your own prompt">
              <textarea
                className="ai-textarea"
                rows={2}
                value={prompt}
                aria-label="Your prompt"
                onChange={(event) => {
                  setPrompt(event.target.value);
                  setPhase("idle");
                }}
              />
            </More>
            <button type="button" className="button button-primary ai-run" onClick={() => setPhase("out")} disabled={!prompt.trim() || phase === "out" || phase === "back"}>
              ➤ Send
            </button>
            <Readout>Setup needed: none · Data: sent to the company</Readout>
            {phase === "done" && privateData ? <p className="board-miss">Careful: this private data has now left your building.</p> : null}
            <PredictHint spec={CLOSED_PREDICT} guess={guess} onGuess={setGuess} revealed={phase === "done"} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={`You:      ${prompt || "(empty)"}\nSent to:  the company's servers (GPT-4)\nSetup:    none, easy to start`} />}
      >
        <CloudTripArt phase={phase} />
        <div className="ai-chat">
          <Bubble who="user">{prompt}</Bubble>
          {phase === "done" ? (
            <Bubble who="bot">
              <Typed shown={typed.shown} typing={typed.typing} />
            </Bubble>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-closed"
        predict={CLOSED_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={phase === "done"}
        items={[
          {
            kind: "choice",
            prompt: "Which of these is a closed-source model?",
            options: ["Llama", "Claude", "Mistral"],
            answer: 1,
            explain: "GPT-4, Claude and Gemini are closed-source models.",
          },
          {
            kind: "choice",
            prompt: "Why must you be careful with private data in a closed-source tool?",
            options: ["Your prompts are sent to the company", "The model runs on your own laptop", "Anyone can change the model"],
            answer: 0,
            explain: "Closed-source models run on the provider's servers, so your prompts are sent to the company.",
          },
          {
            kind: "choice",
            prompt: "Which feature belongs to closed-source models?",
            options: ["Users can change its inner workings", "You can start immediately, with no setup", "The model files can be downloaded"],
            answer: 1,
            explain: "Closed-source models are easy to use: start through a website or app with no setup.",
          },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------- 3. Choosing open vs closed */

const NEEDS = [
  { value: "records", label: "Records must stay on our servers", reason: "Privacy: open-source can run fully inside the college, so records never leave." },
  { value: "noteam", label: "No technical team", reason: "Ease and support: closed-source is easier to start and has official support." },
  { value: "custom", label: "Need customisation", reason: "Customisation: open-source can be fine-tuned on college data." },
];

const CHOOSE_PREDICT: PredictSpec = {
  context: "A college weighs open-source against closed-source models on a scale. Each need it turns on adds weight to the side that suits it. Its main rule is that records must stay on its own servers.",
  question: 'Turn on "Records must stay on our servers" and "No technical team". Which way will the scale tip?',
  options: ["Open-source", "Closed-source", "It stays level"],
  answer: 0,
  explain: "Records staying on its own servers is the main rule, and only open-source can run fully inside the college. So privacy outweighs ease of use, and the scale tips to open-source.",
};

export function ChooseSourceDemo() {
  const [needs, setNeeds] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const open = [...(needs.has("records") ? ["privacy-1", "privacy-2"] : []), ...(needs.has("custom") ? ["custom"] : [])];
  const closed = needs.has("noteam") ? ["ease"] : [];
  const lean = open.length - closed.length;
  const verdict = lean > 0 ? "Open-source, such as Llama on the college server" : lean < 0 ? "Closed-source, such as GPT-4, Claude or Gemini" : "Level: turn on the needs that matter";
  const revealed = needs.has("records") && needs.has("noteam");

  return (
    <>
      <DemoFrame
        title="The college chatbot"
        caption="The chatbot answers questions from students' academic records. Turn on the college's needs and watch the scale."
        controls={
          <>
            <Chips
              label="The college's needs"
              multi
              options={NEEDS}
              value={needs}
              onChange={(value) => {
                setNeeds((current) => {
                  const next = new Set(current);
                  if (next.has(value)) next.delete(value);
                  else next.add(value);
                  return next;
                });
              }}
            />
            <Readout>{`Scale: ${verdict}`}</Readout>
            {revealed ? <p className="panel-note">Privacy is the main rule, so it outweighs ease of use.</p> : null}
            <PredictHint spec={CHOOSE_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={
          <PromptPanel
            label="Decision"
            code={`Needs:    ${needs.size ? NEEDS.filter((need) => needs.has(need.value)).map((need) => need.label).join(" · ") : "(none yet)"}\nTips to:  ${verdict}`}
          />
        }
      >
        <ScaleArt open={open} closed={closed} />
        {needs.size ? (
          <ul className="ai-claims">
            {NEEDS.filter((need) => needs.has(need.value)).map((need) => (
              <li key={need.value} className="ai-claim">
                <span>{need.reason}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ai-card">The scale is level. Turn on the college's needs on the right and watch which way it tips.</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-choose"
        predict={CHOOSE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "choice",
            prompt: "Records must stay on the college's servers. What outweighs ease of use?",
            options: ["Cost", "Privacy", "Speed"],
            answer: 1,
            explain: "When data privacy is the top need, where the model runs matters most.",
          },
          {
            kind: "choice",
            prompt: "Which one needs a technical team and relies on community help?",
            options: ["Open-source", "Closed-source"],
            answer: 0,
            explain: "Closed-source is easier to start and has official support. Open-source needs a technical team.",
          },
          {
            kind: "choice",
            prompt: "Open-source is usually free to use, but it needs…",
            options: ["A paid plan", "Hardware", "The provider's servers"],
            answer: 1,
            explain: "Open-source is usually free to use, though it needs hardware.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 4. Fine-tuned */

const CHATS = [
  { id: "parcel", label: "Where is my parcel?", agent: "Hi there! Sorry for the wait. Please share your order number." },
  { id: "size", label: "Wrong size sent", agent: "Hi there! So sorry about that. We will send the right size. Thank you for shopping with us!" },
  { id: "return", label: "Can I return this?", agent: "Hi there! Yes, you can return it. Thank you for shopping with us!" },
];

const SUPPORT_ANSWERS = [
  "Orders can be late for many reasons. You could contact the seller.",
  "Sorry your order is late. Please share your order number.",
  "Hi there! Sorry your order is late. Please share your order number.",
  "Hi there! So sorry your order is late. Please share your order number and we will track it. Thank you for shopping with us!",
];

const TUNE_PREDICT: PredictSpec = {
  context: "A company uses a general pre-trained chatbot. A customer asks about a late order, and the bot replies: \"Orders can be late for many reasons. You could contact the seller.\" The company's own agents always start with \"Hi there!\" and end with \"Thank you for shopping with us!\"",
  question: "You feed the company's support chats into the general model. What happens to its answer?",
  options: ["It stays exactly the same", "It starts to follow the company's style", "It forgets general English"],
  answer: 1,
  explain: "A fine-tuned model keeps its general language skills but learns the special words, style and facts of the domain.",
};

export function FineTuneDemo() {
  const [fed, setFed] = useState<string[]>([]);
  const [over, setOver] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [run, setRun] = useState(1);
  const answer = SUPPORT_ANSWERS[fed.length];
  const typed = useTypewriter(answer, run);
  const done = fed.length === CHATS.length;

  function feed(id: string) {
    if (fed.includes(id)) return;
    setFed((current) => [...current, id]);
    setRun((value) => value + 1);
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setOver(false);
    const id = event.dataTransfer.getData("text/plain");
    if (id) feed(id);
  }

  return (
    <>
      <DemoFrame
        title="Train with support chats"
        caption="Drag each customer-support chat into the model, or click it. Watch the answer change to the company's style."
        controls={
          <>
            <div className="field">
              <span className="field-label">Support chats · {CHATS.length - fed.length} left</span>
              <div className="segmented">
                {CHATS.filter((chat) => !fed.includes(chat.id)).map((chat) => (
                  <button
                    key={chat.id}
                    type="button"
                    className="am-chat-chip"
                    draggable={guess != null}
                    disabled={false}
                    onDragStart={(event) => event.dataTransfer.setData("text/plain", chat.id)}
                    onClick={() => feed(chat.id)}
                    title={`Agent: ${chat.agent}`}
                  >
                    {chat.label}
                  </button>
                ))}
                {done ? <span className="panel-note">All chats added.</span> : null}
              </div>
            </div>
            <div
              className={over ? "am-drop is-over" : "am-drop"}
              onDragOver={(event) => {
                event.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={onDrop}
            >
              Drop chats here to train the model
            </div>
            <Readout>{`Company style learned: ${fed.length} of ${CHATS.length}`}</Readout>
            <button
              type="button"
              className="button button-small ai-run"
              onClick={() => {
                setFed([]);
                setRun((value) => value + 1);
              }}
              disabled={fed.length === 0}
            >
              Reset
            </button>
            <PredictHint spec={TUNE_PREDICT} guess={guess} onGuess={setGuess} revealed={done && typed.done} />
          </>
        }
        footer={
          <PromptPanel
            label="Example"
            code={`Question:    My order is late. What should I do?\nTrained on:  ${fed.length} customer-support chat${fed.length === 1 ? "" : "s"}\nStyle:       ${done ? "the company's style" : fed.length ? "learning the company's style" : "general"}`}
          />
        }
      >
        <TrainArt fed={fed.length} total={CHATS.length} dataLabel="Support chats" />
        <div className="ai-chat">
          <Bubble who="user">My order is late. What should I do?</Bubble>
          <Bubble who="bot" tone={typed.done ? (done ? "is-matched" : "is-general") : undefined}>
            <Typed shown={typed.shown} typing={typed.typing} />
            {typed.done ? <span className="ai-tag">{done ? "✓ The company's style" : fed.length ? "Learning the style…" : "General answer"}</span> : null}
          </Bubble>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-finetuned"
        predict={TUNE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={done && typed.done}
        items={[
          {
            kind: "choice",
            prompt: "A fine-tuned model is…",
            options: ["A brand-new model trained from nothing", "A pre-trained model trained further on domain-specific data", "Any closed-source model"],
            answer: 1,
            explain: "It is a pre-trained model trained further so it becomes an expert in a narrow task or industry.",
          },
          {
            kind: "choice",
            prompt: "After fine-tuning, the model…",
            options: ["Loses its general language skills", "Keeps its general skills and learns the domain's words, style and facts"],
            answer: 1,
            explain: "It keeps its general language skills but learns the special words, style and facts of that domain.",
          },
          {
            kind: "spot",
            prompt: "Click the data you would use to fine-tune a customer-support bot.",
            parts: ["The company's past customer-support chats", "Random cooking recipes", "Football scores"],
            targets: [0],
            explain: "Fine-tuning needs domain-specific data, here the company's own support chats.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------- 5. Pre-trained vs fine-tuned */

const REPORT = "Patient presents with dyspnoea and bilateral pedal oedema.";
const SUMMARIES = {
  pre: "Patient has some breathing and swelling issues.",
  tuned: "Shortness of breath (dyspnoea) with swelling in both feet (bilateral pedal oedema).",
} as const;

const HOSPITAL_PREDICT: PredictSpec = {
  context: "A hospital wants AI to summarise doctors' reports, such as \"Patient presents with dyspnoea and bilateral pedal oedema.\" It can use a general pre-trained model, or a model fine-tuned on thousands of medical reports.",
  question: 'Which model will explain "dyspnoea" correctly?',
  options: ["Pre-trained", "Fine-tuned", "Both the same"],
  answer: 1,
  explain: "The fine-tuned model was trained on thousands of medical reports, so it handles medical language more accurately.",
};

export function HospitalDemo() {
  const [model, setModel] = useState<"pre" | "tuned">("pre");
  const [run, setRun] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [reviewed, setReviewed] = useState(false);
  const typed = useTypewriter(SUMMARIES[model], run);
  const both = seen.has("pre") && seen.has("tuned");

  useEffect(() => {
    if (typed.done) setSeen((current) => (current.has(model) ? current : new Set(current).add(model)));
  }, [typed.done, model]);

  return (
    <>
      <DemoFrame
        title="Summarise a doctor's report"
        caption="Summarise the same report with each model. Then compare how they handle the medical terms."
        controls={
          <>
            <Segmented
              label="Model"
              value={model}
              onChange={(value) => {
                setModel(value);
                setRun((current) => current + 1);
                setReviewed(false);
              }}
              options={[
                { value: "pre", label: "Pre-trained" },
                { value: "tuned", label: "Fine-tuned" },
              ]}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => setRun((value) => value + 1)} disabled={typed.typing}>
              ▶ Summarise
            </button>
            <button type="button" className={reviewed ? "button button-done ai-run" : "button ai-run"} onClick={() => setReviewed(true)} disabled={!typed.done || reviewed}>
              {reviewed ? "✓ Reviewed by a doctor" : "Doctor review"}
            </button>
            <Readout>{model === "pre" ? "Effort: none, works out of the box" : "Effort: domain data and technical work"}</Readout>
            {guess != null && !both ? <p className="panel-note">Summarise with both models to check your prediction ({seen.size} of 2).</p> : null}
            <PredictHint spec={HOSPITAL_PREDICT} guess={guess} onGuess={setGuess} revealed={both} />
          </>
        }
        footer={<PromptPanel label="Example" code={`Report:   "${REPORT}"\nModel:    ${model === "pre" ? "pre-trained (general data)" : "fine-tuned (medical reports)"}\nSummary:  ${typed.done ? SUMMARIES[model] : "…"}`} />}
      >
        <TrainArt fed={model === "tuned" ? 3 : 0} total={3} dataLabel="Medical reports" />
        <div className="ai-card">
          Report: Patient presents with <span className="am-term">dyspnoea</span> and <span className="am-term">bilateral pedal oedema</span>.
        </div>
        {run > 0 ? (
          <div className="ai-chat">
            <Bubble who="bot" tone={typed.done ? (model === "pre" ? "is-general" : "is-matched") : undefined}>
              <Typed shown={typed.shown} typing={typed.typing} />
              {typed.done ? <span className="ai-tag">{model === "pre" ? "Vague: medical terms missed" : "✓ Accurate medical summary"}</span> : null}
            </Bubble>
          </div>
        ) : null}
        {reviewed ? <p className="panel-note">Doctors must still review the summaries, whichever model is used.</p> : null}
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-pretrained-vs"
        predict={HOSPITAL_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={both}
        items={[
          {
            kind: "choice",
            prompt: "Which model works out of the box, with no extra training?",
            options: ["Pre-trained", "Fine-tuned"],
            answer: 0,
            explain: "A pre-trained model needs no extra training. Fine-tuning needs domain data and technical work.",
          },
          {
            kind: "choice",
            context: "A hospital wants AI to summarise doctors' reports, such as \"Patient presents with dyspnoea and bilateral pedal oedema.\" It can use a general pre-trained model, or a model fine-tuned on thousands of medical reports.",
            prompt: "Fine-tuning a model for the hospital needs…",
            options: ["No extra work", "Good-quality domain data and technical work"],
            answer: 1,
            explain: "Fine-tuning needs good-quality domain data and technical work.",
          },
          {
            kind: "choice",
            context: "A hospital wants AI to summarise doctors' reports, such as \"Patient presents with dyspnoea and bilateral pedal oedema.\" It can use a general pre-trained model, or a model fine-tuned on thousands of medical reports.",
            prompt: "With a fine-tuned model, do doctors still review the summaries?",
            options: ["No, never", "Yes, whichever model is used"],
            answer: 1,
            explain: "Safety: doctors must still review the summaries, whichever model is used.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------ 6. Reasoning models */

const TRAIN_PUZZLE = "A train leaves at 9:40 AM and runs for 2 h 35 min. It waits 15 min at a station, then runs 1 h 20 min more. When does it arrive?";
const THINK_STEPS = [
  "Break it into parts: run 1, the wait, run 2.",
  "Run 1: 9:40 AM + 2 h 35 min = 12:15 PM.",
  "Wait: 12:15 PM + 15 min = 12:30 PM.",
  "Run 2: 12:30 PM + 1 h 20 min = 1:50 PM.",
  "Check: 4 h 10 min in total from 9:40 AM gives 1:50 PM.",
];

const REASON_PREDICT: PredictSpec = {
  context: "A reasoning model is asked: \"A train leaves at 9:40 AM and runs for 2 h 35 min. It waits 15 min at a station, then runs 1 h 20 min more. When does it arrive?\"",
  question: "Compared with an instant answer, the reasoning model will be…",
  options: ["Faster and less careful", "Slower, but more accurate", "The same speed and accuracy"],
  answer: 1,
  explain: "Reasoning models are slower than normal chat models but more accurate for maths, logic and planning tasks.",
};

export function ReasoningDemo() {
  const [step, setStep] = useState(-1);
  const [instant, setInstant] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const thinking = step >= 0 && step < THINK_STEPS.length;
  const done = step >= THINK_STEPS.length;
  useDelay(thinking, 900, () => setStep((value) => value + 1), step);

  return (
    <>
      <DemoFrame
        title="Think step by step"
        caption="A multi-step aptitude puzzle about train timings. Compare an instant answer with a model that thinks step by step."
        controls={
          <>
            <div className="stepper-bar">
              <button type="button" className="button button-primary" onClick={() => setStep(0)} disabled={thinking}>
                {done ? "↻ Think again" : "▶ Think step by step"}
              </button>
              <button type="button" className="button" onClick={() => setInstant(true)} disabled={instant}>
                ⚡ Answer instantly
              </button>
            </div>
            <Readout>{done ? "Reasoning: 1:50 PM, every step checked" : thinking ? `Step ${step + 1} of ${THINK_STEPS.length}…` : "Reasoning: not started"}</Readout>
            {instant ? <p className="board-miss">Instant answer: 1:35 PM. It skipped the 15-minute wait.</p> : null}
            <PredictHint spec={REASON_PREDICT} guess={guess} onGuess={setGuess} revealed={done} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={TRAIN_PUZZLE} />}
      >
        <ThinkArt step={step} total={THINK_STEPS.length} done={done} />
        {step >= 0 ? (
          <ul className="ai-claims">
            {THINK_STEPS.slice(0, Math.min(step + 1, THINK_STEPS.length)).map((text, index) => (
              <li key={text} className={`ai-claim ${index < step ? "is-ok" : "is-checking"}`}>
                <span>
                  {index < step ? "✓ " : ""}
                  {text}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ai-card">{TRAIN_PUZZLE}</p>
        )}
        {done ? <p className="ai-stamp">Answer: the train arrives at 1:50 PM.</p> : null}
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-reasoning"
        predict={REASON_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={done}
        items={[
          {
            kind: "choice",
            prompt: "Which model category is best suited for complex, multi-step problems?",
            options: ["Standard chat models", "Reasoning models", "Image models"],
            answer: 1,
            explain: "Reasoning models think step by step before answering.",
          },
          {
            kind: "spot",
            prompt: "Click what a reasoning model does before it answers.",
            parts: ["Breaks the problem into smaller parts", "Replies in one go without checking", "Works through each part", "Checks its logic"],
            targets: [0, 2, 3],
            explain: "It breaks the problem into smaller parts, works through each part and checks its logic.",
          },
          {
            kind: "choice",
            prompt: "Reasoning models are more accurate for…",
            options: ["Maths, logic and planning tasks", "Nothing; they are only slower"],
            answer: 0,
            explain: "They are slower than normal chat models but more accurate for maths, logic and planning tasks.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------- 7. Reasoning vs standard race */

const RACE_TASKS = {
  birthday: {
    label: "Birthday message",
    prompt: "Write a 2-line funny birthday wish for my friend Ravi",
    stdTime: 700,
    rsnTime: 2400,
    std: { text: "Happy birthday, Ravi! Another year older, but still the first one at the cake table.", ok: true },
    rsn: { text: "Happy birthday, Ravi! May your cake be big and your exams be easy.", ok: true },
  },
  puzzle: {
    label: "Seating puzzle",
    prompt:
      "Five friends A, B, C, D and E sit in a row. D is at the left end. A is not at either end, and E sits just right of A. B sits just right of C. C is not next to D. Who sits in the middle?",
    stdTime: 700,
    rsnTime: 3200,
    std: { text: "A sits in the middle.", ok: false },
    rsn: { text: "E sits in the middle. Order: D, A, E, C, B. Every condition checked.", ok: true },
  },
} as const;

type RaceKey = keyof typeof RACE_TASKS;

const RACE_PREDICT: PredictSpec = {
  context: "A standard (fast) model and a reasoning (slower) model both get this puzzle: \"Five friends A, B, C, D and E sit in a row. D is at the left end. A is not at either end, and E sits just right of A. B sits just right of C. C is not next to D. Who sits in the middle?\"",
  question: "On the seating puzzle, which model gets the right answer?",
  options: ["Standard (fast)", "Reasoning (slower)", "Both of them"],
  answer: 1,
  explain: "The model must test each condition step by step, which reasoning models do more reliably.",
};

export function RaceDemo() {
  const [task, setTask] = useState<RaceKey>("birthday");
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const origin = useRef(0);
  const t = RACE_TASKS[task];

  useEffect(() => {
    if (!running) return;
    if (reducedMotion()) {
      setElapsed(t.rsnTime);
      setRunning(false);
      setFinished((current) => new Set(current).add(task));
      return;
    }
    origin.current = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now() - origin.current;
      setElapsed(Math.min(now, t.rsnTime));
      if (now >= t.rsnTime) {
        setRunning(false);
        setFinished((current) => new Set(current).add(task));
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [running, t.rsnTime, task]);

  const stdP = Math.min(1, elapsed / t.stdTime);
  const rsnP = Math.min(1, elapsed / t.rsnTime);
  const stdDone = stdP >= 1;
  const rsnDone = rsnP >= 1;
  const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

  return (
    <>
      <DemoFrame
        title="Race: standard vs reasoning"
        caption="Pick a task and start the race. Compare the time and whether each answer is right."
        controls={
          <>
            <Segmented
              label="Task"
              value={task}
              onChange={(value) => {
                setTask(value);
                setElapsed(0);
                setRunning(false);
              }}
              options={(Object.keys(RACE_TASKS) as RaceKey[]).map((value) => ({ value, label: RACE_TASKS[value].label }))}
            />
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setElapsed(0);
                setRunning(true);
              }}
              disabled={running}
            >
              {elapsed > 0 && !running ? "↻ Race again" : "▶ Start the race"}
            </button>
            <dl className="measures">
              <div>
                <dt>Standard</dt>
                <dd>{secs(Math.min(elapsed, t.stdTime))}</dd>
              </div>
              <div>
                <dt>Reasoning</dt>
                <dd>{secs(Math.min(elapsed, t.rsnTime))}</dd>
              </div>
            </dl>
            <PredictHint spec={RACE_PREDICT} guess={guess} onGuess={setGuess} revealed={finished.has("puzzle")} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={t.prompt} />}
      >
        <RaceArt std={stdP} rsn={rsnP} stdMark={stdDone ? (t.std.ok ? "ok" : "bad") : null} rsnMark={rsnDone ? (t.rsn.ok ? "ok" : "bad") : null} />
        <div className="ai-machines">
          <section className="ai-machine">
            <p className="versus-title">Standard · {stdDone ? secs(t.stdTime) : "…"}</p>
            {stdDone ? (
              <>
                <p className="ai-doc">{t.std.text}</p>
                <span className={t.std.ok ? "ai-tag is-ok" : "ai-tag is-bad"}>{t.std.ok ? "✓ Correct and fast" : "✕ Wrong"}</span>
              </>
            ) : (
              <span className="stage-label">{running ? "Answering…" : "Waiting"}</span>
            )}
          </section>
          <section className="ai-machine">
            <p className="versus-title">Reasoning · {rsnDone ? secs(t.rsnTime) : "…"}</p>
            {rsnDone ? (
              <>
                <p className="ai-doc">{t.rsn.text}</p>
                <span className={t.rsn.ok ? "ai-tag is-ok" : "ai-tag is-bad"}>{task === "birthday" ? "✓ Correct, but slower" : "✓ Correct"}</span>
              </>
            ) : (
              <span className="stage-label">{running ? "Thinking step by step…" : "Waiting"}</span>
            )}
          </section>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-reasoning-vs"
        predict={RACE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={finished.has("puzzle")}
        items={[
          {
            kind: "choice",
            prompt: "A 2-line birthday wish for Ravi: which model should you use?",
            options: ["Standard model", "Reasoning model"],
            answer: 0,
            explain: "It is a simple task, so a fast reply is perfect.",
          },
          {
            kind: "choice",
            prompt: "Using a reasoning model for a simple task…",
            options: ["Wastes time without improving the answer much", "Always gives a much better answer"],
            answer: 0,
            explain: "Cost of effort: a reasoning model on a simple task wastes time without improving the answer much.",
          },
          {
            kind: "choice",
            prompt: "Standard chat models answer quickly by…",
            options: ["Predicting a good reply in one go", "Checking every step first"],
            answer: 0,
            explain: "Standard models predict a good reply in one go. Reasoning models think step by step.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------ 8. Matching types to needs */

type Pick = { source: string | null; training: string | null; thinking: string | null };
const ANY = "Either";

const SCENARIOS = [
  {
    label: "Law firm",
    text: "(a) A law firm wants to summarise confidential client files.",
    expect: { source: "Open-source", training: "Fine-tuned", thinking: ANY },
    best: "Open-source, fine-tuned",
    reason: "Privacy and legal accuracy",
    tradeoff: "The firm needs IT staff to set it up.",
    why: {
      source: "An open-source model runs on the firm's own computers, so confidential files never leave the office.",
      training: "Fine-tuning on legal documents makes the summaries accurate in legal language.",
      thinking: "The need is privacy and legal accuracy, not a thinking style, so either works.",
    },
  },
  {
    label: "Probability",
    text: "(b) A student wants help with a multi-step probability problem.",
    expect: { source: ANY, training: ANY, thinking: "Reasoning" },
    best: "Reasoning model",
    reason: "Multi-step accuracy",
    tradeoff: "It takes a little longer to answer.",
    why: {
      source: "The need is multi-step accuracy, not privacy or setup, so either source works.",
      training: "No special training data is needed for a probability problem, so either works.",
      thinking: "A reasoning model works step by step and checks each step, which a multi-step problem needs.",
    },
  },
  {
    label: "Startup",
    text: "(c) A small startup wants a customer-support bot in the style of its own FAQ, with no technical team.",
    expect: { source: "Closed-source", training: "Pre-trained", thinking: ANY },
    best: "Closed-source, pre-trained",
    reason: "Easy, no setup",
    tradeoff: "Less control, and data goes to the provider, so avoid sharing sensitive customer data.",
    why: {
      source: "A closed-source tool is ready to use, so the startup needs no technical team to set it up.",
      training: "A pre-trained model works as it is; fine-tuning needs technical staff the startup does not have.",
      thinking: "Support replies are simple, so the thinking style is not the main need: either works.",
    },
  },
];

const ROWS: { key: keyof Pick; label: string; options: string[] }[] = [
  { key: "source", label: "Source", options: ["Open-source", "Closed-source", ANY] },
  { key: "training", label: "Training", options: ["Pre-trained", "Fine-tuned", ANY] },
  { key: "thinking", label: "Thinking", options: ["Reasoning", "Standard", ANY] },
];

const MATCH_PREDICT: PredictSpec = {
  context: "A law firm wants to use AI to summarise confidential client files.",
  question: "What is the law firm's main need?",
  options: ["Speed", "Privacy", "No setup"],
  answer: 1,
  explain: "Confidential client files must never leave the office, so privacy comes first.",
};

export function MatchNeedsDemo() {
  const [active, setActive] = useState(0);
  const [picks, setPicks] = useState<Pick[]>(() => SCENARIOS.map(() => ({ source: null, training: null, thinking: null })));
  const [checked, setChecked] = useState<boolean[]>(() => SCENARIOS.map(() => false));
  const [guess, setGuess] = useState<number | null>(null);
  const scenario = SCENARIOS[active];
  const pick = picks[active];
  const rowOk = (index: number, key: keyof Pick) => picks[index][key] === SCENARIOS[index].expect[key];
  const allOk = (index: number) => ROWS.every((row) => rowOk(index, row.key));
  const marks = SCENARIOS.map((_, index) => (checked[index] ? (allOk(index) ? "ok" : "bad") : null)) as ("ok" | "bad" | null)[];
  const ready = ROWS.every((row) => pick[row.key] != null);

  return (
    <>
      <DemoFrame
        title="Match the model to the need"
        caption="For each scenario, pick the source, the training and the thinking style. Then check against the answer key."
        controls={
          <>
            <Segmented
              label="Scenario"
              value={String(active)}
              onChange={(value) => setActive(Number(value))}
              options={SCENARIOS.map((item, index) => ({ value: String(index), label: item.label }))}
            />
            {ROWS.map((row) => (
              <Chips
                key={row.key}
                label={row.label}
                options={row.options.map((option) => ({ value: option, label: option }))}
                value={pick[row.key]}
                onChange={(value) => {
                  if (checked[active]) return; // one attempt: a checked scenario stays locked
                  setPicks((current) => current.map((item, index) => (index === active ? { ...item, [row.key]: value } : item)));
                }}
              />
            ))}
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => setChecked((current) => current.map((item, index) => (index === active ? true : item)))}
              disabled={!ready || checked[active]}
            >
              {checked[active] ? "✓ Checked (one attempt)" : "✓ Check"}
            </button>
            <PredictHint spec={MATCH_PREDICT} guess={guess} onGuess={setGuess} revealed={checked[0]} />
          </>
        }
        footer={
          <PromptPanel
            label="Need → model type"
            code={`Scenario:   ${scenario.text}\nYour pick:  ${ROWS.map((row) => pick[row.key] ?? "?").join(" · ")}\nAnswer key: ${checked[active] ? `${scenario.best} (${scenario.reason})` : "check to see"}`}
          />
        }
      >
        <p className="ai-card">{scenario.text}</p>
        <ScenarioArt active={active} marks={marks} />
        {checked[active] ? (
          <div className="ai-card am-picks" role="status">
            {ROWS.map((row) => (
              <p key={row.key} className="am-check-row">
                <b>{row.label}</b>
                <span className={rowOk(active, row.key) ? "is-ok" : "is-bad"}>
                  {rowOk(active, row.key) ? "✓" : "✕"} {pick[row.key]}
                </span>
                {rowOk(active, row.key) ? null : <span>Answer: {scenario.expect[row.key]}</span>}
                <small className="am-why">Why: {scenario.why[row.key]}</small>
              </p>
            ))}
            <p className="am-check-row">
              <b>Best choice</b>
              <span>
                {scenario.best} · {scenario.reason}
              </span>
            </p>
            <p className="am-check-row">
              <b>Trade-off</b>
              <span>{scenario.tradeoff}</span>
            </p>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="aimodels"
        conceptId="am-match"
        predict={MATCH_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={checked[0]}
        items={[
          {
            kind: "match",
            prompt: "Match each scenario to its best choice.",
            options: [
              { id: "reason", label: "Reasoning model" },
              { id: "closed", label: "Closed-source, pre-trained" },
              { id: "open", label: "Open-source, fine-tuned" },
            ],
            slots: [
              { id: "law", prompt: "(a) Law firm, confidential files", answerId: "open" },
              { id: "prob", prompt: "(b) Multi-step probability problem", answerId: "reason" },
              { id: "startup", prompt: "(c) Startup, no technical team", answerId: "closed" },
            ],
            explain: "Law firm: open-source, fine-tuned. Probability: reasoning. Startup: closed-source, pre-trained.",
          },
          {
            kind: "choice",
            context: "A student wants help with a multi-step probability problem, so a reasoning model is used.",
            prompt: "What is the trade-off of a reasoning model for the probability problem?",
            options: ["It takes a little longer to answer", "Its data goes to the provider", "It needs IT staff"],
            answer: 0,
            explain: "A reasoning model is more reliable here, but it takes a little longer to answer.",
          },
          {
            kind: "choice",
            prompt: 'Why is there no single "best" model?',
            options: ["The right type depends on the need in each situation", "All models are the same", "The newest model is always best"],
            answer: 0,
            explain: "The best choice depends on privacy, the type of task and the skills available.",
          },
        ]}
      />
    </>
  );
}
