import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, intCheck, intsCheck, toInts, type MFrame, type Tone } from "./mrKit";
import { PySet, bool, dict, int, listOf, repr, typeOf } from "./mrPy";

const toneOf = (s: PySet, v: number, tone: Tone) => s.items().map((x) => (x.t === "int" && x.v === v ? tone : undefined));

/* ------------------------------------------------------------------ the incoming item */

type Drop = { value?: number; result?: "in" | "bounce" | "gone" | "nothing" };

function Incoming({ drop }: { drop: Drop }) {
  if (drop.value === undefined) return null;
  const text = { in: "added", bounce: "already there: bounces off", gone: "removed", nothing: "not there: nothing happens" }[drop.result ?? "in"];
  return (
    <div className="dz-box" data-proof="incoming">
      <p className="mr-drop">
        <span key={`${drop.value}-${drop.result}`} className={`mr-bubble is-${drop.result === "bounce" || drop.result === "nothing" ? "bad" : drop.result === "gone" ? "faint" : "ok"}${drop.result === "bounce" ? " is-bounce" : ""}`}>
          {drop.value}
        </span>
        <span>{text}</span>
      </p>
    </div>
  );
}

/* ================================================================= 1. What a set is */

function basicsFrames(items: number[]): MFrame<Drop>[] {
  const r = new Run<Drop>({});
  r.set("list", listOf(items), { note: `${items.length} items, with repeats` });
  r.step(0, `set([${items.join(", ")}]) takes the items one at a time.`, undefined, {});
  const s = new PySet();
  r.set("s", s.value());
  items.forEach((v, i) => {
    const added = s.add(int(v));
    r.set("s", s.value(), { tones: added ? toneOf(s, v, "ok") : toneOf(s, v, "bad") });
    r.step(0, added ? `${v} is new: it goes into the set.` : `${v} is already in the set: the duplicate bounces off.`, !added && i > 0 && items.indexOf(v) === i - 1 ? "A set keeps each value only once, so set() is an easy way to remove duplicates." : undefined, { value: v, result: added ? "in" : "bounce" }, { list: { tones: items.map((_, j) => (j === i ? "look" : undefined)) } });
  });
  r.set("s", s.value());
  r.del("list");
  r.print([s.value(), s.size]);
  r.step(1, `print(s, len(s)) → ${repr(s.value())} ${s.size}`, "There is no index: s[0] is not allowed, and the display order is the set's own order.", {});
  r.set("e", new PySet().value(), { tone: "ok" });
  r.step(2, "e = set(): an empty set.", "{} would NOT make an empty set.", {});
  r.set("{}", dict([]), { tone: "bad", note: "this is a dict, not a set" });
  r.print([typeOf("set"), typeOf("dict")]);
  r.step(3, "type(e) → <class 'set'>, but type({}) → <class 'dict'>.", "Curly brackets with nothing inside make an empty dictionary. Use set() for an empty set.", {});
  return r.frames;
}

export function MrSetBasicsDemo() {
  const [text, setText] = useState("1, 2, 2, 3, 3, 3");
  const items = toInts(text);
  const frames = useMemo(() => basicsFrames(items), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrsets"
      conceptId="mr-set-basics"
      title="A set keeps each value once: duplicates bounce off"
      caption="The list's items drop into the set one by one. A new value becomes a bubble; a repeat bounces off. At the end, see why {} is a trap: it makes an empty dictionary, not a set."
      idea={{ idea: "A set is an unordered collection of unique items in { }.", remember: "Empty set = set(); {} is a dict." }}
      code={`s = set([${items.join(", ")}])\nprint(s, len(s))\ne = set()\nprint(type(e), type({}))`}
      frames={frames}
      runKey={text}
      isDefault={text === "1, 2, 2, 3, 3, 3"}
      headline={`set([${items.join(", ")}])`}
      render={(f) => <Incoming drop={f.state} />}
      controls={<TryOwn label="List items" value={text} onValue={setText} check={intsCheck({ min: 0, max: 99, maxLen: 9, sample: "1, 2, 2, 3, 3, 3" })} examples={[{ value: "1, 2, 2, 3, 3, 3", label: "1, 2, 2, 3, 3, 3 (exam)" }, { value: "5, 5, 5, 5" }, { value: "4, 1, 4, 9, 1" }]} />}
      predict={{ context: "s = set([1, 2, 2, 3, 3, 3])", question: "What does print(s, len(s)) show?", options: ["{1, 2, 3} 3", "{1, 2, 2, 3, 3, 3} 6", "[1, 2, 3] 3", "{1, 2, 3} 6"], answer: 0, explain: "Duplicates are kept once, so 3 items remain." }}
      challenges={[
        { kind: "choice", prompt: "Which makes an empty set?", options: ["set()", "{}", "[]", "()"], answer: 0, explain: "{} makes an empty dictionary." },
        { kind: "choice", prompt: "s = {4, 1, 9}. What does s[0] do?", options: ["TypeError: sets have no index", "Gives 4", "Gives 1", "Gives None"], answer: 0, explain: "Sets are unordered, so there is no index." },
        { kind: "choice", prompt: "What is len(set([5, 5, 5, 5]))?", options: ["1", "4", "0", "5"], answer: 0, explain: "Only one 5 is kept." },
      ]}
    />
  );
}

/* ================================================================= 2. add, remove, discard, in */

type SOp = { kind: "add" | "remove" | "discard"; v: number };
const EXAM: SOp[] = [{ kind: "add", v: 4 }, { kind: "add", v: 2 }, { kind: "remove", v: 1 }, { kind: "discard", v: 10 }];

function methodFrames(ops: SOp[], probe: [number, number]): MFrame<Drop>[] {
  const r = new Run<Drop>({});
  const s = PySet.of([1, 2, 3]);
  r.set("s", s.value());
  r.step(0, "s = {1, 2, 3}", undefined, {});
  let line = 1;
  for (const op of ops) {
    const v = int(op.v);
    if (op.kind === "add") {
      const added = s.add(v);
      r.set("s", s.value(), { tones: toneOf(s, op.v, added ? "ok" : "bad") });
      r.step(line, added ? `add(${op.v}): ${op.v} is added.` : `add(${op.v}): ${op.v} is already there, so nothing happens.`, added ? undefined : "A set never holds a value twice.", { value: op.v, result: added ? "in" : "bounce" });
    } else {
      const had = s.has(v);
      if (!had && op.kind === "remove") {
        r.fail(`KeyError: ${op.v}`);
        r.step(line, `remove(${op.v}): ${op.v} is not in the set → KeyError.`, "remove() needs the item to be there. discard() would just do nothing.", { value: op.v, result: "nothing" }, { s: { tone: "bad" } });
        return r.frames;
      }
      if (had) r.step(line, `${op.kind}(${op.v}) finds ${op.v} …`, undefined, { value: op.v, result: "in" }, { s: { tones: toneOf(s, op.v, "bad") } });
      s.discard(v);
      r.set("s", s.value());
      r.step(line, had ? `… and removes it.` : `discard(${op.v}): ${op.v} is not there, so nothing happens (no error).`, had ? undefined : "discard is the safe version of remove.", { value: op.v, result: had ? "gone" : "nothing" });
    }
    line++;
  }
  const [p, q] = probe;
  const hp = s.has(int(p));
  const hq = s.has(int(q));
  r.print([s.value(), bool(hp), bool(hq)]);
  r.step(line, `print(s, ${p} in s, ${q} in s) → ${repr(s.value())} ${hp ? "True" : "False"} ${hq ? "True" : "False"}`, "x in s checks membership quickly.", {}, { s: { tones: s.items().map((x) => (x.t === "int" && (x.v === p || x.v === q) ? "look" : undefined)) } });
  return r.frames;
}

export function MrSetMethodsDemo() {
  const [ops, setOps] = useState<SOp[]>(EXAM);
  const [vs, setV] = useState("5");
  const v = Number(vs);
  const frames = useMemo(() => methodFrames(ops, [3, 9]), [ops]);
  const isExam = JSON.stringify(ops) === JSON.stringify(EXAM);
  const code = ["s = {1, 2, 3}", ...ops.map((o) => `s.${o.kind}(${o.v})`), "print(s, 3 in s, 9 in s)"].join("\n");
  const add = (op: SOp) => setOps((list) => (list.length >= 8 ? list : [...(isExam ? [] : list), op]));
  return (
    <MrDemo
      topicId="mrsets"
      conceptId="mr-set-methods"
      title="add, remove and discard on a bubble set"
      caption="The example runs first: add(4), add(2) (already there), remove(1), discard(10) (missing, no error). Then build your own steps with the buttons; remove() on a missing value shows the real KeyError."
      idea={{ idea: "add adds once; remove gives KeyError when the item is missing; discard does nothing then.", remember: "{2, 3, 4} True False." }}
      code={code}
      frames={frames}
      runKey={JSON.stringify(ops)}
      isDefault={isExam}
      headline={isExam ? "the example program" : `your steps (${ops.length})`}
      render={(f) => <Incoming drop={f.state} />}
      controls={
        <div className="dz-box" data-proof="buttons">
          <TryOwn label="Value" value={vs} onValue={setV} inputMode="numeric" maxLength={2} check={intCheck(0, 99, "the value")} examples={[{ value: "5" }, { value: "2" }]} />
          <div className="dz-btns" role="group" aria-label="Add a step">
            <button type="button" className="dz-btn" onClick={() => add({ kind: "add", v })}>add({v})</button>
            <button type="button" className="dz-btn" onClick={() => add({ kind: "remove", v })}>remove({v})</button>
            <button type="button" className="dz-btn" onClick={() => add({ kind: "discard", v })}>discard({v})</button>
          </div>
          <div className="dz-btns">
            <button type="button" className="dz-btn is-main" aria-pressed={isExam} onClick={() => setOps(EXAM)}>Example program</button>
            <button type="button" className="dz-btn" onClick={() => setOps([])}>Start from {"{1, 2, 3}"}</button>
          </div>
        </div>
      }
      predict={{ context: "s = {1, 2, 3} → s.add(4) → s.add(2) → s.remove(1) → s.discard(10) → print(s, 3 in s, 9 in s)", question: "What does the last line print?", options: ["{2, 3, 4} True False", "{1, 2, 3, 4} True False", "{2, 3, 4, 2} True False", "KeyError: 10"], answer: 0, explain: "add(2) changes nothing, remove(1) deletes 1, and discard(10) does nothing because 10 is missing." }}
      challenges={[
        { kind: "choice", prompt: "s = {1, 2}. What does s.remove(5) do?", options: ["KeyError: 5", "Nothing", "Removes 2", "Adds 5"], answer: 0, explain: "remove needs the item to be there." },
        { kind: "choice", prompt: "s = {1, 2}. What is s after s.add(1)?", options: ["{1, 2}", "{1, 1, 2}", "{2}", "Error"], answer: 0, explain: "1 is already in the set, so nothing changes." },
        { kind: "choice", prompt: "Which removes an item safely, with no error if it is missing?", options: ["discard()", "remove()", "pop()", "del"], answer: 0, explain: "discard does nothing when the item is missing." },
      ]}
    />
  );
}
