import { useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { AttemptsArt, ContextArt, DialsArt, EmailArt, SlotsArt, TargetArt, TemplateArt } from "./rcatfArt";
import { Bubble, Chips, PracticeDock, PredictHint, PromptPanel, Typed, useTypewriter, words, type PredictSpec } from "./genaiPractice";

/* ------------------------------------------------------ 1. Prompt engineering */

const VAGUE = "Tell me about India";
const FOCUSED = "List 5 major rivers of India in a table with their length and the states they flow through";
const RIVERS = [
  ["Ganga", "2,525 km", "UK, UP, Bihar, JH, WB"],
  ["Godavari", "1,465 km", "MH, Telangana, AP"],
  ["Krishna", "1,400 km", "MH, KA, Telangana, AP"],
  ["Yamuna", "1,376 km", "UK, HP, HR, Delhi, UP"],
  ["Narmada", "1,312 km", "MP, MH, Gujarat"],
];
const VAGUE_STEPS = [
  { you: VAGUE, ai: "India is a large country in South Asia. It has a long history, many languages, festivals and foods, mountains, deserts and rivers, a fast-growing economy, famous monuments, cricket, films…" },
  { you: "I meant its rivers.", ai: "India has many rivers. Some are long and some are short. Rivers are important for farming, drinking water and transport, and many cities grew up beside them…" },
  { you: "List 5 major rivers with their length and states, in a table.", ai: "" },
];

function RiverTable() {
  return (
    <div className="comparison">
      <div className="table-wrap" tabIndex={0} role="region" aria-label="Five major rivers of India">
        <table>
          <thead>
            <tr>
              <th scope="col">River</th>
              <th scope="col">Length</th>
              <th scope="col">States</th>
            </tr>
          </thead>
          <tbody>
            {RIVERS.map(([name, length, states]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{length}</td>
                <td>{states}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const PE_PREDICT: PredictSpec = {
  context: "Two prompts: (1) \"Tell me about India\" (2) The focused rivers prompt: \"List 5 major rivers of India in a table with their length and the states they flow through\"",
  question: "Which prompt will need fewer attempts to get a useful answer?",
  options: ['"Tell me about India"', "The focused rivers prompt"],
  answer: 1,
  explain: "The rivers prompt says exactly what to list, how many and in what layout. A good prompt reduces back-and-forth and wrong guesses by the AI.",
};

export function PromptEngineeringDemo() {
  const [which, setWhich] = useState<"vague" | "focused">("vague");
  const [vagueStep, setVagueStep] = useState(0);
  const [focusedSent, setFocusedSent] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const vagueDone = vagueStep >= VAGUE_STEPS.length - 1;
  const revealed = vagueDone && focusedSent;

  return (
    <>
      <DemoFrame
        title="Vague vs focused prompt"
        caption="Try each prompt. Count how many attempts each one needs before you get a useful answer. River figures are sample values."
        controls={
          <>
            <Segmented
              label="Prompt"
              value={which}
              onChange={setWhich}
              options={[
                { value: "vague", label: "Vague" },
                { value: "focused", label: "Focused" },
              ]}
            />
            {which === "vague" ? (
              <button type="button" className="button button-primary ai-run" onClick={() => setVagueStep((value) => value + 1)} disabled={vagueDone}>
                {vagueStep < 0 ? "➤ Send" : vagueDone ? "✓ Useful answer at last" : "↻ Follow up"}
              </button>
            ) : (
              <button type="button" className="button button-primary ai-run" onClick={() => setFocusedSent(true)} disabled={focusedSent}>
                {focusedSent ? "✓ Useful answer" : "➤ Send"}
              </button>
            )}
            <dl className="measures">
              <div>
                <dt>Attempts · vague</dt>
                <dd>{Math.max(0, vagueStep + 1)}</dd>
              </div>
              <div>
                <dt>Attempts · focused</dt>
                <dd>{focusedSent ? 1 : 0}</dd>
              </div>
            </dl>
            <PredictHint spec={PE_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={which === "vague" ? (vagueStep >= 0 ? VAGUE_STEPS[Math.min(vagueStep, 2)].you : VAGUE) : FOCUSED} />}
      >
        <AttemptsArt vague={Math.max(0, vagueStep + 1)} focused={focusedSent ? 1 : 0} />
        {which === "vague" ? (
          vagueStep >= 0 ? (
            <div className="ai-chat">
              <Bubble who="user">{VAGUE_STEPS[vagueStep].you}</Bubble>
              {vagueDone ? <RiverTable /> : <Bubble who="bot" tone="is-general">{VAGUE_STEPS[vagueStep].ai}</Bubble>}
            </div>
          ) : (
            <p className="stage-label">{"Send the vague prompt."}</p>
          )
        ) : focusedSent ? (
          <div className="ai-chat">
            <Bubble who="user">{FOCUSED}</Bubble>
            <RiverTable />
          </div>
        ) : (
          <p className="stage-label">Send the focused prompt.</p>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-pe"
        predict={PE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "choice",
            prompt: "Prompt engineering is…",
            options: ["Writing clear, well-structured instructions so the AI gives accurate, useful answers", "Building the AI model itself"],
            answer: 0,
            explain: "It is the practice of writing clear, well-structured prompts.",
          },
          {
            kind: "choice",
            prompt: "Why does a vague prompt lead to guesses?",
            options: ["The model only knows what the prompt tells it", "The model is broken"],
            answer: 0,
            explain: "Missing details lead to guesses, generic output and many rounds of clarification.",
          },
          {
            kind: "choice",
            prompt: "Prompt engineering is like…",
            options: ["Giving clear instructions to a new intern", "Assuming the intern already knows the context"],
            answer: 0,
            explain: "Give clear instructions instead of assuming they already know the context.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 2. RCATF builder */

const SLOT_OPTIONS = {
  R: [
    { value: "Act as an academic mentor for engineering students.", label: "Academic mentor" },
    { value: "Act as a strict examiner.", label: "Strict examiner" },
  ],
  C: [
    {
      value: "I am a first-year B.Tech student with mid-semester exams in two weeks. My subjects are Mathematics, Physics, Programming and English. I have about 3 free hours each evening, and Mathematics is my weakest subject.",
      label: "Exams in 2 weeks, weak in Maths",
    },
    { value: "I have exams soon.", label: "Exams soon" },
  ],
  A: [
    {
      value: "Create a two-week study plan covering all four subjects, with extra time for Mathematics and the last two days for revision.",
      label: "2-week plan, extra Maths, revision",
    },
    { value: "Make a study plan.", label: "Make a study plan" },
  ],
  T: [
    { value: "Keep the tone encouraging and friendly.", label: "Encouraging, friendly" },
    { value: "Keep the tone strict and formal.", label: "Strict, formal" },
  ],
  F: [
    { value: "Present it as a day-wise table with columns Day, Subject, Topics and Hours.", label: "Day-wise table" },
    { value: "Write it as one paragraph.", label: "One paragraph" },
  ],
} as const;

type Slot = keyof typeof SLOT_OPTIONS;
const SLOT_NAMES: Record<Slot, string> = { R: "Role", C: "Context", A: "Action/Task", T: "Tone", F: "Format" };
const PROMPT_ORDER: Slot[] = ["R", "C", "A", "F", "T"];

const PLAN_ROWS = [
  ["1", "Mathematics", "Calculus basics", "2"],
  ["1", "Physics", "Units, motion", "1"],
  ["2", "Mathematics", "Matrices", "2"],
  ["2", "Programming", "Loops", "1"],
  ["…", "…", "…", "…"],
  ["13–14", "All four", "Revision", "3"],
];

const BUILD_PREDICT: PredictSpec = {
  context: "RCATF means Role, Context, Action/Task, Tone, Format. A first-year B.Tech student has exams in two weeks, is weak in Maths and has 3 free hours each evening. The student wants a study plan.",
  question: "You fill all five RCATF slots with the study-plan details. What do you get?",
  options: ["A useful plan on the first attempt", "A random answer", "No answer"],
  answer: 0,
  explain: "RCATF gives the prompt a clear structure, so the AI knows who to be, the situation, the task, the layout and the style.",
};

export function RcatfBuilderDemo() {
  const [picked, setPicked] = useState<Partial<Record<Slot, string>>>({ A: SLOT_OPTIONS.A[1].value });
  const [run, setRun] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const [fullRun, setFullRun] = useState(false);
  const slots = Object.keys(SLOT_OPTIONS) as Slot[];
  const filled = slots.map((slot) => Boolean(picked[slot]));
  const strength = Math.round((filled.filter(Boolean).length / 5) * 100);
  const prompt = PROMPT_ORDER.map((slot) => picked[slot]).filter(Boolean).join(" ");
  const table = picked.F === SLOT_OPTIONS.F[0].value;
  const mathsFocus = picked.C === SLOT_OPTIONS.C[0].value || picked.A === SLOT_OPTIONS.A[0].value;
  const friendly = picked.T === SLOT_OPTIONS.T[0].value;

  return (
    <>
      <DemoFrame
        title="Build an RCATF prompt"
        caption="Pick a chip for each slot. The prompt builds live below. Then generate the two-week study plan."
        controls={
          <>
            {slots.map((slot) => (
              <Chips
                key={slot}
                label={`${slot} · ${SLOT_NAMES[slot]}`}
                options={[...SLOT_OPTIONS[slot]]}
                value={picked[slot] ?? null}
                onChange={(value) => {
                  setPicked((current) => ({ ...current, [slot]: current[slot] === value ? undefined : value }));
                  setRun((current) => current + 1);
                }}
              />
            ))}
            <div className="ai-quality">
              <p className="ai-quality-head">
                <span className="field-label">Prompt strength</span>
                <strong>{strength}%</strong>
              </p>
              <span className="ai-meter-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={strength} aria-label="Prompt strength">
                <span style={{ width: `${strength}%` }} />
              </span>
            </div>
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setRun((value) => value + 1);
                if (strength === 100) setFullRun(true);
              }}
              disabled={!prompt}
            >
              ▶ Generate
            </button>
            <PredictHint spec={BUILD_PREDICT} guess={guess} onGuess={setGuess} revealed={fullRun} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={prompt || "(pick a chip for each slot)"} highlights={Object.values(picked)} />}
      >
        <SlotsArt filled={filled} />
        {run > 0 ? (
          <div className="ai-chat">
            <Bubble who="bot" tone={strength === 100 && table && mathsFocus ? "is-matched" : "is-general"}>
              {picked.T ? (friendly ? "You've got this! Here is your plan:" : "Follow this plan strictly.") : "Here is a plan."}
              {table ? (
                <div className="comparison">
                  <div className="table-wrap" tabIndex={0} role="region" aria-label="Study plan">
                    <table>
                      <thead>
                        <tr>
                          <th scope="col">Day</th>
                          <th scope="col">Subject</th>
                          <th scope="col">Topics</th>
                          <th scope="col">Hours</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(mathsFocus ? PLAN_ROWS : PLAN_ROWS.map((row) => (row[1] === "Mathematics" ? [row[0], "Any subject", "—", "1"] : row))).map((row, index) => (
                          <tr key={index}>
                            <th scope="row">{row[0]}</th>
                            <td>{row[1]}</td>
                            <td>{row[2]}</td>
                            <td>{row[3]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <span>Study a little every day, cover all your subjects, and revise before the exam. Try to stay regular and take short breaks…</span>
              )}
              <span className="ai-tag">{strength === 100 && table && mathsFocus ? "✓ 14-day table, extra Maths, revision days" : "Missing details: fill every slot"}</span>
            </Bubble>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-framework"
        predict={BUILD_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={fullRun}
        items={[
          {
            kind: "choice",
            prompt: 'Which RCATF part is missing? "Act as a career counsellor. Create a resume summary. Keep it friendly. Use 3 bullet points."',
            options: ["Role", "Context", "Format"],
            answer: 1,
            explain: "There is no background about the situation or the user, so Context is missing.",
          },
          {
            kind: "spot",
            prompt: "Click the Format part of this prompt.",
            parts: ["Act as an academic mentor.", "Create a two-week study plan.", "Present it as a day-wise table.", "Keep the tone friendly."],
            targets: [2],
            explain: "Format is how the output should look, such as a table.",
          },
          {
            kind: "choice",
            prompt: "In RCATF, what does T stand for?",
            options: ["Task", "Tone", "Topic"],
            answer: 1,
            explain: "T is Tone, the style of language. A is Action/Task.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------- 3. Audience, constraints, goals */

const ACG = [
  { value: "audience", label: "Audience: Class 8 students" },
  { value: "constraint", label: "Constraint: 150 words" },
  { value: "goal", label: "Goal: save electricity" },
];

function acgPrompt(on: Set<string>) {
  if (on.size === 0) return "Write about climate change";
  let text = `Write a ${on.has("constraint") ? "150-word " : ""}note on climate change`;
  if (on.has("audience")) text += " for Class 8 students";
  if (on.has("goal")) text += ", to encourage them to save electricity at home";
  return `${text}.`;
}

function acgAnswer(on: Set<string>) {
  const simple = on.has("audience");
  const parts = [
    simple
      ? "Climate change means the Earth is slowly getting warmer."
      : "Climate change refers to long-term shifts in global temperatures and weather patterns, driven largely by anthropogenic greenhouse gas emissions.",
    simple ? "Burning coal for electricity adds heat-trapping gases to the air." : "Emissions from power generation, transport, industry and agriculture accumulate in the atmosphere.",
  ];
  if (!on.has("constraint"))
    parts.push(
      simple ? "This causes hotter summers, floods and droughts in many places, and it affects farms, animals and cities." : "Consequences include sea-level rise, extreme weather events, biodiversity loss, crop failures and migration, with complex economic and political effects worldwide…",
    );
  if (on.has("goal")) parts.push("You can help: switch off fans and lights when you leave a room, and unplug chargers.");
  return parts.join(" ");
}

const ACG_PREDICT: PredictSpec = {
  context: "The prompt is \"Write about climate change\". You change it to: \"Write a 150-word note on climate change for Class 8 students, to encourage them to save electricity at home.\"",
  question: "You add an audience, a constraint and a goal. What happens to the answer?",
  options: ["It gets longer and more general", "It gets shorter and more focused", "Nothing changes"],
  answer: 1,
  explain: "The model no longer has to guess the level, length or purpose, so the answer fits the need.",
};

export function AudienceDemo() {
  const [on, setOn] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const answer = acgAnswer(on);
  const level = on.size;
  const meters = [
    { label: "Consistency", value: level },
    { label: "Fewer iterations", value: level },
    { label: "Fewer wrong assumptions", value: level },
  ];

  return (
    <>
      <DemoFrame
        title="Sharpen a vague prompt"
        caption='Start from "Write about climate change". Add an audience, a constraint and a goal, one by one, and watch the answer change.'
        controls={
          <>
            <Chips
              label="Add to the prompt"
              multi
              options={ACG}
              value={on}
              onChange={(value) => {
                setOn((current) => {
                  const next = new Set(current);
                  if (next.has(value)) next.delete(value);
                  else next.add(value);
                  return next;
                });
              }}
            />
            <dl className="ai-meters">
              {meters.map((meter) => (
                <div key={meter.label} className="ai-meter">
                  <dt>{meter.label}</dt>
                  <dd>
                    <span className="ai-meter-bar">
                      <span style={{ width: `${(meter.value / 3) * 100}%` }} />
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <Readout>{`${words(answer)} words in the answer`}</Readout>
            <PredictHint spec={ACG_PREDICT} guess={guess} onGuess={setGuess} revealed={on.size === 3} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={acgPrompt(on)} highlights={[on.has("constraint") ? "150-word" : null, on.has("audience") ? "for Class 8 students" : null, on.has("goal") ? "to encourage them to save electricity at home" : null]} />}
      >
        <TargetArt level={level} />
        <div className="ai-chat">
          <Bubble who="bot" tone={level === 3 ? "is-matched" : "is-general"}>
            {answer}
            <span className="ai-tag">{level === 3 ? "✓ Short, simple, with a goal" : level === 0 ? "Long and generic" : "Getting more focused"}</span>
          </Bubble>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-acg"
        predict={ACG_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={on.size === 3}
        items={[
          {
            kind: "spot",
            prompt: "In this prompt, click the constraint.",
            parts: ["Write a note on climate change", "in 150 words", "for Class 8 students", "to encourage them to save electricity"],
            targets: [1],
            explain: "Constraints are limits such as word count.",
          },
          {
            kind: "choice",
            prompt: '"For Class 8 students" is the…',
            options: ["Audience", "Goal", "Constraint"],
            answer: 0,
            explain: "Audience is who the output is for.",
          },
          {
            kind: "spot",
            prompt: "Click the three things that audience, constraints and goals typically improve.",
            parts: ["Consistency of results", "Fewer iterations", "Longer answers", "Fewer wrong assumptions"],
            targets: [0, 1, 3],
            explain: "They improve consistency, give fewer iterations and fewer wrong assumptions.",
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------------- 4. Role of Context */

const GUESSED = [
  { meal: "Breakfast", food: "Eggs and toast", warn: "Not vegetarian" },
  { meal: "Lunch", food: "Grilled chicken salad", warn: "Not vegetarian" },
  { meal: "Snack", food: "Protein shake", warn: "Costly" },
  { meal: "Dinner", food: "Salmon with quinoa", warn: "Costly, not in the mess" },
];
const FITTED = [
  { meal: "Breakfast", food: "Curd with the mess breakfast", reason: "Protein to start the day" },
  { meal: "Lunch", food: "Dal with rice", reason: "Energy for football" },
  { meal: "Snack", food: "Banana with peanuts", reason: "Quick energy before practice" },
  { meal: "Dinner", food: "Paneer with roti", reason: "Protein for muscle recovery" },
];
const B_PROMPT =
  "Act as a sports nutritionist. I am a vegetarian hostel student who plays football daily and can eat only mess food plus one snack. Suggest a one-day meal plan in a table with Meal, Food and Reason columns. Keep the tone simple and encouraging.";

const CONTEXT_PREDICT: PredictSpec = {
  question: 'Student A writes only "Make me a diet plan." What will the AI do?',
  options: ["Guess age, food habits and lifestyle", "Give a perfect plan for Student A", "Refuse to answer"],
  answer: 0,
  explain: "Without Context the AI must guess, so it may suggest non-vegetarian food or costly items.",
};

export function ContextDemo() {
  const [context, setContext] = useState(false);
  const [seen, setSeen] = useState<Set<string>>(new Set(["off"]));
  const [guess, setGuess] = useState<number | null>(null);
  const revealed = guess != null && seen.has("on");

  return (
    <>
      <DemoFrame
        title="Diet plan with and without Context"
        caption="Switch Context on and off. Watch the plan change from a guess to one the student can actually follow."
        controls={
          <>
            <Segmented
              label="Context"
              value={context ? "on" : "off"}
              onChange={(value) => {
                setContext(value === "on");
                setSeen((current) => new Set(current).add(value));
              }}
              options={[
                { value: "off", label: "Off · Student A" },
                { value: "on", label: "On · Student B" },
              ]}
            />
            <Readout>{context ? "Vegetarian · football daily · mess food + 1 snack" : "No context: the AI has to guess"}</Readout>
            <PredictHint spec={CONTEXT_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel label={context ? "Student B's prompt" : "Student A's prompt"} code={context ? B_PROMPT : "Make me a diet plan."} />}
      >
        <ContextArt context={context} />
        <ul className="ai-claims">
          {(context ? FITTED : GUESSED).map((row) => (
            <li key={row.meal} className={context ? "ai-claim is-ok" : "ai-claim pr-flag"}>
              <span>
                <strong>{row.meal}:</strong> {row.food}
              </span>
              <small>{"reason" in row ? `✓ ${row.reason}` : `✕ ${row.warn}`}</small>
            </li>
          ))}
        </ul>
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-context"
        predict={CONTEXT_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "spot",
            prompt: "Click the Context in Student B's prompt.",
            parts: ["Act as a sports nutritionist.", "I am a vegetarian hostel student who plays football daily", "and can eat only mess food plus one snack.", "Suggest a one-day meal plan in a table."],
            targets: [1, 2],
            explain: "Context is the background about the situation, the user and any limits.",
          },
          {
            kind: "choice",
            prompt: "What does Context do to the possible answers?",
            options: ["Narrows them to those that fit the real situation", "Makes them more random"],
            answer: 0,
            explain: "Context narrows the answers and reduces wrong assumptions.",
          },
          {
            kind: "choice",
            context: "Student A writes only \"Make me a diet plan.\" Student B writes: \"Act as a sports nutritionist. I am a vegetarian hostel student who plays football daily and can eat only mess food plus one snack. Suggest a one-day meal plan in a table.\"",
            prompt: "Without Context, Student A needs…",
            options: ["Several follow-up prompts", "No follow-up at all"],
            answer: 0,
            explain: "The guessed answer is unusable, so Student A needs several follow-up prompts.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------------- 5. Role vs Tone */

const SLEEP = {
  "Doctor|Formal": "Adequate sleep supports memory consolidation and immune function...",
  "Sports coach|Formal": "Sleep is when your muscles recover and your reaction speed improves...",
  "Doctor|Friendly": "Your brain files today's lessons while you sleep, so give it a full 8 hours!",
  "Sports coach|Friendly": "Sleep is when your muscles bounce back, so get your full 8 hours and come back faster tomorrow!",
} as const;

type RoleName = "Doctor" | "Sports coach";
type ToneName = "Formal" | "Friendly";

const RT_PREDICT: PredictSpec = {
  context: "The prompt is: \"Act as a doctor. Explain why students should sleep 8 hours. Use a formal tone.\" You can change the Role (doctor or sports coach) and the Tone (formal or friendly).",
  question: "You change only the Tone from formal to friendly. What changes in the answer?",
  options: ["The content and viewpoint", "Only the style of the language"],
  answer: 1,
  explain: "Tone changes how it is said. Role changes what is said.",
};

export function RoleToneDemo() {
  const [role, setRole] = useState<RoleName>("Doctor");
  const [tone, setTone] = useState<ToneName>("Formal");
  const [changed, setChanged] = useState<"role" | "tone" | null>(null);
  const [run, setRun] = useState(1);
  const [toneTried, setToneTried] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const answer = SLEEP[`${role}|${tone}`];
  const typed = useTypewriter(answer, run);

  return (
    <>
      <DemoFrame
        title="Two dials: Role and Tone"
        caption='Task: "Explain why students should sleep 8 hours." Turn one dial at a time and compare the answers.'
        controls={
          <>
            <Segmented
              label="Role (what is said)"
              value={role}
              onChange={(value) => {
                setRole(value);
                setChanged("role");
                setRun((current) => current + 1);
              }}
              options={[
                { value: "Doctor", label: "Doctor" },
                { value: "Sports coach", label: "Sports coach" },
              ]}
            />
            <Segmented
              label="Tone (how it sounds)"
              value={tone}
              onChange={(value) => {
                setTone(value);
                setChanged("tone");
                setToneTried(true);
                setRun((current) => current + 1);
              }}
              options={[
                { value: "Formal", label: "Formal" },
                { value: "Friendly", label: "Friendly" },
              ]}
            />
            <Readout>{changed === "role" ? "You changed the Role → the content changed." : changed === "tone" ? "You changed the Tone → only the style changed." : "Turn one dial."}</Readout>
            <PredictHint spec={RT_PREDICT} guess={guess} onGuess={setGuess} revealed={toneTried} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={`Act as a ${role.toLowerCase()}. Explain why students should sleep 8 hours. Use a ${tone.toLowerCase()} tone.`} highlights={[`Act as a ${role.toLowerCase()}`, `Use a ${tone.toLowerCase()} tone`]} />}
      >
        <DialsArt role={role} tone={tone} changed={changed} />
        <div className="ai-chat">
          <Bubble who="bot" tone="is-matched">
            <Typed shown={typed.shown} typing={typed.typing} />
            {typed.done && changed ? <span className="ai-tag">{changed === "role" ? "Content changed" : "Only style changed"}</span> : null}
          </Bubble>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-roletone"
        predict={RT_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={toneTried}
        items={[
          {
            kind: "choice",
            context: "The prompt is: \"Act as a doctor. Explain why students should sleep 8 hours. Use a formal tone.\" You can change the Role (doctor or sports coach) and the Tone (formal or friendly).",
            prompt: "Doctor → sports coach, tone kept formal. Did this change affect content or style?",
            options: ["Content", "Style"],
            answer: 0,
            explain: "Changing the Role changes what is said: muscles and reaction speed instead of memory and immunity.",
          },
          {
            kind: "choice",
            context: "The prompt is: \"Act as a doctor. Explain why students should sleep 8 hours. Use a formal tone.\" You can change the Role (doctor or sports coach) and the Tone (formal or friendly).",
            prompt: "Formal → friendly, role kept as doctor. Content or style?",
            options: ["Content", "Style"],
            answer: 1,
            explain: "Changing the Tone changes how it is said, not the expert viewpoint.",
          },
          {
            kind: "choice",
            prompt: '"Use a funny tone" controls…',
            options: ["Who is speaking", "How it sounds"],
            answer: 1,
            explain: "Tone controls how it sounds: word choice and mood.",
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------- 6. Improving a weak prompt */

const EMAIL_PARTS = [
  { value: "role", label: "Role", text: "Act as a polite college student." },
  { value: "context", label: "Context", text: "I missed two Physics labs last week due to fever and have a medical certificate." },
  { value: "task", label: "Task", text: "Write an email" },
  { value: "audience", label: "Audience", text: "to my Physics lab professor" },
  { value: "goalTask", label: "Request", text: "requesting a make-up lab session." },
  { value: "constraints", label: "Constraints", text: "Keep it under 120 words with a subject line," },
  { value: "format", label: "Format & Tone", text: "in standard email format. Use a respectful, formal tone." },
  { value: "goal", label: "Goal", text: "The goal is for the professor to agree to a make-up session." },
];
const SHOWN_PARTS = EMAIL_PARTS.filter((part) => part.value !== "goalTask");

function emailPrompt(on: Set<string>) {
  if (on.size === 0) return "Write an email";
  const has = (value: string) => on.has(value);
  const pieces: string[] = [];
  if (has("role")) pieces.push(EMAIL_PARTS[0].text);
  if (has("context")) pieces.push(EMAIL_PARTS[1].text);
  let task = "Write an email";
  if (has("audience")) task += ` ${EMAIL_PARTS[3].text}`;
  if (has("task")) task += ` ${EMAIL_PARTS[4].text}`;
  else task += ".";
  pieces.push(task);
  if (has("constraints") && has("format")) pieces.push(`${EMAIL_PARTS[5].text} ${EMAIL_PARTS[6].text}`);
  else if (has("constraints")) pieces.push("Keep it under 120 words with a subject line.");
  else if (has("format")) pieces.push("Use standard email format. Use a respectful, formal tone.");
  if (has("goal")) pieces.push(EMAIL_PARTS[7].text);
  return pieces.join(" ");
}

function emailBody(on: Set<string>) {
  const has = (value: string) => on.has(value);
  const lines: string[] = [];
  if (has("constraints")) lines.push("Subject: Request for a make-up Physics lab");
  lines.push(has("audience") ? "Dear Professor," : "Hi,");
  if (has("role") || has("format")) lines.push("I hope you are well.");
  if (has("context")) lines.push("I missed two Physics labs last week because I had a fever. I have a medical certificate.");
  lines.push(has("task") ? "May I please attend a make-up lab session?" : "I am writing to you about something.");
  if (has("goal")) lines.push("I would be grateful if you could agree to a make-up session at a time that suits you.");
  if (!has("constraints")) lines.push("Also, I wanted to say many other things, and I hope this long message explains everything about my week, my studies and my plans…");
  lines.push(has("format") ? "Thank you for your time.\nYours sincerely,\nRavi" : "Thanks!");
  return lines.join("\n");
}

const WEAK_PREDICT: PredictSpec = {
  context: "The weak prompt is just \"Write an email\". You add a role (polite college student), context (missed two Physics labs due to fever), the audience (the Physics lab professor), constraints (under 120 words, with a subject line), a respectful formal tone, and a goal (the professor agrees to a make-up session).",
  question: "After adding all these parts to the weak prompt, the email will be…",
  options: ["Long and generic", "Short and formal, with a subject line", "Exactly the same"],
  answer: 1,
  explain: "RCATF plus audience, constraints and goal makes the prompt precise: the 120-word limit keeps it short, the tone makes it formal and the constraint adds a subject line. So the email needs little editing.",
};

export function WeakPromptDemo() {
  const [on, setOn] = useState<Set<string>>(new Set());
  const [guess, setGuess] = useState<number | null>(null);
  const body = emailBody(on);
  const count = words(body.replace(/^Subject:.*$/m, ""));
  const all = SHOWN_PARTS.every((part) => on.has(part.value));

  return (
    <>
      <DemoFrame
        title='Fix "Write an email"'
        caption="Add the parts from A3 in any order. The mock email updates after each one."
        controls={
          <>
            <Chips
              label="Add a part"
              multi
              options={SHOWN_PARTS}
              value={on}
              onChange={(value) => {
                setOn((current) => {
                  const next = new Set(current);
                  if (next.has(value)) next.delete(value);
                  else next.add(value);
                  return next;
                });
              }}
            />
            <dl className="measures">
              <div>
                <dt>Parts added</dt>
                <dd>
                  {on.size} of {SHOWN_PARTS.length}
                </dd>
              </div>
              <div>
                <dt>Words in the email</dt>
                <dd>{count}</dd>
              </div>
              <div>
                <dt>Subject line</dt>
                <dd>{on.has("constraints") ? "✓" : "–"}</dd>
              </div>
            </dl>
            <PredictHint spec={WEAK_PREDICT} guess={guess} onGuess={setGuess} revealed={all} />
          </>
        }
        footer={<PromptPanel label="Prompt" code={emailPrompt(on)} highlights={[...EMAIL_PARTS.filter((part) => on.has(part.value === "goalTask" ? "task" : part.value)).map((part) => part.text.replace(/[,.]$/, "")), on.has("format") ? "Use a respectful, formal tone" : null]} />}
      >
        <EmailArt parts={on.size} total={SHOWN_PARTS.length} subject={on.has("constraints")} />
        <div className={all ? "ai-card rc-email is-done" : "ai-card rc-email"}>{body}</div>
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-weak"
        predict={WEAK_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={all}
        items={[
          {
            kind: "choice",
            prompt: '"Maximum 120 words; include a subject line" is…',
            options: ["A constraint", "A goal", "A role"],
            answer: 0,
            explain: "Constraints are limits, such as length and a subject line.",
          },
          {
            kind: "choice",
            prompt: '"The professor should agree to a make-up session" is the…',
            options: ["Audience", "Goal", "Context"],
            answer: 1,
            explain: "The goal is the purpose of the email.",
          },
          {
            kind: "choice",
            prompt: "Why is a weak prompt weak?",
            options: ["The AI must guess the purpose, reader, length and style", "It has too many details"],
            answer: 0,
            explain: "A weak prompt makes the AI guess, so the answer is generic.",
          },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------- 7. Templates with placeholders */

const TEMPLATE_PARTS: { fixed?: string; slot?: "CONCEPT" | "LEVEL" | "WORD_LIMIT" }[] = [
  { fixed: "Act as a patient teacher. Explain " },
  { slot: "CONCEPT" },
  { fixed: " to a " },
  { slot: "LEVEL" },
  { fixed: " student in simple terms, in under " },
  { slot: "WORD_LIMIT" },
  { fixed: " words, with one real-world example. End with one quick question to check understanding." },
];
const PRESETS = [
  { label: "Photosynthesis set", CONCEPT: "photosynthesis", LEVEL: "Class 6", WORD_LIMIT: "120" },
  { label: "Inflation set", CONCEPT: "inflation", LEVEL: "first-year B.Tech", WORD_LIMIT: "150" },
];
const CANNED: Record<string, string> = {
  photosynthesis:
    "Plants make their own food. Their leaves take in sunlight, water and carbon dioxide and turn them into sugar, giving out oxygen. Example: a money plant near a window grows towards the light. Quick question: which gas do plants give out?",
  inflation:
    "Inflation is a general rise in prices over time, so the same money buys less. Example: if a samosa cost ₹10 last year and ₹12 now, prices rose by 20%. Quick question: what happens to the value of your savings when inflation is high?",
};

type Values = { CONCEPT: string; LEVEL: string; WORD_LIMIT: string };
const ph = (name: string) => `{{${name}}}`;

const TEMPLATE_PREDICT: PredictSpec = {
  context: "Template: \"Act as a patient teacher. Explain {{CONCEPT}} to a {{LEVEL}} student in simple terms, in under {{WORD_LIMIT}} words, with one real-world example. End with one quick question to check understanding.\"",
  question: "You fill the template a second time with a new topic. What changes?",
  options: ["The whole prompt is rewritten", "Only the placeholders; the fixed part stays the same"],
  answer: 1,
  explain: "A template separates the fixed instructions from the variable parts, so only the placeholders change.",
};

export function TemplateDemo() {
  const [values, setValues] = useState<Values>({ CONCEPT: "photosynthesis", LEVEL: "Class 6", WORD_LIMIT: "120" });
  const [runs, setRuns] = useState<string[]>(["photosynthesis"]);
  const [run, setRun] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const ready = Boolean(values.CONCEPT.trim() && values.LEVEL.trim() && values.WORD_LIMIT.trim());
  const filled = TEMPLATE_PARTS.map((part) => (part.fixed ? part.fixed : values[part.slot!] || ph(part.slot!))).join("");
  const key = values.CONCEPT.trim().toLowerCase();
  const answer = CANNED[key] ?? `Here is ${values.CONCEPT || "the concept"} explained simply for a ${values.LEVEL || "student"}, in under ${values.WORD_LIMIT || "N"} words, with one real-world example. Quick question: can you give your own example?`;
  const typed = useTypewriter(answer, run);
  const distinct = new Set(runs).size;

  function set(name: keyof Values, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setRun((current) => current + 1);
  }

  return (
    <>
      <DemoFrame
        title="Fill the template"
        caption="Fill the three boxes, or pick a set, then generate. Fill it again with a new topic: only the placeholders change."
        controls={
          <>
            <Chips
              label="Quick fill"
              options={PRESETS.map((preset) => ({ value: preset.label, label: preset.label }))}
              value={PRESETS.find((preset) => preset.CONCEPT === values.CONCEPT && preset.LEVEL === values.LEVEL && preset.WORD_LIMIT === values.WORD_LIMIT)?.label ?? null}
              onChange={(value) => {
                const preset = PRESETS.find((item) => item.label === value);
                if (!preset) return;
                setValues({ CONCEPT: preset.CONCEPT, LEVEL: preset.LEVEL, WORD_LIMIT: preset.WORD_LIMIT });
                setRun((current) => current + 1);
                setRuns((current) => [...current, preset.CONCEPT]);
              }}
            />
            {(["CONCEPT", "LEVEL", "WORD_LIMIT"] as (keyof Values)[]).map((name) => (
              <label key={name} className="field">
                <span className="field-label">{ph(name)}</span>
                <input className="ai-textarea" value={values[name]} placeholder={name === "WORD_LIMIT" ? "e.g. 120" : name === "LEVEL" ? "e.g. Class 6" : "e.g. photosynthesis"} onChange={(event) => set(name, event.target.value)} />
              </label>
            ))}
            <button
              type="button"
              className="button button-primary ai-run"
              onClick={() => {
                setRun((value) => value + 1);
                setRuns((current) => [...current, key]);
              }}
              disabled={!ready || typed.typing}
            >
              ▶ Generate
            </button>
            <PredictHint spec={TEMPLATE_PREDICT} guess={guess} onGuess={setGuess} revealed={distinct >= 2} />
          </>
        }
        footer={<PromptPanel label="Filled prompt" code={filled} highlights={[values.CONCEPT, values.LEVEL, values.WORD_LIMIT]} />}
      >
        <TemplateArt filled={[Boolean(values.CONCEPT.trim()), Boolean(values.LEVEL.trim()), Boolean(values.WORD_LIMIT.trim())]} />
        <p className="ai-card rc-template">
          {TEMPLATE_PARTS.map((part, index) =>
            part.fixed ? (
              <span key={index}>{part.fixed}</span>
            ) : (
              <mark key={index} className={values[part.slot!] ? "am-term" : "ai-signal"}>
                {values[part.slot!] || ph(part.slot!)}
              </mark>
            ),
          )}
        </p>
        {run > 0 ? (
          <div className="ai-chat">
            <Bubble who="bot" tone={typed.done ? "is-matched" : undefined}>
              <Typed shown={typed.shown} typing={typed.typing} />
            </Bubble>
          </div>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="rcatf"
        conceptId="rc-template"
        predict={TEMPLATE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={distinct >= 2}
        items={[
          {
            kind: "spot",
            prompt: "Click the parts of the template that change each time.",
            parts: ["Act as a patient teacher.", ph("CONCEPT"), ph("LEVEL"), "with one real-world example.", ph("WORD_LIMIT")],
            targets: [1, 2, 4],
            explain: "Placeholders change; the fixed instructions stay the same.",
          },
          {
            kind: "choice",
            context: "Template: \"Act as a patient teacher. Explain {{CONCEPT}} to a {{LEVEL}} student in simple terms, in under {{WORD_LIMIT}} words, with one real-world example. End with one quick question to check understanding.\"",
            prompt: 'Fill the template for a new topic: Explain "gravity" to a Class 7 student in under 100 words. Which values go in?',
            options: ["CONCEPT = gravity, LEVEL = Class 7, WORD_LIMIT = 100", "CONCEPT = Class 7, LEVEL = 100, WORD_LIMIT = gravity"],
            answer: 0,
            explain: "Each placeholder takes its own kind of value: the concept, the level and the word limit.",
          },
          {
            kind: "choice",
            prompt: "How can you improve a template?",
            options: ["Change the persona, the parameters or the examples, then try again", "Rewrite it from scratch every time"],
            answer: 0,
            explain: "Templates can be improved by iteration: persona, parameters such as length or level, or examples.",
          },
        ]}
      />
    </>
  );
}
