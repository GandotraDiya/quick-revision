import { useEffect, useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { DragCheck } from "../components/DragCheck";
import { DeepArt, DepthArt, DesktopArt, PlanArt, ScreenArt, SearchArt, SourcesArt, VoiceArt, type DeskWindow } from "./productivityArt";
import { Bubble, Chips, PracticeDock, PredictHint, PromptPanel, reducedMotion, Typed, useDelay, useTypewriter, type PredictSpec } from "./genaiPractice";

/* ------------------------------------------------------------ 1. Citations */

const NEWS = [
  { text: "India won the second T20 match by 6 wickets.", cite: 1 },
  { text: "The next match is on Sunday in Chennai.", cite: 2 },
  { text: "The captain will retire after this series.", cite: null },
];
const NEWS_SOURCES: Record<number, { site: string; title: string }> = {
  1: { site: "sportsnews.example", title: "Match report: second T20" },
  2: { site: "cricketboard.example", title: "Fixtures and venues" },
};

const CITE_PREDICT: PredictSpec = {
  question: "One claim in the answer has no citation. Can you verify it?",
  options: ["Yes, the AI is always right", "No, there is no source to open", "Yes, by asking the same question again"],
  answer: 1,
  explain: "Citations show which websites the answer came from. Without one, you cannot check the claim, so do not trust it yet.",
};

export function CitationsDemo() {
  const [phase, setPhase] = useState<"idle" | "searching" | "answered">("answered");
  const [open, setOpen] = useState<number | null>(null);
  const [flag, setFlag] = useState<number | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  useDelay(phase === "searching", 1100, () => setPhase("answered"));
  const flaggedRight = flag != null && NEWS[flag].cite == null;

  return (
    <>
      <DemoFrame
        title="Check the citations"
        caption="Ask for today's cricket news. Open the numbered citations, then click the claim you cannot verify. Sample news only."
        controls={
          <>
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setPhase("searching");
                setOpen(null);
                setFlag(null);
              }}
              disabled={phase === "searching"}
            >
              {phase === "answered" ? "↻ Ask again" : phase === "searching" ? "Searching the web…" : "⌕ Ask"}
            </button>
            <Readout>{phase === "answered" ? "Click a number to open its source." : "The tool will search live web pages."}</Readout>
            {flag != null ? (
              <p className={flaggedRight ? "board-ok" : "board-miss"} role="status">
                {flaggedRight ? "Right: no citation, so it cannot be verified." : "That claim has a citation you can open. Try another."}
              </p>
            ) : null}
            <PredictHint spec={CITE_PREDICT} guess={guess} onGuess={setGuess} revealed={flaggedRight} />
          </>
        }
        footer={
          <PromptPanel
            label="Prompt"
            code={`Prompt:   Today's top cricket news\nSources:  ${phase === "answered" ? "[1] sportsnews.example · [2] cricketboard.example" : "…"}`}
          />
        }
      >
        <SearchArt phase={phase} />
        {phase === "answered" ? (
          <>
            <div className="ai-chat">
              <Bubble who="bot">
                <ul className="ai-claims">
                  {NEWS.map((line, index) => (
                    <li key={line.text} className={`ai-claim${flag === index ? (flaggedRight ? " is-bad" : " is-checking") : ""}`}>
                      <span>
                        <button type="button" className="pr-claim" onClick={() => setFlag(index)} aria-label={`Flag: ${line.text}`}>
                          {line.text}
                        </button>{" "}
                        {line.cite ? (
                          <button type="button" className="pr-cite" aria-pressed={open === line.cite} onClick={() => setOpen(line.cite)}>
                            [{line.cite}]
                          </button>
                        ) : (
                          <small>(no citation)</small>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </Bubble>
            </div>
            {open ? (
              <div className="ai-card pr-source" role="status">
                <small>
                  [{open}] {NEWS_SOURCES[open].site}
                </small>
                <strong>{NEWS_SOURCES[open].title}</strong>
              </div>
            ) : null}
          </>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-search"
        predict={CITE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={flaggedRight}
        items={[
          {
            kind: "choice",
            prompt: "Citations in a search-enabled tool show…",
            options: ["Which websites the answer came from", "How many people asked the question", "How fast the tool is"],
            answer: 0,
            explain: "Search-enabled tools look up live information, and citations show which websites the answer came from.",
          },
          {
            kind: "choice",
            prompt: "Citations matter most for…",
            options: ["Real-time topics like trending news, local recommendations or stock updates", "A poem about the monsoon"],
            answer: 0,
            explain: "Real-time topics change quickly, so you need to check the source.",
          },
          {
            kind: "choice",
            prompt: "How do citations make an answer safer to use?",
            options: ["They reduce the risk of trusting a hallucinated answer", "They make the tool think faster"],
            answer: 0,
            explain: "You can open the source and confirm the claim before you trust it.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 2. Deep research */

const EV_PROMPT = "Prepare a report on the growth of electric two-wheelers in India over the last five years";
const TOTAL_SOURCES = 18;
const SECTIONS = ["1. Introduction", "2. Growth year by year", "3. Reasons for growth", "4. Challenges", `5. Sources (${TOTAL_SOURCES})`];

const DEEP_PREDICT: PredictSpec = {
  question: "Compared with a quick search answer, how long will deep research take?",
  options: ["About a second", "Several minutes", "A whole week"],
  answer: 1,
  explain: "Deep research spends more time, often several minutes, searching and reading many sources.",
};

export function DeepResearchDemo() {
  const [read, setRead] = useState(0);
  const [running, setRunning] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const done = read >= TOTAL_SOURCES && !running;

  useEffect(() => {
    if (!running) return;
    if (reducedMotion()) {
      setRead(TOTAL_SOURCES);
      setRunning(false);
      return;
    }
    const id = window.setInterval(() => {
      setRead((value) => {
        if (value + 1 >= TOTAL_SOURCES) {
          window.clearInterval(id);
          setRunning(false);
          return TOTAL_SOURCES;
        }
        return value + 1;
      });
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const stage = done ? "Report ready" : !running ? "Not started" : read < 6 ? "Searching sources…" : read < 15 ? "Reading pages…" : "Combining findings…";
  const minutes = Math.round((read / TOTAL_SOURCES) * 5);

  return (
    <>
      <DemoFrame
        title="Run a deep research task"
        caption="Start the electric two-wheeler report and watch the tool search, read and combine many sources."
        controls={
          <>
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setRead(0);
                setRunning(true);
              }}
              disabled={running}
            >
              {done ? "↻ Run again" : "▶ Start deep research"}
            </button>
            <dl className="measures">
              <div>
                <dt>Stage</dt>
                <dd>{stage}</dd>
              </div>
              <div>
                <dt>Sources read</dt>
                <dd>
                  {read} of {TOTAL_SOURCES}
                </dd>
              </div>
              <div>
                <dt>Time (simulated)</dt>
                <dd>{minutes} min</dd>
              </div>
            </dl>
            <PredictHint spec={DEEP_PREDICT} guess={guess} onGuess={setGuess} revealed={done} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={EV_PROMPT} />}
      >
        <DeepArt read={read} total={TOTAL_SOURCES} done={done} />
        {done ? (
          <ul className="ai-claims">
            {SECTIONS.map((section) => (
              <li key={section} className="ai-claim is-ok">
                <span>{section}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ai-card">{EV_PROMPT}</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-deep"
        predict={DEEP_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={done}
        items={[
          {
            kind: "choice",
            prompt: "Deep research is used for…",
            options: ["Big questions that need many sources", "Quick one-line answers"],
            answer: 0,
            explain: "It is used for big questions that need many sources, not quick one-line answers.",
          },
          {
            kind: "spot",
            prompt: "Click what deep research does.",
            parts: ["Searches many sources", "Reads them", "Gives a one-word answer", "Combines the findings into a structured report with citations"],
            targets: [0, 1, 3],
            explain: "It searches many sources, reads them and combines the findings into a detailed report with citations.",
          },
          {
            kind: "choice",
            prompt: "Which prompt needs deep research?",
            options: ["Prepare a report on the growth of electric two-wheelers in India over the last five years", "What is the time now?"],
            answer: 0,
            explain: "A multi-section report needs many sources, so it suits deep research.",
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------- 3. Search vs deep research */

const TASKS = {
  weather: {
    label: "Weather in Hyderabad",
    prompt: "What is today's weather in Hyderabad?",
    best: "search",
    reason: "It needs one current fact, and a quick cited answer is enough.",
  },
  water: {
    label: "Water-scarcity project",
    prompt: "Prepare a report on water scarcity in Indian cities: causes, affected cities, government steps and solutions",
    best: "deep",
    reason: "It needs many sources and a structured report.",
  },
} as const;

type TaskKey = keyof typeof TASKS;
type Mode = "search" | "deep";

const VS_PREDICT: PredictSpec = {
  question: "For today's weather in Hyderabad, which is enough?",
  options: ["A search answer", "Deep research"],
  answer: 0,
  explain: "Search suits quick, current facts. Deep research suits projects, reports and comparisons.",
};

export function SearchVsDeepDemo() {
  const [task, setTask] = useState<TaskKey>("weather");
  const [mode, setMode] = useState<Mode | null>("search");
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<Partial<Record<TaskKey, Mode>>>({});
  const [guess, setGuess] = useState<number | null>(null);
  useDelay(running, mode === "deep" ? 2600 : 900, () => {
    setRunning(false);
    if (mode) setResults((current) => ({ ...current, [task]: mode }));
  });
  const t = TASKS[task];
  const result = results[task];
  const right = result === t.best;

  return (
    <>
      <DemoFrame
        title="Pick the right depth"
        caption="Choose a task, pick Search or Deep research, and run it. Compare the time and the length of the output."
        controls={
          <>
            <Segmented
              label="Task"
              value={task}
              onChange={(value) => {
                setTask(value);
                setMode("search");
              }}
              options={(Object.keys(TASKS) as TaskKey[]).map((value) => ({ value, label: TASKS[value].label }))}
            />
            <Chips
              label="Use"
              options={[
                { value: "search", label: "Search" },
                { value: "deep", label: "Deep research" },
              ]}
              value={mode}
              onChange={(value) => setMode(value as Mode)}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => setRunning(true)} disabled={!mode || running}>
              {running ? "Working…" : "▶ Run"}
            </button>
            {result ? (
              <p className={right ? "board-ok" : "board-miss"} role="status">
                {right ? `Good choice. ${t.reason}` : `Not the best choice. ${t.reason}`}
              </p>
            ) : null}
            <PredictHint spec={VS_PREDICT} guess={guess} onGuess={setGuess} revealed={results.weather != null} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={`${t.prompt}\n\n# ${result ? (result === "search" ? "search: seconds, short, few sources" : "deep research: minutes, detailed report, many sources") : "pick a mode and run"}`} />}
      >
        <DepthArt active={running ? mode : result ?? null} />
        {running ? (
          <p className="stage-label">{mode === "deep" ? "Reading many sources… (several minutes)" : "Searching… (a few seconds)"}</p>
        ) : result ? (
          <div className="ai-card" role="status">
            <p className="sentence-kicker">{result === "search" ? "Search answer · about 3 s · 2 sources" : "Deep research · about 5 min · many sources"}</p>
            {result === "search" ? (
              <p>A short answer in one or two lines, with citations [1] [2].</p>
            ) : (
              <p>A detailed report: Causes · Affected cities · Government steps · Solutions · Sources.</p>
            )}
          </div>
        ) : (
          <p className="ai-card">{t.prompt}</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-vs"
        predict={VS_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={results.weather != null}
        items={[
          {
            kind: "choice",
            prompt: "A search answer usually comes in…",
            options: ["Seconds", "Several minutes"],
            answer: 0,
            explain: "Search answers come in seconds; deep research can take several minutes.",
          },
          {
            kind: "choice",
            prompt: "A project on water scarcity in Indian cities needs…",
            options: ["A search answer", "Deep research"],
            answer: 1,
            explain: "It needs many sources and a structured report.",
          },
          {
            kind: "choice",
            prompt: "What rule is common to both a search answer and deep research?",
            options: ["Open the citations to verify key facts", "Never check the sources"],
            answer: 0,
            explain: "In both cases, open the citations to verify key facts.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------ 4. Perplexity */

const PX_PROMPT = "What is the greenhouse effect? Explain simply for a first-year student, with sources.";
const PX_ANSWER = "Some gases in the air trap the Sun's heat and keep the Earth warm [1]. This is the greenhouse effect [2]. Too much of these gases makes the Earth heat up more [3].";
const FOLLOW_UPS = {
  simple: { label: "Explain simply", text: "Think of a blanket: the gases act like a blanket around the Earth and keep the heat in [2]." },
  examples: {
    label: "Give two examples",
    text: "Carbon dioxide, mainly from burning coal for electricity and fuel in vehicles [1]. Methane, mainly from rice fields and cattle [1].",
  },
} as const;
const PX_SOURCES = [
  { name: "Government environment site", reliable: true },
  { name: "Science textbook chapter", reliable: true },
  { name: "Random blog post", reliable: false },
];

const PX_PREDICT: PredictSpec = {
  context: "A student asks Perplexity: \"What is the greenhouse effect?\" The answer cites three sources: a government environment site, a science textbook chapter and a random blog post.",
  question: "Which kind of source should the student trust most?",
  options: ["A random blog", "A government site or textbook", "They are all the same"],
  answer: 1,
  explain: "Source checking: a government site or textbook is better than a random blog.",
};

export function PerplexityDemo() {
  const [run, setRun] = useState(1);
  const [follow, setFollow] = useState<keyof typeof FOLLOW_UPS | null>(null);
  const [verdicts, setVerdicts] = useState<(string | null)[]>([null, null, null]);
  const [checked, setChecked] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const typed = useTypewriter(PX_ANSWER, run);
  const marks = checked ? PX_SOURCES.map((source, index) => (verdicts[index] === "reliable") === source.reliable) : [null, null, null];

  return (
    <>
      <DemoFrame
        title="Study with cited answers"
        caption="Ask about the greenhouse effect, try a follow-up, then judge each source. Sample text for practice."
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setRun((value) => value + 1)} disabled={typed.typing}>
              {run ? "↻ Ask again" : "⌕ Ask"}
            </button>
            <Chips
              label="Follow-up"
              options={Object.entries(FOLLOW_UPS).map(([value, item]) => ({ value, label: item.label }))}
              value={follow}
              onChange={(value) => typed.done && setFollow(value as keyof typeof FOLLOW_UPS)}
            />
            {PX_SOURCES.map((source, index) => (
              <Chips
                key={source.name}
                label={`[${index + 1}] ${source.name}`}
                options={[
                  { value: "reliable", label: "Reliable" },
                  { value: "less", label: "Less reliable" },
                ]}
                value={verdicts[index]}
                onChange={(value) => {
                  setChecked(false);
                  setVerdicts((current) => current.map((item, itemIndex) => (itemIndex === index ? value : item)));
                }}
              />
            ))}
            <button type="button" className="button ai-run" onClick={() => setChecked(true)} disabled={verdicts.some((verdict) => verdict == null)}>
              ✓ Check sources
            </button>
            <PredictHint spec={PX_PREDICT} guess={guess} onGuess={setGuess} revealed={checked} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={`${PX_PROMPT}${follow ? `\nFollow-up: ${FOLLOW_UPS[follow].label}` : ""}`} />}
      >
        <SourcesArt marks={marks} />
        <div className="ai-chat">
          <Bubble who="user">{PX_PROMPT}</Bubble>
          {run > 0 ? (
            <Bubble who="bot">
              <Typed shown={typed.shown} typing={typed.typing} />
            </Bubble>
          ) : null}
          {follow && typed.done ? (
            <>
              <Bubble who="user">{FOLLOW_UPS[follow].label}</Bubble>
              <Bubble who="bot">{FOLLOW_UPS[follow].text}</Bubble>
            </>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-perplexity"
        predict={PX_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={checked}
        items={[
          {
            kind: "spot",
            prompt: "Click the three features that make Perplexity suited to study.",
            parts: ["Real-time search", "Citations with every answer", "Uses only old training data", "Follow-up questions"],
            targets: [0, 1, 3],
            explain: "Real-time search, citations with every answer and follow-up questions. It does not rely only on old training data.",
          },
          {
            kind: "choice",
            prompt: "A follow-up question lets the student…",
            options: ["Dig deeper step by step without starting over", "Delete the first answer"],
            answer: 0,
            explain: 'The student can ask "explain this simply" or "give an example" without starting over.',
          },
          {
            kind: "choice",
            prompt: "Before writing notes, the student should…",
            options: ["Open the cited links to confirm the facts", "Copy the answer without checking"],
            answer: 0,
            explain: "The student opens two of the cited links to confirm the facts before writing notes.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------- 5. Screen sharing: Riya */

type Share = "none" | "all" | "form" | "resume";

const RESUME_TIPS = ["Add numbers to your project results.", "Move Skills above Hobbies.", "Replace 'helped with' by 'built'."];

const SCREEN_PREDICT: PredictSpec = {
  context: "Riya is filling in an online form in her browser and asks an AI tool for help by sharing her screen. She can share her whole screen or just one window.",
  question: "Riya shares only the form window. What can the AI see?",
  options: ["Everything on her computer", "Only the form window", "Nothing at all"],
  answer: 1,
  explain: "She shares only the browser window with the form, so the AI sees that window and nothing else.",
};

export function ScreenShareDemo() {
  const [shared, setShared] = useState<Share>("none");
  const [seen, setSeen] = useState<Set<Share>>(new Set());
  const [stopped, setStopped] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);

  function share(value: Share) {
    setShared(value);
    setStopped(false);
    setSeen((current) => new Set(current).add(value));
  }

  return (
    <>
      <DemoFrame
        title="Riya's internship form"
        caption="Choose what to share. The AI can only help with what it sees."
        controls={
          <>
            <Chips
              label="Share"
              options={[
                { value: "form", label: "Form window" },
                { value: "resume", label: "Resume window" },
                { value: "all", label: "Entire screen" },
              ]}
              value={shared === "none" ? null : shared}
              onChange={(value) => share(value as Share)}
            />
            <button
              type="button"
              className="button ai-run"
              onClick={() => {
                setShared("none");
                setStopped(true);
              }}
              disabled={shared === "none"}
            >
              ■ Stop sharing
            </button>
            <Readout>{`Checked: form ${seen.has("form") ? "✓" : "–"} · resume ${seen.has("resume") ? "✓" : "–"} · stopped ${stopped ? "✓" : "–"}`}</Readout>
            <PredictHint spec={SCREEN_PREDICT} guess={guess} onGuess={setGuess} revealed={seen.has("form")} />
          </>
        }
        footer={
          <PromptPanel
            label="Prompt"
            code={
              shared === "resume"
                ? "Look at my resume on screen. Suggest three improvements to make it stronger for a data-analyst internship."
                : "What should I enter in the 'Expected outcomes' field?"
            }
          />
        }
      >
        <ScreenArt shared={shared} issues={shared === "form" || shared === "all"} />
        <div className="ai-chat">
          {shared === "form" ? (
            <Bubble who="bot">
              <ul className="ai-claims">
                <li className="ai-claim pr-flag">
                  <span>Missing required field: Expected outcomes *</span>
                </li>
                <li className="ai-claim pr-flag">
                  <span>Wrong date format in Start date.</span>
                </li>
                <li className="ai-claim">
                  <span>For "Expected outcomes", the hint asks what you hope to learn, so list two or three skills.</span>
                </li>
              </ul>
            </Bubble>
          ) : shared === "resume" ? (
            <Bubble who="bot" tone="is-matched">
              {RESUME_TIPS.join(" ")}
              <span className="ai-tag">Three improvements</span>
            </Bubble>
          ) : shared === "all" ? (
            <p className="board-miss">You are sharing the whole screen. Share only the window you need.</p>
          ) : stopped ? (
            <p className="board-ok">Sharing stopped. Private details stay hidden.</p>
          ) : (
            <p className="stage-label">{"Nothing is shared yet."}</p>
          )}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-screen"
        predict={SCREEN_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={seen.has("form")}
        items={[
          {
            kind: "choice",
            prompt: "Why does screen sharing save time?",
            options: ["You show the problem instead of describing it", "The AI submits the form for you"],
            answer: 0,
            explain: "The user shows the problem instead of describing it, which saves time and avoids confusion.",
          },
          {
            kind: "choice",
            context: "Riya is filling in an online form in her browser and asks an AI tool for help by sharing her screen. She can share her whole screen or just one window.",
            prompt: "Which mistakes can the AI point out on Riya's form?",
            options: ["A missing required field and a wrong date format", "The colour of her browser"],
            answer: 0,
            explain: "The AI points out mistakes such as a missing required field or a wrong date format.",
          },
          {
            kind: "choice",
            prompt: "Name one more practical task screen sharing helps with.",
            options: ["Improving a presentation or debugging an error message", "Making a phone call"],
            answer: 0,
            explain: "Another task: live help to improve a presentation, or to debug an error message on screen.",
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------- 6. Screen-sharing precautions */

const STEPS: { value: DeskWindow | "one"; label: string }[] = [
  { value: "bank", label: "Close banking app" },
  { value: "chat", label: "Close chat with OTP" },
  { value: "email", label: "Close email" },
  { value: "one", label: "Share one window" },
];

const SAFE_PREDICT: PredictSpec = {
  question: "You want help with one slide. What should you share?",
  options: ["The banking app", "Only the presentation window", "The whole desktop"],
  answer: 1,
  explain: "Share only what is needed: the presentation window, not the full desktop.",
};

export function ScreenSafeDemo() {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [sharing, setSharing] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const closed = new Set([...done].filter((item) => item !== "one") as DeskWindow[]);
  const percent = Math.round((done.size / STEPS.length) * 100);
  const safe = done.size === STEPS.length;
  const next = STEPS.find((step) => !done.has(step.value));

  return (
    <>
      <DemoFrame
        title="Before you share your screen"
        caption="The AI sees everything visible. Make the desktop safe, then start sharing."
        controls={
          <>
            <Chips
              label="Precautions"
              multi
              options={STEPS}
              value={done}
              onChange={(value) => {
                setSharing(false);
                setDone((current) => {
                  const nextSet = new Set(current);
                  if (nextSet.has(value)) nextSet.delete(value);
                  else nextSet.add(value);
                  return nextSet;
                });
              }}
            />
            <div className="ai-quality">
              <p className="ai-quality-head">
                <span className="field-label">Privacy</span>
                <strong>{percent}%</strong>
              </p>
              <span className={safe ? "ai-meter-bar pr-safe" : "ai-meter-bar pr-unsafe"} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Privacy">
                <span style={{ width: `${percent}%` }} />
              </span>
              <p className="panel-note">{safe ? "✓ Safe to share." : `Next: ${next?.label.toLowerCase()}.`}</p>
            </div>
            <button type="button" className="button button-primary ai-run" onClick={() => setSharing(true)} disabled={!safe || sharing}>
              {sharing ? "Sharing one window" : "▶ Start sharing"}
            </button>
            <PredictHint spec={SAFE_PREDICT} guess={guess} onGuess={setGuess} revealed={sharing} />
          </>
        }
        footer={<PromptPanel label="Checklist" code={STEPS.map((step) => `${done.has(step.value) ? "✓" : "○"} ${step.label}`).join("\n")} />}
      >
        <DesktopArt closed={closed} oneWindow={done.has("one")} />
        <p className={sharing ? "board-ok" : safe ? "board-ok" : "board-miss"} role="status">
          {sharing ? "Sharing only the presentation window. Stop sharing once the task is done." : safe ? "Private windows closed. Ready to share one window." : "Not safe yet: private windows are visible."}
        </p>
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-screen-safe"
        predict={SAFE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={sharing}
        items={[
          {
            kind: "spot",
            prompt: "Click everything that must not be on screen while sharing.",
            parts: ["An OTP", "Your slide title", "A bank number", "An Aadhaar number"],
            targets: [0, 2, 3],
            explain: "Hide sensitive data: do not show passwords, OTPs, Aadhaar or bank numbers on screen.",
          },
          {
            kind: "choice",
            prompt: "What should you share?",
            options: ["A single window", "The whole screen"],
            answer: 0,
            explain: "Share a single window instead of the whole screen.",
          },
          {
            kind: "choice",
            prompt: "When should you stop sharing?",
            options: ["Once the task is done", "Never"],
            answer: 0,
            explain: "Stop sharing once the task is done.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------- 7. Voice I/O */

const ANSWER_PARTS = ["Umm,", " I am Arjun, a first-year B.Tech student.", " Umm,", " I like coding and,", " umm,", " solving puzzles."];
const FEEDBACK = "Good start; add one project you are proud of and keep it under one minute.";
const VOICE_STEPS = ["AI asks aloud", "You answer aloud", "Speech becomes text", "Model prepares feedback", "Feedback spoken aloud"];

const VOICE_PREDICT: PredictSpec = {
  question: "In voice mode, what happens to your spoken answer first?",
  options: ["It is turned into text", "It is printed on paper", "It is ignored"],
  answer: 0,
  explain: "The tool turns speech into text, the model prepares a reply, and the reply is turned back into speech.",
};

export function VoiceDemo() {
  const [step, setStep] = useState(-1);
  const [guess, setGuess] = useState<number | null>(null);
  const playing = step >= 0 && step < VOICE_STEPS.length - 1;
  useDelay(playing, 1300, () => setStep((value) => value + 1), step);
  const art = step <= 0 ? 3 : step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : 3;
  const fillers = ANSWER_PARTS.filter((part) => /umm/i.test(part)).length;

  return (
    <>
      <DemoFrame
        title="Interview practice in voice mode"
        caption='Press Play to run one "Tell me about yourself" exchange. Watch speech turn into text and back into speech.'
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setStep(0)} disabled={playing}>
              {step >= VOICE_STEPS.length - 1 ? "↻ Play again" : "▶ Play"}
            </button>
            <Readout>{step < 0 ? "Ready" : `${Math.min(step + 1, VOICE_STEPS.length)} of ${VOICE_STEPS.length} · ${VOICE_STEPS[Math.min(step, VOICE_STEPS.length - 1)]}`}</Readout>
            {step >= 2 ? <p className="panel-note">Filler words heard: "umm" × {fillers}</p> : null}
            <PredictHint spec={VOICE_PREDICT} guess={guess} onGuess={setGuess} revealed={step >= 2} />
          </>
        }
        footer={<PromptPanel label="Prompt" code="Act as an HR interviewer. Ask me five common fresher interview questions one by one, and give feedback after each answer." />}
      >
        <VoiceArt stage={step < 0 ? -1 : art} speaking={step === 0 || step === 1 || step === 4} />
        {step >= -1 ? (
          <div className="ai-chat">
            <Bubble who="bot">
              Tell me about yourself.
              <span className="ai-tag">Spoken aloud</span>
            </Bubble>
            {step >= 1 ? (
              <Bubble who="user">
                {step >= 2
                  ? (
                      <span>
                        {ANSWER_PARTS.map((part, index) =>
                          /umm/i.test(part) ? (
                            <mark key={index} className="ai-signal">
                              {part.trim()}
                            </mark>
                          ) : (
                            <span key={index}>{`${part} `}</span>
                          ),
                        )}
                      </span>
                    )
                  : "(speaking…)"}
              </Bubble>
            ) : null}
            {step >= 4 ? (
              <Bubble who="bot" tone="is-matched">
                {FEEDBACK}
                <span className="ai-tag">Spoken feedback</span>
              </Bubble>
            ) : null}
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-voice"
        predict={VOICE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={step >= 2}
        items={[
          {
            kind: "spot",
            prompt: "Click the filler words in this spoken answer.",
            parts: ["Umm,", "I am a first-year student.", "umm,", "I enjoy coding."],
            targets: [0, 2],
            explain: 'The AI gives feedback on filler words like "umm".',
          },
          {
            kind: "choice",
            prompt: "Why is voice practice better than typing for an interview?",
            options: ["It trains speaking fluency, confidence and thinking on your feet", "It is quieter"],
            answer: 0,
            explain: "Answering aloud trains speaking fluency, confidence and thinking on your feet, which typing cannot train.",
          },
          {
            kind: "choice",
            prompt: "Another everyday task where voice input/output helps:",
            options: ["Practising spoken English, or hands-free help while cooking or travelling", "Hiding your OTP"],
            answer: 0,
            explain: "Voice helps with spoken English practice and hands-free help while cooking or travelling.",
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------- 8. Using capabilities together */

const PLANS = {
  week: {
    label: "Seminar week",
    slots: ["Day 1", "Days 2–3", "Days 4–5", "Days 6–7"],
    options: [
      { id: "voice", label: "Voice I/O" },
      { id: "search", label: "Search/browsing" },
      { id: "screen", label: "Screen sharing" },
      { id: "deep", label: "Deep research" },
    ],
    slotDefs: [
      { id: "d1", prompt: "Day 1 · quick facts", answerId: "search" },
      { id: "d23", prompt: "Days 2–3 · full background", answerId: "deep" },
      { id: "d45", prompt: "Days 4–5 · building slides", answerId: "screen" },
      { id: "d67", prompt: "Days 6–7 · rehearsal", answerId: "voice" },
    ],
    short: ["Search", "Deep res.", "Screen", "Voice"],
    reasons: [
      "Day 1 · Search/browsing → verified current facts.",
      "Days 2–3 · Deep research → cited background report.",
      "Days 4–5 · Screen sharing → clean, clear slides.",
      "Days 6–7 · Voice I/O → confident delivery.",
    ],
  },
  day: {
    label: "Revision day",
    slots: ["Morning", "Afternoon", "Evening"],
    options: [
      { id: "screen", label: "Screen sharing" },
      { id: "deep", label: "Deep research" },
      { id: "voice", label: "Voice I/O" },
      { id: "search", label: "Search / Perplexity" },
    ],
    slotDefs: [
      { id: "am", prompt: "Morning · clear doubts with sources", answerId: "search" },
      { id: "pm", prompt: "Afternoon · hints on past papers", answerId: "screen" },
      { id: "eve", prompt: "Evening · oral quiz", answerId: "voice" },
    ],
    short: ["Search", "Screen", "Voice"],
    reasons: [
      "Morning · Search / Perplexity: citations let you verify answers from reliable sources.",
      "Afternoon · Screen sharing: the AI sees the exact question, so the help is precise. Ask for hints, not full answers.",
      "Evening · Voice I/O: answering aloud is active recall, which builds memory better than rereading.",
    ],
  },
} as const;

type PlanKey = keyof typeof PLANS;

const PLAN_PREDICT: PredictSpec = {
  question: "Days 6–7 of the seminar week are for rehearsing the talk aloud. Which capability fits?",
  options: ["Deep research", "Voice I/O", "Screen sharing"],
  answer: 1,
  explain: "Voice input/output lets the student rehearse aloud while the AI acts as the audience.",
};

export function TogetherDemo() {
  const [plan, setPlan] = useState<PlanKey>("week");
  const [submitted, setSubmitted] = useState<Partial<Record<PlanKey, number>>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const p = PLANS[plan];
  const score = submitted[plan];

  return (
    <>
      <DemoFrame
        title="Plan with all four capabilities"
        caption="Drag each capability to the right day or time slot, or tap a capability and then a slot. Submit to see the plan and the reasons."
        controls={
          <>
            <Segmented label="Plan" value={plan} onChange={setPlan} options={(Object.keys(PLANS) as PlanKey[]).map((value) => ({ value, label: PLANS[value].label }))} />
            {score != null ? (
              <p className={score === p.slotDefs.length ? "board-ok" : "board-miss"} role="status">
                {score} of {p.slotDefs.length} slots right.
              </p>
            ) : (
              <p className="panel-note">{"Fill every slot, then submit."}</p>
            )}
            <PredictHint spec={PLAN_PREDICT} guess={guess} onGuess={setGuess} revealed={submitted.week != null} />
          </>
        }
        footer={
          <PromptPanel
            label={p.label}
            code={score != null ? p.reasons.join("\n") : `${p.slots.join(" · ")}\n# submit the plan to see the reasons`}
          />
        }
      >
        <PlanArt slots={[...p.slots]} filled={score != null ? [...p.short] : p.slots.map(() => null)} />
        <DragCheck
          key={plan}
          options={[...p.options]}
          slots={[...p.slotDefs]}
          onSubmit={(correct) => setSubmitted((current) => ({ ...current, [plan]: correct }))}
          onReset={() =>
            setSubmitted((current) => {
              const next = { ...current };
              delete next[plan];
              return next;
            })
          }
        />
      </DemoFrame>
      <PracticeDock
        topicId="productivity"
        conceptId="pr-together"
        predict={PLAN_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={submitted.week != null}
        items={[
          {
            kind: "choice",
            context: "On a revision day, a student uses search in the morning to clear doubts, screen sharing in the afternoon for hints on past papers, and voice mode in the evening for an oral quiz.",
            prompt: "Why use screen sharing in the revision-day afternoon?",
            options: ["The AI sees the exact question, so the help is precise", "It writes the full answers for you"],
            answer: 0,
            explain: "The AI sees the exact question; the student asks for hints, not full answers, to keep learning.",
          },
          {
            kind: "choice",
            context: "On a revision day, a student uses search in the morning to clear doubts, screen sharing in the afternoon for hints on past papers, and voice mode in the evening for an oral quiz.",
            prompt: "Why an oral quiz in voice mode in the evening?",
            options: ["Answering aloud is active recall, which builds memory better than rereading", "It is the only way to read notes"],
            answer: 0,
            explain: "Active recall builds memory, and voice makes it hands-free and quick.",
          },
          {
            kind: "choice",
            context: "A student prepares a seminar talk in one week: search on Day 1, deep research on Days 2–3, screen sharing for the slides on Days 4–5, and voice practice on Days 6–7.",
            prompt: "Throughout the seminar week, the student should…",
            options: ["Check every figure against the cited sources and write in their own words", "Copy the deep research report as it is"],
            answer: 0,
            explain: "The student checks every figure against the cited sources and writes the talk in their own words.",
          },
        ]}
      />
    </>
  );
}
