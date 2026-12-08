import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, type MFrame, type Tone } from "./mrKit";
import { flt, int, listOf, repr, str, type PyV } from "./mrPy";

const A = [10, 20, 30, 40, 50, 60, 70];

/* ================================================================= 1. What a list is */

const BASIC: PyV[] = [int(10), str("hi"), flt(3.5), int(10)];

function basicFrames(k: number): MFrame<{ prop: string | null }>[] {
  const r = new Run<{ prop: string | null }>({ prop: null });
  const a = [...BASIC];
  r.set("a", listOf(a), { neg: true });
  r.step(0, "a = [10, \"hi\", 3.5, 10]: one list, four items.", "Mixed types: int, str and float sit in one list. Duplicates: 10 appears twice.", { prop: "mixed" }, { a: { tones: ["alt", "main", "main", "alt"] } });
  const n = a.length;
  if (k >= n || k < -n) {
    r.fail("IndexError: list assignment index out of range");
    r.step(1, `a[${k}] does not exist: the indexes go from 0 to ${n - 1} (or −${n} to −1).`, "Python does not grow a list when you assign to a missing index.", { prop: null }, { a: { tone: "bad" } });
    return r.frames;
  }
  const at = k < 0 ? k + n : k;
  r.step(1, `a[${k}] is item ${at}: ${repr(a[at])}.`, undefined, { prop: null }, { a: { tones: a.map((_, i): Tone | undefined => (i === at ? "look" : undefined)) } });
  a[at] = str("hello");
  r.set("a", listOf(a), { neg: true });
  r.step(1, `a[${k}] = "hello" changes that item in place.`, "Mutable: a list can be changed after it is created. Its other items keep their positions.", { prop: "mutable" }, { a: { tones: a.map((_, i): Tone | undefined => (i === at ? "ok" : undefined)) } });
  r.print([listOf(a), n]);
  r.step(2, `print(a, len(a)) → ${repr(listOf(a))} ${n}`, "Inside a printed list, strings keep their quotes. len(a) counts the items.", { prop: "ordered" });
  return r.frames;
}

const PROPS: [string, string][] = [
  ["ordered", "Ordered: positions start at 0"],
  ["mutable", "Mutable: items can change"],
  ["dup", "Allows duplicates"],
  ["mixed", "Mixed types"],
];

export function ListBasicsDemo() {
  const [k, setK] = useState("1");
  const idx = Number(k);
  const frames = useMemo(() => basicFrames(idx), [idx]);
  return (
    <MrDemo
      topicId="mrlists"
      conceptId="mr-list-basics"
      title="A list: ordered, mutable, duplicates, mixed types"
      caption="The memory panel shows the list as numbered cells (negative indexes in blue on top). Change one item and watch it change in place. Try an index that does not exist to see the error."
      idea={{ idea: "A list is an ordered collection in [ ], separated by commas, that can be changed after it is made.", remember: "Ordered · mutable · allows duplicates · mixed types." }}
      code={`a = [10, "hi", 3.5, 10]\na[${k}] = "hello"\nprint(a, len(a))`}
      frames={frames}
      runKey={k}
      isDefault={k === "1"}
      headline={`a[${k}] = "hello"`}
      render={(f) => (
        <ul className="mr-props" aria-label="List properties">
          {PROPS.map(([key, label]) => (
            <li key={key} className={f.state.prop === key || (key === "dup" && f.state.prop === "mixed") ? "is-on" : undefined}>
              {label}
            </li>
          ))}
        </ul>
      )}
      controls={<TryOwn label="Index to change (a[?] = &quot;hello&quot;)" value={k} onValue={setK} inputMode="numeric" maxLength={3} check={(t) => (/^-?\d+$/.test(t.trim()) && Math.abs(Number(t)) <= 9 ? null : "Type a whole number from −9 to 9.")} examples={[{ value: "1", label: "a[1] (exam)" }, { value: "-1", label: "a[-1]" }, { value: "4", label: "a[4]" }]} />}
      predict={{ context: "a = [10, \"hi\", 3.5, 10], then a[1] = \"hello\" runs.", question: "What does print(a, len(a)) show?", options: ["[10, 'hello', 3.5, 10] 4", "[10, hello, 3.5, 10] 4", "[10, 'hello', 3.5] 3", "[10, 'hi', 3.5, 10] 4"], answer: 0, explain: "a[1] is replaced by 'hello'; strings keep their quotes inside a list, and there are still 4 items." }}
      challenges={[
        { kind: "choice", prompt: "Which property lets a[1] = \"hello\" work?", options: ["Mutable", "Ordered", "Allows duplicates", "Mixed types"], answer: 0, explain: "Mutable means items can be changed after the list is created." },
        { kind: "choice", prompt: "a = [10, \"hi\", 3.5, 10]. What is len(a)?", options: ["4", "3", "5", "2"], answer: 0, explain: "Duplicates count: there are four items." },
        { kind: "choice", context: "a = [10, \"hi\", 3.5, 10]", prompt: "What does a[4] = \"hello\" do for this list?", options: ["IndexError: list assignment index out of range", "Adds a fifth item", "Replaces the last item", "Nothing"], answer: 0, explain: "Indexes go from 0 to 3; assigning to a missing index is an error." },
      ]}
    />
  );
}

/* ================================================================= 2. Positive and negative indexing */

const INDEX_CODE = "a = [10, 20, 30, 40, 50, 60, 70]\nprint(a[0], a[6])\nprint(a[-1], a[-2])\nprint(a[1:4])\nprint(a[:3], a[4:])\nprint(a[::2])\nprint(a[::-1])";

function pick(idx: number[], tone: Tone = "look"): (Tone | undefined)[] {
  return A.map((_, i) => (idx.includes(i) ? tone : undefined));
}

function indexFrames(): MFrame<null>[] {
  const r = new Run(null);
  const L = (xs: number[]) => listOf(xs);
  r.set("a", L(A), { neg: true });
  r.step(0, "a has 7 items: positive indexes 0 … 6 (below), negative −7 … −1 (above).", "Every item has two indexes: from the left starting at 0, and from the right starting at −1.");
  r.print([10, 70]);
  r.step(1, "a[0] = 10 (first) and a[6] = 70 (last, len(a) − 1).", undefined, undefined, { a: { neg: true, tones: pick([0, 6]) } });
  r.print([70, 60]);
  r.step(2, "a[-1] = 70 (last) and a[-2] = 60 (second last).", "Negative indexes are useful when you don't know the length.", undefined, { a: { neg: true, tones: pick([6, 5], "alt") } });
  r.print([L([20, 30, 40])]);
  r.step(3, "a[1:4] → indexes 1, 2, 3 → [20, 30, 40].", "The slice stops before index 4.", undefined, { a: { neg: true, tones: pick([1, 2, 3], "main") } });
  r.print([L([10, 20, 30]), L([50, 60, 70])]);
  r.step(4, "a[:3] starts at the beginning; a[4:] runs to the end.", undefined, undefined, { a: { neg: true, tones: A.map((_, i) => (i < 3 ? "main" : i >= 4 ? "alt" : undefined)) } });
  r.print([L([10, 30, 50, 70])]);
  r.step(5, "a[::2] takes every second item from index 0.", undefined, undefined, { a: { neg: true, tones: pick([0, 2, 4, 6], "main") } });
  r.print([L([...A].reverse())]);
  r.step(6, "a[::-1]: step −1 walks from right to left, so the list is reversed.", "This makes a new reversed list; a itself does not change.", undefined, { a: { neg: true, tones: pick([0, 1, 2, 3, 4, 5, 6], "alt2") } });
  return r.frames;
}

function IndexProbe() {
  const [k, setK] = useState(-2);
  const ok = k >= -7 && k <= 6;
  const at = k < 0 ? k + 7 : k;
  return (
    <div className="dz-box" data-proof="probe">
      <label className="dz-slider">
        <span>a[k], k =</span>
        <input type="range" min={-9} max={8} value={k} onChange={(e) => setK(Number(e.target.value))} aria-label="Index k" />
        <b>{k}</b>
      </label>
      <ol className="mr-cells" aria-hidden="true">
        {A.map((v, i) => (
          <li key={i} className={`mr-cell is-${ok && i === at ? "look" : "plain"}`}>
            <small className="mr-neg">{i - 7}</small>
            <b>{v}</b>
            <small>{i}</small>
          </li>
        ))}
      </ol>
      <p className={`dz-result is-${ok ? "ok" : "bad"}`} aria-live="polite">
        {ok ? (
          <>
            a[{k}] → <b>{A[at]}</b> {k < 0 ? `(same as a[${at}])` : `(same as a[${at - 7}])`}
          </>
        ) : (
          <b>IndexError: list index out of range</b>
        )}
      </p>
    </div>
  );
}

export function ListIndexDemo() {
  const frames = useMemo(() => indexFrames(), []);
  return (
    <MrDemo
      topicId="mrlists"
      conceptId="mr-list-index"
      title="Two indexes for every item"
      caption="Step through the Set 2 Q4 program: the cells each statement reads light up. Then drag k to read any a[k], positive or negative. Go past the ends to see the error."
      idea={{ idea: "Positive indexes count from the left starting at 0; negative indexes count from the right starting at −1.", remember: "a[start:stop] stops before stop; a[::-1] reverses." }}
      code={INDEX_CODE}
      frames={frames}
      runKey="index"
      isDefault
      headline="a = [10, 20, 30, 40, 50, 60, 70]"
      controls={<IndexProbe />}
      predict={{ context: "a = [10, 20, 30, 40, 50, 60, 70]", question: "What does print(a[-1], a[-2]) show?", options: ["70 60", "10 20", "60 50", "70 50"], answer: 0, explain: "a[−1] is the last item and a[−2] the second last." }}
      challenges={[
        { kind: "choice", context: "a = [10, 20, 30, 40, 50, 60, 70]", prompt: "Which index gives the same item as a[-7]?", options: ["a[0]", "a[7]", "a[6]", "a[-0]"], answer: 0, explain: "With 7 items, −7 is the first item, index 0." },
        { kind: "choice", context: "a = [10, 20, 30, 40, 50, 60, 70]", prompt: "What does print(a[:3], a[4:]) show?", options: ["[10, 20, 30] [50, 60, 70]", "[10, 20, 30, 40] [40, 50, 60, 70]", "[10, 20] [50, 60, 70]", "[10, 20, 30] [40, 50, 60, 70]"], answer: 0, explain: "a[:3] stops before index 3; a[4:] starts at index 4 and runs to the end." },
        { kind: "choice", context: "a = [10, 20, 30, 40, 50, 60, 70]", prompt: "What does a[7] give for this list?", options: ["IndexError: list index out of range", "70", "None", "10"], answer: 0, explain: "The last positive index is 6." },
      ]}
    />
  );
}

/* ================================================================= 3. Slicing outputs */

type Spec = { kind: "slice"; start: number | null; stop: number | null; step: number | null } | { kind: "assign"; start: number | null; stop: number | null; items: number[] };

function parseSpec(text: string): Spec | string {
  const t = text.replace(/\s+/g, "").replace(/^a\[/, "").replace(/\]$/, "");
  const asg = /^(-?\d*):(-?\d*)\]?=\[?(-?\d+(?:,-?\d+)*)?\]?$/.exec(t);
  const num = (s: string) => (s === "" ? null : Number(s));
  if (asg) return { kind: "assign", start: num(asg[1]), stop: num(asg[2]), items: asg[3] ? asg[3].split(",").map(Number) : [] };
  const m = /^(-?\d*):(-?\d*)(?::(-?\d*))?$/.exec(t);
  if (!m) return "Type a slice like 2:5, -3:, ::2 or -2:-6:-2 (or 1:3 = [99]).";
  const step = m[3] === undefined ? null : num(m[3]);
  if (step === 0) return "ValueError: slice step cannot be zero";
  const vals = [num(m[1]), num(m[2]), step];
  if (vals.some((v) => v != null && Math.abs(v) > 20)) return "Use numbers from −20 to 20.";
  return { kind: "slice", start: vals[0], stop: vals[1], step };
}

/** The indexes a[start:stop:step] visits, exactly as Python works them out. */
function sliceIdx(n: number, start: number | null, stop: number | null, stepIn: number | null): { idx: number[]; from: number; to: number } {
  const step = stepIn ?? 1;
  const adjust = (v: number | null, dflt: number) => {
    if (v == null) return dflt;
    let x = v;
    if (x < 0) {
      x += n;
      if (x < 0) x = step < 0 ? -1 : 0;
    } else if (x >= n) x = step < 0 ? n - 1 : n;
    return x;
  };
  const from = adjust(start, step < 0 ? n - 1 : 0);
  const to = adjust(stop, step < 0 ? -1 : n);
  const idx: number[] = [];
  for (let i = from; step > 0 ? i < to : i > to; i += step) idx.push(i);
  return { idx, from, to };
}

const fmt = (v: number | null) => (v == null ? "" : String(v));
const specText = (s: Spec) => (s.kind === "slice" ? `${fmt(s.start)}:${fmt(s.stop)}${s.step != null ? `:${s.step}` : ""}` : `${fmt(s.start)}:${fmt(s.stop)}`);

function sliceFrames(spec: Spec): MFrame<null>[] {
  const r = new Run(null);
  r.set("a", listOf(A), { neg: true });
  r.step(0, "a = [10, 20, 30, 40, 50, 60, 70]");
  if (spec.kind === "assign") {
    const { idx } = sliceIdx(7, spec.start, spec.stop, 1);
    const lo = idx.length ? idx[0] : sliceIdx(7, spec.start, spec.start, 1).from;
    r.step(1, `a[${specText(spec)}] covers index${idx.length === 1 ? "" : "es"} ${idx.join(", ") || "(none)"}: ${idx.map((i) => A[i]).join(", ") || "nothing"}.`, undefined, undefined, { a: { neg: true, tones: A.map((_, i) => (idx.includes(i) ? "bad" : undefined)) } });
    const next = [...A.slice(0, lo), ...spec.items, ...A.slice(lo + idx.length)];
    r.set("a", listOf(next), { neg: true });
    const diff = next.length - A.length;
    r.step(1, `Those ${idx.length} item${idx.length === 1 ? " is" : "s are"} replaced by [${spec.items.join(", ")}].`, diff === 0 ? "Same number of items in and out, so the length stays 7." : `The list becomes ${Math.abs(diff)} item${Math.abs(diff) === 1 ? "" : "s"} ${diff < 0 ? "shorter" : "longer"}: slice assignment can change the length.`, undefined, { a: { neg: true, tones: next.map((_, i) => (i >= lo && i < lo + spec.items.length ? "ok" : undefined)) } });
    r.print([listOf(next)]);
    r.step(2, `print(a) → ${repr(listOf(next))}`);
    return r.frames;
  }
  const { idx, from, to } = sliceIdx(7, spec.start, spec.stop, spec.step);
  const step = spec.step ?? 1;
  r.step(1, `Start at index ${from}${from < 0 || from > 6 ? " (outside the list)" : ` (${A[from]})`}, move ${step > 0 ? "right" : "left"} ${Math.abs(step)} at a time, stop before index ${to}.`, step < 0 ? "A negative step walks from right to left, so the stop must be to the left of the start." : undefined);
  const got: number[] = [];
  idx.forEach((i) => {
    got.push(A[i]);
    r.step(1, `Take a[${i}] = ${A[i]}.`, undefined, undefined, { a: { neg: true, tones: A.map((_, j) => (j === i ? "look" : idx.slice(0, got.length - 1).includes(j) ? "ok" : undefined)) } });
  });
  r.print([listOf(got)]);
  r.step(1, idx.length ? `print → ${repr(listOf(got))}` : "Nothing is between start and stop in that direction, so the slice is empty: [].", undefined, undefined, { a: { neg: true, tones: A.map((_, j) => (idx.includes(j) ? "ok" : undefined)) } });
  return r.frames;
}

const SLICE_CHIPS = [
  { value: "2:5", label: "(a) a[2:5]" },
  { value: "-3:", label: "(b) a[-3:]" },
  { value: "::2", label: "(c) a[::2]" },
  { value: "-2:-6:-2", label: "(d) a[-2:-6:-2]" },
  { value: "1:3 = [99]", label: "(e) a[1:3] = [99]" },
];

export function ListSliceDemo() {
  const [text, setText] = useState("-2:-6:-2");
  const parsed = parseSpec(text);
  const spec: Spec = typeof parsed === "string" ? { kind: "slice", start: -2, stop: -6, step: -2 } : parsed;
  const frames = useMemo(() => sliceFrames(spec), [JSON.stringify(spec)]); // eslint-disable-line react-hooks/exhaustive-deps
  const code = spec.kind === "assign" ? `a = [10, 20, 30, 40, 50, 60, 70]\na[${specText(spec)}] = [${spec.items.join(", ")}]\nprint(a)` : `a = [10, 20, 30, 40, 50, 60, 70]\nprint(a[${specText(spec)}])`;
  return (
    <MrDemo
      topicId="mrlists"
      conceptId="mr-list-slice"
      title="Cut a slice and watch which cells it takes"
      caption="Each step picks one cell, in the order Python visits them. Try the five Set 1 Q3 statements, including the negative step (d) and the assignment (e) that makes the list shorter, or type your own slice."
      idea={{ idea: "a[start:stop:step] starts at start, moves step at a time, and stops before stop.", remember: "Negative step = right to left. a[1:3] = [99] swaps two items for one." }}
      code={code}
      frames={frames}
      runKey={JSON.stringify(spec)}
      isDefault={text === "-2:-6:-2"}
      headline={spec.kind === "assign" ? `a[${specText(spec)}] = [${spec.items.join(", ")}]` : `a[${specText(spec)}]`}
      controls={
        <TryOwn
          label="Slice (start:stop:step)"
          value={text}
          onValue={setText}
          maxLength={24}
          check={(t) => {
            const p = parseSpec(t);
            return typeof p === "string" ? p : null;
          }}
          examples={SLICE_CHIPS}
        />
      }
      predict={{ context: "a = [10, 20, 30, 40, 50, 60, 70]", question: "What does print(a[-2:-6:-2]) show?", options: ["[60, 40]", "[60, 40, 20]", "[20, 40, 60]", "[]"], answer: 0, explain: "Start at index −2 (60), move left 2 at a time, stop before index −6 (20)." }}
      challenges={[
        { kind: "choice", context: "a = [10, 20, 30, 40, 50, 60, 70]", prompt: "What does print(a[-3:]) show?", options: ["[50, 60, 70]", "[60, 70]", "[40, 50, 60, 70]", "[50, 60]"], answer: 0, explain: "From index −3 to the end: the last three items." },
        { kind: "choice", context: "a = [10, 20, 30, 40, 50, 60, 70]", prompt: "After a[1:3] = [99], what is print(a)?", options: ["[10, 99, 40, 50, 60, 70]", "[10, 99, 99, 40, 50, 60, 70]", "[10, 99, 30, 40, 50, 60, 70]", "[99, 30, 40, 50, 60, 70]"], answer: 0, explain: "20 and 30 (indexes 1 and 2) are replaced by the single item 99, so the list is one item shorter." },
        { kind: "choice", context: "a = [10, 20, 30, 40, 50, 60, 70]", prompt: "What does print(a[2:-6]) show?", options: ["[]", "[30]", "[30, 20]", "Error"], answer: 0, explain: "Index −6 is index 1, which is left of 2; with a positive step nothing is taken." },
      ]}
    />
  );
}
