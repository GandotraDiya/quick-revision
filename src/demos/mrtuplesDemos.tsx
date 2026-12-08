import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, intCheck, intsCheck, toInts, type MFrame, type Tone } from "./mrKit";
import { int, listOf, repr, str, tupleOf, typeOf, type PyV } from "./mrPy";

const toneAt = (n: number, idx: number[], tone: Tone) => Array.from({ length: n }, (_, i) => (idx.includes(i) ? tone : undefined));

/* ================================================================= 1. List vs tuple */

type Change = "item" | "append";

function vsFrames(change: Change): MFrame<null>[] {
  const r = new Run(null);
  const a = [1, 2, 3];
  r.set("a", listOf(a), { tone: "main" });
  r.step(0, "a = [1, 2, 3]: a list, square brackets.");
  r.set("t", tupleOf([1, 2, 3]));
  r.step(1, "t = (1, 2, 3): a tuple, round brackets. It is drawn as a locked row.");
  if (change === "item") a[0] = 9;
  else a.push(4);
  r.set("a", listOf(a), { tone: "main", tones: toneAt(a.length, [change === "item" ? 0 : 3], "ok") });
  r.step(2, change === "item" ? "a[0] = 9 works: the list changes in place." : "a.append(4) works: lists have many methods that change them.", "Lists are mutable.");
  r.print([listOf(a)]);
  r.step(3, `print(a) → ${repr(listOf(a))}`);
  r.fail(change === "item" ? "TypeError: 'tuple' object does not support item assignment" : "AttributeError: 'tuple' object has no attribute 'append'");
  r.step(4, change === "item" ? "t[0] = 9 fails: a tuple's items cannot be changed." : "t.append(4) fails: tuples have no append (only count() and index()).", "Tuples are immutable. That keeps fixed data, like a date, safe.", undefined, { t: { tone: "bad" } });
  return r.frames;
}

export function MrListVsTupleDemo() {
  const [change, setChange] = useState<Change>("item");
  const frames = useMemo(() => vsFrames(change), [change]);
  const code = change === "item" ? "a = [1, 2, 3]\nt = (1, 2, 3)\na[0] = 9\nprint(a)\nt[0] = 9" : "a = [1, 2, 3]\nt = (1, 2, 3)\na.append(4)\nprint(a)\nt.append(4)";
  return (
    <MrDemo
      topicId="mrtuples"
      conceptId="mr-tp-vs"
      title="Same items, different rules: list vs tuple"
      caption="The list changes without complaint. The tuple is a locked row: trying the same change shakes it and shows the exact error. Switch between changing an item and appending."
      idea={{ idea: "Lists are mutable with many methods; tuples are immutable with only count() and index().", remember: "Both are sequences: order, indexing, slicing, len() and in work on both." }}
      code={code}
      frames={frames}
      runKey={change}
      isDefault={change === "item"}
      headline={change === "item" ? "x[0] = 9" : "x.append(4)"}
      controls={<MrModes label="Try to change" value={change} onChange={setChange} options={[{ value: "item", label: "[0] = 9" }, { value: "append", label: ".append(4)" }]} />}
      predict={{ context: "t = (1, 2, 3)", question: "What happens at t[0] = 9?", options: ["TypeError: 'tuple' object does not support item assignment", "t becomes (9, 2, 3)", "Nothing", "t becomes a list"], answer: 0, explain: "A tuple is immutable." }}
      challenges={[
        { kind: "choice", prompt: "Which works on a tuple?", options: ["len(t)", "t.append(5)", "t.sort()", "t[1] = 0"], answer: 0, explain: "Tuples are sequences, so len, indexing, slicing and in all work; changing does not." },
        { kind: "choice", prompt: "Which is a good use for a tuple?", options: ["A date such as (2026, 12, 7)", "A shopping list you keep adding to", "Marks that will be updated", "A queue of tasks"], answer: 0, explain: "Fixed data that should not change suits a tuple." },
        { kind: "choice", prompt: "How many methods does a tuple have?", options: ["Two: count() and index()", "None", "The same as a list", "One: index()"], answer: 0, explain: "Only the two methods that read the tuple." },
      ]}
    />
  );
}

/* ================================================================= 2. Creating and using (Set 2 Q6) */

const CREATE_CODE = "e = ()\ns = (5,)\nt = tuple([4, 8, 15, 8])\nprint(e, s, type(s), t)\nprint(t[0], t[-1], t[1:3])\nprint(t.count(8), t.index(15))";

function createFrames(): MFrame<null>[] {
  const r = new Run(null);
  r.set("e", tupleOf([]));
  r.step(0, "e = (): an empty tuple.");
  r.set("s", tupleOf([5]));
  r.step(1, "s = (5,): one item. The comma makes it a tuple.", "(5) without the comma is just the number 5 in brackets.");
  r.set("t", tupleOf([4, 8, 15, 8]));
  r.step(2, "tuple([4, 8, 15, 8]) converts the list into a tuple.");
  r.print([tupleOf([]), tupleOf([5]), typeOf("tuple"), tupleOf([4, 8, 15, 8])]);
  r.step(3, "print shows () (5,) <class 'tuple'> (4, 8, 15, 8).");
  r.print([4, 8, tupleOf([8, 15])]);
  r.step(4, "t[0] = 4, t[-1] = 8, t[1:3] = (8, 15): indexing and slicing work like lists.", "A slice of a tuple is a tuple.", undefined, { t: { tones: ["look", "alt", "alt", "look"] } });
  r.print([2, 2]);
  r.step(5, "t.count(8) = 2 (8 appears twice); t.index(15) = 2 (first position of 15).", undefined, undefined, { t: { tones: [undefined, "ok", "look", "ok"] } });
  return r.frames;
}

const MAKERS: Record<string, PyV> = {
  "()": tupleOf([]),
  "(5,)": tupleOf([5]),
  "(5)": int(5),
  "tuple([4, 8, 15, 8])": tupleOf([4, 8, 15, 8]),
  'tuple("abc")': tupleOf(["a", "b", "c"]),
  '("hi")': str("hi"),
};

function Maker() {
  const [pick, setPick] = useState("(5)");
  const v = MAKERS[pick];
  const isTuple = v.t === "tuple";
  return (
    <div className="dz-box" data-proof="maker">
      <p className="dz-label">Is it a tuple? Pick an expression</p>
      <div className="try-chips" role="group" aria-label="Expressions">
        {Object.keys(MAKERS).map((k) => (
          <button key={k} type="button" className={k === pick ? "try-chip is-on" : "try-chip"} aria-pressed={k === pick} onClick={() => setPick(k)}>
            {k}
          </button>
        ))}
      </div>
      <p className={`dz-result is-${isTuple ? "ok" : "bad"}`} aria-live="polite">
        {pick} → <b>{repr(v)}</b> · {repr(typeOf(v.t === "str" ? "str" : v.t))}
      </p>
    </div>
  );
}

export function MrTupleCreateDemo() {
  const frames = useMemo(() => createFrames(), []);
  return (
    <MrDemo
      topicId="mrtuples"
      conceptId="mr-tp-create"
      title="Make a tuple three ways, then read it"
      caption="Step through the Set 2 Q6 program: an empty tuple, a one-item tuple (the comma matters), and tuple() from a list; then indexing, slicing, count() and index(). Below, check which expressions really make a tuple."
      idea={{ idea: "A tuple is an ordered, immutable sequence in round brackets.", remember: "(5,) is a tuple; (5) is just 5." }}
      code={CREATE_CODE}
      frames={frames}
      runKey="create"
      isDefault
      headline="(), (5,), tuple([...])"
      controls={<Maker />}
      predict={{ question: "What does type(s) show for s = (5,)?", options: ["<class 'tuple'>", "<class 'int'>", "<class 'list'>", "(5,)"], answer: 0, explain: "The comma makes a one-item tuple." }}
      challenges={[
        { kind: "choice", prompt: "t = (4, 8, 15, 8). What is t[1:3]?", options: ["(8, 15)", "[8, 15]", "(8, 15, 8)", "(4, 8)"], answer: 0, explain: "Indexes 1 and 2; slicing a tuple gives a tuple." },
        { kind: "choice", prompt: "What does tuple(\"abc\") give?", options: ["('a', 'b', 'c')", "('abc',)", "['a', 'b', 'c']", "Error"], answer: 0, explain: "tuple() converts any sequence, item by item." },
        { kind: "choice", prompt: "Why can a tuple be a dictionary key but a list cannot?", options: ["A tuple is immutable", "A tuple is shorter", "A list has no index", "Tuples are sorted"], answer: 0, explain: "Keys must not change, and tuples cannot change." },
      ]}
    />
  );
}

/* ================================================================= 3. Tuple program (Set 1 Q6) */

const PROG_CODE = 't = tuple(map(int, input("Enter numbers: ").split()))\nx = int(input("Enter element to search: "))\nprint("Tuple:", t)\nprint("Length:", len(t))\nprint("Max:", max(t), "Min:", min(t))\nprint("Count of", x, ":", t.count(x))\nif x in t:\n    print("Index of", x, ":", t.index(x))\nelse:\n    print(x, "not found")\nprint("Reversed:", t[::-1])';

function progFrames(nums: number[], x: number): MFrame<null>[] {
  const r = new Run(null);
  const t = tupleOf(nums);
  r.input("Enter numbers: ", nums.join(" "));
  r.set("t", t);
  r.step(0, `The numbers become the tuple ${repr(t)}.`);
  r.input("Enter element to search: ", String(x));
  r.set("x", int(x));
  r.step(1, `x = ${x}`);
  r.print(["Tuple:", t]);
  r.step(2, `Tuple: ${repr(t)}`);
  r.print(["Length:", nums.length]);
  r.step(3, `len(t) = ${nums.length}`);
  const hi = Math.max(...nums);
  const lo = Math.min(...nums);
  r.print(["Max:", hi, "Min:", lo]);
  r.step(4, `max(t) = ${hi}, min(t) = ${lo}`, undefined, undefined, { t: { tones: nums.map((v) => (v === hi || v === lo ? "ok" : undefined)) } });
  const count = nums.filter((v) => v === x).length;
  r.print(["Count of", x, ":", count]);
  r.step(5, `t.count(${x}) = ${count}`, undefined, undefined, { t: { tones: nums.map((v) => (v === x ? "look" : undefined)) } });
  const at = nums.indexOf(x);
  r.step(6, `${x} in t is ${at >= 0 ? "True" : "False"}.`, "Check first: t.index(x) raises an error when x is not in the tuple.");
  if (at >= 0) {
    r.print(["Index of", x, ":", at]);
    r.step(7, `t.index(${x}) = ${at}: the FIRST position.`, undefined, undefined, { t: { tones: toneAt(nums.length, [at], "look") } });
  } else {
    r.print([x, "not found"]);
    r.step(9, `${x} not found`);
  }
  r.print(["Reversed:", tupleOf([...nums].reverse())]);
  r.step(10, `t[::-1] → ${repr(tupleOf([...nums].reverse()))}`, "Slicing with step −1 makes a new reversed tuple; t itself cannot change.");
  return r.frames;
}

export function MrTupleProgramDemo() {
  const [text, setText] = useState("4 8 15 8 23");
  const [xs, setX] = useState("8");
  const nums = toInts(text);
  const x = Number(xs);
  const frames = useMemo(() => progFrames(nums, x), [text, x]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrtuples"
      conceptId="mr-tp-program"
      title="Read a tuple, then ask it questions"
      caption="The Set 1 Q6 program. len, max and min read the whole tuple; count() and index() look for x (amber); t[::-1] makes a reversed copy. Try an x that isn't there."
      idea={{ idea: "Tuples support every read-only operation: len, max, min, count, index, in and slicing.", remember: "Check x in t before t.index(x)." }}
      code={PROG_CODE}
      frames={frames}
      runKey={`${text}|${x}`}
      isDefault={text === "4 8 15 8 23" && x === 8}
      headline={`t = (${nums.join(", ")}), x = ${x}`}
      controls={
        <div className="dz-two">
          <TryOwn label="Numbers" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 7, sample: "4 8 15 8 23" })} examples={[{ value: "4 8 15 8 23", label: "4 8 15 8 23 (exam)" }, { value: "5 1 5 9" }]} />
          <TryOwn label="x" value={xs} onValue={setX} inputMode="numeric" maxLength={3} check={intCheck(-99, 99, "x")} examples={[{ value: "8" }, { value: "7", label: "7 (missing)" }]} />
        </div>
      }
      predict={{ context: "A program reads numbers into a tuple t and a number x. If x in t, it prints \"Index of\", x, \":\", t.index(x).", question: "For (4, 8, 15, 8, 23) and x = 8, what is the index printed?", options: ["1", "3", "2", "8"], answer: 0, explain: "index returns the first position of 8, which is 1." }}
      challenges={[
        { kind: "choice", prompt: "What does t[::-1] give for (4, 8, 15, 8, 23)?", options: ["(23, 8, 15, 8, 4)", "[23, 8, 15, 8, 4]", "(4, 8, 15, 8, 23)", "Error: tuples are immutable"], answer: 0, explain: "Slicing makes a new tuple; it does not change t." },
        { kind: "choice", prompt: "Why check if x in t: before t.index(x)?", options: ["index() raises an error when x is missing", "in is faster than index", "count needs it", "To sort the tuple"], answer: 0, explain: "Without the check the program would stop with an error." },
        { kind: "choice", prompt: "What does print(\"Count of\", 8, \":\", 2) show?", options: ["Count of 8 : 2", "Count of 8: 2", "Count of8:2", "Count of, 8, :, 2"], answer: 0, explain: "print separates every argument with one space." },
      ]}
    />
  );
}
