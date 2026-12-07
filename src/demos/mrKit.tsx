import "../styles/daa.css";
import "../styles/mr.css";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { DemoFrame } from "../components/DemoControls";
import type { TopicId } from "../types";
import { type Tone } from "./daaKit";
import { PracticeDock, PredictHint, type Challenge, type PredictSpec } from "./genaiPractice";
import { printText, py, repr, type PyV } from "./mrPy";
import { ReplayButton, StepPlayer, useStepPlayer } from "./shared/StepPlayer";
import { highlightLine } from "./shared/syntax";

/* ------------------------------------------------------------------------------------------------
 * Shared parts for the Python Programming (Malla Reddy) demos (src/demos/mr*Demos.tsx).
 * Each demo runs its own small program in TypeScript through a `Run` tracer, which records one frame per
 * step: the line that runs (amber), a one-line caption, an optional "why", the memory (every variable and
 * the object it holds) and everything printed so far. The values come from mrPy.ts so the console shows
 * exactly what Python prints.
 * Memory panel: lists = indexed cells, tuples = locked rows, sets = bubbles, dicts = key → value cards.
 * ---------------------------------------------------------------------------------------------- */

export type { Tone };

type Raw = number | string | boolean | null | PyV;

/** One variable in the memory panel. Names with the same `ref` point to one shared object. */
export type Mem = {
  name: string;
  value: PyV;
  /** Colour of each cell / bubble / card, by position. */
  tones?: (Tone | undefined)[];
  /** Colour of the whole box. */
  tone?: Tone;
  /** Show negative indexes above a list. */
  neg?: boolean;
  /** A short note under the box. */
  note?: string;
  ref?: number;
};

export type MFrame<S = null> = {
  line: number | number[];
  caption: string;
  why?: string;
  mem: Mem[];
  out: string;
  err?: string;
  state: S;
};

/**
 * Records a program as frames. `set` and `print` change the live state; `step` takes a snapshot.
 * `look` colours things for that one step only (for example the cell being read).
 */
/** Marks a console line that came from input(), so it can be shown faint. */
const INPUT_MARK = "\u0001";

export class Run<S = null> {
  frames: MFrame<S>[] = [];
  private vars = new Map<string, Mem>();
  out = "";
  err?: string;
  constructor(public state: S) {}

  set(name: string, value: Raw, extra: Partial<Omit<Mem, "name" | "value">> = {}) {
    this.vars.set(name, { name, value: py(value), ...extra });
    return this;
  }

  get(name: string): PyV | undefined {
    return this.vars.get(name)?.value;
  }

  del(name: string) {
    this.vars.delete(name);
    return this;
  }

  /** print(*args, sep=" ", end="\n") */
  print(args: Raw[], sep = " ", end = "\n") {
    this.out += printText(args, sep, end);
    return this;
  }

  /** input(prompt) with the text the user typed: shown faint in the console, as Python echoes it. */
  input(prompt: string, typed: string) {
    this.out += `${INPUT_MARK}${prompt}${typed}\n`;
    return this;
  }

  /** Raw text, exactly as given (for print(..., end="")). */
  write(text: string) {
    this.out += text;
    return this;
  }

  fail(message: string) {
    this.err = message;
    return this;
  }

  step(line: number | number[], caption: string, why?: string, state?: S, look: Record<string, Partial<Mem>> = {}) {
    if (state !== undefined) this.state = state;
    const mem = [...this.vars.values()].map((item) => structuredClone({ ...item, ...(look[item.name] ?? {}) }));
    this.frames.push({ line, caption, why, mem, out: this.out, err: this.err, state: structuredClone(this.state) });
    return this;
  }
}

/* ----------------------------------------------------------------- code panel */

/** The program in a light code panel with Python colours; the line(s) running now are amber. */
export function MrCode({ code, line, label = "Python" }: { code: string; line: number | number[]; label?: string }) {
  const on = Array.isArray(line) ? line : [line];
  return (
    <figure className="dz-code mr-code" data-proof="code">
      <figcaption>{label}</figcaption>
      <pre>
        {code.split("\n").map((text, index) => (
          <span key={index} className={on.includes(index) ? "dz-ln is-run" : "dz-ln"}>
            <i aria-hidden="true">{index + 1}</i>
            <code>{text ? highlightLine(text, `l${index}-`) : " "}</code>
          </span>
        ))}
      </pre>
    </figure>
  );
}

/* ----------------------------------------------------------------- memory panel */

const TYPE: Record<PyV["t"], string> = { int: "int", float: "float", str: "str", bool: "bool", none: "NoneType", list: "list", tuple: "tuple", set: "set", dict: "dict", type: "type", func: "function", module: "module" };

function Cells({ value, tones = [], neg }: { value: Extract<PyV, { t: "list" | "tuple" }>; tones?: (Tone | undefined)[]; neg?: boolean }) {
  const n = value.v.length;
  if (n === 0) return <p className="mr-empty">{value.t === "list" ? "[ ] empty list" : "( ) empty tuple"}</p>;
  return (
    <ol className="mr-cells">
      {value.v.map((item, i) => (
        <li key={i} className={`mr-cell is-${tones[i] ?? "plain"}`}>
          {neg ? <small className="mr-neg">{i - n}</small> : null}
          <b key={repr(item)}>{repr(item)}</b>
          <small>{i}</small>
        </li>
      ))}
    </ol>
  );
}

function Obj({ item, changed }: { item: Mem; changed: boolean }) {
  const v = item.value;
  const tones = item.tones ?? [];
  if (v.t === "list" || v.t === "tuple") return <Cells value={v} tones={tones} neg={item.neg} />;
  if (v.t === "set")
    return v.v.length ? (
      <ul className="mr-bubbles">
        {v.v.map((x, i) => (
          <li key={repr(x)} className={`mr-bubble is-${tones[i] ?? "plain"}`}>
            {repr(x)}
          </li>
        ))}
      </ul>
    ) : (
      <p className="mr-empty">set() empty set</p>
    );
  if (v.t === "dict")
    return v.v.length ? (
      <ul className="mr-cards">
        {v.v.map(([k, x], i) => (
          <li key={repr(k)} className={`mr-card is-${tones[i] ?? "plain"}`}>
            <span>{repr(k)}</span>
            <em aria-hidden="true">→</em>
            <b key={repr(x)}>{repr(x)}</b>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mr-empty">{"{ } empty dict"}</p>
    );
  return (
    <b key={repr(v)} className={`mr-scalar${changed ? " is-new" : ""}`}>
      {repr(v)}
    </b>
  );
}

/** Every variable and what it holds. A box whose value changed this step flashes amber. */
export function MemPanel({ mem, prev, title = "Memory" }: { mem: Mem[]; prev?: Mem[]; title?: string }) {
  const before = new Map((prev ?? []).map((item) => [item.name, repr(item.value)]));
  // Names that share one object (same ref) are drawn as one box with several name tags.
  const groups: Mem[][] = [];
  mem.forEach((item) => {
    const same = item.ref != null ? groups.find((g) => g[0].ref === item.ref) : undefined;
    if (same) same.push(item);
    else groups.push([item]);
  });
  return (
    <div className="mr-mem" data-proof="memory">
      <p className="dz-vars-head">{title}</p>
      {groups.length === 0 ? <p className="mr-empty mr-pad">No variables yet.</p> : null}
      <div className="mr-mem-list">
        {groups.map((group) => {
          const item = group[0];
          const changed = prev != null && before.get(item.name) !== repr(item.value);
          const kind = item.value.t;
          const big = kind === "list" || kind === "tuple" || kind === "set" || kind === "dict";
          return (
            <div key={group.map((g) => g.name).join("+")} className={`mr-var is-${kind}${big ? " is-big" : ""}${item.tone ? ` tone-${item.tone}` : ""}${changed && big ? " is-new" : ""}`}>
              <p className="mr-var-head">
                {group.map((g, i) => (
                  <Fragment key={g.name}>
                    {i > 0 ? <span className="mr-and">and</span> : null}
                    <span className="mr-name">{g.name}</span>
                  </Fragment>
                ))}
                {group.length > 1 ? <span className="mr-shared">→ same object</span> : null}
                <small className="mr-type">
                  {kind === "tuple" ? <span aria-label="locked">🔒 </span> : null}
                  {TYPE[kind]}
                </small>
              </p>
              <Obj item={item} changed={changed} />
              {item.note ? <p className="mr-var-note">{item.note}</p> : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- console */

/** What the program printed. `dots` shows spaces as faint dots (for patterns). Errors are red. */
export function Console({ out, err, dots = false, title = "Console" }: { out: string; err?: string; dots?: boolean; title?: string }) {
  const rows = out === "" ? [] : out.split("\n");
  if (rows.length && rows[rows.length - 1] === "") rows.pop();
  return (
    <figure className="mr-console" data-proof="console">
      <figcaption>{title}</figcaption>
      <pre aria-live="polite">
        {rows.length === 0 && !err ? <span className="mr-console-empty">Nothing printed yet.</span> : null}
        {rows.map((row, i) =>
          row.startsWith(INPUT_MARK) ? (
            <span key={i} className="mr-out mr-in">
              {row.slice(1)}
            </span>
          ) : (
          <span key={i} className="mr-out">
            {dots
              ? row.split("").map((ch, j) =>
                  ch === " " ? (
                    <span key={j} className="mr-sp" aria-hidden="true">
                      ·
                    </span>
                  ) : (
                    <Fragment key={j}>{ch}</Fragment>
                  ),
                )
              : row || " "}
          </span>
          ),
        )}
        {err ? <span className="mr-err">{err}</span> : null}
      </pre>
    </figure>
  );
}

/* ----------------------------------------------------------------- idea box */

export type MrIdeaT = { idea: string; remember: string };

export function MrIdea({ idea }: { idea: MrIdeaT }) {
  return (
    <section className="dz-idea" aria-label="Key idea" data-proof="idea">
      <p>
        <b>Key idea</b>
        {idea.idea}
      </p>
      <p>
        <b>Remember</b>
        {idea.remember}
      </p>
    </section>
  );
}

/* ----------------------------------------------------------------- the player */

const SPEEDS = [1500, 1100, 800, 550, 320];
const SPEED_NAMES = ["very slow", "slow", "normal", "fast", "very fast"];

function Player<S>({
  frames,
  code,
  codeLabel,
  render,
  headline,
  dots,
  onMoved,
}: {
  frames: MFrame<S>[];
  code: string;
  codeLabel?: string;
  render?: (frame: MFrame<S>, index: number, frames: MFrame<S>[]) => ReactNode;
  headline?: ReactNode;
  dots?: boolean;
  onMoved: () => void;
}) {
  const [speed, setSpeed] = useState(3);
  const steps = useStepPlayer(frames.length, "first", SPEEDS[speed - 1]);
  const frame = frames[Math.min(steps.index, frames.length - 1)];
  useEffect(() => {
    if (steps.moved) onMoved();
  }, [steps.moved, onMoved]);

  return (
    <div className="dz mr">
      <div className="dz-bar">
        <p>{headline}</p>
        <ReplayButton
          onClick={() => {
            steps.reset();
            steps.play();
          }}
        />
      </div>
      {render ? <div className="dz-draw">{render(frame, steps.index, frames)}</div> : null}
      <StepPlayer steps={steps} caption={frame.caption} label="Program steps" />
      {frame.why ? (
        <p className="dz-why" aria-live="polite">
          <b>Why</b> {frame.why}
        </p>
      ) : null}
      <label className="dz-speed">
        <span>Speed</span>
        <input type="range" min={1} max={5} step={1} value={speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-valuetext={SPEED_NAMES[speed - 1]} />
        <b>{SPEED_NAMES[speed - 1]}</b>
      </label>
      <div className="mr-side">
        <MrCode code={code} line={frame.line} label={codeLabel} />
        <MemPanel mem={frame.mem} prev={steps.index > 0 ? frames[steps.index - 1].mem : undefined} />
      </div>
      <Console out={frame.out} err={frame.err} dots={dots} />
    </div>
  );
}

/**
 * One Python demo: an optional drawing, the step player (◀ ▶, Play all with speed, Reset, Replay, caption,
 * dots), the code with the running line in amber, the memory panel, the console, the Try-your-own controls,
 * an optional prediction and 2–3 one-attempt challenges whose score is saved in this browser.
 * Changing `runKey` (new input) restarts the steps.
 */
export function MrDemo<S>({
  topicId,
  conceptId,
  title,
  caption,
  idea,
  code,
  codeLabel,
  frames,
  render,
  headline,
  controls,
  predict,
  challenges,
  runKey,
  isDefault,
  dots,
}: {
  topicId: TopicId;
  conceptId: string;
  title: string;
  caption: string;
  idea?: MrIdeaT;
  code: string;
  codeLabel?: string;
  frames: MFrame<S>[];
  render?: (frame: MFrame<S>, index: number, frames: MFrame<S>[]) => ReactNode;
  headline?: ReactNode;
  controls?: ReactNode;
  predict?: PredictSpec;
  challenges: Challenge[];
  runKey: string;
  isDefault: boolean;
  dots?: boolean;
}) {
  const [moved, setMoved] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [onMoved] = useState(() => () => setMoved(true));
  const revealed = moved || !isDefault;
  return (
    <>
      <DemoFrame
        wide
        title={title}
        caption={caption}
        controls={
          <>
            {controls}
            {predict ? <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={revealed} /> : null}
          </>
        }
      >
        {idea ? <MrIdea idea={idea} /> : null}
        <Player key={runKey} frames={frames} code={code} codeLabel={codeLabel} render={render} headline={headline} dots={dots} onMoved={onMoved} />
      </DemoFrame>
      <PracticeDock topicId={topicId} conceptId={conceptId} revealed={revealed} items={challenges} />
    </>
  );
}

/* ----------------------------------------------------------------- small helpers */

/** A row of mode buttons (for example break / continue). */
export function MrModes<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="segmented" role="group" aria-label={label}>
        {options.map((option) => (
          <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A whole-number check for Try-your-own boxes. */
export function intCheck(min: number, max: number, name: string) {
  return (text: string) => {
    const t = text.trim();
    if (t === "") return `Type ${name}.`;
    if (!/^-?\d+$/.test(t)) return `${name} must be a whole number.`;
    const n = Number(t);
    if (n < min || n > max) return `Use ${name} from ${min} to ${max}.`;
    return null;
  };
}

/** A comma-separated list of whole numbers. */
export function intsCheck({ min, max, minLen = 1, maxLen = 8, sample }: { min: number; max: number; minLen?: number; maxLen?: number; sample: string }) {
  return (text: string) => {
    const parts = text.split(/[,\s]+/).filter(Boolean);
    if (parts.length < minLen) return `Type at least ${minLen} number${minLen > 1 ? "s" : ""} with commas, like ${sample}.`;
    if (parts.length > maxLen) return `Keep it to ${maxLen} numbers or fewer.`;
    if (parts.some((part) => !/^-?\d+$/.test(part))) return `Use whole numbers only, like ${sample}.`;
    if (parts.map(Number).some((v) => v < min || v > max)) return `Use numbers from ${min} to ${max}.`;
    return null;
  };
}

export const toInts = (text: string) => text.split(/[,\s]+/).filter(Boolean).map(Number);
