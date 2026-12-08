import { useEffect, useRef, useState, type ReactNode } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import {
  ChatArt,
  ContentIcon,
  LabelBrainArt,
  MagnifierArt,
  MakerBrainArt,
  ModelArt,
  ServersArt,
  ShieldArt,
  WorkflowArt,
  type ContentKind,
} from "./genaiArt";
import {
  Bubble,
  buildPrompt,
  Chips,
  isRequest,
  More,
  PracticeDock,
  PredictHint,
  PromptBuilder,
  PromptMeter,
  PromptPanel,
  promptChecks,
  qualityScore,
  reducedMotion,
  sampleOutput,
  Typed,
  useDelay,
  useTypewriter,
  words,
  type ChipGroup,
  type PredictSpec,
} from "./genaiPractice";

/* ------------------------------------------------- 1. What is Generative AI */

const CHAT_GROUPS: ChipGroup[] = [
  {
    name: "Task",
    options: [
      { value: "Write a poem on the monsoon", label: "Monsoon poem" },
      { value: "Write an email about leave on Friday", label: "Leave email" },
      { value: "Give slogans about saving water", label: "Water slogans" },
    ],
  },
  {
    name: "Format",
    options: [
      { value: "in four lines.", label: "4 lines" },
      { value: "in three points.", label: "3 points" },
      { value: "in under 60 words.", label: "Under 60 words" },
    ],
  },
  {
    name: "Role",
    options: [
      { value: "Act as a poet.", label: "Poet" },
      { value: "Act as a student.", label: "Student" },
    ],
  },
  {
    name: "Details",
    options: [
      { value: "for school students", label: "For school students" },
      { value: "with one example", label: "With an example" },
    ],
  },
  {
    name: "Tone",
    options: [
      { value: "Use a friendly tone.", label: "Friendly" },
      { value: "Use a formal tone.", label: "Formal" },
    ],
  },
];

const PROMPT_ORDER = ["Role", "Task", "Details", "Format", "Tone"];

const WHAT_PREDICT: PredictSpec = {
  context: "You type a prompt into a Generative AI chatbot, such as \"Write a poem on the monsoon in four lines\", and press Generate.",
  question: "You press Generate. What comes back?",
  options: ['A label, like "poem" or "not poem"', "Brand-new writing made from your prompt", "A poem copied from a website"],
  answer: 1,
  explain: "Generative AI creates new content from a prompt. It does not just analyse or classify.",
};

export function GenAiWhatDemo() {
  const [picked, setPicked] = useState<Record<string, string | null>>({ Task: "Write a poem on the monsoon" });
  const [extra, setExtra] = useState("");
  const [run, setRun] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const ordered = [...CHAT_GROUPS].sort((a, b) => PROMPT_ORDER.indexOf(a.name) - PROMPT_ORDER.indexOf(b.name));
  const prompt = buildPrompt(ordered, picked, extra);
  const checks = promptChecks(prompt);
  const output = sampleOutput(prompt);
  const typed = useTypewriter(output.text, run);

  return (
    <>
      <DemoFrame
        title="Build a prompt, then generate"
        caption="Pick a task and a format, then press Generate. A clearer prompt gives a better answer."
        controls={
          <>
            <PromptBuilder
              groups={CHAT_GROUPS}
              primary={["Task", "Format"]}
              picked={picked}
              onPick={(group, value) => {
                setPicked((current) => ({ ...current, [group]: value }));
                setRun((current) => current + 1);
              }}
              extra={extra}
              onExtra={(value) => {
                setExtra(value);
                setRun((current) => current + 1);
              }}
            />
            <PromptMeter checks={checks} />
            <button type="button" className="button button-primary ai-run" onClick={() => setRun((value) => value + 1)} disabled={!prompt || typed.typing}>
              {run === 0 ? "▶ Generate" : "↻ Generate again"}
            </button>
            <PredictHint spec={WHAT_PREDICT} guess={guess} onGuess={setGuess} revealed={typed.done} />
          </>
        }
        footer={<PromptPanel code={`${prompt || "(empty prompt)"}\n\n# quality ${qualityScore(checks)}% · output: a new ${output.kind}`} label="Prompt" highlights={[...Object.values(picked), extra]} />}
      >
        <ChatArt phase={typed.typing ? "typing" : typed.done ? "done" : "idle"} />
        <div className="ai-chat">
          <Bubble who="user">{prompt || "…"}</Bubble>
          {run > 0 ? (
            <Bubble who="bot" tone={typed.done ? (output.vague ? "is-general" : "is-matched") : undefined}>
              <Typed shown={typed.shown} typing={typed.typing} />
              {typed.done ? (
                <span className="ai-tag">{output.vague ? "Vague: the prompt was unclear" : `✓ ${words(typed.shown)} new words, shaped by your prompt`}</span>
              ) : null}
            </Bubble>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-what"
        predict={WHAT_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={typed.done}
        items={[
          {
            kind: "choice",
            prompt: "Which of these is Generative AI at work?",
            options: ['A spam filter labels an email "spam"', "A chatbot writes a new poem on the monsoon", 'A bank system marks a payment "suspicious"'],
            answer: 1,
            explain: "Only the chatbot creates new content. The other two analyse data and give a label.",
          },
          {
            kind: "choice",
            prompt: "Which prompt will give the better answer?",
            options: ["Write something.", "Write a four-line poem on the monsoon for school students."],
            answer: 1,
            explain: "It has a clear task, details (topic and readers) and a format (four lines).",
          },
          {
            kind: "spot",
            prompt: "Click the part of this prompt that sets the format.",
            parts: ["Act as a poet.", "Write a poem", "on the monsoon", "in four lines."],
            targets: [3],
            explain: '"In four lines" tells the tool what shape the answer should have.',
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------- 2. Traditional AI */

const EMAILS = [
  {
    id: "prize",
    from: "lucky-draw@win-prizes.biz",
    subject: "You won ₹10,00,000!",
    body: "Congratulations! You won our lucky draw. Click this link now to claim your prize. Offer ends today.",
    spam: true,
    signals: ["You won", "Click this link", "claim your prize"],
  },
  {
    id: "lab",
    from: "cse-office@college.edu",
    subject: "Lab record date moved",
    body: "The lab record submission is moved to Thursday, 4 PM. Bring your signed record.",
    spam: false,
    signals: [],
  },
  {
    id: "otp",
    from: "support@bank-verify.top",
    subject: "Account blocked",
    body: "Your account is blocked. Reply with your OTP to unlock it immediately.",
    spam: true,
    signals: ["blocked", "OTP", "immediately"],
  },
  {
    id: "fest",
    from: "technova@college.edu",
    subject: "Tech fest volunteers",
    body: "Volunteers meeting for TechNova 2026 at 5 PM in Room 204.",
    spam: false,
    signals: [],
  },
];

function highlight(text: string, list: string[], on: boolean) {
  if (!on || list.length === 0) return text;
  const pattern = new RegExp(`(${list.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return text.split(pattern).map((part, index) => (list.includes(part) ? <mark key={index} className="ai-signal">{part}</mark> : part));
}

const TRAD_PREDICT: PredictSpec = {
  context: "An email spam filter checks each new email in your inbox, such as \"Your account is blocked. Reply with your OTP to unlock it immediately.\"",
  question: "The filter finishes scanning. What will it give back?",
  options: ["A reply email", "One label: spam or not spam", "A summary of the email"],
  answer: 1,
  explain: "Traditional AI classifies existing data. It gives a label and creates no new content.",
};

export function TraditionalAiDemo() {
  const [id, setId] = useState(EMAILS[0].id);
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [log, setLog] = useState<Record<string, boolean>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const mail = EMAILS.find((item) => item.id === id) ?? EMAILS[0];
  useDelay(phase === "scanning", 1400, () => {
    setPhase("done");
    setLog((current) => ({ ...current, [mail.id]: mail.spam }));
  });

  return (
    <>
      <DemoFrame
        title="Spam filter simulator"
        caption="Pick an email and scan it. The filter gives one label. It never writes anything new."
        controls={
          <>
            <Chips
              label={`Email · ${Object.keys(log).length} of ${EMAILS.length} scanned`}
              options={EMAILS.map((item) => ({ value: item.id, label: `${item.subject}${item.id in log ? (log[item.id] ? " · spam" : " · not spam") : ""}` }))}
              value={id}
              onChange={(value) => {
                setId(value);
                setPhase("scanning");
              }}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => setPhase("scanning")} disabled={phase === "scanning"}>
              {phase === "scanning" ? "Scanning…" : "⌕ Scan email"}
            </button>
            <Readout>{phase === "done" ? `Output: "${mail.spam ? "spam" : "not spam"}" · new words written: 0` : "Task: classify. Output: one label."}</Readout>
            <PredictHint spec={TRAD_PREDICT} guess={guess} onGuess={setGuess} revealed={phase === "done"} />
          </>
        }
        footer={
          <PromptPanel
            label="Input → output"
            code={`Input:   email from ${mail.from}\nTask:    classify (spam or not spam)\nOutput:  ${phase === "done" ? `"${mail.spam ? "spam" : "not spam"}"` : "waiting for scan"}\nNew content created: none`}
          />
        }
      >
        <LabelBrainArt result={phase === "done" ? (mail.spam ? "SPAM" : "NOT SPAM") : null} busy={phase === "scanning"} />
        <div className={phase === "scanning" ? "ai-mail is-scanning" : "ai-mail"}>
          <p className="ai-mail-head">
            <strong>{mail.subject}</strong>
            <span>{mail.from}</span>
          </p>
          <p>{highlight(mail.body, mail.signals, phase !== "idle")}</p>
          {phase === "done" ? (
            <p className="ai-stamp" role="status">
              Label: {mail.spam ? "SPAM" : "NOT SPAM"}
            </p>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-traditional"
        predict={TRAD_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={phase === "done"}
        items={[
          {
            kind: "spot",
            prompt: "Be the spam filter. Click every part of this email that looks like spam.",
            parts: ["Hello,", "you won a free laptop!", "Your class is at 10 AM.", "Click this link", "to claim your prize."],
            targets: [1, 3, 4],
            explain: 'A prize, a strange link and "claim your prize" are spam signals. The class time is normal.',
          },
          {
            kind: "choice",
            prompt: 'The filter labels an email "not spam". How many new words did it write?',
            options: ["Zero", "About fifty", "A full reply"],
            answer: 0,
            explain: "Traditional AI only labels. It does not write any new email.",
          },
          {
            kind: "choice",
            prompt: "Which question does traditional AI answer?",
            options: ['"Is this A or B?"', '"Can you write me a story?"', '"Draw me a poster."'],
            answer: 0,
            explain: 'It answers questions like "Is this A or B?" or "What will happen next?"',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------ 3. Content types and tools */

const CONTENT: Record<ContentKind, { label: string; tool: string; prompt: string; output: string }> = {
  text: {
    label: "Text",
    tool: "ChatGPT or Claude",
    prompt: "Write three sentences on saving water at home.",
    output: "Saving water at home is easy. Turn off the tap while brushing and fix leaking pipes quickly. Reuse the water from washing vegetables to water your plants.",
  },
  image: { label: "Image", tool: "Midjourney or DALL-E", prompt: "", output: "" },
  audio: {
    label: "Audio",
    tool: "ElevenLabs or Murf",
    prompt: 'Read this in a warm, clear voice: "Welcome to TechNova 2026. See you on 15 November!"',
    output: "",
  },
  code: {
    label: "Code",
    tool: "GitHub Copilot",
    prompt: "# function that returns the total marks of a student",
    output: "def total_marks(marks):\n    total = 0\n    for mark in marks:\n        total += mark\n    return total",
  },
  video: { label: "Video", tool: "Sora or Runway", prompt: "Make a 5-second clip of rain falling on a rooftop at night.", output: "" },
};

const POSTER_PARTS = [
  { value: "style", label: "bright, futuristic" },
  { value: "date", label: "tech fest, 15 November" },
  { value: "circuit", label: "circuit patterns" },
  { value: "bold", label: "bold title" },
];

function posterPrompt(parts: Set<string>) {
  let text = `Create a${parts.has("style") ? " bright, futuristic" : ""} poster for "TechNova 2026"`;
  if (parts.has("date")) text += ", a college tech fest on 15 November";
  const withs = [parts.has("circuit") ? "circuit patterns" : null, parts.has("bold") ? "bold title text" : null].filter(Boolean);
  if (withs.length) text += `, with ${withs.join(" and ")}`;
  return `${text}.`;
}

function usePlayClock(run: number, total: number) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    setSeconds(0);
    if (run === 0) return;
    if (reducedMotion()) {
      setSeconds(total);
      return;
    }
    const id = window.setInterval(() => setSeconds((value) => (value >= total ? value : value + 1)), 1000);
    return () => window.clearInterval(id);
  }, [run, total]);
  return { seconds: Math.min(seconds, total), playing: run > 0 && seconds < total };
}

function AudioPlayer({ run }: { run: number }) {
  const { seconds, playing } = usePlayClock(run, 6);
  return (
    <div className="ai-media">
      <div className={playing ? "ai-wave is-playing" : "ai-wave"} aria-hidden="true">
        {Array.from({ length: 24 }, (_, index) => (
          <span key={index} style={{ height: `${16 + ((index * 37) % 48)}px`, animationDelay: `${(index % 7) * 0.09}s` }} />
        ))}
      </div>
      <p className="ai-media-bar">
        <span>{playing ? "▶ Playing voiceover" : "■ Voiceover ready"}</span>
        <code>0:0{seconds} / 0:06</code>
      </p>
    </div>
  );
}

function VideoPlayer({ run }: { run: number }) {
  const { seconds, playing } = usePlayClock(run, 5);
  return (
    <div className="ai-media">
      <div className={playing ? "ai-video is-playing" : "ai-video"} role="img" aria-label="Generated clip: rain falling on a rooftop at night">
        <span className="ai-video-moon" />
        <span className="ai-video-roof" />
        {Array.from({ length: 16 }, (_, index) => (
          <i key={index} style={{ left: `${(index * 53) % 100}%`, animationDelay: `${(index % 6) * 0.12}s` }} />
        ))}
      </div>
      <p className="ai-media-bar">
        <span>{playing ? "▶ Playing clip" : "■ Clip ready"}</span>
        <code>0:0{seconds} / 0:05</code>
      </p>
    </div>
  );
}

const CONTENT_PREDICT: PredictSpec = {
  context: "You ask an image tool such as Midjourney to make a poster for the college tech fest TechNova 2026. Your first prompt only asks for a \"bright, futuristic\" style.",
  question: "You add more details to the poster prompt. What happens?",
  options: ["Nothing changes", "The poster follows the details more closely", "The tool makes a video instead"],
  answer: 1,
  explain: "A tool can only follow what the prompt says. More details give a poster closer to what you want.",
};

export function ContentToolsDemo() {
  const [key, setKey] = useState<ContentKind>("image");
  const [run, setRun] = useState(1);
  const [parts, setParts] = useState<Set<string>>(new Set(["style"]));
  const [guess, setGuess] = useState<number | null>(null);
  const [posterRuns, setPosterRuns] = useState(0);
  const item = CONTENT[key];
  const prompt = key === "image" ? posterPrompt(parts) : item.prompt;
  const typed = useTypewriter(item.output, run, key === "code" ? 1 : 2, key === "code" ? 28 : 22);
  const posterChecks = [
    { label: "Clear task", tip: "", ok: true },
    { label: "Event details", tip: "add the event and date", ok: parts.has("date") },
    { label: "Style", tip: "add a style, e.g. bright, futuristic", ok: parts.has("style") },
    { label: "Design details", tip: "add circuit patterns and a bold title", ok: parts.has("circuit") && parts.has("bold") },
  ];
  const revealed = parts.size >= 2;

  let stage: ReactNode;
  if (run === 0) stage = <p className="stage-label">Press Generate to make {item.label.toLowerCase()} content.</p>;
  else if (key === "image") {
    const cls = ["ai-poster", parts.has("style") ? "" : "is-plain", parts.has("circuit") ? "has-circuit" : "", parts.has("bold") ? "is-bold" : ""].filter(Boolean).join(" ");
    stage = (
      <div key={run} className={cls} role="img" aria-label={`Generated poster: ${prompt}`}>
        {parts.has("date") ? <span className="ai-poster-kicker">College tech fest</span> : null}
        <strong>TechNova 2026</strong>
        {parts.has("date") ? <span>15 November</span> : null}
      </div>
    );
  } else if (key === "audio") stage = <AudioPlayer key={run} run={run} />;
  else if (key === "video") stage = <VideoPlayer key={run} run={run} />;
  else if (key === "code")
    stage = (
      <figure className="code ai-code-out">
        <figcaption>Suggestion · press Tab to accept</figcaption>
        <pre>
          <code>
            {item.prompt}
            {"\n"}
            <span className="ai-ghost">
              <Typed shown={typed.shown} typing={typed.typing} />
            </span>
          </code>
        </pre>
      </figure>
    );
  else
    stage = (
      <p className="ai-doc">
        <Typed shown={typed.shown} typing={typed.typing} />
      </p>
    );

  return (
    <>
      <DemoFrame
        title="Five kinds of content"
        caption="Pick a content type and press Generate. On Image, add details and watch the poster change."
        controls={
          <>
            {key === "image" ? (
              <>
                <Chips
                  label="Add details to the prompt"
                  multi
                  options={POSTER_PARTS}
                  value={parts}
                  onChange={(value) =>
                    setParts((current) => {
                      const next = new Set(current);
                      if (next.has(value)) next.delete(value);
                      else next.add(value);
                      return next;
                    })
                  }
                />
                <PromptMeter checks={posterChecks} />
              </>
            ) : (
              <p className="panel-note">This prompt is fixed. Open Image to build your own.</p>
            )}
            <button
              type="button"
              className="button button-primary ai-run"
              disabled={false}
              onClick={() => {
                setRun((value) => value + 1);
                if (key === "image") setPosterRuns((value) => value + 1);
              }}
            >
              {run === 0 ? "▶ Generate" : "↻ Generate again"}
            </button>
            {key === "image" && posterRuns === 1 && !revealed ? <p className="panel-note">Now add two details and generate again.</p> : null}
            <PredictHint spec={CONTENT_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel code={prompt} label={`Prompt · ${item.tool}`} highlights={key === "image" ? ["bright, futuristic", "a college tech fest on 15 November", "circuit patterns", "bold title text"] : []} />}
      >
        <div className="ai-tiles" role="group" aria-label="Content type">
          {(Object.keys(CONTENT) as ContentKind[]).map((value) => (
            <button
              key={value}
              type="button"
              className="ai-tile"
              aria-pressed={key === value}
              onClick={() => {
                setKey(value);
                setRun((current) => current + 1);
              }}
            >
              <ContentIcon kind={value} />
              <span>{CONTENT[value].label}</span>
            </button>
          ))}
        </div>
        <p className="stage-label">
          Example tool: <strong>{item.tool}</strong>
        </p>
        <div className="ai-output">{stage}</div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-content"
        predict={CONTENT_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "match",
            prompt: "Choose the right tool for each stage of a saving-water explainer video.",
            options: [
              { id: "runway", label: "Runway" },
              { id: "chatgpt", label: "ChatGPT" },
              { id: "suno", label: "Suno" },
              { id: "eleven", label: "ElevenLabs" },
              { id: "midjourney", label: "Midjourney" },
            ],
            slots: [
              { id: "script", prompt: "Script (text tool)", answerId: "chatgpt" },
              { id: "visuals", prompt: "Visuals (image tool)", answerId: "midjourney" },
              { id: "voice", prompt: "Voiceover (audio tool)", answerId: "eleven" },
              { id: "music", prompt: "Background music (music tool)", answerId: "suno" },
              { id: "clips", prompt: "Video clips (video tool)", answerId: "runway" },
            ],
            explain: "Script ChatGPT, visuals Midjourney, voiceover ElevenLabs, music Suno, clips Runway.",
          },
          {
            kind: "choice",
            prompt: "Which tool gives program suggestions to developers?",
            options: ["GitHub Copilot", "Murf", "DALL-E"],
            answer: 0,
            explain: "GitHub Copilot is a code tool. Murf is a voice tool and DALL-E makes images.",
          },
          {
            kind: "choice",
            prompt: "A student needs calm background music for the video. Which kind of tool?",
            options: ["A text tool", "A music tool such as Suno", "A code tool"],
            answer: 1,
            explain: "Music generators such as Suno create background music.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 4. Hallucination */

const CLAIMS = [
  { text: "Solar and wind are renewable sources of energy.", ok: true, result: "Found in the textbook." },
  { text: 'Reference: "Sunlight Over India" by A. Rao (2018).', ok: false, result: "Not found in any trusted source." },
  { text: "Solar panels turn sunlight into electricity.", ok: true, result: "Found on an official website." },
];

const HALLU_PREDICT: PredictSpec = {
  context: "A chatbot gives three claims: (1) Solar and wind are renewable sources of energy. (2) Reference: \"Sunlight Over India\" by A. Rao (2018). (3) Solar panels turn sunlight into electricity. You check each one in a textbook and on official websites.",
  question: "The chatbot sounds sure about all three claims. How many will pass the check?",
  options: ["All three", "Two of three", "None of them"],
  answer: 1,
  explain: "Claims 1 and 3 are found in the textbook and on an official website. The book \"Sunlight Over India\" is not found in any trusted source: it sounds real but was made up.",
};

export function HallucinationDemo() {
  const [step, setStep] = useState(-1);
  const [guess, setGuess] = useState<number | null>(null);
  const checking = step >= 0 && step < CLAIMS.length;
  useDelay(checking, 1100, () => setStep((value) => value + 1), step);
  const finished = step >= CLAIMS.length;
  const bad = CLAIMS.filter((claim, index) => index < step && !claim.ok).length;
  const results = CLAIMS.map((claim, index) => (index < step ? (claim.ok ? "ok" : "bad") : null)) as ("ok" | "bad" | null)[];

  return (
    <>
      <DemoFrame
        title="Verify the chatbot"
        caption="The answer sounds confident. Press Verify and watch each claim get checked against trusted sources."
        controls={
          <>
            <div className="stepper-bar">
              <button type="button" className="button button-primary" onClick={() => setStep(0)} disabled={checking}>
                {checking ? "Checking…" : finished ? "↻ Verify again" : "✓ Verify"}
              </button>
              <button type="button" className="button" onClick={() => setStep(-1)} disabled={step === -1 || checking}>
                Reset
              </button>
            </div>
            <Readout>{step < 0 ? "Nothing checked yet." : `Checked ${Math.min(step, CLAIMS.length)} of ${CLAIMS.length} · ${bad} not found`}</Readout>
            {finished ? <p className="panel-note">If a source cannot be found, do not use it.</p> : null}
            <PredictHint spec={HALLU_PREDICT} guess={guess} onGuess={setGuess} revealed={finished} />
          </>
        }
        footer={
          <PromptPanel
            label="Prompt"
            code={`Prompt:  Give me two facts and one book reference on solar energy in India.\nCheck:   textbook · official website · the sources the tool cites`}
          />
        }
      >
        <MagnifierArt step={checking ? step : finished ? 99 : -1} results={results} />
        <ul className="ai-claims">
          {CLAIMS.map((claim, index) => {
            const state = index < step ? (claim.ok ? "is-ok" : "is-bad") : index === step ? "is-checking" : "";
            return (
              <li key={claim.text} className={`ai-claim ${state}`}>
                <span>{claim.text}</span>
                {index < step ? (
                  <small>
                    {claim.ok ? "✓ " : "✕ "}
                    {claim.result}
                  </small>
                ) : index === step ? (
                  <small>Searching trusted sources…</small>
                ) : null}
              </li>
            );
          })}
        </ul>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-hallucination"
        predict={HALLU_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={finished}
        items={[
          {
            kind: "spot",
            prompt: "Find the hallucination in this answer. Hint: be extra careful with references.",
            parts: ["Rainwater harvesting stores rain for later use.", 'Source: "The Rain Book" by K. Menon (2015).', "Dripping taps waste water."],
            targets: [1],
            explain: "No such book can be found. A source that cannot be found must not be used.",
          },
          {
            kind: "choice",
            prompt: "A source the chatbot gave cannot be found anywhere. What should you do?",
            options: ["Use it anyway", "Do not use it", "Change the author's name"],
            answer: 1,
            explain: "If a source cannot be found, do not use it.",
          },
          {
            kind: "choice",
            prompt: "Why do AI hallucinations happen?",
            options: ["The model predicts likely-sounding words", "The model checks every fact", "The internet is slow"],
            answer: 0,
            explain: 'The model predicts likely-sounding words. It does not truly "know" or check facts.',
          },
        ]}
      />
    </>
  );
}

/* -------------------------------------------------------------- 5. Workflows */

type StepDef = { label: string; dur: number; sim: number };
type LaneStep = StepDef & { start: number };

const TRAD_STEPS: StepDef[] = [
  { label: "Brief the specialists", dur: 700, sim: 4 },
  { label: "Designer makes the poster", dur: 1100, sim: 24 },
  { label: "Video editor makes the promo", dur: 1100, sim: 24 },
  { label: "Voice artist records the voiceover", dur: 900, sim: 16 },
  { label: "Drafts sent back for approval", dur: 700, sim: 8 },
];
const GEN_STEPS: StepDef[] = [
  { label: "Write the prompts", dur: 500, sim: 3 },
  { label: "Generate poster, clip and voice", dur: 600, sim: 2 },
  { label: "Human review", dur: 500, sim: 5 },
];
const TRAD_CHANGE: StepDef = { label: "Change: back to the designer to rework", dur: 1500, sim: 24 };
const GEN_CHANGE: StepDef = { label: "Change: edit the prompt, regenerate", dur: 600, sim: 2 };
const EDITS = ["Use a dark blue background.", "Make the title text larger."];

function layout(defs: StepDef[], from: number): LaneStep[] {
  let start = from;
  return defs.map((def) => {
    const step = { ...def, start };
    start += def.dur;
    return step;
  });
}

const laneEnd = (steps: LaneStep[]) => steps.reduce((end, step) => Math.max(end, step.start + step.dur), 0);
const laneSim = (steps: LaneStep[], elapsed: number) =>
  steps.reduce((sum, step) => sum + step.sim * Math.min(1, Math.max(0, (elapsed - step.start) / step.dur)), 0);
const activeStep = (steps: LaneStep[], elapsed: number) => steps.find((step) => elapsed >= step.start && elapsed < step.start + step.dur);

function hours(value: number) {
  const total = Math.round(value);
  const days = Math.floor(total / 24);
  return days ? `${days} d ${total % 24} h` : `${total} h`;
}

function Lane({ title, steps, elapsed, started, clock }: { title: string; steps: LaneStep[]; elapsed: number; started: boolean; clock: string }) {
  const done = started && elapsed >= laneEnd(steps);
  return (
    <section className="ai-lane">
      <header>
        <p className="versus-title">{title}</p>
        <span className="ai-clock" aria-live="polite">
          {done ? "✓ " : ""}
          {clock}
        </span>
      </header>
      <ol>
        {steps.map((step, index) => {
          const state = !started || elapsed < step.start ? "" : elapsed >= step.start + step.dur ? "is-done" : "is-active";
          return (
            <li key={`${step.label}-${index}`} className={`ai-step ${state}`}>
              <span>{step.label}</span>
              <i style={{ width: `${state === "is-done" ? 100 : state === "is-active" ? Math.round(((elapsed - step.start) / step.dur) * 100) : 0}%` }} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const FLOW_PREDICT: PredictSpec = {
  context: "A college fest needs a poster, a one-minute promo video and a voiceover. Traditional workflow: a designer, a video editor and a voice artist each make one part. Gen AI workflow: you write prompts, tools generate the parts, and a human reviews them.",
  question: "After the first drafts, you request one change. Which workflow loses more time?",
  options: ["Traditional", "Gen AI", "Both lose the same"],
  answer: 0,
  explain: "In the traditional workflow the work goes back to a specialist. With Gen AI you only edit the prompt and regenerate.",
};

export function DisruptionDemo() {
  const [trad, setTrad] = useState(() => layout(TRAD_STEPS, 0));
  const [gen, setGen] = useState(() => layout(GEN_STEPS, 0));
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);
  const [changes, setChanges] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const origin = useRef(0);
  const end = Math.max(laneEnd(trad), laneEnd(gen));

  useEffect(() => {
    if (!running) return;
    if (reducedMotion()) {
      setElapsed(end);
      setRunning(false);
      return;
    }
    origin.current = performance.now() - elapsed;
    const id = window.setInterval(() => {
      const now = performance.now() - origin.current;
      setElapsed(Math.min(now, end));
      if (now >= end) setRunning(false);
    }, 50);
    return () => window.clearInterval(id);
    // elapsed is read only when a run starts, so it is left out of the dependencies.
  }, [running, end]);

  function start() {
    setTrad(layout(TRAD_STEPS, 0));
    setGen(layout(GEN_STEPS, 0));
    setElapsed(0);
    setChanges(0);
    setStarted(true);
    setRunning(true);
  }

  function requestChange() {
    setTrad((steps) => [...steps, ...layout([TRAD_CHANGE], elapsed)]);
    setGen((steps) => [...steps, ...layout([GEN_CHANGE], elapsed)]);
    setChanges((value) => value + 1);
    setRunning(true);
  }

  const tradActive = activeStep(trad, elapsed)?.label ?? "";
  const tradRole = !started || !tradActive ? 99 : /designer/i.test(tradActive) ? 1 : /editor/i.test(tradActive) ? 2 : /voice/i.test(tradActive) ? 3 : 0;
  const genRole = started && activeStep(gen, elapsed) ? 0 : 99;
  const tradSim = laneSim(trad, started ? elapsed : 0);
  const genSim = laneSim(gen, started ? elapsed : 0);
  const revealed = changes > 0 && !running;

  const prompt = `Create a bright, futuristic poster for "TechNova 2026", a college tech fest on 15 November, with circuit patterns and bold title text.${EDITS.slice(0, changes)
    .map((edit) => `\n${edit}   # edited, then regenerated`)
    .join("")}`;

  return (
    <>
      <DemoFrame
        title="Tech fest in two days"
        caption="Start both workflows for the poster, promo video and voiceover. Then request a change and compare the clocks."
        controls={
          <>
            <div className="field">
              <span className="field-label">Run</span>
              <div className="stepper-bar">
                <button type="button" className="button button-primary" onClick={start} disabled={running}>
                  {started ? "↻ Start again" : "▶ Start both"}
                </button>
                <button type="button" className="button" onClick={requestChange} disabled={!started || running || changes >= EDITS.length}>
                  ✎ Request a change
                </button>
              </div>
            </div>
            <div className="field">
              <span className="field-label">Time so far</span>
              <Readout>{`Traditional ${hours(tradSim)} · Gen AI ${Math.round(genSim)} min · changes ${changes}`}</Readout>
            </div>
            <PredictHint spec={FLOW_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={<PromptPanel code={prompt} label="Gen AI prompt" />}
      >
        <WorkflowArt tradStep={tradRole} genStep={genRole} running={running} />
        <div className="ai-lanes">
          <Lane title="Traditional" steps={trad} elapsed={elapsed} started={started} clock={hours(tradSim)} />
          <Lane title="Gen AI" steps={gen} elapsed={elapsed} started={started} clock={`${Math.round(genSim)} min`} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-disruption"
        predict={FLOW_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={revealed}
        items={[
          {
            kind: "match",
            context: "A college fest needs a poster, a one-minute promo video and a voiceover. Traditional workflow: a designer, a video editor and a voice artist each make one part. Gen AI workflow: you write prompts, tools generate the parts, and a human reviews them.",
            prompt: "In the traditional workflow, who makes each part?",
            options: [
              { id: "voice", label: "Voice artist" },
              { id: "designer", label: "Graphic designer" },
              { id: "editor", label: "Video editor" },
            ],
            slots: [
              { id: "poster", prompt: "The poster", answerId: "designer" },
              { id: "promo", prompt: "The one-minute promo", answerId: "editor" },
              { id: "vo", prompt: "The voiceover", answerId: "voice" },
            ],
            explain: "A graphic designer, a video editor and a voice artist each work separately.",
          },
          {
            kind: "choice",
            prompt: "In the Gen AI workflow, how do you make a change?",
            options: ["Restart the whole job", "Edit the prompt and regenerate", "Hire a new designer"],
            answer: 1,
            explain: "Changes are made by editing the prompt and regenerating, not by restarting the work.",
          },
          {
            kind: "choice",
            prompt: "Who still reviews Gen AI output for quality, accuracy and branding?",
            options: ["Nobody", "A human", "Another chatbot only"],
            answer: 1,
            explain: "A human still reviews the output for quality, accuracy and the college's branding.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------- 6. Gen AI vs traditional */

const PRESETS = [
  { value: "txn", label: "Bank transaction", text: "Payment ₹49,999 · 3:12 AM · new device · new city" },
  { value: "weather", label: "Weather readings", text: "Humidity 92% · pressure falling · dark clouds" },
  { value: "para", label: "Paragraph request", text: "Write a paragraph on the uses of solar energy for school students in two sentences." },
];

const CANNED: Record<string, string> = {
  txn: "A payment of ₹49,999 was made at 3:12 AM from a new device in a new city. Please check with your bank that it was you.",
  weather: "Dark clouds and falling pressure mean rain is very likely today. Carry an umbrella and plan indoor games for the afternoon.",
};

/** What a narrow, traditional model could say about this input. */
function classify(input: string): { label: string | null; note: string } {
  const p = input.toLowerCase();
  if (isRequest(input)) return { label: null, note: "Cannot do this. It only labels or predicts." };
  if (/₹|rs\.?\s?\d|payment|transaction|transfer/.test(p)) {
    const risky = /\b[0-4]:\d\d\s?am\b|night|new device|new city|abroad/.test(p);
    return { label: risky ? "suspicious" : "normal", note: "Label" };
  }
  if (/humidity|cloud|rain|pressure|weather/.test(p)) {
    const humidity = Number(p.match(/humidity\s*(\d+)/)?.[1] ?? 0);
    const score = Math.min(95, 40 + (humidity >= 80 ? 25 : 0) + (/cloud/.test(p) ? 20 : 0) + (/falling/.test(p) ? 10 : 0));
    return { label: `${score}% chance of rain`, note: "Score" };
  }
  if (/won|prize|click|lottery|otp/.test(p)) return { label: "spam", note: "Label" };
  return { label: null, note: "No label fits. It only works on its one fixed task." };
}

const VS_PREDICT: PredictSpec = {
  context: "A traditional AI machine is given this bank payment: \"Payment ₹49,999 · 3:12 AM · new device · new city\". It is built for one fixed task.",
  question: "You press Run. What will the traditional machine give back?",
  options: ["A new paragraph", "A label or a score", "A poster"],
  answer: 1,
  explain: 'Traditional AI gives a label, number or decision, like "suspicious" or "95% chance of rain". For a writing request it has nothing to give.',
};

export function GenVsTraditionalDemo() {
  const [input, setInput] = useState(PRESETS[0].text);
  const [phase, setPhase] = useState<"idle" | "busy" | "done">("busy");
  const [run, setRun] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const preset = PRESETS.find((item) => item.text === input);
  const request = isRequest(input);
  const trad = classify(input);
  const genText =
    preset && CANNED[preset.value]
      ? CANNED[preset.value]
      : request
        ? sampleOutput(input).text
        : `Here is a short note about your input: ${input.replace(/ · /g, ", ")}. Check the details and decide what to do next.`;
  useDelay(phase === "busy", 900, () => {
    setPhase("done");
    setRun((value) => value + 1);
  });
  const typed = useTypewriter(genText, phase === "done" ? run : 0);
  const artLabel = trad.label ? (trad.label.length > 11 ? trad.label.split(" ")[0] : trad.label) : "cannot";

  return (
    <>
      <DemoFrame
        title="One input, two machines"
        caption="Pick an input or type your own, then run both machines. Traditional AI decides about the data. Generative AI writes something new."
        controls={
          <>
            <div className="field">
              <Chips
                label="Input"
                options={PRESETS.map((item) => ({ value: item.text, label: item.label }))}
                value={input}
                onChange={(value) => {
                  setInput(value);
                  setPhase("busy");
                }}
              />
              <More label="Type your own input or prompt">
                <textarea
                  className="ai-textarea"
                  rows={3}
                  value={input}
                  aria-label="Your input"
                  onChange={(event) => {
                    setInput(event.target.value);
                    setPhase("busy");
                  }}
                />
                {request ? <PromptMeter checks={promptChecks(input)} /> : <p className="panel-note">This is data, not a prompt. Start with "Write…" to see the prompt-quality meter.</p>}
              </More>
            </div>
            <div className="field">
              <span className="field-label">Run</span>
              <button type="button" className="button button-primary ai-run" onClick={() => setPhase("busy")} disabled={!input.trim() || phase === "busy"}>
                ▶ Run both machines
              </button>
              <PredictHint spec={VS_PREDICT} guess={guess} onGuess={setGuess} revealed={phase === "done"} />
            </div>
          </>
        }
        footer={
          <PromptPanel
            label="Input → output"
            code={`Input: ${input || "(empty)"}\nTraditional AI → ${phase === "done" ? (trad.label ?? "no output (not its fixed task)") : "…"}\nGenerative AI → ${phase === "done" ? `a new piece of text (${words(genText)} words)` : "…"}`}
          />
        }
      >
        <p className="ai-input">
          <span className="stage-label">Input</span>
          <span>{input || "…"}</span>
        </p>
        <div className="ai-machines">
          <section className="ai-machine">
            <LabelBrainArt result={phase === "done" ? artLabel : null} busy={phase === "busy"} />
            <div className="ai-machine-out">
              {phase === "busy" ? (
                <span className="ai-busy" aria-label="Working" />
              ) : phase === "done" ? (
                <span className="ai-stamp">{trad.label ? `${trad.note}: ${trad.label}` : `✕ ${trad.note}`}</span>
              ) : (
                <span className="stage-label">Waiting</span>
              )}
            </div>
          </section>
          <section className="ai-machine">
            <MakerBrainArt made={typed.done} busy={phase === "busy" || typed.typing} />
            <div className="ai-machine-out">
              {phase === "busy" ? (
                <span className="ai-busy" aria-label="Working" />
              ) : phase === "done" ? (
                <p className="ai-doc">
                  <Typed shown={typed.shown} typing={typed.typing} />
                </p>
              ) : (
                <span className="stage-label">Waiting</span>
              )}
            </div>
          </section>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-vs"
        predict={VS_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={phase === "done"}
        items={[
          {
            kind: "choice",
            prompt: '"95% chance of rain" is the output of…',
            options: ["Traditional AI", "Generative AI"],
            answer: 0,
            explain: "It is a score about existing data. Traditional AI predicts; it does not create content.",
          },
          {
            kind: "choice",
            prompt: "Which input style does Generative AI take?",
            options: ["Structured data such as numbers or records", "A prompt in plain language"],
            answer: 1,
            explain: "Generative AI takes a natural-language prompt. Traditional AI usually takes structured data.",
          },
          {
            kind: "choice",
            prompt: "Which kind of AI can handle many different tasks with the same model?",
            options: ["Traditional AI", "Generative AI"],
            answer: 1,
            explain: "Traditional AI is built for one narrow task. Generative AI can handle many tasks.",
          },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------- 7. Responsible use */

const PRIVATE = [
  { id: "name", text: "Ravi Kumar" },
  { id: "phone", text: "98765 43210" },
  { id: "aadhaar", text: "1234 5678 9012" },
] as const;

type PrivateId = (typeof PRIVATE)[number]["id"];

function PrivateText({ masked, text, onMask, disabled }: { masked: boolean; text: string; onMask: () => void; disabled: boolean }) {
  return (
    <button type="button" className={masked ? "ai-private is-masked" : "ai-private"} onClick={onMask} disabled={masked || disabled} aria-label={masked ? "Masked" : `Mask ${text}`}>
      {masked ? "[removed]" : text}
    </button>
  );
}

const SAFE_PREDICT: PredictSpec = {
  context: "A student types this prompt into a chatbot: \"I am Ravi Kumar, phone 98765 43210, Aadhaar 1234 5678 9012. Help me outline an assignment on renewable energy in India.\"",
  question: "Before you send this prompt, what should you do?",
  options: ["Send it as it is", "Remove the name, phone and Aadhaar numbers", "Add your password too"],
  answer: 1,
  explain: "Never type personal details such as phone numbers, passwords or Aadhaar numbers. Whatever you type may be stored by the provider.",
};

export function ResponsibleUseDemo() {
  const [hidden, setHidden] = useState<Set<PrivateId>>(new Set());
  const [verified, setVerified] = useState(false);
  const [own, setOwn] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const masked = hidden.size === PRIVATE.length;
  const done = [masked, verified, own].filter(Boolean).length;
  const percent = Math.round((done / 3) * 100);
  const show = (id: PrivateId) => (hidden.has(id) ? "[removed]" : PRIVATE.find((item) => item.id === id)?.text);
  const mask = (id: PrivateId) => setHidden((current) => new Set(current).add(id));
  const prompt = `I am ${show("name")}, phone ${show("phone")}, Aadhaar ${show("aadhaar")}.\nHelp me outline an assignment on renewable energy in India.`;
  const stepTitle = !masked ? "1 · Mask the private details" : !verified ? "2 · Verify the chatbot's figure" : !own ? "3 · Write in your own words" : "All three steps done";

  return (
    <>
      <DemoFrame
        title="Assignment helper"
        caption="Three responsible steps for an assignment on renewable energy in India. Figures are sample values."
        controls={
          <>
            <button
              type="button"
              className={masked ? "button button-done ai-run" : "button button-primary ai-run"}
              onClick={() => setHidden(new Set(PRIVATE.map((item) => item.id)))}
              disabled={masked}
            >
              {masked ? "✓ Privacy protected" : `1 · Protect privacy (${PRIVATE.length - hidden.size} left)`}
            </button>
            <button type="button" className={verified ? "button button-done ai-run" : "button button-primary ai-run"} onClick={() => setVerified(true)} disabled={!masked || verified}>
              {verified ? "✓ Figure verified" : "2 · Verify the figure"}
            </button>
            <button type="button" className={own ? "button button-done ai-run" : "button button-primary ai-run"} onClick={() => setOwn(true)} disabled={!verified || own}>
              {own ? "✓ In my own words" : "3 · Write in your own words"}
            </button>
            <button
              type="button"
              className="button button-small"
              onClick={() => {
                setHidden(new Set());
                setVerified(false);
                setOwn(false);
              }}
            >
              Reset
            </button>
            <PredictHint spec={SAFE_PREDICT} guess={guess} onGuess={setGuess} revealed={masked} />
          </>
        }
        footer={<PromptPanel code={prompt} label="Prompt sent to the chatbot" />}
      >
        <ShieldArt masked={masked} />
        <div className="ai-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Responsible use">
          <span style={{ width: `${percent}%` }} />
        </div>
        <p className="stage-label">
          Responsible use {percent}% · {stepTitle}
        </p>
        <div className="ai-card">
          {!masked ? (
            <p>
              I am <PrivateText masked={hidden.has("name")} text="Ravi Kumar" onMask={() => mask("name")} disabled={false} />, phone{" "}
              <PrivateText masked={hidden.has("phone")} text="98765 43210" onMask={() => mask("phone")} disabled={false} />, Aadhaar{" "}
              <PrivateText masked={hidden.has("aadhaar")} text="1234 5678 9012" onMask={() => mask("aadhaar")} disabled={false} />. Help me outline an
              assignment on renewable energy in India.
            </p>
          ) : !verified ? (
            <p>
              Chatbot: installed solar capacity is <span className="ai-old">40 GW</span>. Check it before you use it.
            </p>
          ) : !own ? (
            <p>
              Verified: <strong className="ai-new">82 GW</strong>, a newer value from an official government energy website. AI outline: Introduction · Types · Growth
              in India · Conclusion.
            </p>
          ) : (
            <p>
              In my own words: India is adding more solar and wind power every year, so less coal is needed for electricity. <em>AI use mentioned: outline help.</em>
            </p>
          )}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-responsible"
        predict={SAFE_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={masked}
        items={[
          {
            kind: "spot",
            prompt: "Mask all private details before sending. Click each one.",
            parts: ["Explain solar energy for my assignment.", "My password is sun123.", "My Aadhaar is 1234 5678 9012.", "Use simple words.", "Call me on 98765 43210."],
            targets: [1, 2, 4],
            explain: "Passwords, Aadhaar numbers and phone numbers must never go into a prompt.",
          },
          {
            kind: "choice",
            context: "A student asks a chatbot for help with an assignment on renewable energy in India. The chatbot says: \"Installed solar capacity is 40 GW.\"",
            prompt: "The chatbot gives a capacity figure. What do you do next?",
            options: ["Copy it into the assignment", "Cross-check it with an official website or textbook"],
            answer: 1,
            explain: "Verify every number, date, name and quote with a trusted source.",
          },
          {
            kind: "choice",
            prompt: "You used AI for an outline, and your college asks students to mention AI use. What do you do?",
            options: ["Say nothing", "Mention it honestly"],
            answer: 1,
            explain: "Follow college rules: check whether AI use is allowed, and mention it honestly if required.",
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------- 8. Pre-trained vs fine-tuned */

const EXAM_QUESTIONS = {
  hallucination: {
    label: "AI hallucination",
    question: "What is an AI hallucination? (2 marks)",
    general: "An AI hallucination is an output that is not grounded in reality. It is a known issue in large language models and an active area of research.",
    tuned:
      "From your notes (F4): an AI hallucination is when a Gen AI tool gives an answer that sounds confident and correct but is actually false or made up. Example: a chatbot gives a book that does not exist.",
  },
  tools: {
    label: "Content types",
    question: "List four content types with one example tool each. (2 marks)",
    general: "Generative AI can make many kinds of content, such as text, images, audio, video, 3D models and more. Popular tools change often.",
    tuned: "From your notes (F3): Text – ChatGPT · Image – Midjourney · Audio / voice – ElevenLabs · Code – GitHub Copilot.",
  },
} as const;

type ExamKey = keyof typeof EXAM_QUESTIONS;

const MODEL_PREDICT: PredictSpec = {
  question: "Which model will answer in the wording of your college's own notes?",
  options: ["Pre-trained", "Fine-tuned"],
  answer: 1,
  explain: "The fine-tuned model was trained further on the college's notes and past papers, so its answers match the syllabus.",
};

export function ModelsDemo() {
  const [model, setModel] = useState<"pre" | "tuned">("pre");
  const [q, setQ] = useState<ExamKey>("hallucination");
  const [run, setRun] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const [asked, setAsked] = useState<Set<string>>(new Set());
  const item = EXAM_QUESTIONS[q];
  const answer = model === "pre" ? item.general : item.tuned;
  const typed = useTypewriter(answer, run);
  const triedBoth = asked.has("pre") && asked.has("tuned");

  useEffect(() => {
    if (typed.done) setAsked((current) => (current.has(model) ? current : new Set(current).add(model)));
  }, [typed.done, model]);

  return (
    <>
      <DemoFrame
        title='"Exam Helper" chatbot'
        caption="Ask a syllabus question, then switch models and ask again. Compare the two answers."
        controls={
          <>
            <Segmented
              label="Model"
              value={model}
              onChange={(value) => {
                setModel(value);
                setRun((current) => current + 1);
              }}
              options={[
                { value: "pre", label: "Pre-trained" },
                { value: "tuned", label: "Fine-tuned" },
              ]}
            />
            <Segmented
              label="Syllabus question"
              value={q}
              onChange={(value) => {
                setQ(value);
                setRun((current) => current + 1);
              }}
              options={(Object.keys(EXAM_QUESTIONS) as ExamKey[]).map((value) => ({ value, label: EXAM_QUESTIONS[value].label }))}
            />
            <button type="button" className="button button-primary ai-run" onClick={() => setRun((value) => value + 1)} disabled={typed.typing}>
              ▶ Ask
            </button>
            <Readout>{guess != null && !triedBoth ? `Ask both models to check your prediction (${asked.size} of 2).` : model === "pre" ? "Gemini · broad, general data" : "Llama · plus college notes and past papers"}</Readout>
            <PredictHint spec={MODEL_PREDICT} guess={guess} onGuess={setGuess} revealed={triedBoth} />
          </>
        }
        footer={
          <PromptPanel
            label="Model"
            code={
              model === "pre"
                ? `Model:      Gemini (pre-trained)\nTrained on: broad, general data\nQuestion:   ${item.question}`
                : `Model:      Llama (fine-tuned)\nTrained on: general data + college notes + past papers\nQuestion:   ${item.question}`
            }
          />
        }
      >
        <ModelArt tuned={model === "tuned"} />
        <div className="ai-chat">
          <Bubble who="user">{item.question}</Bubble>
          {run > 0 ? (
            <Bubble who="bot" tone={typed.done ? (model === "pre" ? "is-general" : "is-matched") : undefined}>
              <Typed shown={typed.shown} typing={typed.typing} />
              {typed.done ? <span className="ai-tag">{model === "pre" ? "General answer" : "✓ Matches the syllabus"}</span> : null}
            </Bubble>
          ) : null}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-models"
        predict={MODEL_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={triedBoth}
        items={[
          {
            kind: "choice",
            prompt: "A model trained on broad, general data and ready for many everyday tasks is…",
            options: ["Pre-trained", "Fine-tuned"],
            answer: 0,
            explain: "A pre-trained model is trained on broad, general data and is ready to use for many everyday tasks.",
          },
          {
            kind: "choice",
            prompt: "The college wants answers that match its own syllabus. What should it do?",
            options: ["Use a pre-trained model as it is", "Fine-tune a model on its notes and past papers"],
            answer: 1,
            explain: "Fine-tuning on domain-specific data makes the model an expert in that narrow area.",
          },
          {
            kind: "choice",
            prompt: "Fine-tuning starts from…",
            options: ["Nothing: a brand-new model", "A pre-trained model"],
            answer: 1,
            explain: "A fine-tuned model takes a pre-trained model and trains it further.",
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------ 9. Open vs closed source */

const SITUATIONS = {
  private: { label: "Keep student data private", best: "open", focus: "Privacy" },
  quick: { label: "Start quickly, no technical skills", best: "closed", focus: "Setup effort" },
  custom: { label: "Small budget, heavy customising", best: "open", focus: "Customisation" },
  support: { label: "Need official support", best: "closed", focus: "Support" },
} as const;

const MODELS = {
  open: {
    name: "Llama",
    kind: "Open-source",
    path: ["College app", "College server (Llama)"],
    meters: { Cost: 15, Privacy: 90, "Setup effort": 80, Customisation: 90 },
    words: { Cost: "Usually free", Privacy: "Runs on own computers", "Setup effort": "Needs technical effort", Customisation: "Highly customisable" },
    support: "Community support",
  },
  closed: {
    name: "GPT-4",
    kind: "Closed-source",
    path: ["College app", "Internet", "Provider's server (GPT-4)"],
    meters: { Cost: 70, Privacy: 30, "Setup effort": 15, Customisation: 30 },
    words: { Cost: "Usually paid plans", Privacy: "Data goes to the provider", "Setup effort": "Easy to start", Customisation: "Limited" },
    support: "Official company support",
  },
} as const;

type SituationKey = keyof typeof SITUATIONS;
type ModelKey = keyof typeof MODELS;

const OPEN_PREDICT: PredictSpec = {
  context: "A college wants an AI chatbot for its students. It can pick Llama, an open-source model, or GPT-4, a closed-source model made by a company.",
  question: "If the college picks GPT-4, where does a student's question go?",
  options: ["Stays on the college server", "Goes to the provider's server", "Is not sent anywhere"],
  answer: 1,
  explain: "GPT-4 is closed-source. It is used through the company's service, so data goes to the provider's servers.",
};

export function OpenClosedDemo() {
  const [situation, setSituation] = useState<SituationKey>("private");
  const [model, setModel] = useState<ModelKey>("open");
  const [guess, setGuess] = useState<number | null>(null);
  const [sawClosed, setSawClosed] = useState(false);
  const s = SITUATIONS[situation];
  const m = MODELS[model];
  const fit = s.best === model;
  const revealed = sawClosed || model === "closed";

  return (
    <>
      <DemoFrame
        title="Where does the data go?"
        caption="Pick a situation and a model. Watch where a student's question travels, and compare the meters."
        controls={
          <>
            <Segmented
              label="Situation"
              value={situation}
              onChange={setSituation}
              options={(Object.keys(SITUATIONS) as SituationKey[]).map((value) => ({ value, label: SITUATIONS[value].label }))}
            />
            <Segmented
              label="Model"
              value={model}
              onChange={(value) => {
                setModel(value);
                if (value === "closed") setSawClosed(true);
              }}
              options={[
                { value: "open", label: "Open · Llama" },
                { value: "closed", label: "Closed · GPT-4" },
              ]}
            />
            <Readout>{fit ? `Good fit: ${m.kind.toLowerCase()} suits this situation.` : `Weaker fit: try ${model === "open" ? "closed-source" : "open-source"} here.`}</Readout>
            <PredictHint spec={OPEN_PREDICT} guess={guess} onGuess={setGuess} revealed={guess != null && revealed} />
          </>
        }
        footer={
          <PromptPanel
            label="Data path"
            code={`Situation: ${s.label}\nModel:     ${m.name} (${m.kind.toLowerCase()})\nData path: ${m.path.join(" → ")}\nSupport:   ${m.support}`}
          />
        }
      >
        <ServersArt model={model} />
        <dl className="ai-meters">
          {(Object.keys(m.meters) as (keyof typeof m.meters)[]).map((name) => (
            <div key={name} className={s.focus === name ? "ai-meter is-focus" : "ai-meter"}>
              <dt>{name}</dt>
              <dd>
                <span className="ai-meter-bar">
                  <span style={{ width: `${m.meters[name]}%` }} />
                </span>
                <small>{m.words[name]}</small>
              </dd>
            </div>
          ))}
          <div className={s.focus === "Support" ? "ai-meter is-focus" : "ai-meter"}>
            <dt>Support</dt>
            <dd>
              <small>{m.support}</small>
            </dd>
          </div>
        </dl>
      </DemoFrame>
      <PracticeDock
        topicId="genai"
        conceptId="genai-open"
        predict={OPEN_PREDICT}
        guess={guess}
        onGuess={setGuess}
        revealed={guess != null && revealed}
        items={[
          {
            kind: "choice",
            prompt: "Pick open or closed source: the college must keep student data on its own servers.",
            options: ["Open-source", "Closed-source"],
            answer: 0,
            explain: "Open-source model files can be downloaded and run on the college's own computers.",
          },
          {
            kind: "choice",
            prompt: "Pick open or closed source: a club with no technical skills wants to start today.",
            options: ["Open-source", "Closed-source"],
            answer: 1,
            explain: "Closed-source models are easy to start. Open-source needs technical effort.",
          },
          {
            kind: "choice",
            prompt: "Which of these is an open-source model?",
            options: ["GPT-4", "Llama", "Gemini"],
            answer: 1,
            explain: "Llama and Mistral are open-source. GPT-4, Claude and Gemini are closed-source.",
          },
        ]}
      />
    </>
  );
}
