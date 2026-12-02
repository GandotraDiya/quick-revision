import { Fragment, useRef, useState, type ReactNode } from "react";
import { DemoFrame, Readout } from "../components/DemoControls";
import type { TopicId } from "../types";
import { Legend, type Tone } from "./enKit";
import { displayOrder, PracticeDock, PredictHint, PromptPanel, type Challenge, type PredictSpec } from "./genaiPractice";

/* ------------------------------------------------------------------------------------------------
 * The English "detective": one item at a time (a word, a sentence, an email line…). The student answers
 * a short chain of questions in order. Every question allows one attempt and always explains why.
 * Answers can also build something (a sentence, an email) piece by piece, and the last answer can drop
 * the item into a sorting box. The approach copies the noun detective that worked well.
 * ---------------------------------------------------------------------------------------------- */

export type DxStep = {
  /** The question, in simple words. */
  ask: string;
  options: string[];
  answer: number;
  /** Why the right answer is right (shown after the one attempt, right or wrong). */
  why: string;
  /** Text added to the "built so far" line when this step is done (the correct piece). */
  build?: string;
  /** Words in the item to highlight while this step is asked and after it is answered. */
  mark?: string[];
};

export type DxItem = {
  id: string;
  /** Small label above the item, e.g. "Sentence from A2". */
  source?: string;
  /** The thing being examined. */
  text: string;
  steps: DxStep[];
  /** The sorting box this item ends in (when the frame has boxes). */
  bin?: string;
  /** The final explanation for the whole item. */
  result: string;
};

export type DxBin = { id: string; label: string; tone: Tone };

function Marked({ text, marks }: { text: string; marks: string[] }) {
  const usable = marks.filter(Boolean).sort((a, b) => b.length - a.length);
  if (!usable.length) return <>{text}</>;
  // Whole words only where the mark starts/ends with a letter, so "he" never lights up inside "the".
  const piece = (m: string) => {
    const esc = m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return (/^\p{L}/u.test(m) ? "(?<![\\p{L}’'])" : "") + esc + (/\p{L}$/u.test(m) ? "(?![\\p{L}’'])" : "");
  };
  const pattern = new RegExp(`(${usable.map(piece).join("|")})`, "gu");
  return (
    <>
      {text.split(pattern).map((piece, i) =>
        usable.includes(piece) ? (
          <mark key={i} className="en-dx-mark">
            {piece}
          </mark>
        ) : (
          <Fragment key={i}>{piece}</Fragment>
        ),
      )}
    </>
  );
}

export function DetectiveFrame({
  topicId,
  conceptId,
  title,
  caption,
  noun = "item",
  items,
  bins,
  buildLabel = "Built so far",
  buildJoin = " ",
  predict,
  challenges,
  aside,
}: {
  topicId: TopicId;
  conceptId: string;
  title: string;
  caption: string;
  /** What one item is called in the counter ("sentence", "word"…). */
  noun?: string;
  items: DxItem[];
  bins?: DxBin[];
  buildLabel?: string;
  /** How built pieces are joined: a space for sentences, "\n" for email lines. */
  buildJoin?: string;
  predict?: PredictSpec;
  challenges: Challenge[];
  /** Extra teaching panel under the controls (a rule card, a tip). */
  aside?: ReactNode;
}) {
  const [idx, setIdx] = useState(0);
  const [picks, setPicks] = useState<number[]>([]);
  const [results, setResults] = useState<(boolean | null)[]>(() => items.map(() => null));
  const [guess, setGuess] = useState<number | null>(null);
  const [stepsRight, setStepsRight] = useState(0);
  const totalSteps = items.reduce((n, it) => n + it.steps.length, 0);
  const lock = useRef(false);
  const item = items[idx];
  const at = picks.length;
  const done = at >= item.steps.length;
  const allRight = picks.every((p, i) => p === item.steps[i].answer);
  const score = results.filter(Boolean).length;
  const finished = results.every((r) => r != null);
  const built = item.steps.slice(0, at).map((s) => s.build).filter(Boolean) as string[];
  const hasBuild = item.steps.some((s) => s.build);
  const marks = item.steps.slice(0, Math.min(at + 1, item.steps.length)).flatMap((s) => s.mark ?? []);
  const binOf = (id: string) => bins?.find((b) => b.id === id);
  const plural = `${noun}s`;

  function pick(option: number) {
    if (done || lock.current) return;
    lock.current = true;
    const next = [...picks, option];
    setPicks(next);
    if (option === item.steps[picks.length].answer) setStepsRight((n) => n + 1);
    if (next.length === item.steps.length) {
      const ok = next.every((p, i) => p === item.steps[i].answer);
      setResults((r) => r.map((x, i) => (i === idx ? ok : x)));
    }
    window.setTimeout(() => (lock.current = false), 150);
  }
  function nextItem() {
    setIdx((i) => Math.min(items.length - 1, i + 1));
    setPicks([]);
  }

  const working = item.steps
    .map((s, i) => `${i + 1}. ${s.ask}\n   → ${i < at ? s.options[s.answer] : "?"}`)
    .join("\n");

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <Readout>{`${noun[0].toUpperCase() + noun.slice(1)} ${idx + 1} of ${items.length} · ${score} fully right`}</Readout>
            {bins ? <Legend items={bins.map((b) => ({ tone: b.tone, label: b.label }))} /> : null}
            {aside}
            {predict ? <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={results[0] != null} /> : null}
          </>
        }
        footer={<PromptPanel label="Questions for this one" code={`${item.text}\n\n${working}${done ? `\n\n${item.result}` : ""}`} highlights={done ? [item.result] : []} />}
      >
        <div className="en-dx-card" aria-live="polite">
          {item.source ? <span className="en-nd-eyebrow">{item.source}</span> : null}
          <p className={`en-dx-text${done ? (allRight ? " is-ok" : " is-bad") : ""}`}>
            <Marked text={item.text} marks={marks} />
          </p>
        </div>

        <ol className="en-dx-steps" aria-label="Questions, one at a time">
          {item.steps.map((s, i) => {
            const answered = i < at;
            const now = i === at;
            const chosen = picks[i];
            const right = chosen === s.answer;
            return (
              <li key={i} className={`en-dx-step${now ? " is-now" : ""}${!answered && !now ? " is-faint" : ""}`}>
                <p className="en-nd-text">
                  <span className="en-nd-num">{i + 1}</span> {s.ask}
                </p>
                {now ? (
                  <>
                    <div className="en-dx-options" role="group" aria-label={s.ask}>
                      {displayOrder(item.text + s.ask + s.options.join("|"), s.options.length).map((oi) => (
                        <button key={oi} type="button" className="button" onClick={() => pick(oi)}>
                          {s.options[oi]}
                        </button>
                      ))}
                    </div>
                    <p className="panel-note">One attempt only.</p>
                  </>
                ) : answered ? (
                  right ? (
                    <p className="en-nd-why is-ok">
                      ✓ {s.options[s.answer]}. Why: {s.why}
                    </p>
                  ) : (
                    <p className="en-nd-why is-bad">
                      ✕ You chose “{s.options[chosen]}”, but the answer is “{s.options[s.answer]}”. Why: {s.why}
                    </p>
                  )
                ) : null}
              </li>
            );
          })}
        </ol>

        {hasBuild ? (
          <div className="en-dx-build" data-proof="built">
            <span className="en-nd-eyebrow">{buildLabel}</span>
            <p className="en-dx-built">{built.length ? built.join(buildJoin) : "…"}</p>
          </div>
        ) : null}

        {bins ? (
          <div className="en-dx-bins" role="list" aria-label="Sorting boxes">
            {bins.map((b) => {
              const here = items.map((it, i) => ({ it, i })).filter(({ it, i }) => it.bin === b.id && results[i] != null);
              return (
                <div key={b.id} role="listitem" className={`en-dx-bin en-t${b.tone}${done && item.bin === b.id ? " is-hit" : ""}`}>
                  <b>{b.label}</b>
                  <span className="en-nd-bin">
                    {here.map(({ it, i }) => (
                      <span key={it.id} className={`en-nd-chip${results[i] ? "" : " is-bad"}`}>
                        {it.id}
                      </span>
                    ))}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        {done ? (
          <p className={`en-verdict ${allRight ? "is-ok" : "is-bad"}`} role="status">
            <strong aria-hidden="true">{allRight ? "✓" : "✕"}</strong> {item.bin && binOf(item.bin) ? <b>{binOf(item.bin)?.label}. </b> : null}
            {item.result}
          </p>
        ) : (
          <p className="en-verdict">Answer question {at + 1}.</p>
        )}
        {done && !finished ? (
          <button type="button" className="button button-primary" onClick={nextItem}>
            Next {noun} →
          </button>
        ) : null}
        {finished ? (
          <p className="en-nd-done">
            {items.length === 1 ? "Done" : `All ${items.length} ${plural} done`}: {stepsRight} of {totalSteps} steps right on the first try
            {items.length > 1 ? ` (${score} of ${items.length} ${plural} with no mistakes)` : ""}.
          </p>
        ) : null}
      </DemoFrame>
      <PracticeDock topicId={topicId} conceptId={conceptId} revealed={results[0] != null} items={challenges} />
    </>
  );
}
