import { useEffect, useRef, useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { BracesArt, ChaptersArt, LoopArt, ParamsArt, ProblemsArt, SlotTemplateArt } from "./templatesArt";
import { Bubble, Chips, PracticeDock, PredictHint, PromptPanel, reducedMotion, type PredictSpec } from "./genaiPractice";

const ph = (name: string) => `{{${name}}}`;

type Part = { fixed?: string; slot?: string };

/** The template text: fixed words stay plain; placeholders show as highlighted boxes. */
function TemplateLine({ parts, values }: { parts: Part[]; values: Record<string, string | null> }) {
  return (
    <p className="ai-card rc-template">
      {parts.map((part, index) =>
        part.fixed != null ? (
          <span key={index}>{part.fixed}</span>
        ) : (
          <mark key={index} className={values[part.slot!] ? "am-term" : "ai-signal"}>
            {values[part.slot!] || ph(part.slot!)}
          </mark>
        ),
      )}
    </p>
  );
}

const fill = (parts: Part[], values: Record<string, string | null>) => parts.map((part) => (part.fixed != null ? part.fixed : values[part.slot!] || ph(part.slot!))).join("");

/* ---------------------------------------------------------- 1. Prompt template */

const F1_PARTS: Part[] = [{ fixed: "Summarise " }, { slot: "ARTICLE" }, { fixed: " in " }, { slot: "NUMBER" }, { fixed: " bullet points for a " }, { slot: "AUDIENCE" }, { fixed: "." }];
const ARTICLES = {
  "the library news": {
    "first-year student": ["The library now stays open till midnight in exams.", "You can borrow 2 extra books.", "Quiet zones are on the first floor.", "New study tables are by the windows.", "The e-library works from home too."],
    teacher: [
      "Library hours are extended until midnight during examinations.",
      "The borrowing limit has increased by two books.",
      "Designated quiet zones are on the first floor.",
      "Additional study tables have been installed.",
      "E-library access is available remotely.",
    ],
  },
  "the sports day report": {
    "first-year student": ["Sports day is on Friday.", "Sign up for races by Wednesday.", "Bring your ID card.", "Teams are made by hostel.", "Prizes go to the top three."],
    teacher: ["Sports day is scheduled for Friday.", "Registration closes on Wednesday.", "Students must carry ID cards.", "Teams are organised by hostel.", "Prizes will be awarded to the top three."],
  },
} as const;
type ArticleKey = keyof typeof ARTICLES;
type AudienceKey = "first-year student" | "teacher";

const TEMPLATE_PREDICT: PredictSpec = {
  context: "Template: \"Summarise {{ARTICLE}} in {{NUMBER}} bullet points for a {{AUDIENCE}}.\" The words in {{ }} are placeholders, filled in each time; the rest is fixed.",
  question: "You change only {{AUDIENCE}} from a student to a teacher. What changes?",
  options: ["The whole task", "Only the style for that reader; the fixed instructions stay the same"],
  answer: 1,
  explain: "The fixed instructions stay the same and only the placeholder value changes.",
};

export function TemplateFillDemo() {
  const [values, setValues] = useState<Record<string, string | null>>({ ARTICLE: "the library news", NUMBER: "3", AUDIENCE: "first-year student" });
  const [shown, setShown] = useState(true);
  const [audiences, setAudiences] = useState<Set<string>>(new Set(["first-year student"]));
  const [guess, setGuess] = useState<number | null>(null);
  const ready = Boolean(values.ARTICLE && values.NUMBER && values.AUDIENCE);
  const bullets = ready ? ARTICLES[values.ARTICLE as ArticleKey][values.AUDIENCE as AudienceKey].slice(0, Number(values.NUMBER)) : [];
  const revealed = audiences.size >= 2;

  function pick(name: string, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setShown(true);
    if (name === "AUDIENCE") setAudiences((current) => new Set(current).add(value));
  }

  return (
    <>
      <DemoFrame
        title="Fill the template"
        caption="Fill each placeholder, then generate. Change one value and generate again: the fixed part never changes."
        controls={
          <>
            <Chips label={ph("ARTICLE")} options={Object.keys(ARTICLES).map((value) => ({ value, label: value }))} value={values.ARTICLE} onChange={(value) => pick("ARTICLE", value)} />
            <Chips label={ph("NUMBER")} options={["3", "5"].map((value) => ({ value, label: value }))} value={values.NUMBER} onChange={(value) => pick("NUMBER", value)} />
            <Chips label={ph("AUDIENCE")} options={["first-year student", "teacher"].map((value) => ({ value, label: value }))} value={values.AUDIENCE} onChange={(value) => pick("AUDIENCE", value)} />
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setShown(true);
                setAudiences((current) => new Set(current).add(values.AUDIENCE!));
              }}
              disabled={!ready}
            >
              ▶ Generate
            </button>
            <PredictHint spec={TEMPLATE_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel label="Final prompt" code={fill(F1_PARTS, values)} highlights={Object.values(values)} />}
      >
        <SlotTemplateArt labels={["ARTICLE", "NUMBER", "AUDIENCE"]} filled={[Boolean(values.ARTICLE), Boolean(values.NUMBER), Boolean(values.AUDIENCE)]} />
        <TemplateLine parts={F1_PARTS} values={values} />
        {shown ? (
          <div className="ai-chat">
            <Bubble who="bot" tone="is-matched">
              <ul className="tp-bullets">
                {bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </Bubble>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="templates"
        conceptId="tp-template"
        predict={TEMPLATE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "spot",
            prompt: "Which parts should become placeholders?",
            parts: ["Summarise", "the sports day report", "in", "5", "bullet points for a", "teacher"],
            targets: [1, 3, 5],
            explain: "The article, the number and the audience change; the rest is the fixed instruction.",
          },
          {
            kind: "choice",
            prompt: "Why use a prompt template?",
            options: ["It saves time and gives consistent results", "It makes every prompt longer"],
            answer: 0,
            explain: "The same prompt can be reused for many topics or people.",
          },
          {
            kind: "choice",
            prompt: "In a template, what changes each time?",
            options: ["Only the placeholders", "The fixed instructions"],
            answer: 0,
            explain: "The fixed instructions stay the same; only some variable parts change.",
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------------------- 2. Placeholders */

const SPOT_PROMPTS: { parts: string[]; targets: number[]; names: Record<number, string>; note: string }[] = [
  { parts: ["Give", "5", "interview questions for a", "data analyst"], targets: [1, 3], names: { 1: "NUMBER", 3: "JOB_ROLE" }, note: "The number and the job role change for each student." },
  {
    parts: ["Explain", "Chapter 3: Motion", "in 10 bullet points for a first-year student, then give 3 quick quiz questions."],
    targets: [1],
    names: { 1: "CHAPTER" },
    note: "Only the chapter changes for each use.",
  },
  {
    parts: ["Summarise", "this news article", "in", "3", "bullet points for a", "school student"],
    targets: [1, 3, 5],
    names: { 1: "ARTICLE", 3: "NUMBER", 5: "AUDIENCE" },
    note: "The article, the number and the audience change.",
  },
];
const ROLE_QUESTIONS: Record<string, string[]> = {
  "data analyst": ["How would you clean a dataset with missing values?", "Which chart would you use to show sales over a year?", "Tell me about a project where you used Excel or SQL."],
  "web developer": ["What is the difference between HTML and CSS?", "How do you make a page work well on mobile?", "Tell me about a website you built."],
};

const PH_PREDICT: PredictSpec = {
  question: "Why are placeholders written like {{TOPIC}}?",
  options: ["The double braces and capitals make them easy to spot", "The AI cannot read normal words"],
  answer: 0,
  explain: "Double curly braces and capital letters make it easy to spot what must be filled in.",
};

export function PlaceholderDemo() {
  const [mode, setMode] = useState<"spot" | "fill">("spot");
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<Set<number>[]>(() => SPOT_PROMPTS.map(() => new Set()));
  const [checked, setChecked] = useState<boolean[]>(() => SPOT_PROMPTS.map(() => false));
  const [role, setRole] = useState<string | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const prompt = SPOT_PROMPTS[index];
  const mine = chosen[index];
  const right = (i: number) => SPOT_PROMPTS[i].targets.length === chosen[i].size && SPOT_PROMPTS[i].targets.every((t) => chosen[i].has(t));
  const finished = checked.every(Boolean);
  const score = checked.filter((done, i) => done && right(i)).length;

  return (
    <>
      <DemoFrame
        title="Spot and fill placeholders"
        caption="Spot: tap the words that should become placeholders. Fill: replace {{JOB_ROLE}} with a real value."
        controls={
          <>
            <Segmented
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[
                { value: "spot", label: "Spot the placeholder" },
                { value: "fill", label: "Fill {{JOB_ROLE}}" },
              ]}
            />
            {mode === "spot" ? (
              <>
                <Readout>{`Prompt ${index + 1} of ${SPOT_PROMPTS.length} · ${score} right`}</Readout>
                <div className="stepper-bar">
                  <button
                    type="button"
                    className="button button-small button-primary"
                    onClick={() => setChecked((current) => current.map((value, i) => (i === index ? true : value)))}
                    disabled={mine.size === 0 || checked[index]}
                  >
                    Check
                  </button>
                  <button type="button" className="button button-small" onClick={() => setIndex((value) => Math.min(SPOT_PROMPTS.length - 1, value + 1))} disabled={!checked[index] || index === SPOT_PROMPTS.length - 1}>
                    Next prompt
                  </button>
                </div>
              </>
            ) : (
              <Chips
                label={ph("JOB_ROLE")}
                options={Object.keys(ROLE_QUESTIONS).map((value) => ({ value, label: value }))}
                value={role}
                onChange={(value) => setRole(value)}
              />
            )}
            <PredictHint spec={PH_PREDICT} guess={guess} onGuess={setGuess} revealed={finished} />
          </>
        }
        footer={
          <PromptPanel
            label="Prompt"
            code={
              mode === "spot"
                ? prompt.parts.map((part, i) => (checked[index] && prompt.names[i] ? ph(prompt.names[i]) : part)).join(" ")
                : `Give 5 interview questions for a ${role ?? ph("JOB_ROLE")}`
            }
          />
        }
      >
        <BracesArt value={mode === "fill" ? role : null} />
        {mode === "spot" ? (
          <>
            <div className="ai-spot-line">
              {prompt.parts.map((part, i) => {
                const on = mine.has(i);
                const target = prompt.targets.includes(i);
                const state = checked[index] ? (target ? (on ? " is-correct" : " is-missed") : on ? " is-wrong" : "") : on ? " is-on" : "";
                return (
                  <button
                    key={i}
                    type="button"
                    className={`ai-spot${state}`}
                    aria-pressed={on}
                    disabled={checked[index]}
                    onClick={() =>
                      setChosen((current) =>
                        current.map((set, setIndex) => {
                          if (setIndex !== index) return set;
                          const next = new Set(set);
                          if (next.has(i)) next.delete(i);
                          else next.add(i);
                          return next;
                        }),
                      )
                    }
                  >
                    {part}
                  </button>
                );
              })}
            </div>
            {checked[index] ? <p className={right(index) ? "board-ok" : "board-miss"}>{right(index) ? `Correct. ${prompt.note}` : `Not quite. ${prompt.note}`}</p> : null}
          </>
        ) : role ? (
          <div className="ai-chat">
            <Bubble who="bot" tone="is-matched">
              <ul className="tp-bullets">
                {ROLE_QUESTIONS[role].map((question) => (
                  <li key={question}>{question}</li>
                ))}
                <li>…</li>
              </ul>
            </Bubble>
          </div>
        ) : (
          <p className="stage-label">Pick a job role to fill the placeholder.</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="templates"
        conceptId="tp-placeholder"
        predict={PH_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={finished}
        items={[
          {
            kind: "choice",
            prompt: "What is a placeholder?",
            options: ["A marked blank that is replaced with a real value before sending", "A mistake in the prompt"],
            answer: 0,
            explain: "It marks what must be filled in before the prompt is sent.",
          },
          {
            kind: "choice",
            prompt: "Which of these is written as a placeholder?",
            options: ["{{TOPIC}}", "topic", "(Topic)"],
            answer: 0,
            explain: "Placeholders use double curly braces and capital letters.",
          },
          {
            kind: "spot",
            prompt: 'Which parts should be placeholders in "Explain gravity to a Class 7 student"?',
            parts: ["Explain", "gravity", "to a", "Class 7", "student"],
            targets: [1, 3],
            explain: "The concept and the level change each time; the rest stays fixed.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------- 3. Prompt iteration */

const V0_PROMPT = "Summarise this news article";
const WAYS = {
  way1: {
    label: "Way 1: persona + length",
    prompt: "Act as a student editor of a college newsletter. Summarise this news article in 60 words for first-year students, in a simple and friendly style.",
    summary: "The library now stays open till midnight during exams! Borrow books, find a quiet desk and get exam-ready. Good luck, first-years!",
  },
  way2: {
    label: "Way 2: add an example",
    prompt:
      'Summarise this news article in the same style as this example: "Big news, techies! Our college library now stays open till midnight during exams. Grab your notes and go!" Keep it short, lively and under 60 words.',
    summary: "Big news, readers! The library is open till midnight all exam week. Bring your notes and grab a seat!",
  },
} as const;
type WayKey = keyof typeof WAYS;
const V0_SUMMARY =
  "The college administration has announced that, with effect from the forthcoming examination period, the central library shall extend its operating hours until midnight on all working days. This decision follows repeated representations from students and faculty members and is expected to facilitate improved academic preparation. Students are requested to adhere strictly to all existing library regulations during the extended hours…";

const ITER_PREDICT: PredictSpec = {
  context: "Arjun writes for his college newsletter. He asks an AI: \"Summarise this news article\" (about the library staying open till midnight in exams). He wants a short, friendly summary for first-year students.",
  question: "The first summary is too long and too formal. What should Arjun do?",
  options: ["Give up on the AI", "Change the prompt and try again", "Send exactly the same prompt again"],
  answer: 1,
  explain: "Prompt iteration: send it, check the answer, change the prompt, and try again until the result is good.",
};

export function IterationDemo() {
  const [sent, setSent] = useState(true);
  const [way, setWay] = useState<WayKey | null>("way1");
  const [applied, setApplied] = useState<WayKey | null>(null);
  const [count, setCount] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const fits = applied ? 100 : sent ? 25 : 0;
  const active = !sent ? 0 : !way && !applied ? 1 : way && way !== applied ? 2 : 3;
  const prompt = applied ? WAYS[applied].prompt : V0_PROMPT;

  return (
    <>
      <DemoFrame
        title="Arjun's newsletter summary"
        caption="Send the first prompt and check the result. Pick a way to change it, then try again."
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setSent(true)} disabled={sent}>
              {sent ? "✓ Sent" : "➤ Send"}
            </button>
            <Chips label="Change the prompt" options={(Object.keys(WAYS) as WayKey[]).map((value) => ({ value, label: WAYS[value].label }))} value={way} onChange={(value) => sent && setWay(value as WayKey)} />
            <button
              type="button"
              className="button ai-run"
              onClick={() => {
                setApplied(way);
                setCount((value) => value + 1);
              }}
              disabled={!sent || !way || way === applied}
            >
              ↻ Try again
            </button>
            <div className="ai-quality">
              <p className="ai-quality-head">
                <span className="field-label">Fits the newsletter</span>
                <strong>{fits}%</strong>
              </p>
              <span className="ai-meter-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={fits} aria-label="Fits the newsletter">
                <span style={{ width: `${fits}%` }} />
              </span>
            </div>
            <PredictHint spec={ITER_PREDICT} guess={guess} onGuess={setGuess} revealed={count >= 1} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={prompt} />}
      >
        <LoopArt active={active} count={count} />
        {sent ? (
          <div className="ai-chat">
            <Bubble who="bot" tone={applied ? "is-matched" : "is-general"}>
              {applied ? WAYS[applied].summary : V0_SUMMARY}
              {applied ? (
                <span className="ai-tag">✓ Short and friendly</span>
              ) : (
                <span className="ai-spot-line">
                  <span className="ai-tag is-bad">✕ Too long</span>
                  <span className="ai-tag is-bad">✕ Too formal</span>
                </span>
              )}
            </Bubble>
          </div>
        ) : (
          <p className="stage-label">{"Send the first prompt."}</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="templates"
        conceptId="tp-iteration"
        predict={ITER_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={count >= 1}
        items={[
          {
            kind: "choice",
            context: "Arjun writes for his college newsletter. He asks an AI: \"Summarise this news article\" (about the library staying open till midnight in exams). He wants a short, friendly summary for first-year students.",
            prompt: "The summary is too long. Which change fixes this problem: persona, parameter or example?",
            options: ["A parameter, such as a 60-word limit", "None; send it again"],
            answer: 0,
            explain: "A length parameter controls how short the output is.",
          },
          {
            kind: "choice",
            context: "Arjun writes for his college newsletter. He asks an AI: \"Summarise this news article\" (about the library staying open till midnight in exams). He wants a short, friendly summary for first-year students.",
            prompt: "Pasting one short sample summary in the wanted style is…",
            options: ["Adding an example", "Changing the persona"],
            answer: 0,
            explain: "A sample summary is an example: the AI copies its format and tone. Changing the persona would mean changing who the AI acts as.",
          },
          {
            kind: "choice",
            prompt: "What are the common changes when iterating a prompt?",
            options: ["The persona, the parameters and the examples", "The colour and the font"],
            answer: 0,
            explain: "Common changes are the persona (Role), the parameters (length, level, count) and the examples given.",
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------- 4. One-off vs template */

const TASKS = {
  chapters: { label: "Revise 12 chapters", items: 12, oneOffEach: 2, templateSetup: 3, templateEach: 1 / 6 },
  farewell: { label: "Farewell-party theme", items: 1, oneOffEach: 2, templateSetup: 3, templateEach: 1 / 6 },
} as const;
type TaskKey = keyof typeof TASKS;
const QUALITY = ["High", "Medium", "Low", "High", "Medium", "High", "Low", "Medium", "High", "Medium", "Low", "High"];

const ONEOFF_PREDICT: PredictSpec = {
  question: "For 12 chapters, which way saves more time?",
  options: ["Writing 12 one-off prompts", "One template where only {{CHAPTER}} changes"],
  answer: 1,
  explain: "A template is written once and filled in quickly; one-off prompts are written fresh each time.",
};

export function OneOffDemo() {
  const [task, setTask] = useState<TaskKey>("chapters");
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [raced, setRaced] = useState<Set<TaskKey>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const origin = useRef(0);
  const t = TASKS[task];
  const oneOffTotal = t.items * t.oneOffEach;
  const templateTotal = t.templateSetup + t.items * t.templateEach;
  const longest = Math.max(oneOffTotal, templateTotal);
  const minutes = progress * longest;
  const oneOffDone = Math.min(t.items, Math.floor(minutes / t.oneOffEach + 1e-9));
  const templateDone = minutes < t.templateSetup ? 0 : Math.min(t.items, Math.floor((minutes - t.templateSetup) / t.templateEach + 1e-9));
  const fmt = (value: number) => `${Math.round(value * 10) / 10} min`;

  useEffect(() => {
    if (!running) return;
    if (reducedMotion()) {
      setProgress(1);
      setRunning(false);
      setRaced((current) => new Set(current).add(task));
      return;
    }
    origin.current = performance.now();
    const id = window.setInterval(() => {
      const value = Math.min(1, (performance.now() - origin.current) / 4000);
      setProgress(value);
      if (value >= 1) {
        setRunning(false);
        setRaced((current) => new Set(current).add(task));
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [running, task]);

  const done = progress >= 1;
  const better = oneOffTotal <= templateTotal ? "One-off prompt" : "Template";

  return (
    <>
      <DemoFrame
        title="One-off prompts vs a template"
        caption="Start the race and compare the time and consistency. Then try the farewell-party task. Times are simulated."
        controls={
          <>
            <Segmented
              label="Task"
              value={task}
              onChange={(value) => {
                setTask(value);
                setProgress(0);
                setRunning(false);
              }}
              options={(Object.keys(TASKS) as TaskKey[]).map((value) => ({ value, label: TASKS[value].label }))}
            />
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setProgress(0);
                setRunning(true);
              }}
              disabled={running}
            >
              {done ? "↻ Race again" : "▶ Start"}
            </button>
            <dl className="measures">
              <div>
                <dt>One-off time</dt>
                <dd>{fmt(Math.min(minutes, oneOffTotal))}</dd>
              </div>
              <div>
                <dt>Template time</dt>
                <dd>{fmt(Math.min(minutes, templateTotal))}</dd>
              </div>
              <div>
                <dt>Consistency</dt>
                <dd>{task === "chapters" ? "Varies · High" : "–"}</dd>
              </div>
            </dl>
            {done ? (
              <p className="board-ok" role="status">
                {task === "chapters"
                  ? `Template saves ${fmt(oneOffTotal - templateTotal)} and gives the same structure every time.`
                  : `${better} is better here: it is a single, unique task.`}
              </p>
            ) : null}
            <PredictHint spec={ONEOFF_PREDICT} guess={guess} onGuess={setGuess} revealed={raced.has("chapters")} />
          </>
        }
        footer={
          <PromptPanel
            label={task === "chapters" ? "Template" : "One-off prompt"}
            code={task === "chapters" ? "Explain {{CHAPTER}} in 10 bullet points for a first-year student, then give 3 quick quiz questions." : "Suggest a theme for our class farewell party with a budget of ₹10,000."}
          />
        }
      >
        <ChaptersArt oneoff={oneOffDone} template={templateDone} total={t.items} />
        {task === "chapters" && done ? (
          <div className="ai-machines">
            <section className="ai-machine">
              <p className="versus-title">One-off · quality varies</p>
              <p className="tp-quality">
                {QUALITY.map((quality, index) => (
                  <span key={index} className={quality === "High" ? "ai-tag is-ok" : quality === "Low" ? "ai-tag is-bad" : "ai-tag"}>
                    {quality}
                  </span>
                ))}
              </p>
            </section>
            <section className="ai-machine">
              <p className="versus-title">Template · same structure</p>
              <p className="tp-quality">
                {QUALITY.map((_, index) => (
                  <span key={index} className="ai-tag is-ok">
                    High
                  </span>
                ))}
              </p>
            </section>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="templates"
        conceptId="tp-oneoff"
        predict={ONEOFF_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={raced.has("chapters")}
        items={[
          {
            kind: "choice",
            prompt: "One-off or template: revising 12 chapters?",
            options: ["Template", "One-off prompt"],
            answer: 0,
            explain: "It is a repeated task; only {{CHAPTER}} changes.",
          },
          {
            kind: "choice",
            prompt: "One-off or template: a theme for the class farewell party with a ₹10,000 budget?",
            options: ["One-off prompt", "Template"],
            answer: 0,
            explain: "It is a single, unique task.",
          },
          {
            kind: "choice",
            prompt: "Which can be shared with classmates or a team?",
            options: ["Templates", "Neither"],
            answer: 0,
            explain: "Templates can be shared with classmates or a team.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------------- 5. Parameters */

const LEVELS = ["school student", "first-year B.Tech", "subject expert"] as const;
type LevelKey = (typeof LEVELS)[number];
const POINTS: Record<LevelKey, string[]> = {
  "school student": [
    "Rainwater can be saved from rooftops.",
    "Saved water is kept in tanks.",
    "It helps when taps run dry.",
    "It refills the water under the ground.",
    "It can cut water bills.",
    "Many cities ask new buildings to do it.",
    "Schools can do it too.",
    "Every drop saved helps.",
  ],
  "first-year B.Tech": [
    "Rooftop harvesting sends runoff through gutters and pipes into storage tanks or recharge pits.",
    "Filters remove leaves and silt before the water is stored.",
    "Recharge pits raise the groundwater table in crowded city areas.",
    "Stored water reduces dependence on the city supply in summer.",
    "Several Indian cities require harvesting systems in new buildings.",
    "System size depends on roof area, rainfall and storage capacity.",
    "Regular cleaning prevents mosquito breeding and contamination.",
    "Harvesting slows runoff and so reduces urban flooding.",
  ],
  "subject expert": [
    "Catchment yield depends on roof area, runoff coefficient and rainfall intensity, which set the storage volume.",
    "First-flush diverters and sand filters cut turbidity and contaminants before storage or recharge.",
    "Recharge wells augment shallow aquifers, partly offsetting groundwater depletion under dense urban areas.",
    "Municipal mandates for new buildings differ in required capacity, inspection and enforcement.",
    "Distributed storage lowers peak demand on municipal supply during pre-monsoon shortages.",
    "Maintenance must control vector breeding and microbial contamination in stored water.",
    "Detention and infiltration attenuate peak runoff, reducing drainage overload and local flooding.",
    "Cost-benefit depends on rainfall variability, water tariffs and component lifespan.",
  ],
};
const PRESETS = [
  { label: "Quick revision", number: 3, level: "school student" as LevelKey, words: 12 },
  { label: "Class notes", number: 6, level: "first-year B.Tech" as LevelKey, words: 20 },
  { label: "Expert brief", number: 8, level: "subject expert" as LevelKey, words: 25 },
];
const cut = (text: string, limit: number) => {
  const list = text.split(/\s+/);
  return list.length <= limit ? text : `${list.slice(0, limit).join(" ")}…`;
};

const PARAMS_PREDICT: PredictSpec = {
  context: "A summary template on rainwater harvesting has three settings. Quick revision: 3 points, for a school student, about 12 words each. Expert brief: 8 points, for a subject expert, about 25 words each.",
  question: "You switch from Quick revision to Expert brief. What happens to the output?",
  options: ["More, longer and more technical points", "Fewer, shorter points", "Nothing changes"],
  answer: 0,
  explain: "Changing parameters adjusts the length, depth and difficulty of the output.",
};

export function ParamsDemo() {
  const [number, setNumber] = useState(3);
  const [level, setLevel] = useState<LevelKey>("school student");
  const [words, setWords] = useState(12);
  const [guess, setGuess] = useState<number | null>(null);
  const preset = PRESETS.find((item) => item.number === number && item.level === level && item.words === words);
  const revealed = guess != null && preset?.label === "Expert brief";
  const points = POINTS[level].slice(0, number).map((point) => cut(point, words));
  const template = `Summarise the article below in ${number} bullet points for a ${level} reader, each point under ${words} words.`;

  return (
    <>
      <DemoFrame
        title="Turn the parameters"
        caption="Change NUMBER, LEVEL and WORDS, or pick a preset. The task stays the same; the output's size, depth and difficulty change. The article is about rainwater harvesting."
        controls={
          <>
            <Chips
              label="Preset"
              options={PRESETS.map((item) => ({ value: item.label, label: item.label }))}
              value={preset?.label ?? null}
              onChange={(value) => {
                const item = PRESETS.find((entry) => entry.label === value)!;
                setNumber(item.number);
                setLevel(item.level);
                setWords(item.words);
              }}
            />
            <Segmented label={ph("NUMBER")} value={String(number)} onChange={(value) => setNumber(Number(value))} options={["3", "6", "8"].map((value) => ({ value, label: value }))} />
            <Segmented label={ph("LEVEL")} value={level} onChange={(value) => setLevel(value)} options={LEVELS.map((value) => ({ value, label: value }))} />
            <Segmented label={ph("WORDS")} value={String(words)} onChange={(value) => setWords(Number(value))} options={["12", "20", "25"].map((value) => ({ value, label: value }))} />
            <PredictHint spec={PARAMS_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel label="Template, filled" code={template} highlights={[`in ${number} bullet`, `a ${level} reader`, `under ${words} words`]} />}
      >
        <ParamsArt number={number} words={words} level={level} />
        <ul className={number >= 6 ? "ai-card tp-bullets tp-cols" : "ai-card tp-bullets"}>
          {points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </DemoFrame>
      <PracticeDock
        topicId="templates"
        conceptId="tp-params"
        predict={PARAMS_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "choice",
            prompt: "Changing {{NUMBER}} from 3 to 8 changes…",
            options: ["How short or detailed the output is", "The main task"],
            answer: 0,
            explain: "Length and number of points control how short or detailed the output is.",
          },
          {
            kind: "choice",
            prompt: "Which parameter controls how simple or technical the words are?",
            options: ["{{LEVEL}}", "{{NUMBER}}"],
            answer: 0,
            explain: "Level or audience controls how simple or technical the words are.",
          },
          {
            kind: "choice",
            prompt: "To see each parameter's effect clearly, you should…",
            options: ["Change one parameter at a time", "Change all of them at once"],
            answer: 0,
            explain: "Change one parameter at a time to see its effect clearly.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 6. Iterating the MCQ template */

const MCQ_STAGES = [
  {
    template: "Create {{NUMBER}} MCQs on {{TOPIC}}",
    output: "1) Plants are green. True or false?\n• What do plants need? water / rocks",
  },
  {
    label: "Iteration 1 · persona",
    template: "Act as an experienced university examiner. Create {{NUMBER}} MCQs on {{TOPIC}}.",
    output: "1. Which process lets plants make their own food?\n   a. respiration   b. photosynthesis\n2) Name the green pigment found in leaves.",
  },
  {
    label: "Iteration 2 · parameters",
    template:
      "Act as an experienced university examiner. Create {{NUMBER}} multiple-choice questions on {{TOPIC}} for {{LEVEL}} students at {{DIFFICULTY}} difficulty. Each question must have 4 options (A–D), the correct answer, and a one-line explanation.",
    output: "1. Which gas do plants mainly take in for photosynthesis?\n(i) Oxygen (ii) Carbon dioxide (iii) Nitrogen (iv) Hydrogen\nCorrect: (ii). Plants use it to make glucose.\n\nQ2 – Where in the cell does photosynthesis happen? …",
  },
  {
    label: "Iteration 3 · example",
    template:
      "Act as an experienced university examiner. Create {{NUMBER}} multiple-choice questions on {{TOPIC}} for {{LEVEL}} students at {{DIFFICULTY}} difficulty. Each question must have 4 options (A–D), the correct answer, and a one-line explanation. Follow this format exactly:\nQ1. Which gas do plants mainly take in for photosynthesis?\nA) Oxygen B) Carbon dioxide C) Nitrogen D) Hydrogen\nAnswer: B – Plants use carbon dioxide and water to make glucose.",
    output: "Q1. Which gas do plants mainly take in for photosynthesis?\nA) Oxygen B) Carbon dioxide C) Nitrogen D) Hydrogen\nAnswer: B – Plants use carbon dioxide and water to make glucose.",
  },
];

const MCQ_PREDICT: PredictSpec = {
  context: "A teacher uses the template \"Create {{NUMBER}} MCQs on {{TOPIC}}\" to make quiz questions. The layout of the questions and options comes out different every time.",
  question: "Which change will stop the MCQ format changing every time?",
  options: ["Adding a persona", "Adding an example MCQ in the exact format", "Adding {{NUMBER}}"],
  answer: 1,
  explain: "An example in the exact format makes every output copy that layout.",
};

export function McqIterateDemo() {
  const [step, setStep] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const stage = MCQ_STAGES[step];

  return (
    <>
      <DemoFrame
        title="Fix the MCQ template"
        caption="Start from the weak template. Apply the three iterations one by one and watch each problem turn green. The topic is photosynthesis."
        controls={
          <>
            {MCQ_STAGES.slice(1).map((item, index) => (
              <button
                key={item.label}
                type="button"
                className={step > index ? "button button-done ai-run" : "button button-primary ai-run"}
                onClick={() => setStep(index + 1)}
                disabled={step !== index}
              >
                {step > index ? `✓ ${item.label}` : item.label}
              </button>
            ))}
            <button type="button" className="button button-small ai-run" onClick={() => setStep(0)} disabled={step === 0}>
              Reset
            </button>
            <Readout>{`Problems fixed: ${step} of 3`}</Readout>
            <PredictHint spec={MCQ_PREDICT} guess={guess} onGuess={setGuess} revealed={step === 3} />
          </>
        }
        footer={<PromptPanel label={step === 3 ? "Final improved template" : "Template"} code={stage.template} />}
      >
        <ProblemsArt fixed={[step >= 1, step >= 2, step >= 3]} />
        <div className="ai-chat">
          <Bubble who="bot" tone={step === 3 ? "is-matched" : "is-general"}>
            <span className="tp-mcq">{stage.output}</span>
            <span className={step === 3 ? "ai-tag is-ok" : "ai-tag"}>{step === 3 ? "✓ Exam-level, answer included, fixed format" : `Sample output after ${step} of 3 iterations`}</span>
          </Bubble>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="templates"
        conceptId="tp-iterate"
        predict={MCQ_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={step === 3}
        items={[
          {
            kind: "choice",
            context: "A teacher's template \"Create {{NUMBER}} MCQs on {{TOPIC}}\" had three problems: the questions were too easy, they had no answers, and the format changed every time. The teacher fixed one problem per iteration.",
            prompt: "The MCQs have no answers. Which change fixes this: persona, parameter or example?",
            options: ["Parameter", "Persona", "Example"],
            answer: 0,
            explain: "A parameter that requires the correct answer and a one-line explanation.",
          },
          {
            kind: "choice",
            context: "A teacher's template \"Create {{NUMBER}} MCQs on {{TOPIC}}\" had three problems: the questions were too easy, they had no answers, and the format changed every time. The teacher fixed one problem per iteration.",
            prompt: "The questions are too easy. Which fix was used?",
            options: ["Persona + {{DIFFICULTY}} and {{LEVEL}}", "Removing the topic"],
            answer: 0,
            explain: "An examiner persona plus level and difficulty placeholders.",
          },
          {
            kind: "choice",
            context: "A teacher's template \"Create {{NUMBER}} MCQs on {{TOPIC}}\" had three problems: the questions were too easy, they had no answers, and the format changed every time. The teacher fixed one problem per iteration.",
            prompt: "After the three iterations, what should the teacher do?",
            options: ["Test with two topics, check the result, then save the final version", "Use it without testing"],
            answer: 0,
            explain: "Test with two topics, check difficulty, answers and format, and save the final version.",
          },
        ]}
      />
    </>
  );
}
