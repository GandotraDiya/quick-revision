import { useId, useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, intsCheck, toInts, type MFrame } from "./mrKit";
import { PySet, listOf, repr } from "./mrPy";

/* ------------------------------------------------------------------ the two-circle Venn diagram */

export type SetOp = "union" | "inter" | "diffAB" | "diffBA" | "sym";
type Lit = { a: boolean; both: boolean; b: boolean };

const LIT: Record<SetOp, Lit> = {
  union: { a: true, both: true, b: true },
  inter: { a: false, both: true, b: false },
  diffAB: { a: true, both: false, b: false },
  diffBA: { a: false, both: false, b: true },
  sym: { a: true, both: false, b: true },
};

const OP_TEXT: Record<SetOp, { sym: string; method: string; meaning: string }> = {
  union: { sym: "|", method: "union", meaning: "in A or B or both" },
  inter: { sym: "&", method: "intersection", meaning: "in both" },
  diffAB: { sym: "-", method: "difference", meaning: "in A but not in B" },
  diffBA: { sym: "-", method: "difference", meaning: "in B but not in A" },
  sym: { sym: "^", method: "symmetric_difference", meaning: "in exactly one" },
};

function Venn({ a, b, op, nameA = "A", nameB = "B" }: { a: number[]; b: number[]; op: SetOp | null; nameA?: string; nameB?: string }) {
  const id = useId().replace(/:/g, "");
  const onlyA = a.filter((x) => !b.includes(x));
  const both = a.filter((x) => b.includes(x));
  const onlyB = b.filter((x) => !a.includes(x));
  const lit: Lit = op ? LIT[op] : { a: false, both: false, b: false };
  const col = (items: number[], x: number, on: boolean) =>
    items.map((v, i) => (
      <text key={v} x={x} y={100 - ((items.length - 1) * 22) / 2 + i * 22} className={on ? "mr-venn-num is-on" : "mr-venn-num"} textAnchor="middle" dominantBaseline="middle">
        {v}
      </text>
    ));
  return (
    <div className="mr-venn" data-proof="venn">
      <svg viewBox="0 0 320 200" role="img" aria-label={`${nameA} only: ${onlyA.join(", ") || "none"}. Both: ${both.join(", ") || "none"}. ${nameB} only: ${onlyB.join(", ") || "none"}.${op ? ` Lit: ${OP_TEXT[op].meaning}.` : ""}`}>
        <defs>
          <mask id={`${id}-a`}>
            <rect width="320" height="200" fill="black" />
            <circle cx="115" cy="100" r="88" fill="white" />
            <circle cx="205" cy="100" r="88" fill="black" />
          </mask>
          <mask id={`${id}-b`}>
            <rect width="320" height="200" fill="black" />
            <circle cx="205" cy="100" r="88" fill="white" />
            <circle cx="115" cy="100" r="88" fill="black" />
          </mask>
          <clipPath id={`${id}-c`}>
            <circle cx="115" cy="100" r="88" />
          </clipPath>
        </defs>
        <rect width="320" height="200" mask={`url(#${id}-a)`} className={lit.a ? "mr-venn-fill is-on" : "mr-venn-fill"} />
        <rect width="320" height="200" mask={`url(#${id}-b)`} className={lit.b ? "mr-venn-fill is-on" : "mr-venn-fill"} />
        <circle cx="205" cy="100" r="88" clipPath={`url(#${id}-c)`} className={lit.both ? "mr-venn-fill is-on" : "mr-venn-fill"} />
        <circle cx="115" cy="100" r="88" className="mr-venn-line is-a" />
        <circle cx="205" cy="100" r="88" className="mr-venn-line is-b" />
        <text x="40" y="22" className="mr-venn-name is-a">{nameA}</text>
        <text x="280" y="22" className="mr-venn-name is-b" textAnchor="end">{nameB}</text>
        {col(onlyA, 72, lit.a)}
        {col(both, 160, lit.both)}
        {col(onlyB, 248, lit.b)}
      </svg>
    </div>
  );
}

const opResult = (A: PySet, B: PySet, op: SetOp) =>
  op === "union" ? A.union(B) : op === "inter" ? A.intersection(B) : op === "diffAB" ? A.difference(B) : op === "diffBA" ? B.difference(A) : A.symmetricDifference(B);

const setText = (xs: number[]) => `{${xs.join(", ")}}`;
const uniq = (xs: number[]) => xs.filter((x, i) => xs.indexOf(x) === i);

/* ================================================================= 1. The four operations */

function opsFrames(a: number[], b: number[], op: SetOp): MFrame<{ op: SetOp | null }>[] {
  const r = new Run<{ op: SetOp | null }>({ op: null });
  const A = PySet.of(a);
  const B = PySet.of(b);
  r.set("A", A.value(), { tone: "main" });
  r.step(0, `A = ${repr(A.value())}`, undefined, { op: null });
  r.set("B", B.value(), { tone: "alt" });
  r.step(1, `B = ${repr(B.value())}`, undefined, { op: null });
  const res = opResult(A, B, op);
  const t = OP_TEXT[op];
  const [x, y] = op === "diffBA" ? ["B", "A"] : ["A", "B"];
  r.print([res.value()]);
  r.step(2, `${x} ${t.sym} ${y} → ${repr(res.value())}: the items ${t.meaning}.`, "The operator and the method give the same set.", { op });
  r.print([res.value()]);
  r.step(3, `${x}.${t.method}(${y}) → the same result.`, undefined, { op });
  return r.frames;
}

const OPS: { value: SetOp; label: string }[] = [
  { value: "union", label: "A | B" },
  { value: "inter", label: "A & B" },
  { value: "diffAB", label: "A - B" },
  { value: "diffBA", label: "B - A" },
  { value: "sym", label: "A ^ B" },
];

export function MrSetOpsDemo() {
  const [aText, setA] = useState("1, 2, 3, 4");
  const [bText, setB] = useState("3, 4, 5");
  const [op, setOp] = useState<SetOp>("inter");
  const a = uniq(toInts(aText));
  const b = uniq(toInts(bText));
  const frames = useMemo(() => opsFrames(a, b, op), [aText, bText, op]); // eslint-disable-line react-hooks/exhaustive-deps
  const t = OP_TEXT[op];
  const [x, y] = op === "diffBA" ? ["B", "A"] : ["A", "B"];
  return (
    <MrDemo
      topicId="mrsetops"
      conceptId="mr-so-ops"
      title="Pick an operation and watch its region light up"
      caption="The left circle is A, the right is B; the middle is what they share. Each operation lights up its regions, and the operator and the method print the same set."
      idea={{ idea: "| or · & and · − but not · ^ exactly one.", remember: "A − B and B − A are different." }}
      code={`A = ${setText(a)}\nB = ${setText(b)}\nprint(${x} ${t.sym} ${y})\nprint(${x}.${t.method}(${y}))`}
      frames={frames}
      runKey={`${aText}|${bText}|${op}`}
      isDefault={aText === "1, 2, 3, 4" && bText === "3, 4, 5" && op === "inter"}
      headline={`${x} ${t.sym} ${y}`}
      render={(f) => <Venn a={a} b={b} op={f.state.op} />}
      controls={
        <>
          <MrModes label="Operation" value={op} onChange={setOp} options={OPS} />
          <div className="dz-two">
            <TryOwn label="A" value={aText} onValue={setA} check={intsCheck({ min: 0, max: 99, maxLen: 6, sample: "1, 2, 3, 4" })} examples={[{ value: "1, 2, 3, 4" }]} />
            <TryOwn label="B" value={bText} onValue={setB} check={intsCheck({ min: 0, max: 99, maxLen: 6, sample: "3, 4, 5" })} examples={[{ value: "3, 4, 5" }]} />
          </div>
        </>
      }
      predict={{ question: "For A = {1, 2, 3, 4} and B = {3, 4, 5}, what is A & B?", options: ["{3, 4}", "{1, 2, 3, 4, 5}", "{1, 2}", "{1, 2, 5}"], answer: 0, explain: "Intersection: the items in both." }}
      challenges={[
        { kind: "choice", prompt: "Which operator gives the items in A but not in B?", options: ["A - B", "A & B", "A | B", "A ^ B"], answer: 0, explain: "Difference keeps A's items that are not in B." },
        { kind: "choice", prompt: "Which method matches A | B?", options: ["A.union(B)", "A.intersection(B)", "A.join(B)", "A.add(B)"], answer: 0, explain: "| is union." },
        { kind: "choice", prompt: "A = {1, 2}, B = {2, 3}. What is A ^ B?", options: ["{1, 3}", "{2}", "{1, 2, 3}", "{1}"], answer: 0, explain: "Items in exactly one set: 1 and 3." },
      ]}
    />
  );
}

/* ================================================================= 2. A and B (Set 1 Q9) */

const AB_A = [1, 2, 3, 4, 5, 6];
const AB_B = [4, 5, 6, 7, 8];
const AB_CODE = "A = {1, 2, 3, 4, 5, 6}\nB = {4, 5, 6, 7, 8}\nprint(A | B)      # union\nprint(A & B)      # intersection\nprint(A - B)      # difference\nprint(B - A)\nprint(A ^ B)      # symmetric difference";

function abFrames(): MFrame<{ op: SetOp | null }>[] {
  const r = new Run<{ op: SetOp | null }>({ op: null });
  const A = PySet.of(AB_A);
  const B = PySet.of(AB_B);
  r.set("A", A.value(), { tone: "main" });
  r.step(0, "A = {1, 2, 3, 4, 5, 6}", undefined, { op: null });
  r.set("B", B.value(), { tone: "alt" });
  r.step(1, "B = {4, 5, 6, 7, 8}: 4, 5 and 6 are in both.", undefined, { op: null });
  const steps: [SetOp, string, string?][] = [
    ["union", "A | B: everything in either circle."],
    ["inter", "A & B: only the middle, the items in both."],
    ["diffAB", "A − B: the part of A outside B."],
    ["diffBA", "B − A: the part of B outside A.", "Python shows {8, 7}. Sets are unordered, so this is the same set as {7, 8}: the display order may differ."],
    ["sym", "A ^ B: both outer parts, the items in exactly one set."],
  ];
  steps.forEach(([op, caption, why], i) => {
    const res = opResult(A, B, op);
    r.print([res.value()]);
    r.step(2 + i, `${caption} → ${repr(res.value())}`, why, { op });
  });
  return r.frames;
}

export function MrSetAbDemo() {
  const frames = useMemo(() => abFrames(), []);
  const [pick, setPick] = useState<SetOp>("diffBA");
  const res = opResult(PySet.of(AB_A), PySet.of(AB_B), pick);
  return (
    <MrDemo
      topicId="mrsetops"
      conceptId="mr-so-ab"
      title="Set 1 Q9 on a Venn diagram"
      caption="Step through the five statements: each lights up its region and prints exactly what Python prints, including {8, 7} for B − A. Then pick any operation below to check it on the same two sets."
      idea={{ idea: "Each operation is a region of the diagram: middle = &, left only = A − B, right only = B − A, both outer parts = ^, everything = |.", remember: "{8, 7} is the same set as {7, 8}." }}
      code={AB_CODE}
      frames={frames}
      runKey="ab"
      isDefault
      headline="A = {1, 2, 3, 4, 5, 6}, B = {4, 5, 6, 7, 8}"
      render={(f) => <Venn a={AB_A} b={AB_B} op={f.state.op} />}
      controls={
        <div className="dz-box" data-proof="check">
          <MrModes label="Check one" value={pick} onChange={setPick} options={OPS} />
          <p className="dz-result is-ok" aria-live="polite">
            {OPS.find((o) => o.value === pick)!.label} → <b>{repr(res.value())}</b> · {OP_TEXT[pick].meaning}
          </p>
        </div>
      }
      predict={{ context: "A = {1, 2, 3, 4, 5, 6} and B = {4, 5, 6, 7, 8}", question: "What does print(A ^ B) show?", options: ["{1, 2, 3, 7, 8}", "{4, 5, 6}", "{1, 2, 3}", "{1, 2, 3, 4, 5, 6, 7, 8}"], answer: 0, explain: "Items in exactly one of the sets: 1, 2, 3 from A and 7, 8 from B." }}
      challenges={[
        { kind: "choice", context: "A = {1, 2, 3, 4, 5, 6} and B = {4, 5, 6, 7, 8}", prompt: "What does print(A - B) show?", options: ["{1, 2, 3}", "{7, 8}", "{4, 5, 6}", "{8, 7}"], answer: 0, explain: "The items of A that are not in B." },
        { kind: "choice", context: "A = {1, 2, 3, 4, 5, 6} and B = {4, 5, 6, 7, 8}", prompt: "Python prints {8, 7} for B - A. Is the answer {7, 8} also correct?", options: ["Yes, sets are unordered", "No, it must be {8, 7}", "No, it must be sorted", "Only with sorted()"], answer: 0, explain: "The display order of a set may differ; it is the same set." },
        { kind: "choice", prompt: "Which method gives the same result as A & B?", options: ["A.intersection(B)", "A.union(B)", "A.difference(B)", "A.symmetric_difference(B)"], answer: 0, explain: "& is intersection." },
      ]}
    />
  );
}

/* ================================================================= 3. Two lists (Set 2 Q9) */

const LISTS_CODE = (l1: number[], l2: number[]) =>
  `list1 = [${l1.join(", ")}]\nlist2 = [${l2.join(", ")}]\ns1 = set(list1)\ns2 = set(list2)\nprint(s1)          # (a) duplicates removed\nprint(s1 | s2)     # (b) union\nprint(s1 & s2)     # (c) intersection\nprint(s1 - s2)     # (d) in list1 but not in list2\nprint(s1 ^ s2)     # (e) symmetric difference`;

function listsFrames(l1: number[], l2: number[]): MFrame<{ op: SetOp | null; sets: boolean }>[] {
  const r = new Run<{ op: SetOp | null; sets: boolean }>({ op: null, sets: false });
  r.set("list1", listOf(l1), { tone: "main" });
  r.step(0, `list1 = [${l1.join(", ")}]`, undefined, { op: null, sets: false });
  r.set("list2", listOf(l2), { tone: "alt" });
  r.step(1, `list2 = [${l2.join(", ")}]`, undefined, { op: null, sets: false });
  const s1 = PySet.of(l1);
  const s2 = PySet.of(l2);
  r.set("s1", s1.value(), { tone: "main" });
  r.step(2, `set(list1) keeps each value once → ${repr(s1.value())}.`, `${l1.length - s1.size} duplicate${l1.length - s1.size === 1 ? "" : "s"} removed.`, { op: null, sets: true });
  r.set("s2", s2.value(), { tone: "alt" });
  r.step(3, `set(list2) → ${repr(s2.value())}.`, undefined, { op: null, sets: true });
  r.print([s1.value()]);
  r.step(4, `(a) ${repr(s1.value())}`, undefined, { op: null, sets: true });
  const steps: [SetOp, string][] = [
    ["union", "(b) union"],
    ["inter", "(c) intersection"],
    ["diffAB", "(d) in list1 but not in list2"],
    ["sym", "(e) symmetric difference"],
  ];
  steps.forEach(([op, label], i) => {
    const res = opResult(s1, s2, op);
    r.print([res.value()]);
    r.step(5 + i, `${label} → ${repr(res.value())}`, undefined, { op, sets: true });
  });
  return r.frames;
}

export function MrSetListsDemo() {
  const [t1, setT1] = useState("1, 2, 2, 3, 4, 5, 5");
  const [t2, setT2] = useState("4, 5, 6, 7, 7, 8");
  const l1 = toInts(t1);
  const l2 = toInts(t2);
  const frames = useMemo(() => listsFrames(l1, l2), [t1, t2]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrsetops"
      conceptId="mr-so-lists"
      title="From two lists to two sets, then five answers"
      caption="set() first throws away the duplicates; the Venn diagram then shows s1 on the left and s2 on the right. Parts (b) to (e) light up their regions as Python prints each result."
      idea={{ idea: "set(list) removes duplicates; then the set operators answer each part.", remember: "(d) “in list1 but not in list2” is s1 − s2." }}
      code={LISTS_CODE(l1, l2)}
      frames={frames}
      runKey={`${t1}|${t2}`}
      isDefault={t1 === "1, 2, 2, 3, 4, 5, 5" && t2 === "4, 5, 6, 7, 7, 8"}
      headline="list1 and list2"
      render={(f) => (f.state.sets ? <Venn a={uniq(l1)} b={uniq(l2)} op={f.state.op} nameA="s1" nameB="s2" /> : null)}
      controls={
        <div className="dz-two">
          <TryOwn label="list1" value={t1} onValue={setT1} check={intsCheck({ min: 0, max: 99, maxLen: 8, sample: "1, 2, 2, 3" })} examples={[{ value: "1, 2, 2, 3, 4, 5, 5", label: "exam list1" }]} />
          <TryOwn label="list2" value={t2} onValue={setT2} check={intsCheck({ min: 0, max: 99, maxLen: 8, sample: "4, 5, 6" })} examples={[{ value: "4, 5, 6, 7, 7, 8", label: "exam list2" }]} />
        </div>
      }
      predict={{ context: "list1 = [1, 2, 2, 3, 4, 5, 5] and list2 = [4, 5, 6, 7, 7, 8]. Then s1 = set(list1) and s2 = set(list2).", question: "What does print(s1 ^ s2) show?", options: ["{1, 2, 3, 6, 7, 8}", "{4, 5}", "{1, 2, 3}", "{1, 2, 3, 4, 5, 6, 7, 8}"], answer: 0, explain: "Items in exactly one of the sets." }}
      challenges={[
        { kind: "choice", prompt: "What does set([1, 2, 2, 3, 4, 5, 5]) give?", options: ["{1, 2, 3, 4, 5}", "{1, 2, 2, 3, 4, 5, 5}", "[1, 2, 3, 4, 5]", "{2, 5}"], answer: 0, explain: "A set keeps each value once." },
        { kind: "choice", context: "list1 = [1, 2, 2, 3, 4, 5, 5] and list2 = [4, 5, 6, 7, 7, 8]. Then s1 = set(list1) and s2 = set(list2).", prompt: "Which statement finds the elements in list1 but not in list2?", options: ["print(s1 - s2)", "print(s2 - s1)", "print(s1 & s2)", "print(s1 ^ s2)"], answer: 0, explain: "Difference s1 − s2 keeps s1's items that are not in s2." },
        { kind: "choice", context: "list1 = [1, 2, 2, 3, 4, 5, 5] and list2 = [4, 5, 6, 7, 7, 8]. Then s1 = set(list1) and s2 = set(list2).", prompt: "What does print(s1 & s2) show?", options: ["{4, 5}", "{4, 5, 6}", "{1, 2, 3}", "{6, 7, 8}"], answer: 0, explain: "Only 4 and 5 are in both lists." },
      ]}
    />
  );
}
