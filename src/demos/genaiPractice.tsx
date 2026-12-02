import { useEffect, useRef, useState, type ReactNode } from "react";
import { CodeBlock } from "../components/CodeBlock";
import { DragCheck, type DragOption, type DragSlot } from "../components/DragCheck";
import { revisedKey, saveChallenges, useChallenges } from "../progress";
import type { TopicId } from "../types";
import { Celebrate } from "./shared/Picture";
import { highlightPy, isPythonLabel } from "./shared/syntax";
import { useUnit } from "./shared/unit";

/* ---------------------------------------------- shared demo helpers (AI tools) */

export function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Reveals `text` a few characters at a time, like a chatbot typing. Restarts whenever `runId` changes; 0 shows nothing. */
export function useTypewriter(text: string, runId: number, step = 2, every = 22) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (runId === 0) {
      setCount(0);
      return;
    }
    if (reducedMotion()) {
      setCount(text.length);
      return;
    }
    setCount(0);
    const id = window.setInterval(() => {
      setCount((value) => {
        const next = Math.min(text.length, value + step);
        if (next >= text.length) window.clearInterval(id);
        return next;
      });
    }, every);
    return () => window.clearInterval(id);
  }, [text, runId, step, every]);
  return { shown: text.slice(0, count), typing: runId > 0 && count < text.length, done: runId > 0 && count >= text.length };
}

/**
 * Calls `onDone` after `ms`, only while `active` is true.
 * Pass the current step as `tick` when `active` stays true across several steps, so the timer restarts each step.
 */
export function useDelay(active: boolean, ms: number, onDone: () => void, tick: number = 0) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!active) return;
    const id = window.setTimeout(() => done.current(), reducedMotion() ? 0 : ms);
    return () => window.clearTimeout(id);
  }, [active, ms, tick]);
}

export function Bubble({ who, children, tone }: { who: "user" | "bot"; children: ReactNode; tone?: string }) {
  return (
    <div className={`ai-msg ai-msg-${who}${tone ? ` ${tone}` : ""}`}>
      <span className="ai-msg-who">{who === "user" ? "You" : "AI"}</span>
      <div className="ai-msg-text">{children}</div>
    </div>
  );
}

export function Typed({ shown, typing }: { shown: string; typing: boolean }) {
  return (
    <>
      {shown}
      {typing ? <span className="ai-cursor" aria-hidden="true" /> : null}
    </>
  );
}

export const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

/* ------------------------------------------------------------- small parts */

/** A "Show more" toggle that keeps the first view short. */
export function More({ label = "Show more", children }: { label?: string; children: ReactNode }) {
  return (
    <details className="ai-more">
      <summary>{label}</summary>
      <div className="ai-more-body">{children}</div>
    </details>
  );
}

/**
 * The dark code panel under the stage. Long prompts wrap instead of running off the side.
 * Any `highlights` (for example the chips the student picked) are marked inside the prompt.
 */
export function PromptPanel({ code, label, highlights = [] }: { code: string; label: string; highlights?: (string | null | undefined)[] }) {
  const { upgraded } = useUnit();
  const marks = highlights.filter((item): item is string => Boolean(item && item.trim())).sort((a, b) => b.length - a.length);
  if (upgraded && !marks.length && isPythonLabel(label)) {
    return (
      <div className="ai-code-wrap">
        <figure className="code">
          <figcaption>{label}</figcaption>
          <pre>
            <code>{highlightPy(code)}</code>
          </pre>
        </figure>
      </div>
    );
  }
  if (!marks.length) {
    return (
      <div className="ai-code-wrap">
        <CodeBlock code={code} label={label} />
      </div>
    );
  }
  const pattern = new RegExp(`(${marks.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  return (
    <div className="ai-code-wrap">
      <figure className="code">
        <figcaption>{label}</figcaption>
        <pre>
          <code>
            {code.split(pattern).map((piece, index) =>
              marks.includes(piece) ? (
                <mark key={`${index}-${piece}`} className="ai-hl">
                  {piece}
                </mark>
              ) : (
                piece
              ),
            )}
          </code>
        </pre>
      </figure>
    </div>
  );
}

/** Chips that look exactly like the Keyframes controls (from / 50% / to). */
export function Chips({
  label,
  options,
  value,
  onChange,
  multi,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string | null | Set<string>;
  onChange: (value: string) => void;
  multi?: boolean;
}) {
  const on = (option: string) => (multi && value instanceof Set ? value.has(option) : value === option);
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="segmented" role="group" aria-label={label}>
        {options.map((option) => (
          <button key={option.value} type="button" aria-pressed={on(option.value)} onClick={() => onChange(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ predict first */

export type PredictSpec = { question: string; options: string[]; answer: number; explain: string };

/**
 * A small, optional "What will happen?" box beside the demo's controls. It never blocks anything:
 * the student can skip it. Once they pick an answer, the demo's own result reveals whether it was right.
 */
export function PredictHint({
  spec,
  guess,
  onGuess,
  revealed,
}: {
  spec: PredictSpec;
  guess: number | null;
  onGuess?: (value: number | null) => void;
  revealed: boolean;
}) {
  const right = guess === spec.answer;
  if (guess != null && revealed) {
    return (
      <div className={right ? "ai-predict is-right" : "ai-predict is-wrong"} role="status">
        <p className="ai-predict-result">
          <strong>{right ? "✓ Your prediction was right." : `✕ Not quite: ${spec.options[spec.answer]}.`}</strong> {spec.explain}
        </p>
        {onGuess ? (
          <button type="button" className="ai-link" onClick={() => onGuess(null)}>
            Predict again
          </button>
        ) : null}
      </div>
    );
  }
  return (
    <details className="ai-predict" open={guess != null ? true : undefined}>
      <summary>
        <span className="ai-predict-label">What will happen? · optional</span>
        <span className="ai-predict-q">{spec.question}</span>
      </summary>
      <div className="ai-predict-options" role="group" aria-label={spec.question}>
        {spec.options.map((option, index) => (
          <button key={option} type="button" aria-pressed={guess === index} onClick={() => onGuess?.(guess === index ? null : index)}>
            <span className="check-letter" aria-hidden="true">
              {String.fromCharCode(65 + index)}
            </span>
            {option}
          </button>
        ))}
      </div>
      {guess != null ? <p className="panel-note">Locked in. Now try the demo to see if you were right.</p> : null}
    </details>
  );
}

/* --------------------------------------------------------- prompt quality */

export type QualityCheck = { label: string; tip: string; ok: boolean };

const TASK = /\b(write|create|make|list|give|explain|summari[sz]e|draw|design|generate|compose|describe|suggest|plan)\b/i;
const DETAIL = /\b(for|with|mention|include|using|that)\b/i;
const FORMAT =
  /((\d+|one|two|three|four|five|six|ten|hundred)[\s-]*(line|word|point|tip|sentence|slogan|bullet|minute|second)s?\b)|\b(as a (numbered )?list|as a table|bullet points|short paragraph)\b/i;
const VOICE = /\b(act as|you are|friendly|formal|simple words|polite|funny|warm|tone|style)\b/i;

/** True when the text asks for something to be made (a request), not just data. */
export const isRequest = (text: string) => TASK.test(text);

export function findTopic(prompt: string): string | null {
  const match = prompt.match(
    /\b(?:on|about)\s+(?:the\s+)?([a-z][a-z' -]{1,40}?)(?=\s+(?:in|for|with|as|using|and|that|to|on)\b|[.,!?"]|$)/i,
  );
  return match ? match[1].trim() : null;
}

export function promptChecks(prompt: string): QualityCheck[] {
  const topic = findTopic(prompt);
  return [
    { label: "Clear task", tip: "start with a task such as Write, List or Create", ok: TASK.test(prompt) },
    { label: "Details", tip: 'add who it is for, e.g. "for school students"', ok: Boolean(topic) && DETAIL.test(prompt) },
    { label: "Format", tip: 'add a format, e.g. "in four lines"', ok: FORMAT.test(prompt) },
    { label: "Role or tone", tip: 'add a role or tone, e.g. "Use a friendly tone"', ok: VOICE.test(prompt) },
  ];
}

export function qualityScore(checks: { ok: boolean }[]) {
  return Math.round((checks.filter((check) => check.ok).length / checks.length) * 100);
}

/** A bar and the next tip. The full checklist sits behind "Show more". */
export function PromptMeter({ checks }: { checks: QualityCheck[] }) {
  const score = qualityScore(checks);
  const label = score >= 75 ? "Strong" : score >= 50 ? "Good" : score > 0 ? "Weak" : "Empty";
  const next = checks.find((check) => !check.ok);
  return (
    <div className="ai-quality">
      <p className="ai-quality-head">
        <span className="field-label">Prompt quality</span>
        <strong>
          {label} · {score}%
        </strong>
      </p>
      <span className="ai-meter-bar" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} aria-label="Prompt quality">
        <span style={{ width: `${score}%` }} />
      </span>
      <p className="panel-note">{next ? `Tip: ${next.tip}.` : "✓ Task, details, format and tone are all there."}</p>
      <More label="What makes a good prompt?">
        <ul className="ai-quality-list">
          {checks.map((check) => (
            <li key={check.label} className={check.ok ? "is-ok" : ""}>
              <span aria-hidden="true">{check.ok ? "✓" : "○"}</span> {check.label}
            </li>
          ))}
        </ul>
      </More>
    </div>
  );
}

/** `value` goes into the prompt; `label` is the short text on the chip. */
export type ChipGroup = { name: string; options: { value: string; label: string }[] };

/** The `primary` groups show straight away; the rest and the free-text box sit behind "Show more". */
export function PromptBuilder({
  groups,
  primary,
  picked,
  onPick,
  extra,
  onExtra,
}: {
  groups: ChipGroup[];
  primary: string[];
  picked: Record<string, string | null>;
  onPick: (group: string, value: string | null) => void;
  extra: string;
  onExtra: (value: string) => void;
}) {
  const row = (group: ChipGroup) => (
    <Chips
      key={group.name}
      label={group.name}
      options={group.options}
      value={picked[group.name] ?? null}
      onChange={(value) => onPick(group.name, picked[group.name] === value ? null : value)}
    />
  );
  return (
    <>
      {groups.filter((group) => primary.includes(group.name)).map(row)}
      <More label="More prompt parts, or type your own">
        {groups.filter((group) => !primary.includes(group.name)).map(row)}
        <label className="field">
          <span className="field-label">Your own words</span>
          <textarea className="ai-textarea" rows={2} value={extra} placeholder="Add words, or type a whole prompt" onChange={(event) => onExtra(event.target.value)} />
        </label>
      </More>
    </>
  );
}

export function buildPrompt(groups: ChipGroup[], picked: Record<string, string | null>, extra: string) {
  return [...groups.map((group) => picked[group.name]), extra.trim()].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}

/* -------------------------------------------- sample output for any prompt */

const NUMBER: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };

function countOf(prompt: string, unit: RegExp, fallback: number) {
  const match = prompt.match(new RegExp(`(\\d+|one|two|three|four|five|six)[\\s-]*(?:${unit.source})`, "i"));
  if (!match) return fallback;
  const value = NUMBER[match[1].toLowerCase()] ?? Number(match[1]);
  return Math.max(1, Math.min(6, value || fallback));
}

const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export type SampleKind = "poem" | "email" | "list" | "paragraph";

/** A short, made-up sample answer so the student can see how the prompt shapes the output. Not a real model. */
export function sampleOutput(prompt: string): { kind: SampleKind; text: string; vague: boolean } {
  const p = prompt.toLowerCase();
  const topic = findTopic(prompt) ?? "your topic";
  const vague = qualityScore(promptChecks(prompt)) < 50;
  const friendly = /friendly|warm/.test(p);

  if (/poem|poet|rhyme/.test(p)) {
    if (vague) return { kind: "poem", vague, text: "Here is a poem.\nThe day is nice, the sky is wide,\nThere are many things outside." };
    const lines = countOf(prompt, /lines?/, 4);
    const pool = /monsoon|rain/.test(p)
      ? ["Grey clouds gather over the hill,", "The first drops fall, the air is still,", "The fields drink deep, the rivers run,", "The monsoon sings till day is done.", "The puddles shine, the frogs reply,", "And green returns beneath the sky."]
      : [`The ${topic} comes softly into view,`, "It makes the morning feel brand new,", "We stop, we look, we hear its song,", `The ${topic} stays with us all day long.`, "We write it down so we remember,", "From early June to late December."];
    return { kind: "poem", vague, text: pool.slice(0, lines).join("\n") };
  }

  if (/email|mail|letter/.test(p)) {
    if (vague) return { kind: "email", vague, text: "Hi,\nI am writing to you about something.\nThanks." };
    if (/leave/.test(p))
      return {
        kind: "email",
        vague,
        text: `Dear Ma'am,\nI request leave on Friday as I have a family function. I will complete the missed work on Monday.\n${friendly ? "Thank you so much for understanding!" : "Thank you."}\nRavi`,
      };
    return { kind: "email", vague, text: `Dear Sir/Ma'am,\nI am writing about ${topic}. I would like to share a short update and ask for your guidance.\n${friendly ? "Thanks a lot, and have a great day!" : "Thank you."}\nRavi` };
  }

  if (/slogan|list|points|tips|ideas|steps|bullet/.test(p)) {
    if (vague) return { kind: "list", vague, text: "1. Be good.\n2. Do more.\n3. Think big." };
    const count = countOf(prompt, /points?|tips?|slogans?|ideas?|steps?|bullets?/, 3);
    const pool = /water/.test(p)
      ? ["Every drop counts.", "Turn off the tap, turn on the future.", "Save water today, live better tomorrow.", "Fix the leak, save the week.", "Catch the rain, it is not in vain.", "Less waste, more taste."]
      : [`${cap(topic)} matters to everyone.`, `Learn one new fact about ${topic} today.`, `Share what you know about ${topic}.`, `Small steps on ${topic} make a big change.`, `Ask a question about ${topic}.`, `Teach a friend about ${topic}.`];
    return { kind: "list", vague, text: pool.slice(0, count).map((line, index) => `${index + 1}. ${line}`).join("\n") };
  }

  if (vague) return { kind: "paragraph", vague, text: "This is a paragraph. It talks about many things in a general way." };
  if (/solar/.test(p))
    return {
      kind: "paragraph",
      vague,
      text: "Solar energy lights homes, heats water and runs water pumps on farms. Rooftop panels cut electricity bills, and solar lamps help villages far from the grid.",
    };
  return {
    kind: "paragraph",
    vague,
    text: `${cap(topic)} is part of our daily life. It affects how we live, study and work. Learning a little about ${topic} helps us make better choices.`,
  };
}

/* ------------------------------------------- practice: predict + challenges */

export type Challenge =
  | { kind: "choice"; prompt: string; options: string[]; answer: number; explain: string; hint?: string; proof?: string }
  | { kind: "spot"; prompt: string; parts: string[]; targets: number[]; explain: string }
  | { kind: "match"; prompt: string; options: DragOption[]; slots: DragSlot[]; explain: string };

function Feedback({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p className={ok ? "board-ok" : "board-miss"} role="status">
      <strong>{ok ? "Correct." : "Not this one."}</strong> {text}
    </p>
  );
}

function ChoiceItem({ item, onResult }: { item: Extract<Challenge, { kind: "choice" }>; onResult: (ok: boolean) => void }) {
  const { upgraded } = useUnit();
  if (upgraded) return <TeachChoice item={item} onResult={onResult} />;
  return <PlainChoice item={item} onResult={onResult} />;
}

/** Highlights the stage parts that prove an answer (a CSS selector inside the same demo card) for a few seconds. */
function useProof(selector: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const show = () => {
    if (!selector) return;
    const card = ref.current?.closest(".ai-unit");
    const found = card ? Array.from(card.querySelectorAll<HTMLElement>(selector)) : [];
    found.forEach((el) => {
      el.classList.remove("is-proof");
      void el.offsetWidth;
      el.classList.add("is-proof");
      window.setTimeout(() => el.classList.remove("is-proof"), 2600);
    });
    found[0]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  return { ref, show };
}

/**
 * Teaching mode: a first wrong answer shows a hint and lets the student try again; a second wrong answer
 * shows the right one with the reason. A right answer gets a small tick pop and the one-line reason.
 * Only a right answer on the first try counts towards the score.
 */
function TeachChoice({ item, onResult }: { item: Extract<Challenge, { kind: "choice" }>; onResult: (ok: boolean) => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const proof = useProof(item.proof);
  const right = picked === item.answer;
  const revealed = right || wrong.length >= 2;
  return (
    <div ref={proof.ref} className="teach">
      <div className="check-options ai-options" role="group" aria-label={item.prompt}>
        {item.options.map((option, index) => {
          const isWrong = wrong.includes(index);
          const isRight = revealed && index === item.answer;
          return (
            <button
              key={option}
              type="button"
              className={isRight ? "is-correct" : isWrong ? "is-wrong" : undefined}
              aria-disabled={revealed || isWrong}
              onClick={() => {
                if (revealed || isWrong) return;
                setPicked(index);
                if (index === item.answer) {
                  onResult(wrong.length === 0);
                  proof.show();
                } else {
                  const next = [...wrong, index];
                  setWrong(next);
                  if (next.length >= 2) {
                    onResult(false);
                    proof.show();
                  }
                }
              }}
            >
              <span className="check-letter" aria-hidden="true">
                {isRight ? "✓" : isWrong ? "✕" : String.fromCharCode(65 + index)}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      {right ? (
        <p className="board-ok teach-msg" role="status">
          <Celebrate show />
          <strong>{wrong.length === 0 ? "Correct!" : "Got it."}</strong> {item.explain}
        </p>
      ) : revealed ? (
        <p className="board-miss teach-msg" role="status">
          <strong>The answer is {item.options[item.answer]}.</strong> {item.explain}
        </p>
      ) : wrong.length === 1 ? (
        <p className="teach-hint" role="status">
          <strong>Not quite. Hint:</strong> {item.hint ?? "Look at the stage above again, then try once more."}
        </p>
      ) : null}
    </div>
  );
}

function PlainChoice({ item, onResult }: { item: Extract<Challenge, { kind: "choice" }>; onResult: (ok: boolean) => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked != null;
  return (
    <>
      <div className="check-options ai-options" role="group" aria-label={item.prompt}>
        {item.options.map((option, index) => {
          const correct = answered && index === item.answer;
          const wrong = answered && picked === index && index !== item.answer;
          return (
            <button
              key={option}
              type="button"
              className={correct ? "is-correct" : wrong ? "is-wrong" : undefined}
              disabled={answered}
              onClick={() => {
                setPicked(index);
                onResult(index === item.answer);
              }}
            >
              <span className="check-letter" aria-hidden="true">
                {correct ? "✓" : wrong ? "✕" : String.fromCharCode(65 + index)}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      {answered ? <Feedback ok={picked === item.answer} text={item.explain} /> : null}
    </>
  );
}

function SpotItem({ item, onResult }: { item: Extract<Challenge, { kind: "spot" }>; onResult: (ok: boolean) => void }) {
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [checked, setChecked] = useState(false);
  const ok = chosen.size === item.targets.length && item.targets.every((index) => chosen.has(index));
  return (
    <>
      <div className="ai-spot-line">
        {item.parts.map((part, index) => {
          const target = item.targets.includes(index);
          const on = chosen.has(index);
          const state = checked ? (target ? (on ? " is-correct" : " is-missed") : on ? " is-wrong" : "") : on ? " is-on" : "";
          return (
            <button
              key={index}
              type="button"
              className={`ai-spot${state}`}
              aria-pressed={on}
              disabled={checked}
              onClick={() =>
                setChosen((current) => {
                  const next = new Set(current);
                  if (next.has(index)) next.delete(index);
                  else next.add(index);
                  return next;
                })
              }
            >
              {part}
            </button>
          );
        })}
      </div>
      {checked ? (
        <Feedback ok={ok} text={item.explain} />
      ) : (
        <button
          type="button"
          className="button button-small button-primary"
          disabled={chosen.size === 0}
          onClick={() => {
            setChecked(true);
            onResult(ok);
          }}
        >
          Check
        </button>
      )}
    </>
  );
}

function MatchItem({ item, onResult }: { item: Extract<Challenge, { kind: "match" }>; onResult: (ok: boolean | null) => void }) {
  const [score, setScore] = useState<number | null>(null);
  return (
    <>
      <DragCheck
        options={item.options}
        slots={item.slots}
        onSubmit={(correct, total) => {
          setScore(correct);
          onResult(correct === total);
        }}
        onReset={() => {
          setScore(null);
          onResult(null);
        }}
      />
      {score != null ? <Feedback ok={score === item.slots.length} text={item.explain} /> : null}
    </>
  );
}

/**
 * "Try a challenge": a compact strip inside the demo card. It opens once the student has tried
 * the demo (or when they click it), shows one challenge at a time, and keeps the score small in
 * the corner. The best score is saved through src/progress.ts.
 * `predict`, `guess` and `onGuess` are accepted for compatibility; the prediction now lives in
 * the demo's own controls (PredictHint).
 */
export function PracticeDock({
  topicId,
  conceptId,
  revealed,
  items,
}: {
  topicId: TopicId;
  conceptId: string;
  predict?: PredictSpec;
  guess?: number | null;
  onGuess?: (value: number | null) => void;
  revealed: boolean;
  items: Challenge[];
}) {
  const [open, setOpen] = useState(false);
  const [tried, setTried] = useState(false);
  const [step, setStep] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => items.map(() => null));
  const ref = useRef<HTMLElement>(null);
  const saved = useChallenges()[revisedKey(topicId, conceptId)];
  const score = results.filter(Boolean).length;
  const answered = results.filter((value) => value != null).length;
  const finished = answered === items.length;
  const last = items.length - 1;

  // "Tried" means the student used the demo itself: a click or input in the card, outside this strip and the prediction.
  useEffect(() => {
    const card = ref.current?.closest(".ai-unit");
    if (!card) return;
    const onUse = (event: Event) => {
      if (!(event.target as HTMLElement).closest(".ai-try, .ai-predict")) setTried(true);
    };
    card.addEventListener("click", onUse);
    card.addEventListener("input", onUse);
    return () => {
      card.removeEventListener("click", onUse);
      card.removeEventListener("input", onUse);
    };
  }, []);

  useEffect(() => {
    if (revealed && tried) setOpen(true);
  }, [revealed, tried]);

  useEffect(() => {
    if (finished) saveChallenges(topicId, conceptId, score, items.length);
  }, [finished, score, topicId, conceptId, items.length]);

  function setResult(index: number, ok: boolean | null) {
    setResults((current) => current.map((value, itemIndex) => (itemIndex === index ? ok : value)));
  }

  return (
    <section ref={ref} className={open ? "ai-try is-open" : "ai-try"} aria-label="Try a challenge">
      <header className="ai-try-head">
        <button type="button" className="ai-try-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          <span aria-hidden="true">{open ? "▾" : "▸"}</span> Try a challenge
        </button>
        {open ? (
          <div className="ai-try-steps" role="group" aria-label="Challenges">
            {items.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={step === index}
                aria-label={`Challenge ${index + 1}`}
                className={results[index] == null ? undefined : results[index] ? "is-right" : "is-wrong"}
                onClick={() => setStep(index)}
              >
                {results[index] == null ? index + 1 : results[index] ? "✓" : "✕"}
              </button>
            ))}
          </div>
        ) : (
          <span className="panel-note">{items.length} quick questions</span>
        )}
        <span className="ai-try-score" aria-live="polite">
          {score}/{items.length}
          {saved ? ` · best ${saved.score}/${saved.total}` : ""}
        </span>
      </header>
      <div className="ai-try-body" hidden={!open}>
        {items.map((item, index) => (
          <div key={`${attempt}-${index}`} hidden={step !== index} className="ai-try-item">
            <p className="check-prompt">{item.prompt}</p>
            {item.kind === "choice" ? (
              <ChoiceItem item={item} onResult={(ok) => setResult(index, ok)} />
            ) : item.kind === "spot" ? (
              <SpotItem item={item} onResult={(ok) => setResult(index, ok)} />
            ) : (
              <MatchItem item={item} onResult={(ok) => setResult(index, ok)} />
            )}
          </div>
        ))}
        <div className="ai-try-foot">
          <p className="panel-note" role="status">
            {finished
              ? score === items.length
                ? `All ${items.length} right. Saved.`
                : `${score} of ${items.length} right.`
              : `Challenge ${step + 1} of ${items.length}`}
          </p>
          <div className="stepper-bar">
            <button type="button" className="button button-small" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
              Back
            </button>
            {finished && step === last ? (
              <button
                type="button"
                className="button button-small button-primary"
                onClick={() => {
                  setResults(items.map(() => null));
                  setAttempt((value) => value + 1);
                  setStep(0);
                }}
              >
                Try again
              </button>
            ) : (
              <button type="button" className="button button-small button-primary" onClick={() => setStep((value) => Math.min(last, value + 1))} disabled={step === last}>
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
