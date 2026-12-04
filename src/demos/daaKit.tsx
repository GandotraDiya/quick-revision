import "../styles/daa.css";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { DemoFrame } from "../components/DemoControls";
import type { TopicId } from "../types";
import { PracticeDock, PredictHint, type Challenge, type PredictSpec } from "./genaiPractice";
import { ReplayButton, StepPlayer, useStepPlayer } from "./shared/StepPlayer";

/* ------------------------------------------------------------------------------------------------
 * Shared parts for the Design and Analysis of Algorithms demos (src/demos/d*Demos.tsx).
 * Every algorithm runs here in TypeScript and is turned into a list of frames: one frame per step,
 * with the pseudocode line that runs, a one-line caption, the live variables and whatever the stage draws.
 * Colours: teal = main / selected, green = done / found, red = wrong / removed, amber = current step or pointer,
 * blue / purple = a second pointer.
 * ---------------------------------------------------------------------------------------------- */

export type Tone = "main" | "ok" | "bad" | "look" | "alt" | "alt2" | "faint" | "plain";

export type Frame<S> = {
  /** Pseudocode line(s) that run in this step (0-based). -1 for none. */
  line: number | number[];
  caption: string;
  /** The reasoning behind this step (why it is safe, why this branch, why it can stop), not just what happens. */
  why?: string;
  vars: [string, string | number][];
  state: S;
};

/**
 * The concept behind a demo, shown above the steps so the student reads the idea before watching it run:
 * `idea` = the one insight the algorithm is built on, `correct` = why it always gives the right answer
 * (the invariant), `cost` = where its running time comes from.
 */
export type Idea = { idea: string; correct: string; cost?: string };

export function DzIdea({ idea }: { idea: Idea }) {
  return (
    <section className="dz-idea" aria-label="Key idea" data-proof="idea">
      <p>
        <b>Key idea</b>
        {idea.idea}
      </p>
      <p>
        <b>Why it works</b>
        {idea.correct}
      </p>
      {idea.cost ? (
        <p>
          <b>Cost</b>
          {idea.cost}
        </p>
      ) : null}
    </section>
  );
}

/* ----------------------------------------------------------------- input parsing */

export const splitList = (text: string) => text.split(/[,\s]+/).filter(Boolean);

/** A friendly check for a list of whole numbers typed into TryOwn. */
export function listCheck({ min, max, minLen = 1, maxLen = 10, sample, sorted = false }: { min: number; max: number; minLen?: number; maxLen?: number; sample: string; sorted?: boolean }) {
  return (text: string) => {
    const parts = splitList(text);
    if (parts.length < minLen) return minLen === 1 ? `Type some numbers with commas, like ${sample}.` : `Type at least ${minLen} numbers, like ${sample}.`;
    if (parts.length > maxLen) return `Keep it to ${maxLen} numbers or fewer.`;
    if (parts.some((part) => !/^-?\d+$/.test(part))) return `Use whole numbers only, like ${sample}.`;
    const values = parts.map(Number);
    if (values.some((value) => value < min || value > max)) return `Use numbers from ${min} to ${max}.`;
    if (sorted && values.some((value, index) => index > 0 && value < values[index - 1])) return "The two-pointer method needs a sorted array. Put the numbers in increasing order.";
    return null;
  };
}

export const toNums = (text: string) => splitList(text).map(Number);

/** "a, b" style number checks for small single values (k, S, T, x …). */
export function numCheck(min: number, max: number, name: string) {
  return (text: string) => {
    const t = text.trim();
    if (t === "") return `Type ${name}.`;
    if (!/^-?\d+$/.test(t)) return `${name} must be a whole number.`;
    const n = Number(t);
    if (n < min || n > max) return `Use ${name} from ${min} to ${max}.`;
    return null;
  };
}

export const show = (list: (number | string)[]) => `[${list.join(", ")}]`;

/* ----------------------------------------------------------------- pseudocode panel */

/** The pseudocode in a light code panel; the line(s) running now are amber. */
export function DzCode({ code, line, label = "Pseudocode", done = [] }: { code: string; line: number | number[]; label?: string; done?: number[] }) {
  const on = Array.isArray(line) ? line : [line];
  return (
    <figure className="dz-code" data-proof="code">
      <figcaption>{label}</figcaption>
      <pre>
        {code.split("\n").map((text, index) => (
          <span key={index} className={on.includes(index) ? "dz-ln is-run" : done.includes(index) ? "dz-ln is-done" : "dz-ln"}>
            <i aria-hidden="true">{index + 1}</i>
            <code>{text || " "}</code>
          </span>
        ))}
      </pre>
    </figure>
  );
}

/** The live variables. A value that changed this step flashes amber. */
export function DzVars({ vars, prev }: { vars: [string, string | number][]; prev?: [string, string | number][] }) {
  const old = new Map(prev ?? []);
  return (
    <div className="dz-vars" data-proof="vars">
      <p className="dz-vars-head">Variables</p>
      <table>
        <tbody>
          {vars.map(([name, value]) => {
            const changed = prev != null && old.get(name) !== value;
            return (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td key={`${name}=${value}`} className={changed ? "is-new" : undefined}>
                  {value}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ----------------------------------------------------------------- operations counter */

export type OpsItem = { label: string; value: number; tone?: "main" | "alt" | "bad" | "ok"; note?: string };

/** Two (or more) methods side by side: how many basic steps each one took. */
export function DzOps({ title = "Operations count", items, proof = "ops" }: { title?: string; items: OpsItem[]; proof?: string }) {
  const top = Math.max(1, ...items.map((item) => item.value));
  return (
    <div className="dz-ops" data-proof={proof}>
      <p className="dz-ops-head">{title}</p>
      {items.map((item) => (
        <div key={item.label} className={`dz-op is-${item.tone ?? "main"}`}>
          <span className="dz-op-label">{item.label}</span>
          <span className="dz-op-bar">
            <i style={{ width: `${Math.max(3, (item.value / top) * 100)}%` }} />
          </span>
          <b>{item.value.toLocaleString("en-US")}</b>
          {item.note ? <small>{item.note}</small> : null}
        </div>
      ))}
    </div>
  );
}

/* ----------------------------------------------------------------- array row */

export type Pointer = { at: number; label: string; tone?: "look" | "alt" | "alt2" | "main" | "ok" | "bad"; below?: boolean };

/**
 * An array as a row of boxes with indexes. Pointers are arrows above (or below) the row and slide when `at` changes.
 * `frame` draws a highlighted frame around cells [from, to] (a window) that slides too.
 * `swap` animates two cells crossing over (reverse, heap swaps).
 */
export function DzArray({
  values,
  tones = [],
  pointers = [],
  label,
  name,
  frame,
  swap,
  notes = [],
  proof,
  faintFrom,
}: {
  values: (number | string | null)[];
  tones?: (Tone | undefined)[];
  pointers?: Pointer[];
  label: string;
  name?: string;
  frame?: { from: number; to: number; tone?: "look" | "main" | "ok" | "alt" };
  swap?: [number, number] | null;
  notes?: (string | undefined)[];
  proof?: string;
  /** Cells from this index on are shown faded (outside the part that still counts). */
  faintFrom?: number;
}) {
  const n = Math.max(values.length, 1);
  const above = pointers.filter((p) => !p.below);
  const below = pointers.filter((p) => p.below);
  const style = { "--n": n } as CSSProperties;
  const pos = (i: number) => `calc((${i} + 0.5) * 100% / ${n})`;
  // Pointers on the same cell stack instead of overlapping.
  const stack = (list: Pointer[]) => {
    const seen = new Map<number, number>();
    return list.map((p) => {
      const level = seen.get(p.at) ?? 0;
      seen.set(p.at, level + 1);
      return { ...p, level };
    });
  };
  return (
    <div className="dz-arr-wrap" data-proof={proof}>
      {name ? <p className="dz-arr-name">{name}</p> : null}
      <div className="dz-arr" style={style} role="img" aria-label={label}>
        <div className="dz-ptrs is-above" style={{ height: `${Math.max(1, ...stack(above).map((p) => p.level + 1)) * 26}px` }}>
          {stack(above).map((p) => (
            <span key={p.label} className={`dz-ptr is-${p.tone ?? "look"}`} style={{ left: pos(p.at), bottom: `${p.level * 24}px`, opacity: p.at < 0 || p.at >= n ? 0 : 1 }}>
              {p.label}
              <em aria-hidden="true">▼</em>
            </span>
          ))}
        </div>
        <div className="dz-cells">
          {frame ? <div className={`dz-frame is-${frame.tone ?? "look"}`} style={{ left: `calc(${frame.from} * 100% / ${n})`, width: `calc(${frame.to - frame.from + 1} * 100% / ${n})` }} /> : null}
          {values.map((value, i) => {
            const tone = tones[i] ?? "plain";
            const swapping = swap && (i === swap[0] || i === swap[1]);
            const dist = swap ? (i === swap[0] ? swap[1] - swap[0] : swap[0] - swap[1]) : 0;
            return (
              <div key={i} className={`dz-cell is-${tone}${faintFrom != null && i >= faintFrom ? " is-out" : ""}`}>
                <b key={`${value}-${swapping ? "s" : ""}`} className={swapping ? "is-swap" : undefined} style={swapping ? ({ "--d": dist } as CSSProperties) : undefined}>
                  {value ?? ""}
                </b>
                <small>{i}</small>
                {notes[i] ? <span className="dz-note">{notes[i]}</span> : null}
              </div>
            );
          })}
        </div>
        {below.length ? (
          <div className="dz-ptrs is-below" style={{ height: `${Math.max(1, ...stack(below).map((p) => p.level + 1)) * 26}px` }}>
            {stack(below).map((p) => (
              <span key={p.label} className={`dz-ptr is-${p.tone ?? "alt"}`} style={{ left: pos(p.at), top: `${p.level * 24}px`, opacity: p.at < 0 || p.at >= n ? 0 : 1 }}>
                <em aria-hidden="true">▲</em>
                {p.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A big result line: green when found / correct, red when not. */
export function DzResult({ children, state = "ok", proof = "answer" }: { children: ReactNode; state?: "ok" | "bad" | "wait"; proof?: string }) {
  return (
    <p className={`dz-result is-${state}`} data-proof={proof} aria-live="polite">
      {children}
    </p>
  );
}

/* ----------------------------------------------------------------- the player */

const SPEEDS = [1500, 1100, 800, 550, 320];

function Player<S>({
  frames,
  code,
  codeLabel,
  render,
  headline,
  onMoved,
}: {
  frames: Frame<S>[];
  code: string;
  codeLabel?: string;
  render: (frame: Frame<S>, index: number, frames: Frame<S>[]) => ReactNode;
  headline?: ReactNode;
  onMoved: () => void;
}) {
  const [speed, setSpeed] = useState(3);
  const steps = useStepPlayer(frames.length, "first", SPEEDS[speed - 1]);
  const frame = frames[steps.index];
  useEffect(() => {
    if (steps.moved) onMoved();
  }, [steps.moved, onMoved]);

  return (
    <div className="dz">
      <div className="dz-bar">
        <p>{headline}</p>
        <ReplayButton
          onClick={() => {
            steps.reset();
            steps.play();
          }}
        />
      </div>
      <div className="dz-draw">{render(frame, steps.index, frames)}</div>
      <StepPlayer steps={steps} caption={frame.caption} label="Algorithm steps" />
      {frame.why ? (
        <p className="dz-why" aria-live="polite">
          <b>Why</b> {frame.why}
        </p>
      ) : null}
      <label className="dz-speed">
        <span>Speed</span>
        <input type="range" min={1} max={5} step={1} value={speed} onChange={(event) => setSpeed(Number(event.target.value))} aria-valuetext={["very slow", "slow", "normal", "fast", "very fast"][speed - 1]} />
        <b>{["very slow", "slow", "normal", "fast", "very fast"][speed - 1]}</b>
      </label>
      <div className="dz-side">
        <DzCode code={code} line={frame.line} label={codeLabel} />
        <DzVars vars={frame.vars} prev={steps.index > 0 ? frames[steps.index - 1].vars : undefined} />
      </div>
    </div>
  );
}

/**
 * One algorithm demo: the drawing, the step player (◀ ▶, Play all with speed, Reset, Replay, caption, dots),
 * the pseudocode with the running line in amber, the live variables, the Try-your-own controls,
 * an optional prediction and 2–3 one-attempt challenges whose score is saved in this browser.
 * Changing `runKey` (new input) restarts the steps.
 */
export function AlgoDemo<S>({
  topicId,
  conceptId,
  title,
  caption,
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
  idea,
}: {
  topicId: TopicId;
  conceptId: string;
  title: string;
  caption: string;
  /** The concept behind the steps (key idea, why it is correct, cost), shown above the drawing. */
  idea?: Idea;
  code: string;
  codeLabel?: string;
  frames: Frame<S>[];
  render: (frame: Frame<S>, index: number, frames: Frame<S>[]) => ReactNode;
  headline?: ReactNode;
  controls?: ReactNode;
  predict?: PredictSpec;
  challenges: Challenge[];
  runKey: string;
  isDefault: boolean;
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
        {idea ? <DzIdea idea={idea} /> : null}
        <Player key={runKey} frames={frames} code={code} codeLabel={codeLabel} render={render} headline={headline} onMoved={onMoved} />
      </DemoFrame>
      <PracticeDock topicId={topicId} conceptId={conceptId} revealed={revealed} items={challenges} />
    </>
  );
}

/* ----------------------------------------------------------------- linked list */

export type LNode = { id: number; val: number | string; tone?: Tone; enter?: boolean; leave?: boolean };
export type LTag = { id: number; label: string; tone?: "look" | "alt" | "alt2" | "main" | "ok" | "bad" };

/** One node box [data | next]. `nextText` is "•", "NULL" or a short label such as "→ 30". */
export function DzNode({ val, nextText = "•", tone, enter, leave }: { val: number | string | null; nextText?: string; tone?: Tone; enter?: boolean; leave?: boolean }) {
  return (
    <span className={`dz-lnode is-${tone ?? "plain"}${enter ? " is-enter" : ""}${leave ? " is-leave" : ""}`}>
      <b>{val ?? "?"}</b>
      <i>{nextText}</i>
    </span>
  );
}

/**
 * A singly linked list drawn as [data | next] boxes in a wrapping row. The arrows are worked out from the real
 * `next` pointers: → to the following box, ← when the following box points back (reversal), "↷ v" when a node
 * points somewhere else (a bypass while deleting, or a cycle), and NULL at the end. `nullLeft` draws the first
 * node's NULL on its left (used while reversing).
 */
export function DzList({
  nodes,
  next,
  tags = [],
  label,
  name,
  proof,
  nullLeft = false,
}: {
  nodes: LNode[];
  next: Record<number, number | null | undefined>;
  tags?: LTag[];
  label: string;
  name?: string;
  proof?: string;
  nullLeft?: boolean;
}) {
  const n = nodes.length;
  const valOf = (id: number) => nodes.find((node) => node.id === id)?.val;
  const leftNull = nullLeft && n > 1 && next[nodes[0].id] === null;
  return (
    <div className="dz-list-wrap" data-proof={proof}>
      {name ? <p className="dz-arr-name">{name}</p> : null}
      <ol className="dz-list" role="img" aria-label={label}>
        {n === 0 ? <li className="dz-lnull is-solo">empty list (head = NULL)</li> : null}
        {leftNull ? (
          <>
            <li className="dz-lnull">NULL</li>
            <li key="lb" className="dz-larrow is-back" aria-hidden="true">←</li>
          </>
        ) : null}
        {nodes.map((node, i) => {
          const to = next[node.id];
          const following = i < n - 1 ? nodes[i + 1] : null;
          const fwd = following != null && to === following.id;
          const back = following != null && next[following.id] === node.id;
          const prevId = i > 0 ? nodes[i - 1].id : null;
          const jump = to != null && !fwd && to !== prevId;
          const myTags = tags.filter((tag) => tag.id === node.id);
          const nullHere = to === null && !(leftNull && i === 0);
          return (
            <li key={node.id} className="dz-lseg">
              <span className="dz-lcol">
                <span className="dz-ltags">
                  {myTags.map((tag) => (
                    <span key={tag.label} className={`dz-ltag is-${tag.tone ?? "look"}`}>
                      {tag.label}
                    </span>
                  ))}
                </span>
                <DzNode val={node.val} nextText={to === null ? "NULL" : "•"} tone={node.tone} enter={node.enter} leave={node.leave} />
              </span>
              {jump ? <span className="dz-ljump">↷ {valOf(to as number) ?? "?"}</span> : null}
              {nullHere && i === n - 1 ? (
                <>
                  <span className="dz-larrow" aria-hidden="true">→</span>
                  <span className="dz-lnull">NULL</span>
                </>
              ) : null}
              {following ? (
                <span key={fwd ? "f" : back ? "b" : "g"} className={`dz-larrow${fwd ? "" : back ? " is-back" : " is-gap"}`} aria-hidden="true">
                  {fwd ? "→" : back ? "←" : "⋯"}
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/**
 * A call stack (or any stack) drawn top-first. `slots` draws the empty places of a fixed-size array stack
 * above the items, and `flash` shakes the stack red (overflow / underflow).
 */
export function DzStack({
  items,
  label,
  title = "Call stack",
  proof = "stack",
  empty = "empty",
  slots = 0,
  flash = false,
  freeText = () => "",
}: {
  items: { text: string; tone?: Tone }[];
  label: string;
  title?: string;
  proof?: string;
  empty?: string;
  slots?: number;
  flash?: boolean;
  /** Text for an empty place, by its index (for example s[2]). */
  freeText?: (index: number) => string;
}) {
  const free = Math.max(0, slots - items.length);
  return (
    <div className={`dz-stack${flash ? " is-flash" : ""}`} data-proof={proof}>
      <p className="dz-label">{title}</p>
      <ol role="img" aria-label={label}>
        {Array.from({ length: free }, (_, i) => (
          <li key={`free-${i}`} className="dz-sframe is-free" aria-hidden="true">
            {freeText(slots - 1 - i)}
          </li>
        ))}
        {items.length === 0 && free === 0 ? <li className="dz-stack-empty">{empty}</li> : null}
        {[...items].reverse().map((item, index) => (
          <li key={`${items.length - index}-${item.text}`} className={`dz-sframe is-${item.tone ?? "plain"}`}>
            {item.text}
            {index === 0 ? <small> ← top</small> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * A circular queue: N slots on a ring, numbered clockwise from the top, with front (amber) and rear (blue) tags
 * outside the ring. `wrap` marks a slot reached by wrapping round (rear or front going from N − 1 to 0).
 */
export function DzRing({
  values,
  front,
  rear,
  tones = [],
  center,
  wrap,
  label,
  proof = "ring",
  flash = false,
}: {
  values: (number | string | null)[];
  front: number;
  rear: number;
  tones?: (Tone | undefined)[];
  center: ReactNode;
  wrap?: number | null;
  label: string;
  proof?: string;
  flash?: boolean;
}) {
  const n = values.length;
  const at = (i: number, r: number): CSSProperties => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    return { left: `${50 + r * Math.cos(a)}%`, top: `${50 + r * Math.sin(a)}%` };
  };
  const tags = (i: number) => [i === front ? "front" : null, i === rear ? "rear" : null].filter(Boolean) as string[];
  return (
    <div className={`dz-ring-wrap${flash ? " is-flash" : ""}`} data-proof={proof}>
      <div className="dz-ring" role="img" aria-label={label}>
        <div className="dz-ring-center">{center}</div>
        {values.map((value, i) => (
          <div key={i} className={`dz-rslot is-${tones[i] ?? (value == null ? "free" : "plain")}${wrap === i ? " is-wrap" : ""}`} style={at(i, 34)}>
            <b>{value ?? ""}</b>
            <small>{i}</small>
          </div>
        ))}
        {values.map((_, i) =>
          tags(i).length ? (
            <span key={`t${i}`} className="dz-rtags" style={at(i, 50)}>
              {tags(i).map((tag) => (
                <span key={tag} className={`dz-ltag ${tag === "front" ? "is-look" : "is-alt"}`}>
                  {tag}
                </span>
              ))}
            </span>
          ) : null,
        )}
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- operation lists */

export type Op = { kind: "add"; value: number } | { kind: "remove" } | { kind: "peek" };

/**
 * Reads "5, 8, pop, 3, 9" style operation lists: a number adds it (push / enqueue), a remove word takes one out,
 * and "peek" (when allowed) reads the top.
 */
export function opsCheck({ removeWords, peekWord, maxOps = 12, sample, max = 99 }: { removeWords: string[]; peekWord?: string; maxOps?: number; sample: string; max?: number }) {
  return (text: string) => {
    const parts = splitList(text.toLowerCase());
    if (parts.length === 0) return `Type some operations, like ${sample}.`;
    if (parts.length > maxOps) return `Keep it to ${maxOps} operations or fewer.`;
    for (const part of parts) {
      if (/^\d+$/.test(part)) {
        if (Number(part) > max) return `Use numbers from 0 to ${max}.`;
      } else if (!removeWords.includes(part) && part !== peekWord) {
        return `“${part}” is not an operation. Use numbers, ${removeWords[0]}${peekWord ? ` or ${peekWord}` : ""}, like ${sample}.`;
      }
    }
    return null;
  };
}

export const toOps = (text: string, peekWord = "peek"): Op[] =>
  splitList(text.toLowerCase()).map((part) => (/^\d+$/.test(part) ? { kind: "add", value: Number(part) } : part === peekWord ? { kind: "peek" } : { kind: "remove" }));

/** A small row of mode buttons (for example Max sum / Min sum / Count ≥ T). */
export function DzModes<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void }) {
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

/* ----------------------------------------------------------------- binary trees */

export type TN = { id: number; v: number | string; l: number | null; r: number | null };
export type TreeT = { nodes: Record<number, TN>; root: number | null };
export type TTag = { id: number; label: string; tone?: "look" | "alt" | "alt2" | "main" | "ok" | "bad"; below?: boolean };
/** Nested spec for a fixed tree: [value, left, right]. */
export type TSpec = [number | string, (TSpec | null)?, (TSpec | null)?];

export function treeFrom(spec: TSpec | null): TreeT {
  const nodes: Record<number, TN> = {};
  let next = 0;
  const build = (s: TSpec | null | undefined): number | null => {
    if (!s) return null;
    const id = next++;
    nodes[id] = { id, v: s[0], l: null, r: null };
    nodes[id].l = build(s[1]);
    nodes[id].r = build(s[2]);
    return id;
  };
  const root = build(spec);
  return { nodes, root };
}

/** Inserts k into a BST (no duplicates). Returns the new node's id, or null for a duplicate. */
export function bstInsert(t: TreeT, k: number): number | null {
  const id = Object.keys(t.nodes).length;
  if (t.root == null) {
    t.nodes[id] = { id, v: k, l: null, r: null };
    t.root = id;
    return id;
  }
  let cur: number | null = t.root;
  let parent = t.root;
  while (cur != null) {
    parent = cur;
    const v = t.nodes[cur].v as number;
    if (k === v) return null;
    cur = k < v ? t.nodes[cur].l : t.nodes[cur].r;
  }
  t.nodes[id] = { id, v: k, l: null, r: null };
  if (k < (t.nodes[parent].v as number)) t.nodes[parent].l = id;
  else t.nodes[parent].r = id;
  return id;
}

/** A BST built by inserting the keys in order (duplicates skipped). Node ids follow the insertion order. */
export function bstFrom(keys: number[]): TreeT {
  const t: TreeT = { nodes: {}, root: null };
  keys.forEach((k) => bstInsert(t, k));
  return t;
}

export const cloneTree = (t: TreeT): TreeT => ({ root: t.root, nodes: Object.fromEntries(Object.entries(t.nodes).map(([k, n]) => [k, { ...n }])) });

export function inorderIds(t: TreeT): number[] {
  const out: number[] = [];
  const go = (id: number | null) => {
    if (id == null) return;
    go(t.nodes[id].l);
    out.push(id);
    go(t.nodes[id].r);
  };
  go(t.root);
  return out;
}

const LEVEL = 74;
const TOP = 30;

/**
 * A binary tree: circles placed left to right in inorder and top to bottom by depth, so a node never sits under
 * another one; edges are drawn in SVG. `edges` colours the edge into a child (a search path). Tags sit above a node
 * (or below with `below`). With `onPick` the nodes are buttons (tap a heap node).
 */
export function DzTree({
  tree,
  tones = {},
  tags = [],
  edges = {},
  label,
  name,
  proof = "tree",
  onPick,
}: {
  tree: TreeT;
  tones?: Record<number, Tone | undefined>;
  tags?: TTag[];
  edges?: Record<number, Tone | undefined>;
  label: string;
  name?: string;
  proof?: string;
  onPick?: (id: number) => void;
}) {
  const order = inorderIds(tree);
  const n = Math.max(order.length, 1);
  const depth: Record<number, number> = {};
  const walk = (id: number | null, d: number) => {
    if (id == null) return;
    depth[id] = d;
    walk(tree.nodes[id].l, d + 1);
    walk(tree.nodes[id].r, d + 1);
  };
  walk(tree.root, 0);
  const levels = order.length ? Math.max(...order.map((id) => depth[id])) + 1 : 1;
  const height = TOP + (levels - 1) * LEVEL + 40 + 30;
  const x = (id: number) => (order.indexOf(id) + 0.5) * (100 / n);
  const y = (id: number) => TOP + depth[id] * LEVEL + 20;
  const lines: { from: number; to: number }[] = [];
  order.forEach((id) => {
    const node = tree.nodes[id];
    if (node.l != null) lines.push({ from: id, to: node.l });
    if (node.r != null) lines.push({ from: id, to: node.r });
  });
  return (
    <div className="dz-tree-wrap" data-proof={proof}>
      {name ? <p className="dz-arr-name">{name}</p> : null}
      {tree.root == null ? (
        <p className="dz-lnull is-solo">empty tree (root = NULL)</p>
      ) : (
        <div className="dz-tree" style={{ height }} role="img" aria-label={label}>
          <svg aria-hidden="true">
            {lines.map(({ from, to }) => (
              <line key={`${from}-${to}`} className={`is-${edges[to] ?? "plain"}`} x1={`${x(from)}%`} y1={y(from)} x2={`${x(to)}%`} y2={y(to)} />
            ))}
          </svg>
          {order.map((id) =>
            onPick ? (
              <button key={id} type="button" aria-label={`Node ${tree.nodes[id].v}`} onClick={() => onPick(id)} className={`dz-tnode is-${tones[id] ?? "plain"}`} style={{ left: `${x(id)}%`, top: y(id) - 20 }}>
                {tree.nodes[id].v}
              </button>
            ) : (
              <span key={id} className={`dz-tnode is-${tones[id] ?? "plain"}`} style={{ left: `${x(id)}%`, top: y(id) - 20 }}>
                {tree.nodes[id].v}
              </span>
            ),
          )}
          {order.map((id) => {
            const mine = tags.filter((tag) => tag.id === id);
            const above = mine.filter((tag) => !tag.below);
            const below = mine.filter((tag) => tag.below);
            return (
              <span key={`t${id}`}>
                {above.length ? (
                  <span className="dz-ttags" style={{ left: `${x(id)}%`, top: y(id) - 46 }}>
                    {above.map((tag) => (
                      <span key={tag.label} className={`dz-ltag is-${tag.tone ?? "look"}`}>
                        {tag.label}
                      </span>
                    ))}
                  </span>
                ) : null}
                {below.length ? (
                  <span className="dz-ttags" style={{ left: `${x(id)}%`, top: y(id) + 22 }}>
                    {below.map((tag) => (
                      <span key={tag.label} className={`dz-ltag is-${tag.tone ?? "main"}`}>
                        {tag.label}
                      </span>
                    ))}
                  </span>
                ) : null}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
