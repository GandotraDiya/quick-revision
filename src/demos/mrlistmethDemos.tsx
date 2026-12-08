import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, intsCheck, toInts, type MFrame, type Tone } from "./mrKit";
import { int, listOf, repr, str, type PyV } from "./mrPy";

const toneAt = (n: number, idx: number[], tone: Tone) => Array.from({ length: n }, (_, i) => (idx.includes(i) ? tone : undefined));

/* ================================================================= 1. append vs extend */

type AE = "append" | "extend";

function aeFrames(add: number[], which: AE): MFrame<null>[] {
  const r = new Run(null);
  const name = which === "append" ? "a" : "b";
  const base = [1, 2];
  r.set(name, listOf(base));
  r.step(0, `${name} = [1, 2]: 2 items.`);
  const items: PyV[] = base.map(int);
  if (which === "append") items.push(listOf(add));
  else add.forEach((x) => items.push(int(x)));
  const added = items.length - 2;
  r.set(name, { t: "list", v: items }, { tones: toneAt(items.length, Array.from({ length: added }, (_, k) => 2 + k), "ok") });
  r.step(
    1,
    which === "append" ? `append([${add.join(", ")}]) adds the whole list as ONE item → ${items.length} items.` : `extend([${add.join(", ")}]) adds each item one by one → ${items.length} items.`,
    which === "append" ? "append(x) always adds exactly one item at the end, even if x is a list: you get a list inside a list." : "extend(iterable) walks through the iterable and adds every item separately.",
  );
  r.print([{ t: "list", v: items }]);
  r.step(2, `print(${name}) → ${repr({ t: "list", v: items })}`);
  return r.frames;
}

export function MrAppendExtendDemo() {
  const [which, setWhich] = useState<AE>("append");
  const [text, setText] = useState("3, 4");
  const add = toInts(text);
  const frames = useMemo(() => aeFrames(add, which), [text, which]); // eslint-disable-line react-hooks/exhaustive-deps
  const code = which === "append" ? `a = [1, 2]\na.append([${add.join(", ")}])\nprint(a)` : `b = [1, 2]\nb.extend([${add.join(", ")}])\nprint(b)`;
  return (
    <MrDemo
      topicId="mrlistmeth"
      conceptId="mr-lm-append"
      title="append adds one item; extend adds each item"
      caption="Watch the new cells (green). append drops the whole list into ONE cell, so you get a list inside a list. extend opens it up and adds every item into its own cell."
      idea={{ idea: "append(x) adds x as one single item; extend(iterable) adds each item one by one.", remember: "[1, 2, [3, 4]] vs [1, 2, 3, 4]." }}
      code={code}
      frames={frames}
      runKey={`${text}|${which}`}
      isDefault={text === "3, 4" && which === "append"}
      headline={`${which}([${add.join(", ")}])`}
      controls={
        <>
          <MrModes label="Method" value={which} onChange={setWhich} options={[{ value: "append", label: "append()" }, { value: "extend", label: "extend()" }]} />
          <TryOwn label="List to add" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 4, sample: "3, 4" })} examples={[{ value: "3, 4" }, { value: "5, 6, 7" }]} />
        </>
      }
      predict={{ context: "a = [1, 2]", question: "What does print(a) show after a.append([3, 4])?", options: ["[1, 2, [3, 4]]", "[1, 2, 3, 4]", "[[1, 2], [3, 4]]", "[1, 2, 3]"], answer: 0, explain: "append adds the whole list as one item at the end." }}
      challenges={[
        { kind: "choice", prompt: "b = [1, 2]; b.extend([3, 4]). What is len(b)?", options: ["4", "3", "2", "6"], answer: 0, explain: "extend adds each of the two items." },
        { kind: "choice", prompt: "Which call gives [1, 2, 5]?", options: ["[1, 2].append(5) or [1, 2].extend([5])", "Only append(5)", "Only extend(5)", "append([5])"], answer: 0, explain: "append(5) adds one item 5; extend([5]) adds the one item of [5]." },
        { kind: "choice", prompt: "a = [1, 2]; a.append([3, 4]). What is a[2]?", options: ["[3, 4]", "3", "4", "Error"], answer: 0, explain: "The third item is the whole list [3, 4]." },
      ]}
    />
  );
}

/* ================================================================= 2. Five methods */

type Five = "change" | "read";

function fiveFrames(mode: Five): MFrame<null>[] {
  const r = new Run(null);
  if (mode === "read") {
    const s = [3, 1, 2];
    r.set("s", listOf(s));
    r.step(0, "s = [3, 1, 2]");
    s.sort((x, y) => x - y);
    r.set("s", listOf(s), { tone: "ok" });
    r.step(1, "s.sort() sorts s in place → [1, 2, 3].");
    r.print([listOf(s)]);
    r.step(2, "print(s) → [1, 2, 3]");
    s.reverse();
    r.set("s", listOf(s), { tone: "ok" });
    r.step(3, "s.reverse() reverses s in place → [3, 2, 1].", "reverse() does not sort: it only flips the current order.");
    r.print([listOf(s)]);
    r.step(4, "print(s) → [3, 2, 1]");
    const c = [1, 2, 2];
    r.set("c", listOf(c));
    r.step(5, "c = [1, 2, 2]");
    r.print([2]);
    r.step(6, "c.count(2) → 2: the number of occurrences.", undefined, undefined, { c: { tones: toneAt(3, [1, 2], "ok") } });
    r.print([1]);
    r.step(7, "c.index(2) → 1: the index of the FIRST occurrence.", undefined, undefined, { c: { tones: toneAt(3, [1], "look") } });
    return r.frames;
  }
  const L = [1, 2];
  r.set("L", listOf(L));
  r.step(0, "L = [1, 2]");
  L.push(3);
  r.set("L", listOf(L), { tones: toneAt(L.length, [2], "ok") });
  r.step(1, "append(3) adds 3 at the end → [1, 2, 3].");
  L.splice(1, 0, 9);
  r.set("L", listOf(L), { tones: toneAt(L.length, [1], "ok") });
  r.step(2, "insert(1, 9) puts 9 at index 1; the rest move right → [1, 9, 2, 3].");
  L.push(7, 8);
  r.set("L", listOf(L), { tones: toneAt(L.length, [4, 5], "ok") });
  r.step(3, "extend([7, 8]) adds both items → [1, 9, 2, 3, 7, 8].");
  r.step(4, "remove(9) looks for the first 9 …", undefined, undefined, { L: { tones: toneAt(L.length, [1], "bad") } });
  L.splice(1, 1);
  r.set("L", listOf(L));
  r.step(4, "… and removes it → [1, 2, 3, 7, 8].", "remove works by value, not by index.");
  r.step(5, "pop() takes the LAST item, 8 …", undefined, undefined, { L: { tones: toneAt(L.length, [L.length - 1], "look") } });
  const last = L.pop()!;
  r.set("L", listOf(L));
  r.print([last]);
  r.step(5, `… removes it and returns it: print shows ${last}.`, "pop() gives the removed item back; remove() gives None.");
  r.print([listOf(L)]);
  r.step(6, "print(L) → [1, 2, 3, 7]");
  return r.frames;
}

const FIVE_CODE: Record<Five, string> = {
  change: "L = [1, 2]\nL.append(3)\nL.insert(1, 9)\nL.extend([7, 8])\nL.remove(9)\nprint(L.pop())\nprint(L)",
  read: "s = [3, 1, 2]\ns.sort()\nprint(s)\ns.reverse()\nprint(s)\nc = [1, 2, 2]\nprint(c.count(2))\nprint(c.index(2))",
};

export function MrFiveMethodsDemo() {
  const [mode, setMode] = useState<Five>("change");
  const frames = useMemo(() => fiveFrames(mode), [mode]);
  return (
    <MrDemo
      topicId="mrlistmeth"
      conceptId="mr-lm-five"
      title="Five list methods, one list"
      caption="Every method changes the same list L in place. New items flash green, the item about to be removed turns red, and pop's item is amber before it is handed back. Switch to see sort, reverse, count and index."
      idea={{ idea: "List methods change the list itself (in place). pop also gives the removed item back.", remember: "remove = by value; pop = by index (last by default)." }}
      code={FIVE_CODE[mode]}
      frames={frames}
      runKey={mode}
      isDefault={mode === "change"}
      headline={mode === "change" ? "append · insert · extend · remove · pop" : "sort · reverse · count · index"}
      controls={<MrModes label="Methods" value={mode} onChange={setMode} options={[{ value: "change", label: "append … pop" }, { value: "read", label: "sort … index" }]} />}
      predict={{ question: "After insert(1, 9) on [1, 2, 3], what is L?", options: ["[1, 9, 2, 3]", "[9, 1, 2, 3]", "[1, 2, 9, 3]", "[1, 9, 3]"], answer: 0, explain: "insert(i, x) puts x at index i; the rest move right." }}
      challenges={[
        { kind: "choice", prompt: "L = [1, 9, 2, 9]. What is L after L.remove(9)?", options: ["[1, 2, 9]", "[1, 2]", "[1, 9, 2]", "Error"], answer: 0, explain: "remove deletes only the first occurrence." },
        { kind: "choice", prompt: "What does [5, 6, 7].pop(0) return?", options: ["5", "7", "None", "[6, 7]"], answer: 0, explain: "pop(i) removes and returns the item at index i." },
        { kind: "choice", prompt: "What does [4, 2, 4, 4].count(4) give?", options: ["3", "1", "0", "2"], answer: 0, explain: "count(x) counts every occurrence." },
      ]}
    />
  );
}

/* ================================================================= 3. The fruits list (Set 2 Q3) */

type FOp = { kind: "append" | "insert" | "remove"; word: string } | { kind: "pop" } | { kind: "sortrev" };

const EXAM_OPS: FOp[] = [{ kind: "append", word: "mango" }, { kind: "insert", word: "kiwi" }, { kind: "remove", word: "banana" }, { kind: "pop" }, { kind: "sortrev" }];

function opCode(op: FOp): string[] {
  if (op.kind === "append") return [`fruits.append("${op.word}")`, "print(fruits)"];
  if (op.kind === "insert") return [`fruits.insert(1, "${op.word}")`, "print(fruits)"];
  if (op.kind === "remove") return [`fruits.remove("${op.word}")`, "print(fruits)"];
  if (op.kind === "pop") return ["last = fruits.pop()", "print(last, fruits)"];
  return ["fruits.sort(reverse=True)", "print(fruits)"];
}

function fruitsFrames(ops: FOp[]): MFrame<null>[] {
  const r = new Run(null);
  const f = ["apple", "banana", "cherry"];
  const L = () => listOf(f);
  r.set("fruits", L());
  r.step(0, "fruits = ['apple', 'banana', 'cherry']");
  let line = 1;
  for (const op of ops) {
    if (op.kind === "append") {
      f.push(op.word);
      r.set("fruits", L(), { tones: toneAt(f.length, [f.length - 1], "ok") });
      r.step(line, `append("${op.word}") adds it at the end.`);
    } else if (op.kind === "insert") {
      f.splice(1, 0, op.word);
      r.set("fruits", L(), { tones: toneAt(f.length, [1], "ok") });
      r.step(line, `insert(1, "${op.word}") puts it at index 1; the rest move right.`);
    } else if (op.kind === "remove") {
      const i = f.indexOf(op.word);
      if (i < 0) {
        r.fail("ValueError: list.remove(x): x not in list");
        r.step(line, `"${op.word}" is not in the list, so remove() raises an error.`, "remove(x) needs x to be in the list. Check with if x in fruits: first.", undefined, { fruits: { tone: "bad" } });
        return r.frames;
      }
      r.step(line, `remove("${op.word}") finds it at index ${i} …`, undefined, undefined, { fruits: { tones: toneAt(f.length, [i], "bad") } });
      f.splice(i, 1);
      r.set("fruits", L());
      r.step(line, "… and removes it.");
    } else if (op.kind === "pop") {
      if (f.length === 0) {
        r.fail("IndexError: pop from empty list");
        r.step(line, "The list is empty, so there is nothing to pop.", undefined, undefined, { fruits: { tone: "bad" } });
        return r.frames;
      }
      r.step(line, "pop() takes the last item …", undefined, undefined, { fruits: { tones: toneAt(f.length, [f.length - 1], "look") } });
      const last = f.pop()!;
      r.set("fruits", L());
      r.set("last", str(last), { tone: "look" });
      r.step(line, `… removes it and returns it: last = "${last}".`);
      r.print([last, L()]);
      r.step(line + 1, `print(last, fruits) → ${last} ${repr(L())}`);
      line += 2;
      continue;
    } else {
      f.sort((x, y) => (x < y ? 1 : x > y ? -1 : 0));
      r.set("fruits", L(), { tone: "ok" });
      r.step(line, "sort(reverse=True) sorts in descending (reverse alphabetical) order.", "Strings are compared by ord values: ‘k’ > ‘c’ > ‘a’.");
    }
    r.print([L()]);
    r.step(line + 1, `print(fruits) → ${repr(L())}`);
    line += 2;
  }
  return r.frames;
}

const wordOk = (t: string) => (/^[a-z]{1,10}$/.test(t.trim()) ? null : "Use one lowercase word, like mango.");

export function MrFruitsDemo() {
  const [ops, setOps] = useState<FOp[]>(EXAM_OPS);
  const [word, setWord] = useState("grape");
  const frames = useMemo(() => fruitsFrames(ops), [ops]);
  const code = ['fruits = ["apple", "banana", "cherry"]', ...ops.flatMap(opCode)].join("\n");
  const isExam = JSON.stringify(ops) === JSON.stringify(EXAM_OPS);
  const add = (op: FOp) => setOps((list) => (list.length >= 8 ? list : [...(isExam ? [] : list), op]));
  return (
    <MrDemo
      topicId="mrlistmeth"
      conceptId="mr-lm-fruits"
      title="Work on the fruits list, one method at a time"
      caption="The Set 2 Q3 program runs first: (a) append, (b) insert, (c) remove, (d) pop, (e) sort(reverse=True). Then build your own program with the buttons: each press adds a line. Removing a word that isn't there shows the real error."
      idea={{ idea: "Each method changes fruits in place; pop also hands back the removed item.", remember: "Final list: ['kiwi', 'cherry', 'apple']." }}
      code={code}
      frames={frames}
      runKey={JSON.stringify(ops)}
      isDefault={isExam}
      headline={isExam ? "the exam program" : `your program (${ops.length} step${ops.length === 1 ? "" : "s"})`}
      controls={
        <div className="dz-box" data-proof="buttons">
          <TryOwn label="Word" value={word} onValue={setWord} maxLength={10} check={wordOk} examples={[{ value: "grape" }, { value: "banana" }]} />
          <div className="dz-btns" role="group" aria-label="Add a step">
            <button type="button" className="dz-btn" onClick={() => add({ kind: "append", word: word.trim() })}>append("{word.trim()}")</button>
            <button type="button" className="dz-btn" onClick={() => add({ kind: "insert", word: word.trim() })}>insert(1, "{word.trim()}")</button>
            <button type="button" className="dz-btn" onClick={() => add({ kind: "remove", word: word.trim() })}>remove("{word.trim()}")</button>
            <button type="button" className="dz-btn" onClick={() => add({ kind: "pop" })}>pop()</button>
            <button type="button" className="dz-btn" onClick={() => add({ kind: "sortrev" })}>sort(reverse=True)</button>
          </div>
          <div className="dz-btns">
            <button type="button" className="dz-btn is-main" onClick={() => setOps(EXAM_OPS)} aria-pressed={isExam}>Exam program</button>
            <button type="button" className="dz-btn" onClick={() => setOps([])}>Start empty</button>
          </div>
        </div>
      }
      predict={{ context: "fruits = [\"apple\", \"banana\", \"cherry\"]. Then: (a) fruits.append(\"mango\") (b) fruits.insert(1, \"kiwi\") (c) fruits.remove(\"banana\") (d) last = fruits.pop(), then print(last, fruits) (e) fruits.sort(reverse=True)", question: "What is the final list in the exam program?", options: ["['kiwi', 'cherry', 'apple']", "['apple', 'cherry', 'kiwi']", "['kiwi', 'cherry', 'apple', 'mango']", "['mango', 'kiwi', 'cherry', 'apple']"], answer: 0, explain: "mango was popped, banana removed; reverse alphabetical gives kiwi, cherry, apple." }}
      challenges={[
        { kind: "choice", context: "fruits = [\"apple\", \"banana\", \"cherry\"]. Then: (a) fruits.append(\"mango\") (b) fruits.insert(1, \"kiwi\") (c) fruits.remove(\"banana\") (d) last = fruits.pop(), then print(last, fruits) (e) fruits.sort(reverse=True)", prompt: "What does print(last, fruits) show in part (d)?", options: ["mango ['apple', 'kiwi', 'cherry']", "['apple', 'kiwi', 'cherry'] mango", "cherry ['apple', 'kiwi', 'mango']", "None ['apple', 'kiwi', 'cherry']"], answer: 0, explain: "pop() removes and returns the last item, mango." },
        { kind: "choice", prompt: "Which statement sorts in descending order?", options: ["fruits.sort(reverse=True)", "fruits.sort(desc)", "fruits.reverse()", "sorted(fruits)"], answer: 0, explain: "reverse=True sorts from largest to smallest; reverse() only flips the current order." },
        { kind: "choice", prompt: "What happens with fruits.remove(\"grape\") if grape is not in the list?", options: ["ValueError: list.remove(x): x not in list", "Nothing", "The last item is removed", "grape is added"], answer: 0, explain: "remove needs the value to be in the list." },
      ]}
    />
  );
}
