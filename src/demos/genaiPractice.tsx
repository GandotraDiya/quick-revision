import { ContextBox } from "../components/ContextBox";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CodeBlock } from "../components/CodeBlock";
import { DragCheck, type DragOption, type DragSlot } from "../components/DragCheck";
import { subjectOfTopic } from "../data/catalog";
import { challengeKey, recordAttempt, useAttempts, type SavedAttempt } from "../lib/attempts";
import { markHasChallenge, revisedKey, saveChallenges, useChallenges } from "../progress";
import type { TopicId } from "../types";
import { Celebrate } from "./shared/Picture";
import { highlightPy, isPythonLabel } from "./shared/syntax";
import { useUnit } from "./shared/unit";

/** A fixed, repeatable display order for a question's options, so the right answer is not always in the
 * first slot. The same question always shows the same order (seeded from its text); answers and saved
 * picks keep the original option index. */
export function displayOrder(key: string, n: number): number[] {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}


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

export type PredictSpec = { question: string; options: string[]; answer: number; explain: string; context?: string };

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
          <strong>{right ? "✓ Your prediction was right." : `✕ Not quite. You predicted “${spec.options[guess]}”, but the answer is “${spec.options[spec.answer]}”.`}</strong> Why: {spec.explain}
        </p>
      </div>
    );
  }
  return (
    <details className="ai-predict" open={guess != null ? true : undefined}>
      <summary>
        <span className="ai-predict-label">What will happen? · optional</span>
        {spec.context ? <ContextBox text={spec.context} /> : null}
        <span className="ai-predict-q">{spec.question}</span>
      </summary>
      <div className="ai-predict-options" role="group" aria-label={spec.question}>
        {displayOrder(spec.question + spec.options.join("|"), spec.options.length).map((index, pos) => (
          <button key={index} type="button" aria-pressed={guess === index} aria-disabled={guess != null} onClick={() => { if (guess == null) onGuess?.(index); }}>
            <span className="check-letter" aria-hidden="true">
              {String.fromCharCode(65 + pos)}
            </span>
            {spec.options[index]}
          </button>
        ))}
      </div>
      {guess != null ? <p className="panel-note">Locked in (one attempt). Now try the demo to see if you were right.</p> : <p className="panel-note">One attempt only.</p>}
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

/** `context`: an optional short box above the prompt with a term or situation the question needs. */
export type Challenge =
  | { kind: "choice"; prompt: string; options: string[]; answer: number; explain: string; hint?: string; proof?: string; context?: string }
  | { kind: "spot"; prompt: string; parts: string[]; targets: number[]; explain: string; context?: string }
  | { kind: "match"; prompt: string; options: DragOption[]; slots: DragSlot[]; explain: string; context?: string };

function Feedback({ ok, text }: { ok: boolean; text: string }) {
  return (
    <p className={ok ? "board-ok" : "board-miss"} role="status">
      <strong>{ok ? "Correct." : "Not this one."}</strong> {text}
    </p>
  );
}

type ChoiceProps = { item: Extract<Challenge, { kind: "choice" }>; initial: number | null; onResult: (ok: boolean, pick: number) => void };

function ChoiceItem(props: ChoiceProps) {
  const { upgraded } = useUnit();
  if (upgraded) return <TeachChoice {...props} />;
  return <PlainChoice {...props} />;
}

/** The message after the one allowed answer: why the right answer is right, and why the pick was not. */
function ChoiceFeedback({ item, picked, celebrate }: { item: Extract<Challenge, { kind: "choice" }>; picked: number; celebrate?: boolean }) {
  if (picked === item.answer) {
    return (
      <p className="board-ok teach-msg" role="status">
        {celebrate ? <Celebrate show /> : null}
        <strong>Correct!</strong> {item.explain}
      </p>
    );
  }
  return (
    <div className="board-miss teach-msg" role="status">
      <p>
        <strong>Not quite.</strong> You chose “{item.options[picked]}”, but the answer is “{item.options[item.answer]}”.
      </p>
      <p>
        <strong>Why:</strong> {item.explain}
      </p>
    </div>
  );
}

/** Highlights the stage parts that prove an answer (a CSS selector inside the same demo card) for a few seconds. */
function useProof(selector: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const show = () => {
    if (!selector) return;
    const card = ref.current?.closest(".ai-unit, .web-unit");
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
 * Teaching mode: one attempt only. A hint can be opened before answering. The first answer locks the
 * question, shows the right answer with the reason (and why the pick was wrong), and lights up the stage
 * parts that prove it.
 */
function TeachChoice({ item, initial, onResult }: ChoiceProps) {
  const [picked, setPicked] = useState<number | null>(initial);
  const [fresh, setFresh] = useState(false);
  const [hint, setHint] = useState(false);
  const proof = useProof(item.proof);
  const lock = useRef(initial != null);
  const answered = picked != null;
  return (
    <div ref={proof.ref} className="teach">
      <div className="check-options ai-options" role="group" aria-label={item.prompt}>
        {displayOrder(item.prompt + item.options.join("|"), item.options.length).map((index, pos) => {
          const option = item.options[index];
          const isRight = answered && index === item.answer;
          const isWrong = answered && index === picked && index !== item.answer;
          return (
            <button
              key={index}
              type="button"
              className={isRight ? "is-correct" : isWrong ? "is-wrong" : undefined}
              aria-disabled={answered}
              onClick={() => {
                if (answered || lock.current) return;
                lock.current = true;
                setPicked(index);
                setFresh(true);
                onResult(index === item.answer, index);
                proof.show();
              }}
            >
              <span className="check-letter" aria-hidden="true">
                {isRight ? "✓" : isWrong ? "✕" : String.fromCharCode(65 + pos)}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      {answered ? (
        <ChoiceFeedback item={item} picked={picked} celebrate={fresh} />
      ) : item.hint ? (
        hint ? (
          <p className="teach-hint" role="status">
            <strong>Hint:</strong> {item.hint}
          </p>
        ) : (
          <button type="button" className="ai-link" onClick={() => setHint(true)}>
            Need a hint? (one attempt only)
          </button>
        )
      ) : (
        <p className="panel-note">One attempt only: pick carefully.</p>
      )}
    </div>
  );
}

function PlainChoice({ item, initial, onResult }: ChoiceProps) {
  const [picked, setPicked] = useState<number | null>(initial);
  const lock = useRef(initial != null);
  const answered = picked != null;
  return (
    <>
      <div className="check-options ai-options" role="group" aria-label={item.prompt}>
        {displayOrder(item.prompt + item.options.join("|"), item.options.length).map((index, pos) => {
          const option = item.options[index];
          const correct = answered && index === item.answer;
          const wrong = answered && picked === index && index !== item.answer;
          return (
            <button
              key={index}
              type="button"
              className={correct ? "is-correct" : wrong ? "is-wrong" : undefined}
              disabled={answered}
              onClick={() => {
                if (lock.current) return;
                lock.current = true;
                setPicked(index);
                onResult(index === item.answer, index);
              }}
            >
              <span className="check-letter" aria-hidden="true">
                {correct ? "✓" : wrong ? "✕" : String.fromCharCode(65 + pos)}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      {answered ? <ChoiceFeedback item={item} picked={picked} /> : <p className="panel-note">One attempt only: pick carefully.</p>}
    </>
  );
}

/** A spot or match question that was already answered on an earlier visit: locked, with the reason. */
function LockedResult({ ok, explain }: { ok: boolean; explain: string }) {
  return (
    <p className={ok ? "board-ok" : "board-miss"} role="status">
      <strong>{ok ? "You answered this correctly." : "You answered this, but not correctly."}</strong> {explain}
    </p>
  );
}

function SpotItem({ item, onResult }: { item: Extract<Challenge, { kind: "spot" }>; onResult: (ok: boolean, chosen: string) => void }) {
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
            onResult(
              ok,
              [...chosen]
                .sort((a, b) => a - b)
                .map((index) => item.parts[index])
                .join(" | "),
            );
          }}
        >
          Check
        </button>
      )}
    </>
  );
}

function MatchItem({ item, onResult }: { item: Extract<Challenge, { kind: "match" }>; onResult: (ok: boolean | null, chosen: string) => void }) {
  const [score, setScore] = useState<number | null>(null);
  return (
    <>
      <DragCheck
        options={item.options}
        slots={item.slots}
        onSubmit={(correct, total) => {
          setScore(correct);
          onResult(correct === total, `${correct} of ${total} matched`);
        }}
      />
      {score != null ? <Feedback ok={score === item.slots.length} text={item.explain} /> : null}
    </>
  );
}

/** The option index of a saved choice answer (null for spot and match items, or if the text is not found). */
function pickOf(item: Challenge, attempt: SavedAttempt): number | null {
  if (item.kind !== "choice") return null;
  const index = item.options.indexOf(attempt.chosen);
  return index >= 0 ? index : null;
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
  const saved = useChallenges()[revisedKey(topicId, conceptId)];
  // Lets the concept page know this stage has a challenge, so "Clear stage" waits until it is finished.
  useEffect(() => markHasChallenge(revisedKey(topicId, conceptId)), [topicId, conceptId]);
  // One attempt only: a finished attempt from an earlier visit is shown again, locked.
  const restored = saved?.results && saved.results.length === items.length ? saved : null;
  // The database is the source of truth: answers saved on any device lock the question here too.
  const subjectId = subjectOfTopic(topicId).id;
  const keys = items.map((_, index) => challengeKey(subjectId, topicId, conceptId, index));
  const dbAttempts = useAttempts();
  const [initial] = useState(() => {
    const fromDb = keys.map((key) => dbAttempts.get(key) ?? null);
    return {
      results: items.map((_, index) => (fromDb[index] ? fromDb[index]!.is_correct : (restored?.results?.[index] ?? null))),
      picks: items.map((item, index) => (fromDb[index] ? pickOf(item, fromDb[index]!) : (restored?.picks?.[index] ?? null))),
    };
  });
  const [open, setOpen] = useState(false);
  const [tried, setTried] = useState(false);
  const [step, setStep] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(initial.results);
  const [picks, setPicks] = useState<(number | null)[]>(initial.picks);
  // Answered before this visit (or on another device): shown locked with the saved answer.
  const [locked, setLocked] = useState<boolean[]>(() => initial.results.map((value) => value != null));
  // Bumped to redraw an item with its saved answer when the database already had one.
  const [revs, setRevs] = useState<number[]>(() => items.map(() => 0));
  const ref = useRef<HTMLElement>(null);
  const score = results.filter(Boolean).length;
  const answered = results.filter((value) => value != null).length;
  const finished = answered === items.length;
  const last = items.length - 1;

  // "Tried" means the student used the demo itself: a click or input in the card, outside this strip and the prediction.
  useEffect(() => {
    const card = ref.current?.closest(".ai-unit, .web-unit");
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
    if (finished && !restored) saveChallenges(topicId, conceptId, score, items.length, results, picks);
  }, [finished, restored, score, topicId, conceptId, items.length, results, picks]);

  function setResult(index: number, ok: boolean | null, pick: number | null, chosen: string) {
    if (results[index] != null) return;
    setResults((current) => current.map((value, itemIndex) => (itemIndex === index ? ok : value)));
    setPicks((current) => current.map((value, itemIndex) => (itemIndex === index ? pick : value)));
    void recordAttempt({ subjectId, topicId, conceptId, questionKey: keys[index], chosen, isCorrect: Boolean(ok) }).then(({ existing }) => {
      if (!existing) return;
      // Already answered on another device: show that saved answer instead.
      setResults((current) => current.map((value, itemIndex) => (itemIndex === index ? existing.is_correct : value)));
      setPicks((current) => current.map((value, itemIndex) => (itemIndex === index ? pickOf(items[index], existing) : value)));
      setLocked((current) => current.map((value, itemIndex) => (itemIndex === index ? true : value)));
      setRevs((current) => current.map((value, itemIndex) => (itemIndex === index ? value + 1 : value)));
    });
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
        </span>
      </header>
      <div className="ai-try-body" hidden={!open}>
        {items.map((item, index) => (
          <div key={`${index}-${revs[index]}`} hidden={step !== index} className="ai-try-item">
            {item.context ? <ContextBox text={item.context} /> : null}
            <p className="check-prompt">{item.prompt}</p>
            {item.kind === "choice" && !(locked[index] && picks[index] == null) ? (
              <ChoiceItem item={item} initial={picks[index]} onResult={(ok, pick) => setResult(index, ok, pick, item.options[pick])} />
            ) : locked[index] && results[index] != null ? (
              <LockedResult ok={Boolean(results[index])} explain={item.explain} />
            ) : item.kind === "spot" ? (
              <SpotItem item={item} onResult={(ok, chosen) => setResult(index, ok, null, chosen)} />
            ) : item.kind === "match" ? (
              <MatchItem item={item} onResult={(ok, chosen) => setResult(index, ok, null, chosen)} />
            ) : null}
          </div>
        ))}
        <div className="ai-try-foot">
          <p className="panel-note" role="status">
            {finished
              ? `Your score: ${score} of ${items.length}. Saved. Each question allows one attempt.`
              : `Challenge ${step + 1} of ${items.length} · one attempt each`}
          </p>
          <div className="stepper-bar">
            <button type="button" className="button button-small" onClick={() => setStep((value) => Math.max(0, value - 1))} disabled={step === 0}>
              Back
            </button>
            <button type="button" className="button button-small button-primary" onClick={() => setStep((value) => Math.min(last, value + 1))} disabled={step === last}>
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
