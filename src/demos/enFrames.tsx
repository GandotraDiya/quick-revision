import { useState, type ReactNode } from "react";
import { DemoFrame, Readout } from "../components/DemoControls";
import { Line, Marked, Verdict, Word } from "./enKit";
import { Chips, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";

const PUNCT = /^[.,?!]$/;
const capFirst = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

/* ------------------------------------------------------------------------ tap the error, pick the fix */

/** `words` is the sentence split into words (punctuation as its own item); `err` is the first and last index of the wrong part. */
export type FixItem = {
  id: string;
  label: string;
  words: string[];
  err: [number, number];
  options: string[];
  answer: string;
  reason: string;
  /** What to look for, shown when a correct word is tapped or a wrong fix is picked. */
  look?: string;
};

export function joinWords(words: string[]) {
  return words.map((word, index) => (index === 0 || PUNCT.test(word) ? word : ` ${word}`)).join("");
}

export function fixedSentence(item: FixItem, fix: string) {
  return capFirst(joinWords([...item.words.slice(0, item.err[0]), fix, ...item.words.slice(item.err[1] + 1)]));
}

/**
 * Tap the wrong word in the sentence, then pick the fix from the chips. The fixed sentence appears at once,
 * green when the fix is right, red when it is not. Fix chips are never locked: picking one also marks the error.
 */
export function ErrorFixFrame({
  title,
  caption,
  items,
  headAction,
  predict,
  revealAt,
  onChange,
}: {
  title: string;
  caption: string;
  items: FixItem[];
  headAction?: ReactNode;
  predict?: PredictSpec;
  /** The prediction is revealed once this item has a fix picked. */
  revealAt?: string;
  onChange?: (fixed: number) => void;
}) {
  const [current, setCurrent] = useState(items[0].id);
  const [found, setFound] = useState<Record<string, boolean>>({});
  const [fix, setFix] = useState<Record<string, string | null>>({});
  const [miss, setMiss] = useState<number | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const item = items.find((entry) => entry.id === current) ?? items[0];
  const picked = fix[item.id] ?? null;
  const ok = picked ? picked === item.answer : null;
  const fixedCount = items.filter((entry) => fix[entry.id] === entry.answer).length;
  const inErr = (index: number) => index >= item.err[0] && index <= item.err[1];
  const words = item.words;
  const shownFix = picked ? (item.err[0] === 0 ? capFirst(picked) : picked) : "";

  function choose(option: string) {
    const next = { ...fix, [item.id]: option };
    setFix(next);
    setFound({ ...found, [item.id]: true });
    setMiss(null);
    onChange?.(items.filter((entry) => next[entry.id] === entry.answer).length);
  }

  const gap = (word: string, index: number) => (index === 0 || PUNCT.test(word) ? "" : " ");

  const stage = picked ? (
    <Line state={ok ? "ok" : "bad"} label="Rewritten sentence">
      {words.slice(0, item.err[0]).map((word, index) => (
        <span key={index}>
          {gap(word, index)}
          {word}
        </span>
      ))}
      {item.err[0] > 0 ? " " : ""}
      <Word state={ok ? "ok" : "bad"} tag={ok ? "fixed" : "still wrong"}>
        {shownFix}
      </Word>
      {words.slice(item.err[1] + 1).map((word, index) => (
        <span key={index}>
          {PUNCT.test(word) ? <span className="en-punct">{word}</span> : ` ${word}`}
        </span>
      ))}
    </Line>
  ) : (
    <Line label="Sentence with one error">
      {words.map((word, index) => (
        <span key={`${item.id}-${index}`}>
          {gap(word, index)}
          {PUNCT.test(word) ? (
            <span className="en-punct">{word}</span>
          ) : (
            <Word
              state={found[item.id] && inErr(index) ? "bad" : miss === index ? "on" : null}
              tag={found[item.id] && inErr(index) && index === item.err[0] ? "error" : undefined}
              onClick={() => {
                if (inErr(index)) {
                  setFound({ ...found, [item.id]: true });
                  setMiss(null);
                } else setMiss(index);
              }}
            >
              {word}
            </Word>
          )}
        </span>
      ))}
    </Line>
  );

  const message = picked
    ? ok
      ? item.reason
      : `Not this one. ${item.look ?? "Check the job of the word."}`
    : found[item.id]
      ? "Error found. Now pick the fix."
      : miss != null
        ? `“${words[miss]}” is fine here. ${item.look ?? "Look again."}`
        : "Tap the word that is wrong.";

  return (
    <DemoFrame
      title={title}
      caption={caption}
      headAction={headAction}
      controls={
        <>
          <Chips
            label="Sentence"
            options={items.map((entry) => ({ value: entry.id, label: fix[entry.id] === entry.answer ? `${entry.label} ✓` : entry.label }))}
            value={item.id}
            onChange={(value) => {
              setCurrent(value);
              setMiss(null);
            }}
          />
          <Chips label="Pick the fix" options={item.options.map((option) => ({ value: option, label: option }))} value={picked} onChange={choose} />
          <Readout>{`${fixedCount} of ${items.length} sentences fixed`}</Readout>
          {predict ? <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={revealAt ? fix[revealAt] != null : false} /> : null}
        </>
      }
      footer={
        <PromptPanel
          label={ok ? "Corrected sentence" : "Sentence"}
          code={ok && picked ? `${fixedSentence(item, picked)}\n— ${item.reason}` : joinWords(words)}
          highlights={ok && picked ? [shownFix] : []}
        />
      }
    >
      {stage}
      <Verdict ok={ok}>{message}</Verdict>
    </DemoFrame>
  );
}

/* ------------------------------------------------------------------------ choose the word */

export type ChoiceItem = {
  id: string;
  label: string;
  before: string;
  after: string;
  options: string[];
  answer: string;
  reason: string;
  /** Clue words to highlight in the sentence. */
  clue?: string[];
  /** Shown when a wrong option is picked. */
  hint?: string;
};

/**
 * A sentence with one slot. The student picks a word for the slot from chips and the sentence updates at once,
 * green when right and red when wrong, with the reason. `extra` adds a small visual under the sentence.
 */
export function ChoiceFrame({
  title,
  caption,
  items,
  headAction,
  predict,
  revealAt,
  extra,
  optionLabel = "Pick the word",
  panelLabel = "Sentence",
  onPick,
}: {
  title: string;
  caption: string;
  items: ChoiceItem[];
  headAction?: ReactNode;
  predict?: PredictSpec;
  revealAt?: string;
  extra?: (item: ChoiceItem, picked: string | null) => ReactNode;
  optionLabel?: string;
  panelLabel?: string;
  onPick?: (id: string, option: string) => void;
}) {
  const [current, setCurrent] = useState(items[0].id);
  const [picks, setPicks] = useState<Record<string, string | null>>({});
  const [guess, setGuess] = useState<number | null>(null);
  const item = items.find((entry) => entry.id === current) ?? items[0];
  const picked = picks[item.id] ?? null;
  const ok = picked ? picked === item.answer : null;
  const right = items.filter((entry) => picks[entry.id] === entry.answer).length;
  const atStart = item.before.trim() === "" || /[.?!]\s*$/.test(item.before);
  const shown = (word: string) => (atStart ? capFirst(word) : word);
  const full = `${item.before}${picked ? shown(picked) : "____"}${item.after}`;

  return (
    <DemoFrame
      title={title}
      caption={caption}
      headAction={headAction}
      controls={
        <>
          <Chips
            label="Sentence"
            options={items.map((entry) => ({ value: entry.id, label: picks[entry.id] === entry.answer ? `${entry.label} ✓` : entry.label }))}
            value={item.id}
            onChange={setCurrent}
          />
          <Chips
            label={optionLabel}
            options={item.options.map((option) => ({ value: option, label: option }))}
            value={picked}
            onChange={(value) => {
              setPicks({ ...picks, [item.id]: value });
              onPick?.(item.id, value);
            }}
          />
          <Readout>{`${right} of ${items.length} right`}</Readout>
          {predict ? <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={revealAt ? picks[revealAt] != null : false} /> : null}
        </>
      }
      footer={<PromptPanel label={panelLabel} code={ok ? `${full}\n— ${item.reason}` : full} highlights={picked ? [shown(picked)] : []} />}
    >
      <Line state={ok == null ? null : ok ? "ok" : "bad"}>
        <Marked text={item.before} marks={item.clue ?? []} className="en-clue" />
        <Word state={ok == null ? "on" : ok ? "ok" : "bad"} tag={ok == null ? "pick" : ok ? "✓" : "✕"}>
          {picked ? shown(picked) : item.options.join(" / ")}
        </Word>
        <Marked text={item.after} marks={item.clue ?? []} className="en-clue" />
      </Line>
      {extra ? extra(item, picked) : null}
      <Verdict ok={ok}>{ok == null ? "Pick a word for the slot." : ok ? item.reason : `Not this one. ${item.hint ?? "Read the words around the slot again."}`}</Verdict>
    </DemoFrame>
  );
}

/** A segmented switch for the card header, used when one concept has two demos. */
export function ModeSwitch<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div className="segmented en-modes" role="group" aria-label="Demo">
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
