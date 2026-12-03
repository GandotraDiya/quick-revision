import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { AlgoDemo, DzArray, DzList, DzModes, DzResult, DzTree, type LNode, listCheck, numCheck, show, toNums, type Frame, type Pointer, type TTag, type Tone, type TreeT } from "./daaKit";

/* ----------------------------------------------------------------- shared heap helpers */

type Kind = "max" | "min";
/** true when a belongs above b in this kind of heap. */
const above = (kind: Kind, a: number, b: number) => (kind === "max" ? a > b : a < b);
const parentOf = (i: number) => Math.floor((i - 1) / 2);

/** The first n array cells as a tree: node id = array index, children 2i + 1 and 2i + 2. */
function heapTree(a: (number | string)[], n = a.length): TreeT {
  const nodes: TreeT["nodes"] = {};
  for (let i = 0; i < n; i++) nodes[i] = { id: i, v: a[i], l: 2 * i + 1 < n ? 2 * i + 1 : null, r: 2 * i + 2 < n ? 2 * i + 2 : null };
  return { nodes, root: n > 0 ? 0 : null };
}

type HS = {
  a: number[];
  n: number;
  tones: Record<number, Tone | undefined>;
  swap?: [number, number] | null;
  ptrs?: Pointer[];
  sorted?: number;
  msg?: { ok: boolean; text: string };
};

/** The tree and the array, always showing the same heap. */
function HeapViews({ s, onPick, kindLabel }: { s: HS; onPick?: (id: number) => void; kindLabel?: string }) {
  const tagTones: TTag[] = [];
  const cellTones = s.a.map((_, i): Tone | undefined => (s.sorted != null && i >= s.sorted ? "ok" : i >= s.n ? "faint" : s.tones[i]));
  return (
    <>
      <DzTree tree={heapTree(s.a, s.n)} tones={s.tones} tags={tagTones} label={`${kindLabel ?? "Heap"} as a tree: ${show(s.a.slice(0, s.n))}`} onPick={onPick} />
      <DzArray name={kindLabel ? `${kindLabel} as an array` : "the same heap as an array"} proof="array" label={`Array ${show(s.a)}`} values={s.a} tones={cellTones} swap={s.swap} pointers={s.ptrs} />
    </>
  );
}

/**
 * Sinks a[i] down in the first n cells. Calls emit for every comparison: a swap (with the cells swapped) or the stop.
 */
function sink(a: number[], n: number, i: number, kind: Kind, emit: (step: { type: "swap" | "stop"; i: number; c: number | null; text: string; kids: number[] }) => void) {
  for (;;) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    let best = i;
    if (l < n && above(kind, a[l], a[best])) best = l;
    if (r < n && above(kind, a[r], a[best])) best = r;
    const kids = [l, r].filter((k) => k < n);
    if (best === i) {
      const text = kids.length === 0 ? `${a[i]} has no children → stop.` : `${a[i]} is ${kind === "max" ? "≥" : "≤"} its child${kids.length > 1 ? "ren" : ""} ${kids.map((k) => a[k]).join(", ")} → stop.`;
      emit({ type: "stop", i, c: null, text, kids });
      return;
    }
    const was = a[i];
    [a[i], a[best]] = [a[best], a[i]];
    emit({ type: "swap", i, c: best, text: `${kind === "max" ? "larger" : "smaller"} child ${a[i]} ${kind === "max" ? ">" : "<"} ${was} → swap → ${show(a.slice(0, n))}.`, kids });
    i = best;
  }
}

const heapListCheck = (sample: string, minLen = 1) => listCheck({ min: 0, max: 99, minLen, maxLen: 10, sample });

/* ================================================================= 1. Two views in sync, and the max-heap check */

const CHECK_CODE = "for i = 0 to (n-2)/2:\n    l = 2i+1; r = 2i+2\n    if l < n and a[i] < a[l]: return false\n    if r < n and a[i] < a[r]: return false\nreturn true";

function checkFrames(a: number[]): Frame<HS>[] {
  const n = a.length;
  const frames: Frame<HS>[] = [{ line: -1, caption: `n = ${n}: only indexes 0 to ${Math.floor((n - 2) / 2)} have children, so only they are checked.`, vars: [["i", "–"], ["l", "–"], ["r", "–"]], state: { a, n, tones: {} } }];
  for (let i = 0; i <= Math.floor((n - 2) / 2); i++) {
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    const tones: Record<number, Tone | undefined> = { [i]: "look", [l]: "alt" };
    if (r < n) tones[r] = "alt";
    const bad = (l < n && a[i] < a[l]) ? l : r < n && a[i] < a[r] ? r : null;
    if (bad != null) {
      frames.push({ line: [0, 1, bad === l ? 2 : 3], caption: `i = ${i}: a[${i}] = ${a[i]} < a[${bad}] = ${a[bad]} → return false. Not a max heap.`, vars: [["i", i], ["l", l], ["r", r]], state: { a, n, tones: { ...tones, [i]: "bad", [bad]: "bad" }, msg: { ok: false, text: "false: not a max heap" } } });
      return frames;
    }
    frames.push({ line: [0, 1, 2, 3], caption: `i = ${i}: ${a[i]} ≥ ${[l, r].filter((k) => k < n).map((k) => a[k]).join(" and ")} (children at ${[l, r].filter((k) => k < n).join(", ")}). OK.`, vars: [["i", i], ["l", l], ["r", r]], state: { a, n, tones } });
  }
  frames.push({ line: 4, caption: "Every parent is ≥ its children → return true.", vars: [["i", "–"], ["l", "–"], ["r", "–"]], state: { a, n, tones: Object.fromEntries(a.map((_, i) => [i, "ok"])), msg: { ok: true, text: "true: it is a max heap" } } });
  return frames;
}

const VIEW_DEFAULT = [90, 15, 10, 7, 12, 2];

export function HeapArrayDemo() {
  const [list, setList] = useState(VIEW_DEFAULT);
  const [picked, setPicked] = useState<number | null>(null);
  const frames = useMemo(() => checkFrames(list), [list]);
  const n = list.length;
  const p = picked != null && picked < n ? picked : null;
  const pickTones: Record<number, Tone | undefined> = {};
  if (p != null) {
    pickTones[p] = "look";
    if (p > 0) pickTones[parentOf(p)] = "alt2";
    if (2 * p + 1 < n) pickTones[2 * p + 1] = "alt";
    if (2 * p + 2 < n) pickTones[2 * p + 2] = "alt";
  }
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-array"
      title="Heap as a tree and as an array, in sync"
      caption="The same values are drawn as a tree and as an array, level by level. Tap any node: its cell, its parent (i − 1) / 2 (purple) and its children 2i + 1 and 2i + 2 (blue) light up. The steps run the max-heap check, which only looks at nodes that have children."
      code={CHECK_CODE}
      codeLabel="Pseudocode (Q9)"
      frames={frames}
      runKey={list.join()}
      isDefault={list.join() === VIEW_DEFAULT.join()}
      headline={`a = ${show(list)}`}
      render={(f) => {
        const s = p != null ? { ...f.state, tones: pickTones } : f.state;
        return (
          <>
            <HeapViews s={s} onPick={(id) => setPicked(id === picked ? null : id)} />
            <div className="dz-box is-main" data-proof="indexes">
              {p == null ? (
                <p className="dz-note-line">Tap a node in the tree to see its parent and children indexes.</p>
              ) : (
                <p className="dz-note-line">
                  <b>i = {p}</b> (value {list[p]}): parent {p === 0 ? "none (the root)" : `(${p} − 1) / 2 = ${parentOf(p)} → ${list[parentOf(p)]}`}; left 2·{p} + 1 = {2 * p + 1}
                  {2 * p + 1 < n ? ` → ${list[2 * p + 1]}` : " (none)"}; right 2·{p} + 2 = {2 * p + 2}
                  {2 * p + 2 < n ? ` → ${list[2 * p + 2]}` : " (none)"}.
                </p>
              )}
            </div>
            {f.state.msg ? <DzResult state={f.state.msg.ok ? "ok" : "bad"}>{f.state.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <TryOwn
          label="Your array (1 to 10 values, 0 to 99)"
          value={list.join(", ")}
          onValue={(t) => {
            setList(toNums(t));
            setPicked(null);
          }}
          check={heapListCheck("90, 15, 10, 7, 12, 2")}
          examples={[{ value: "90, 15, 10, 7, 12, 2", label: "Q9: true" }, { value: "9, 15, 10", label: "Q9: false" }]}
        />
      }
      predict={{ question: "In an array heap, where is the left child of index 1?", options: ["Index 3", "Index 2", "Index 0"], answer: 0, explain: "left = 2i + 1 = 2·1 + 1 = 3." }}
      challenges={[
        { kind: "choice", prompt: "The parent of index 4 is at index…", options: ["1", "2", "3"], answer: 0, explain: "(4 − 1) / 2 = 1 (whole-number division).", hint: "Tap the node at index 4.", proof: '[data-proof="indexes"]' },
        { kind: "choice", prompt: "Is [9, 15, 10] a max heap?", options: ["No: 9 < 15", "Yes"], answer: 0, explain: "The root 9 is smaller than its left child 15.", hint: "Pick the Q9: false chip.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "For n = 6, which indexes does the check visit?", options: ["0 to 2", "0 to 5", "3 to 5"], answer: 0, explain: "(n − 2) / 2 = 2: only indexes 0, 1, 2 have children.", hint: "Count the steps of the default example.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}

/* ================================================================= 2. Insert: heapify up */

const UP_CODE: Record<Kind, string> = {
  max: "heap[size] = x; i = size; size = size + 1\nwhile i > 0 and heap[parent(i)] < heap[i]:\n    swap heap[parent(i)] and heap[i]\n    i = parent(i)",
  min: "heap[size] = x; i = size; size = size + 1\nwhile i > 0 and heap[parent(i)] > heap[i]:\n    swap heap[parent(i)] and heap[i]\n    i = parent(i)",
};
const UP_DEFAULT: Record<Kind, { list: number[]; x: number }> = { max: { list: [50, 30, 40, 10, 20], x: 45 }, min: { list: [2, 5, 8, 9, 7], x: 4 } };

function upFrames(kind: Kind, start: number[], x: number): Frame<HS>[] {
  const a = [...start, x];
  const n = a.length;
  let i = n - 1;
  const ptr = (k: number): Pointer[] => [{ at: k, label: "i", tone: "look" }];
  const frames: Frame<HS>[] = [{ line: 0, caption: `heap[${i}] = ${x}: placed at the end (index ${i}) so the tree stays complete.`, vars: [["x", x], ["i", i], ["parent(i)", i > 0 ? parentOf(i) : "–"]], state: { a: [...a], n, tones: { [i]: "look" }, ptrs: ptr(i) } }];
  while (i > 0) {
    const p = parentOf(i);
    if (above(kind, a[i], a[p])) {
      const pv = a[p];
      [a[i], a[p]] = [a[p], a[i]];
      frames.push({ line: [1, 2, 3], caption: `parent index ${p} (${pv}) ${kind === "max" ? "<" : ">"} ${x} → swap → ${show(a)}.`, vars: [["x", x], ["i", p], ["parent(i)", p > 0 ? parentOf(p) : "–"]], state: { a: [...a], n, tones: { [p]: "look", [i]: "alt" }, swap: [p, i], ptrs: ptr(p) } });
      i = p;
    } else {
      frames.push({ line: 1, caption: `parent ${a[p]} ${kind === "max" ? ">" : "<"} ${x} → stop.`, vars: [["x", x], ["i", i], ["parent(i)", p]], state: { a: [...a], n, tones: { [i]: "ok", [p]: "main" }, ptrs: ptr(i), msg: { ok: true, text: show(a) } } });
      return frames;
    }
  }
  frames.push({ line: 1, caption: `i = 0: ${x} reached the root → stop. ${show(a)}.`, vars: [["x", x], ["i", 0], ["parent(i)", "–"]], state: { a: [...a], n, tones: { 0: "ok" }, ptrs: ptr(0), msg: { ok: true, text: show(a) } } });
  return frames;
}

export function HeapInsertDemo() {
  const [kind, setKind] = useState<Kind>("max");
  const [list, setList] = useState(UP_DEFAULT.max.list);
  const [x, setX] = useState(UP_DEFAULT.max.x);
  const frames = useMemo(() => upFrames(kind, list, x), [kind, list, x]);
  const choose = (k: Kind) => {
    setKind(k);
    setList(UP_DEFAULT[k].list);
    setX(UP_DEFAULT[k].x);
  };
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-insert"
      title="Insert: the new value bubbles up"
      caption="The new value (amber) is placed at the end of the array, the next free place in the tree. It swaps with its parent while it is larger (max heap) or smaller (min heap), in both views at once."
      code={UP_CODE[kind]}
      codeLabel={kind === "max" ? "Pseudocode (Q1)" : "Pseudocode (Q11)"}
      frames={frames}
      runKey={`${kind}|${list.join()}|${x}`}
      isDefault={list.join() === UP_DEFAULT[kind].list.join() && x === UP_DEFAULT[kind].x}
      headline={`${kind === "max" ? "Max" : "Min"} heap ${show(list)}, insert ${x}`}
      render={(f) => (
        <>
          <HeapViews s={f.state} kindLabel={kind === "max" ? "Max heap" : "Min heap"} />
          {f.state.msg ? <DzResult>{f.state.msg.text}</DzResult> : null}
        </>
      )}
      controls={
        <>
          <DzModes label="Heap" value={kind} onChange={choose} options={[{ value: "max", label: "Max heap (Q1)" }, { value: "min", label: "Min heap (Q11)" }]} />
          <TryOwn label={`Your ${kind} heap (1 to 9 values; it should already be a ${kind} heap)`} value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={(t) => listCheck({ min: 0, max: 99, minLen: 1, maxLen: 9, sample: UP_DEFAULT[kind].list.join(", ") })(t) ?? (isHeap(kind, toNums(t)) ? null : `That array is not a ${kind} heap. Try ${UP_DEFAULT[kind].list.join(", ")}.`)} examples={[{ value: UP_DEFAULT[kind].list.join(", ") }]} />
          <TryOwn label="New value x (0 to 99)" value={String(x)} onValue={(t) => setX(Number(t))} check={numCheck(0, 99, "x")} maxLength={2} inputMode="numeric" examples={[{ value: String(UP_DEFAULT[kind].x), label: `x = ${UP_DEFAULT[kind].x}` }]} />
        </>
      }
      predict={{ question: "Max heap [50, 30, 40, 10, 20], insert 45 at index 5. Which value is its parent?", options: ["40 (index 2)", "30 (index 1)", "50 (index 0)"], answer: 0, explain: "parent(5) = (5 − 1) / 2 = 2, and heap[2] = 40." }}
      challenges={[
        { kind: "choice", prompt: "After inserting 45 into [50, 30, 40, 10, 20], the array is…", options: ["[50, 30, 45, 10, 20, 40]", "[50, 45, 40, 10, 20, 30]", "[45, 30, 50, 10, 20, 40]"], answer: 0, explain: "40 < 45 → swap; then 50 > 45 → stop.", hint: "Play the max heap example.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Min heap [2, 5, 8, 9, 7], insert 4. Result?", options: ["[2, 5, 4, 9, 7, 8]", "[2, 4, 8, 9, 7, 5]", "[4, 5, 2, 9, 7, 8]"], answer: 0, explain: "8 > 4 → swap; then 2 < 4 → stop.", hint: "Switch to Min heap.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "Inserting into a heap of n values takes…", options: ["O(log n)", "O(n)", "O(1)"], answer: 0, explain: "The value climbs at most one level per swap, and a complete tree has about log n levels.", hint: "Count the swaps against the tree's levels.", proof: '[data-proof="tree"]' },
      ]}
    />
  );
}

function isHeap(kind: Kind, a: number[]) {
  for (let i = 1; i < a.length; i++) if (above(kind, a[i], a[parentOf(i)])) return false;
  return true;
}

/* ================================================================= 3. Delete the root / heapify down */

type DMode = "delmax" | "heapify" | "delmin";
const DOWN_CODE: Record<DMode, string> = {
  delmax: 'if size == 0: print "Underflow"; return\nroot = heap[0]; heap[0] = heap[size-1]; size = size - 1\ni = 0\nloop:\n    largest = i; l = 2i+1; r = 2i+2\n    if l < size and heap[l] > heap[largest]: largest = l\n    if r < size and heap[r] > heap[largest]: largest = r\n    if largest == i: break\n    swap heap[i], heap[largest]; i = largest\nreturn root',
  heapify: "heapify(heap, n, i):\n    largest = i; l = 2i+1; r = 2i+2\n    if l < n and heap[l] > heap[largest]: largest = l\n    if r < n and heap[r] > heap[largest]: largest = r\n    if largest != i:\n        swap heap[i], heap[largest]\n        heapify(heap, n, largest)",
  delmin: 'if size == 0: print "Underflow"; return\nmin = heap[0]; heap[0] = heap[size-1]; size = size - 1\nheapify-down(0) using min-heap comparison (smaller child)\nreturn min',
};
const DOWN_DEFAULT: Record<DMode, number[]> = { delmax: [50, 30, 40, 10, 20, 35], heapify: [3, 9, 8, 4, 5], delmin: [1, 3, 5, 9, 7] };

function downFrames(mode: DMode, start: number[]): Frame<HS>[] {
  const kind: Kind = mode === "delmin" ? "min" : "max";
  const frames: Frame<HS>[] = [];
  let a = [...start];
  if (mode === "heapify") {
    const n = a.length;
    frames.push({ line: 0, caption: `heapify(heap, ${n}, 0): compare ${a[0]} with its children.`, vars: [["i", 0], ["largest", 0]], state: { a: [...a], n, tones: { 0: "look" }, ptrs: [{ at: 0, label: "i", tone: "look" }] } });
    sink(a, n, 0, "max", (st) => {
      const tones: Record<number, Tone | undefined> = {};
      st.kids.forEach((k) => (tones[k] = "alt"));
      if (st.type === "swap") {
        tones[st.c as number] = "look";
        tones[st.i] = "main";
        frames.push({ line: [1, 2, 3, 4, 5, 6], caption: `At index ${st.i}: ${st.text}`, vars: [["i", st.c as number], ["largest", st.c as number]], state: { a: [...a], n, tones, swap: [st.i, st.c as number], ptrs: [{ at: st.c as number, label: "i", tone: "look" }] } });
      } else {
        tones[st.i] = "ok";
        frames.push({ line: [1, 2, 3, 4], caption: `At index ${st.i}: ${st.text}`, vars: [["i", st.i], ["largest", st.i]], state: { a: [...a], n, tones, ptrs: [{ at: st.i, label: "i", tone: "look" }], msg: { ok: true, text: show(a) } } });
      }
    });
    return frames;
  }
  if (a.length === 0) return [{ line: 0, caption: 'size == 0: print "Underflow".', vars: [], state: { a: [], n: 0, tones: {}, msg: { ok: false, text: "Underflow" } } }];
  const root = a[0];
  frames.push({ line: 0, caption: `The root ${root} is the ${kind === "max" ? "largest" : "smallest"} value. It will be removed.`, vars: [["root", root], ["size", a.length], ["i", 0]], state: { a: [...a], n: a.length, tones: { 0: "bad", [a.length - 1]: "look" } } });
  const last = a[a.length - 1];
  a = [last, ...a.slice(1, a.length - 1)];
  if (a.length === 0 || start.length === 1) a = [];
  const n = a.length;
  frames.push({ line: 1, caption: n ? `Remove ${root}; the last value ${last} moves to the root → ${show(a)}. size = ${n}.` : `Remove ${root}; the heap is now empty.`, vars: [["root", root], ["size", n], ["i", 0]], state: { a: [...a], n, tones: n ? { 0: "look" } : {}, ptrs: n ? [{ at: 0, label: "i", tone: "look" }] : [] } });
  if (n) {
    sink(a, n, 0, kind, (st) => {
      const tones: Record<number, Tone | undefined> = {};
      st.kids.forEach((k) => (tones[k] = "alt"));
      if (st.type === "swap") {
        tones[st.c as number] = "look";
        tones[st.i] = "main";
        frames.push({ line: mode === "delmax" ? [4, 5, 6, 8] : 2, caption: st.text, vars: [["root", root], ["size", n], ["i", st.c as number]], state: { a: [...a], n, tones, swap: [st.i, st.c as number], ptrs: [{ at: st.c as number, label: "i", tone: "look" }] } });
      } else {
        tones[st.i] = "ok";
        frames.push({ line: mode === "delmax" ? [4, 5, 6, 7] : 2, caption: st.text, vars: [["root", root], ["size", n], ["i", st.i]], state: { a: [...a], n, tones, ptrs: [{ at: st.i, label: "i", tone: "look" }] } });
      }
    });
  }
  frames.push({ line: mode === "delmax" ? 9 : 3, caption: `Deleted ${root}. The heap is ${show(a)}.`, vars: [["root", root], ["size", n], ["i", "–"]], state: { a: [...a], n, tones: {}, msg: { ok: true, text: `Deleted ${root} → ${show(a)}` } } });
  return frames;
}

export function HeapDeleteDemo() {
  const [mode, setMode] = useState<DMode>("delmax");
  const [list, setList] = useState(DOWN_DEFAULT.delmax);
  const frames = useMemo(() => downFrames(mode, list), [mode, list]);
  const choose = (m: DMode) => {
    setMode(m);
    setList(DOWN_DEFAULT[m]);
  };
  const kind: Kind = mode === "delmin" ? "min" : "max";
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-delete"
      title="Delete the root: the last value jumps up and sinks down"
      caption="The root (red) leaves, the last value jumps to the top, and it sinks by swapping with the larger child (max heap) or the smaller child (min heap) until both children are on the right side of it."
      code={DOWN_CODE[mode]}
      codeLabel={mode === "delmax" ? "Pseudocode (Q2)" : mode === "heapify" ? "Pseudocode (Q6)" : "Pseudocode (Q14)"}
      frames={frames}
      runKey={`${mode}|${list.join()}`}
      isDefault={list.join() === DOWN_DEFAULT[mode].join()}
      headline={mode === "heapify" ? `heapify ${show(list)} at i = 0` : `Delete the root of ${show(list)}`}
      render={(f) => (
        <>
          <HeapViews s={f.state} kindLabel={kind === "max" ? "Max heap" : "Min heap"} />
          {f.state.msg ? <DzResult state={f.state.msg.ok ? "ok" : "bad"}>{f.state.msg.text}</DzResult> : null}
        </>
      )}
      controls={
        <>
          <DzModes label="Operation" value={mode} onChange={choose} options={[{ value: "delmax", label: "Delete max (Q2)" }, { value: "heapify", label: "Heapify down (Q6)" }, { value: "delmin", label: "Delete min (Q14)" }]} />
          <TryOwn
            label={mode === "heapify" ? "Your array: both subtrees of index 0 should already be max heaps" : `Your ${kind} heap (1 to 10 values)`}
            value={list.join(", ")}
            onValue={(t) => setList(toNums(t))}
            check={(t) => heapListCheck(DOWN_DEFAULT[mode].join(", "))(t) ?? (mode === "heapify" || isHeap(kind, toNums(t)) ? null : `That array is not a ${kind} heap. Try ${DOWN_DEFAULT[mode].join(", ")}.`)}
            examples={[{ value: DOWN_DEFAULT[mode].join(", ") }]}
          />
        </>
      }
      predict={{ question: "Delete the root of [50, 30, 40, 10, 20, 35]. Which value moves to the root first?", options: ["35 (the last value)", "40 (the larger child)", "30"], answer: 0, explain: "The last element fills the hole at the root, so the tree stays complete; then it sinks." }}
      challenges={[
        { kind: "choice", prompt: "After deleting 50 from [50, 30, 40, 10, 20, 35], the heap is…", options: ["[40, 30, 35, 10, 20]", "[35, 30, 40, 10, 20]", "[40, 35, 30, 10, 20]"], answer: 0, explain: "35 goes to the root; larger child 40 > 35 → swap; 35 has no children → stop.", hint: "Play Delete max to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "heapify [3, 9, 8, 4, 5] at i = 0 gives…", options: ["[9, 5, 8, 4, 3]", "[9, 3, 8, 4, 5]", "[8, 9, 3, 4, 5]"], answer: 0, explain: "Swap with 9 → [9, 3, 8, 4, 5]; at index 1 the larger child 5 > 3 → swap → [9, 5, 8, 4, 3].", hint: "Choose Heapify down.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "In a min heap, the sinking value swaps with…", options: ["The smaller child", "The larger child", "Its parent"], answer: 0, explain: "The smaller child must move up so the parent stays ≤ its children.", hint: "Choose Delete min.", proof: '[data-proof="tree"]' },
      ]}
    />
  );
}

/* ================================================================= 4. Build a heap bottom-up */

type BMode = "max" | "min" | "convert";
const BUILD_CODE: Record<BMode, string> = {
  max: "for i = n/2 - 1 down to 0:\n    heapify(heap, n, i)",
  min: "for i = n/2 - 1 down to 0:\n    minHeapify(a, n, i)",
  convert: "for i = n/2 - 1 down to 0:\n    minHeapify(a, n, i)     // swap with the smaller child while it is smaller",
};
const BUILD_DEFAULT: Record<BMode, number[]> = { max: [4, 10, 3, 5, 1], min: [9, 4, 7, 1, 2], convert: [9, 7, 5, 3, 1] };

function buildFrames(kind: Kind, start: number[], codeLine = 1): Frame<HS>[] {
  const a = [...start];
  const n = a.length;
  const frames: Frame<HS>[] = [];
  const first = Math.floor(n / 2) - 1;
  frames.push({ line: -1, caption: first < 0 ? "With fewer than 2 values there are no internal nodes: it is already a heap." : `Leaves (indexes ${first + 1} to ${n - 1}) are already heaps. Start at i = n/2 − 1 = ${first}.`, vars: [["i", first < 0 ? "–" : first], ["n", n]], state: { a: [...a], n, tones: {} } });
  for (let i = first; i >= 0; i--) {
    const ptrs: Pointer[] = [{ at: i, label: "i", tone: "look" }];
    let changed = false;
    sink(a, n, i, kind, (st) => {
      const tones: Record<number, Tone | undefined> = { [i]: "look" };
      st.kids.forEach((k) => (tones[k] = "alt"));
      if (st.type === "swap") {
        changed = true;
        tones[st.c as number] = "look";
        tones[st.i] = "main";
        frames.push({ line: codeLine, caption: `i = ${i}${st.i !== i ? `, at index ${st.i}` : ""}: ${st.text}`, vars: [["i", i], ["n", n]], state: { a: [...a], n, tones, swap: [st.i, st.c as number], ptrs } });
      } else {
        tones[st.i] = "ok";
        frames.push({ line: codeLine, caption: `i = ${i}${st.i !== i ? `, at index ${st.i}` : ""}: ${changed ? st.text : `${st.text.replace(" → stop.", "")} → no change.`}`, vars: [["i", i], ["n", n]], state: { a: [...a], n, tones, ptrs } });
      }
    });
  }
  return frames;
}

export function HeapBuildDemo() {
  const [mode, setMode] = useState<BMode>("max");
  const [list, setList] = useState(BUILD_DEFAULT.max);
  const kind: Kind = mode === "max" ? "max" : "min";
  const frames = useMemo(() => {
    const f = buildFrames(kind, list);
    const a = f[f.length - 1].state.a;
    f.push({ line: -1, caption: `Done: the ${kind} heap is ${show(a)}.`, vars: [["i", "–"], ["n", list.length]], state: { a, n: a.length, tones: {}, msg: { ok: true, text: `${kind === "max" ? "Max" : "Min"} heap ${show(a)}` } } });
    return f;
  }, [kind, list]);
  const choose = (m: BMode) => {
    setMode(m);
    setList(BUILD_DEFAULT[m]);
  };
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-build"
      title="Build a heap bottom-up: heapify from n/2 − 1 down to 0"
      caption="Leaves are already heaps, so the work starts at the last internal node and moves back to the root. The current i is amber; its value sinks below any child that should be above it."
      code={BUILD_CODE[mode]}
      codeLabel={mode === "max" ? "Pseudocode (Q7)" : mode === "min" ? "Pseudocode (Q12)" : "Pseudocode (Q10)"}
      frames={frames}
      runKey={`${mode}|${list.join()}`}
      isDefault={list.join() === BUILD_DEFAULT[mode].join()}
      headline={`Build a ${kind} heap from ${show(list)}`}
      render={(f) => (
        <>
          <HeapViews s={f.state} kindLabel={kind === "max" ? "Max heap" : "Min heap"} />
          {f.state.msg ? <DzResult>{f.state.msg.text}</DzResult> : null}
        </>
      )}
      controls={
        <>
          <DzModes label="Build" value={mode} onChange={choose} options={[{ value: "max", label: "Max heap (Q7)" }, { value: "min", label: "Min heap (Q12)" }, { value: "convert", label: "Max → min (Q10)" }]} />
          <TryOwn label="Your array (1 to 10 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={heapListCheck(BUILD_DEFAULT[mode].join(", "))} examples={[{ value: BUILD_DEFAULT[mode].join(", ") }]} />
        </>
      }
      predict={{ question: "[4, 10, 3, 5, 1]: at i = 1 (value 10), children are 5 and 1. What happens?", options: ["No change: 10 is larger", "Swap 10 and 5", "Swap 10 and 4"], answer: 0, explain: "10 is already larger than both children." }}
      challenges={[
        { kind: "choice", prompt: "Max heap built from [4, 10, 3, 5, 1]?", options: ["[10, 5, 3, 4, 1]", "[10, 4, 3, 5, 1]", "[10, 5, 4, 3, 1]"], answer: 0, explain: "i = 0: swap 4 and 10 → [10, 4, 3, 5, 1]; at index 1, 5 > 4 → swap → [10, 5, 3, 4, 1].", hint: "Play Max heap to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Min heap built from [9, 4, 7, 1, 2]?", options: ["[1, 2, 7, 4, 9]", "[1, 4, 7, 9, 2]", "[1, 2, 4, 7, 9]"], answer: 0, explain: "i = 1: swap 4 and 1; i = 0: swap 9 and 1, then 9 and 2.", hint: "Choose Min heap.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "Building a heap bottom-up takes…", options: ["O(n)", "O(n log n)", "O(log n)"], answer: 0, explain: "Only internal nodes are heapified, and most of them are near the bottom where sinking is short.", hint: "See which indexes are skipped.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}

/* ================================================================= 5. Heapsort */

const SORT_CODE = "for i = n/2 - 1 down to 0: heapify(a, n, i)\nfor i = n-1 down to 1:\n    swap a[0] and a[i]\n    heapify(a, i, 0)";

function sortFrames(start: number[]): Frame<HS>[] {
  const frames = buildFrames("max", start, 0);
  const a = [...frames[frames.length - 1].state.a];
  const n = a.length;
  frames.push({ line: 0, caption: `Max heap built: ${show(a)}. Now take the root out, one value at a time.`, vars: [["i", "–"], ["heap size", n]], state: { a: [...a], n, tones: {}, sorted: n } });
  for (let i = n - 1; i >= 1; i--) {
    const top = a[0];
    [a[0], a[i]] = [a[i], a[0]];
    frames.push({ line: [1, 2], caption: `swap a[0] (${top}) and a[${i}] → ${show(a)}. ${top} is now in its final place.`, vars: [["i", i], ["heap size", i]], state: { a: [...a], n: i, tones: { 0: "look" }, swap: [0, i], sorted: i } });
    let moved = false;
    sink(a, i, 0, "max", (st) => {
      if (st.type === "swap") {
        moved = true;
        frames.push({ line: 3, caption: `heapify(a, ${i}, 0): ${st.text}`, vars: [["i", i], ["heap size", i]], state: { a: [...a], n: i, tones: { [st.c as number]: "look", [st.i]: "main" }, swap: [st.i, st.c as number], sorted: i } });
      } else if (!moved && i > 1) {
        frames.push({ line: 3, caption: `heapify(a, ${i}, 0): ${st.text}`, vars: [["i", i], ["heap size", i]], state: { a: [...a], n: i, tones: { [st.i]: "ok" }, sorted: i } });
      }
    });
  }
  frames.push({ line: -1, caption: `Sorted: ${show(a)}.`, vars: [["i", "–"], ["heap size", 0]], state: { a: [...a], n: 0, tones: {}, sorted: 0, msg: { ok: true, text: `Sorted ${show(a)}` } } });
  return frames;
}

export function HeapsortDemo() {
  const [list, setList] = useState([4, 10, 3]);
  const frames = useMemo(() => sortFrames(list), [list]);
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-sort"
      title="Heapsort: the sorted part grows at the end"
      caption="First the array is made into a max heap. Then the root, the largest value left, is swapped to the end of the heap part and turns green, and the smaller heap is heapified again. The tree shows only the heap part."
      code={SORT_CODE}
      codeLabel="Pseudocode (Q3)"
      frames={frames}
      runKey={list.join()}
      isDefault={list.join() === "4,10,3"}
      headline={`Heapsort ${show(list)}`}
      render={(f) => (
        <>
          <HeapViews s={f.state} kindLabel="Heap part" />
          {f.state.msg ? <DzResult>{f.state.msg.text}</DzResult> : null}
        </>
      )}
      controls={<TryOwn label="Your array (2 to 10 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={heapListCheck("4, 10, 3", 2)} examples={[{ value: "4, 10, 3", label: "Q3" }, { value: "4, 10, 3, 5, 1", label: "Q7 array" }]} />}
      predict={{ question: "After building the max heap [10, 4, 3], where does 10 go?", options: ["To the last index", "It stays at the root", "To index 1"], answer: 0, explain: "swap a[0] and a[n − 1]: the largest value takes its final place at the end." }}
      challenges={[
        { kind: "choice", prompt: "Heapsort of [4, 10, 3]: the max heap built first is…", options: ["[10, 4, 3]", "[3, 4, 10]", "[10, 3, 4]"], answer: 0, explain: "heapify at 0: 10 is the larger child → swap → [10, 4, 3].", hint: "Step through the build part.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "Extra space used by heapsort?", options: ["O(1)", "O(n)", "O(log n) for a copy"], answer: 0, explain: "Everything happens inside the same array.", hint: "Is there a second array anywhere?", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "Time taken by heapsort?", options: ["O(n log n)", "O(n)", "O(n²)"], answer: 0, explain: "n − 1 root removals, each followed by an O(log n) heapify.", hint: "Count the rounds and the swaps per round.", proof: '[data-proof="code"]' },
      ]}
    />
  );
}

/* ================================================================= 6. Size-k heaps for k problems */

type KMode = "kth" | "ksmall" | "closest";
const K_CODE: Record<KMode, string> = {
  kth: "for each element x in array:\n    if heap size < k: push x\n    else if x < heap top: pop; push x\nreturn heap top",
  ksmall: "for each element x in array:\n    if heap size < k: push x\n    else if x < heap top: pop; push x\nreturn all elements in heap",
  closest: "H = empty max heap (by distance)\nfor each element v in array:\n    push (|v - x|, v) into H\n    if size of H > k: pop\nreturn values remaining in H",
};
const K_DEFAULT: Record<KMode, { list: number[]; k: number; x: number }> = {
  kth: { list: [7, 10, 4, 3, 20, 15], k: 3, x: 9 },
  ksmall: { list: [12, 3, 17, 8, 1], k: 2, x: 9 },
  closest: { list: [1, 5, 8, 10, 12], k: 2, x: 9 },
};
type Item = { key: number; v: number };
type KS = { heap: Item[]; at: number; skipped: number[]; kept: number[]; incoming: Item | null; msg?: { ok: boolean; text: string }; out?: number | null };

function kFrames(mode: KMode, list: number[], k: number, x: number): Frame<KS>[] {
  const heap: Item[] = [];
  const skipped: number[] = [];
  const keyOf = (v: number) => (mode === "closest" ? Math.abs(v - x) : v);
  const label = (it: Item) => (mode === "closest" ? `${it.v} (d ${it.key})` : String(it.v));
  const push = (it: Item) => {
    heap.push(it);
    let i = heap.length - 1;
    while (i > 0 && heap[parentOf(i)].key < heap[i].key) {
      [heap[i], heap[parentOf(i)]] = [heap[parentOf(i)], heap[i]];
      i = parentOf(i);
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop() as Item;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let b = i;
        if (l < heap.length && heap[l].key > heap[b].key) b = l;
        if (r < heap.length && heap[r].key > heap[b].key) b = r;
        if (b === i) break;
        [heap[i], heap[b]] = [heap[b], heap[i]];
        i = b;
      }
    }
    return top;
  };
  const set = () => `{${heap.map((it) => it.v).join(", ")}}`;
  const vars = (v: number | string): [string, string | number][] => [mode === "closest" ? ["v", v] : ["x", v], ["k", k], ["heap", set()], ["top", heap.length ? label(heap[0]) : "–"]];
  const snap = (at: number, incoming: Item | null, msg?: KS["msg"], out?: number | null): KS => ({ heap: heap.map((it) => ({ ...it })), at, skipped: [...skipped], kept: [], incoming, msg, out });
  const frames: Frame<KS>[] = [{ line: mode === "closest" ? 0 : -1, caption: mode === "closest" ? `H is an empty max heap ordered by distance |v − ${x}|; it keeps at most k = ${k} values.` : `The bucket is a max heap that keeps at most k = ${k} values: the ${k} smallest so far.`, vars: vars("–"), state: snap(-1, null) }];
  list.forEach((v, idx) => {
    const it = { key: keyOf(v), v };
    if (mode === "closest") {
      push(it);
      frames.push({ line: [1, 2], caption: `push ${v} (distance |${v} − ${x}| = ${it.key}) → ${set()}.`, vars: vars(v), state: snap(idx, it) });
      if (heap.length > k) {
        const out = pop();
        frames.push({ line: 3, caption: `size ${k + 1} > k: pop the farthest, ${out.v} (distance ${out.key}) → ${set()}.`, vars: vars(v), state: { ...snap(idx, null), out: out.v } });
        skipped.push(out.v);
      }
      return;
    }
    if (heap.length < k) {
      push(it);
      frames.push({ line: [0, 1], caption: `heap size < ${k}: push ${v} → ${set()}.`, vars: vars(v), state: snap(idx, it) });
    } else if (v < heap[0].v) {
      const top = heap[0].v;
      pop();
      push(it);
      frames.push({ line: [0, 2], caption: `${v} < top ${top}: pop ${top}, push ${v} → ${set()}.`, vars: vars(v), state: { ...snap(idx, it), out: top } });
      skipped.push(top);
    } else {
      skipped.push(v);
      frames.push({ line: [0, 2], caption: `${v} ≥ top ${heap[0].v}: skipped.`, vars: vars(v), state: snap(idx, null, undefined, v) });
    }
  });
  const values = heap.map((it) => it.v);
  const text =
    mode === "kth"
      ? heap.length < k
        ? `Only ${heap.length} values: no ${k}th smallest.`
        : `top ${heap[0].v} = ${k === 1 ? "1st" : k === 2 ? "2nd" : k === 3 ? "3rd" : `${k}th`} smallest`
      : mode === "ksmall"
        ? `the ${heap.length} smallest are ${[...values].sort((p, q) => p - q).join(" and ")}`
        : `the ${heap.length} closest to ${x} are ${[...values].sort((p, q) => p - q).join(" and ")}`;
  frames.push({ line: mode === "closest" ? 4 : 3, caption: `Done: ${text}.`, vars: vars("–"), state: snap(list.length, null, { ok: !(mode === "kth" && heap.length < k), text }) });
  return frames;
}

export function KHeapDemo() {
  const [mode, setMode] = useState<KMode>("kth");
  const [list, setList] = useState(K_DEFAULT.kth.list);
  const [k, setK] = useState(K_DEFAULT.kth.k);
  const [x, setX] = useState(K_DEFAULT.kth.x);
  const frames = useMemo(() => kFrames(mode, list, k, x), [mode, list, k, x]);
  const choose = (m: KMode) => {
    setMode(m);
    setList(K_DEFAULT[m].list);
    setK(K_DEFAULT[m].k);
    setX(K_DEFAULT[m].x);
  };
  const d = K_DEFAULT[mode];
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-k"
      title="A size-k heap bucket: replace the top or skip"
      caption="The array is read left to right (amber). The bucket is a max heap holding at most k values, with the largest (or farthest) on top. A new value that beats the top replaces it; otherwise it is skipped (red)."
      code={K_CODE[mode]}
      codeLabel={mode === "kth" ? "Pseudocode (Q4)" : mode === "ksmall" ? "Pseudocode (Q13)" : "Pseudocode (Q8)"}
      frames={frames}
      runKey={`${mode}|${list.join()}|${k}|${x}`}
      isDefault={list.join() === d.list.join() && k === d.k && x === d.x}
      headline={mode === "closest" ? `${show(list)}, x = ${x}, k = ${k}` : `${show(list)}, k = ${k}`}
      render={(f) => {
        const s = f.state;
        const heapVals = s.heap.map((it) => (mode === "closest" ? `${it.v}·d${it.key}` : it.v));
        return (
          <>
            <DzArray name="array" proof="input" label={`Array ${show(list)}`} values={list} tones={list.map((_, i): Tone | undefined => (i === s.at ? "look" : i < s.at ? "faint" : undefined))} pointers={s.at >= 0 && s.at < list.length ? [{ at: s.at, label: mode === "closest" ? "v" : "x", tone: "look" }] : []} />
            <div className="dz-box is-main" data-proof="bucket">
              <p className="dz-label">Bucket: max heap of size {k}{mode === "closest" ? " (by distance)" : ""}</p>
              {s.heap.length ? (
                <DzArray label={`Heap ${heapVals.join(", ")}`} values={heapVals} tones={s.heap.map((it, i): Tone | undefined => (s.incoming && it.v === s.incoming.v && it.key === s.incoming.key ? "ok" : i === 0 ? "look" : undefined))} pointers={[{ at: 0, label: "top", tone: "look" }]} />
              ) : (
                <p className="dz-note-line">empty</p>
              )}
              {s.out != null ? <p className="dz-trail"><b>out</b><span className="dz-chip is-bad">{s.out}</span></p> : null}
            </div>
            {s.msg ? <DzResult state={s.msg.ok ? "ok" : "bad"}>{s.msg.text}</DzResult> : null}
          </>
        );
      }}
      controls={
        <>
          <DzModes label="Problem" value={mode} onChange={choose} options={[{ value: "kth", label: "Kth smallest (Q4)" }, { value: "ksmall", label: "K smallest (Q13)" }, { value: "closest", label: "K closest (Q8)" }]} />
          <TryOwn label="Your array (1 to 10 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={heapListCheck(d.list.join(", "))} examples={[{ value: d.list.join(", ") }]} />
          <TryOwn label="k (1 to 5)" value={String(k)} onValue={(t) => setK(Number(t))} check={numCheck(1, 5, "k")} maxLength={1} inputMode="numeric" />
          {mode === "closest" ? <TryOwn label="x, the target value (0 to 99)" value={String(x)} onValue={(t) => setX(Number(t))} check={numCheck(0, 99, "x")} maxLength={2} inputMode="numeric" /> : null}
        </>
      }
      predict={{ question: "[7, 10, 4, 3, 20, 15], k = 3. The bucket holds {10, 7, 4}. What happens when 3 arrives?", options: ["3 < 10: pop 10, push 3", "3 is skipped", "The bucket grows to 4"], answer: 0, explain: "3 is smaller than the top 10, so 10 can no longer be among the 3 smallest." }}
      challenges={[
        { kind: "choice", prompt: "3rd smallest of [7, 10, 4, 3, 20, 15]?", options: ["7", "4", "10"], answer: 0, explain: "The bucket ends as {7, 4, 3}; its top 7 is the 3rd smallest.", hint: "Play Kth smallest to the end.", proof: '[data-proof="bucket"]' },
        { kind: "choice", prompt: "The 2 smallest of [12, 3, 17, 8, 1]?", options: ["1 and 3", "3 and 8", "1 and 8"], answer: 0, explain: "{12, 3}; 17 skipped; 8 replaces 12; 1 replaces 8 → {3, 1}.", hint: "Choose K smallest.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "The 2 values closest to 9 in [1, 5, 8, 10, 12]?", options: ["8 and 10", "10 and 12", "5 and 8"], answer: 0, explain: "Distances 8, 4, 1, 1, 3: the two smallest distances belong to 8 and 10.", hint: "Choose K closest.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

/* ================================================================= 7. Merge K sorted lists with a min heap */

const MERGE_CODE =
  "for each list i: if head[i] != NULL: push head[i] into min heap (by data)\ndummy = new node; tail = dummy\nwhile heap not empty:\n    node = pop smallest\n    tail.next = node; tail = node\n    if node.next != NULL: push node.next\ntail.next = NULL\nreturn dummy.next";
const MERGE_DEFAULT = "1, 4; 2, 5; 3, 6";

/** One list node: its value, which list it came from and its position there. */
type MItem = { v: number; li: number; pos: number };
type MS = { heap: MItem[]; next: number[]; merged: MItem[]; pushed?: MItem | null; popped?: MItem | null; msg?: string };

const mBefore = (a: MItem, b: MItem) => a.v < b.v || (a.v === b.v && a.li < b.li);
const mId = (it: MItem) => it.li * 100 + it.pos;

const parseLists = (text: string) =>
  text
    .split(";")
    .map((part) => toNums(part))
    .filter((list) => list.length > 0);

function mergeCheck(text: string) {
  const parts = text.split(";").map((part) => part.trim());
  if (parts.length < 2 || parts.length > 4) return `Type 2 to 4 lists separated by semicolons, like ${MERGE_DEFAULT}.`;
  for (const part of parts) {
    const bad = listCheck({ min: 0, max: 99, minLen: 1, maxLen: 4, sample: "1, 4" })(part);
    if (bad) return `Each list needs 1 to 4 numbers from 0 to 99, like ${MERGE_DEFAULT}.`;
    const nums = toNums(part);
    if (nums.some((v, i) => i > 0 && v < nums[i - 1])) return "Each list must already be sorted, smallest first.";
  }
  return null;
}

function mergeFrames(lists: number[][]): Frame<MS>[] {
  const heap: MItem[] = [];
  const next = lists.map(() => 0);
  const merged: MItem[] = [];
  const push = (it: MItem) => {
    heap.push(it);
    let i = heap.length - 1;
    while (i > 0 && mBefore(heap[i], heap[parentOf(i)])) {
      [heap[i], heap[parentOf(i)]] = [heap[parentOf(i)], heap[i]];
      i = parentOf(i);
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop() as MItem;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        let b = i;
        if (l < heap.length && mBefore(heap[l], heap[b])) b = l;
        if (r < heap.length && mBefore(heap[r], heap[b])) b = r;
        if (b === i) break;
        [heap[i], heap[b]] = [heap[b], heap[i]];
        i = b;
      }
    }
    return top;
  };
  const heapText = () => show(heap.map((it) => it.v));
  const mergedText = () => (merged.length ? merged.map((it) => it.v).join(" → ") : "empty");
  const snap = (extra: Partial<MS> = {}): MS => ({ heap: heap.map((it) => ({ ...it })), next: [...next], merged: [...merged], ...extra });
  const vars = (node: string | number): [string, string | number][] => [["node", node], ["heap", heapText()], ["merged", mergedText()]];
  const take = (li: number): MItem => {
    const it = { v: lists[li][next[li]], li, pos: next[li] };
    next[li]++;
    return it;
  };

  const frames: Frame<MS>[] = [{ line: -1, caption: `${lists.length} sorted lists. The min heap will hold at most one node from each list: the smallest node of that list not yet merged.`, vars: vars("–"), state: snap() }];
  lists.forEach((_, li) => {
    const it = take(li);
    push(it);
    frames.push({ line: 0, caption: `push the head of list ${li + 1} (${it.v}) → heap ${heapText()}.`, vars: vars("–"), state: snap({ pushed: it }) });
  });
  frames.push({ line: 1, caption: "dummy = new node; tail = dummy. The merged list starts empty.", vars: vars("–"), state: snap() });
  while (heap.length) {
    const it = pop();
    merged.push(it);
    frames.push({ line: [2, 3, 4], caption: `pop the smallest, ${it.v} (from list ${it.li + 1}), and append it → ${mergedText()}.`, vars: vars(it.v), state: snap({ popped: it }) });
    if (next[it.li] < lists[it.li].length) {
      const nx = take(it.li);
      push(nx);
      frames.push({ line: 5, caption: `${it.v}.next = ${nx.v} (list ${it.li + 1}) → push ${nx.v} → heap ${heapText()}.`, vars: vars(it.v), state: snap({ pushed: nx }) });
    } else {
      frames.push({ line: 5, caption: `${it.v}.next = NULL: list ${it.li + 1} is used up, nothing to push. Heap ${heapText()}.`, vars: vars(it.v), state: snap() });
    }
  }
  frames.push({ line: [6, 7], caption: `The heap is empty: tail.next = NULL; return dummy.next → ${mergedText()}.`, vars: vars("–"), state: snap({ msg: `${mergedText()} → NULL` }) });
  return frames;
}

export function MergeKDemo() {
  const [text, setText] = useState(MERGE_DEFAULT);
  const lists = useMemo(() => parseLists(text), [text]);
  const frames = useMemo(() => mergeFrames(lists), [lists]);
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-merge"
      title="Merge K sorted lists: a min heap of list heads"
      caption="Each list sends its first node into the min heap (blue). The smallest node is popped (amber) and joins the merged list (green), and the next node of the same list takes its place in the heap."
      code={MERGE_CODE}
      codeLabel="Pseudocode (Q5)"
      frames={frames}
      runKey={text}
      isDefault={text === MERGE_DEFAULT}
      headline={`Merge ${lists.map((list) => list.join(" → ")).join("  |  ")}`}
      render={(f) => {
        const s = f.state;
        const heapVals = s.heap.map((it) => it.v);
        const heapTones: Record<number, Tone | undefined> = {};
        s.heap.forEach((it, i) => {
          if (s.pushed && mId(it) === mId(s.pushed)) heapTones[i] = "alt";
        });
        if (s.heap.length && !s.pushed) heapTones[0] = "look";
        const mergedNodes: LNode[] = s.merged.map((it, i) => ({ id: mId(it), val: it.v, tone: s.popped && i === s.merged.length - 1 ? "look" : "ok", enter: !!s.popped && i === s.merged.length - 1 }));
        const mergedNext: Record<number, number | null> = {};
        s.merged.forEach((it, i) => (mergedNext[mId(it)] = i < s.merged.length - 1 ? mId(s.merged[i + 1]) : null));
        return (
          <>
            <div className="dz-box" data-proof="lists">
              {lists.map((list, li) => {
                const rest: LNode[] = list.slice(s.next[li]).map((v, j) => ({ id: li * 100 + s.next[li] + j, val: v }));
                const nx: Record<number, number | null> = {};
                rest.forEach((node, j) => (nx[node.id] = j < rest.length - 1 ? rest[j + 1].id : null));
                return <DzList key={li} name={`List ${li + 1}: nodes not yet in the heap`} label={`List ${li + 1}: ${rest.length ? rest.map((node) => node.val).join(", ") : "empty"}`} nodes={rest} next={nx} />;
              })}
            </div>
            <DzTree tree={heapTree(heapVals)} tones={heapTones} label={`Min heap ${show(heapVals)}`} proof="heap" />
            <DzArray name="min heap as an array" proof="heap-array" label={`Heap array ${show(heapVals)}`} values={heapVals} tones={heapVals.map((_, i) => heapTones[i])} />
            <DzList name="Merged list (dummy.next →)" proof="merged" label={`Merged ${s.merged.map((it) => it.v).join(", ") || "empty"}`} nodes={mergedNodes} next={mergedNext} tags={s.merged.length ? [{ id: mId(s.merged[s.merged.length - 1]), label: "tail", tone: "ok" }] : []} />
            {s.msg ? <DzResult>{s.msg}</DzResult> : null}
          </>
        );
      }}
      controls={
        <TryOwn
          label="Your sorted lists (2 to 4 lists, separated by ;)"
          value={text}
          onValue={setText}
          check={mergeCheck}
          examples={[{ value: MERGE_DEFAULT, label: "Q5" }, { value: "1, 5, 9; 2, 3; 4", label: "Uneven lists" }]}
        />
      }
      predict={{ question: "The heap holds the heads 1, 2 and 3. After popping 1, which node is pushed?", options: ["4 (the next node of list 1)", "2", "5"], answer: 0, explain: "Only the list that lost its node sends its next node, so the heap again holds one node per list." }}
      challenges={[
        { kind: "choice", prompt: "Merging 1 → 4, 2 → 5, 3 → 6: the first three values popped are…", options: ["1, 2, 3", "1, 4, 2", "1, 2, 4"], answer: 0, explain: "The heap starts with 1, 2, 3; each pop takes the smallest, and 4, 5, 6 are larger.", hint: "Watch the merged list grow.", proof: '[data-proof="merged"]' },
        { kind: "choice", prompt: "With K lists, the heap holds at most…", options: ["K nodes", "All N nodes", "2 nodes"], answer: 0, explain: "One node per list: a pop is followed by at most one push from the same list.", hint: "Count the heap nodes at each step.", proof: '[data-proof="heap"]' },
        { kind: "choice", prompt: "Time to merge N nodes in total from K lists?", options: ["O(N log K)", "O(N · K)", "O(K log N)"], answer: 0, explain: "Every node is pushed and popped once, and each heap operation costs O(log K).", hint: "How big is the heap, and how many times is it used?", proof: '[data-proof="code"]' },
      ]}
    />
  );
}

/* ================================================================= 8. Second smallest with a min heap */

const SECOND_CODE = "build min heap from the array\nmin = heap[0]; heap[0] = heap[size-1]; size = size - 1\nheapify-down(0) using min-heap comparison\nreturn heap[0]";
const SECOND_DEFAULT = [6, 2, 9, 4];

function secondFrames(start: number[]): Frame<HS>[] {
  const frames = buildFrames("min", start, 0).map((f) => ({ ...f, vars: [["min", "–"], ["size", start.length]] as [string, string | number][] }));
  const a = [...frames[frames.length - 1].state.a];
  const min = a[0];
  frames.push({ line: 0, caption: `Min heap built: ${show(a)}. The root ${min} is the smallest.`, vars: [["min", "–"], ["size", a.length]], state: { a: [...a], n: a.length, tones: { 0: "bad", [a.length - 1]: "look" } } });
  const last = a[a.length - 1];
  const h = [last, ...a.slice(1, a.length - 1)];
  const n = h.length;
  frames.push({ line: 1, caption: `min = ${min}; the last value ${last} moves to the root → ${show(h)}. size = ${n}.`, vars: [["min", min], ["size", n]], state: { a: [...h], n, tones: { 0: "look" }, ptrs: [{ at: 0, label: "i", tone: "look" }] } });
  sink(h, n, 0, "min", (st) => {
    const tones: Record<number, Tone | undefined> = {};
    st.kids.forEach((k) => (tones[k] = "alt"));
    if (st.type === "swap") {
      tones[st.c as number] = "look";
      tones[st.i] = "main";
      frames.push({ line: 2, caption: st.text, vars: [["min", min], ["size", n]], state: { a: [...h], n, tones, swap: [st.i, st.c as number], ptrs: [{ at: st.c as number, label: "i", tone: "look" }] } });
    } else {
      tones[st.i] = "ok";
      frames.push({ line: 2, caption: st.text, vars: [["min", min], ["size", n]], state: { a: [...h], n, tones, ptrs: [{ at: st.i, label: "i", tone: "look" }] } });
    }
  });
  const dup = h[0] === min ? ` (the smallest value ${min} appears twice, so it comes back)` : "";
  frames.push({ line: 3, caption: `return heap[0] = ${h[0]}: the second smallest${dup}.`, vars: [["min", min], ["size", n]], state: { a: [...h], n, tones: { 0: "ok" }, msg: { ok: true, text: `Second smallest = ${h[0]}` } } });
  return frames;
}

export function SecondSmallestDemo() {
  const [list, setList] = useState(SECOND_DEFAULT);
  const frames = useMemo(() => secondFrames(list), [list]);
  return (
    <AlgoDemo
      topicId="dheaps"
      conceptId="daa-h-second"
      title="Second smallest: build a min heap, remove the root, read the new root"
      caption="The array becomes a min heap, so the smallest value sits at the root (red). It is removed, the last value jumps to the top and sinks via the smaller child, and the new root (green) is the second smallest."
      code={SECOND_CODE}
      codeLabel="Pseudocode (Q15)"
      frames={frames}
      runKey={list.join()}
      isDefault={list.join() === SECOND_DEFAULT.join()}
      headline={`Second smallest of ${show(list)}`}
      render={(f) => (
        <>
          <HeapViews s={f.state} kindLabel="Min heap" />
          {f.state.msg ? <DzResult>{f.state.msg.text}</DzResult> : null}
        </>
      )}
      controls={<TryOwn label="Your array (2 to 10 values, 0 to 99)" value={list.join(", ")} onValue={(t) => setList(toNums(t))} check={heapListCheck("6, 2, 9, 4", 2)} examples={[{ value: "6, 2, 9, 4", label: "Q15" }, { value: "5, 1, 1, 8", label: "Smallest twice" }]} />}
      predict={{ question: "[6, 2, 9, 4] becomes the min heap [2, 4, 9, 6]. When 2 is removed, which value moves to the root first?", options: ["6 (the last value)", "4 (the smaller child)", "9"], answer: 0, explain: "The last value fills the hole so the tree stays complete; then it sinks." }}
      challenges={[
        { kind: "choice", prompt: "Second smallest of [6, 2, 9, 4]?", options: ["4", "6", "2"], answer: 0, explain: "Remove 2 → [6, 4, 9] → heapify → [4, 6, 9]: the new root is 4.", hint: "Play the Q15 example to the end.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "After removing 2 and heapifying, the heap is…", options: ["[4, 6, 9]", "[6, 4, 9]", "[4, 9, 6]"], answer: 0, explain: "6 sinks below its smaller child 4.", hint: "Look at the array after the last swap.", proof: '[data-proof="array"]' },
        { kind: "choice", prompt: "For [5, 1, 1, 8], this method returns…", options: ["1, because the smallest appears twice", "5", "8"], answer: 0, explain: "The heap keeps both 1s; removing one leaves the other at the root.", hint: "Pick the Smallest twice chip.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}
