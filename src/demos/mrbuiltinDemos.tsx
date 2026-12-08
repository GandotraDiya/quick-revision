import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, MrModes, Run, intsCheck, toInts, type MFrame, type Tone } from "./mrKit";
import { NONE, flt, func, int, listOf, repr, tupleOf, typeOf } from "./mrPy";

const mark = (a: number[], pick: (v: number, i: number) => Tone | undefined) => a.map((v, i) => pick(v, i));
const sortNum = (a: number[]) => [...a].sort((x, y) => x - y);

/* ------------------------------------------------------------------ the toolbox */

type Tool = { name: string; result?: string };

function Toolbox({ tools, on }: { tools: Tool[]; on?: string }) {
  return (
    <ul className="mr-tools" data-proof="toolbox">
      {tools.map((t) => (
        <li key={t.name} className={t.name === on ? "is-on" : t.result != null ? "is-done" : undefined}>
          <code>{t.name}()</code>
          <b>{t.result ?? "·"}</b>
        </li>
      ))}
    </ul>
  );
}

/* ================================================================= 1. Common built-ins */

type BoxState = { tools: Tool[]; on?: string };

function commonFrames(a: number[]): MFrame<BoxState>[] {
  const names = ["len", "min", "max", "sum", "sorted", "round", "abs", "type"];
  const tools: Tool[] = names.map((name) => ({ name }));
  const r = new Run<BoxState>({ tools: tools.map((t) => ({ ...t })) });
  const set = (name: string, result: string) => {
    tools.find((t) => t.name === name)!.result = result;
    return { tools: tools.map((t) => ({ ...t })), on: name };
  };
  r.set("a", listOf(a));
  r.step(0, `a = [${a.join(", ")}]. No import is needed for any of these tools.`, "Built-in functions are ready to use without any import.");
  const lo = Math.min(...a);
  const hi = Math.max(...a);
  const total = a.reduce((x, y) => x + y, 0);
  r.step(1, `len(a) = ${a.length}: the number of items.`, undefined, set("len", String(a.length)));
  r.step(1, `min(a) = ${lo}: the smallest.`, undefined, set("min", String(lo)), { a: { tones: mark(a, (v) => (v === lo ? "ok" : undefined)) } });
  r.step(1, `max(a) = ${hi}: the largest.`, undefined, set("max", String(hi)), { a: { tones: mark(a, (v) => (v === hi ? "ok" : undefined)) } });
  r.print([a.length, lo, hi, total]);
  r.step(1, `sum(a) = ${total}: the total. print shows all four on one line.`, undefined, set("sum", String(total)), { a: { tones: mark(a, () => "main") } });
  const s = sortNum(a);
  r.print([listOf(s)]);
  r.step(2, `sorted(a) → [${s.join(", ")}], a new list. a itself is unchanged.`, undefined, set("sorted", `[${s.join(", ")}]`));
  r.print([flt(3.14), 5]);
  r.step(3, "round(3.14159, 2) = 3.14 (2 decimals); abs(-5) = 5 (no sign).", undefined, (set("round", "3.14"), set("abs", "5")));
  r.print([typeOf("list")]);
  r.step(4, "type(a) → <class 'list'>: the data type.", undefined, set("type", "<class 'list'>"));
  return r.frames;
}

export function MrBuiltinsDemo() {
  const [text, setText] = useState("12, 7, 25, 3");
  const a = toInts(text);
  const frames = useMemo(() => commonFrames(a), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrbuiltin"
      conceptId="mr-bi-common"
      title="The built-in toolbox"
      caption="Each built-in function lights up as it runs and shows its answer; min and max also light up their cell in the list. Type your own list to see the toolbox answer change."
      idea={{ idea: "Built-in functions are ready to use without any import.", remember: "len · min · max · sum · sorted · round · abs · type (also print, input, int, float, str, range)." }}
      code={`a = [${a.join(", ")}]\nprint(len(a), min(a), max(a), sum(a))\nprint(sorted(a))\nprint(round(3.14159, 2), abs(-5))\nprint(type(a))`}
      frames={frames}
      runKey={text}
      isDefault={text === "12, 7, 25, 3"}
      headline={`a = [${a.join(", ")}]`}
      render={(f) => <Toolbox tools={f.state.tools} on={f.state.on} />}
      controls={<TryOwn label="List a" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 6, sample: "12, 7, 25, 3" })} examples={[{ value: "12, 7, 25, 3" }, { value: "12, 7, 25, 3, 18" }]} />}
      predict={{ question: "What does print(len(a), min(a), max(a), sum(a)) show for [12, 7, 25, 3]?", options: ["4 3 25 47", "4 7 25 47", "3 3 25 47", "4 3 25 37"], answer: 0, explain: "4 items, smallest 3, largest 25, total 12 + 7 + 25 + 3 = 47." }}
      challenges={[
        { kind: "choice", prompt: "What does round(3.14159, 2) give?", options: ["3.14", "3.1", "3", "3.15"], answer: 0, explain: "round keeps the given number of decimals: 2." },
        { kind: "choice", prompt: "What does abs(-5) give?", options: ["5", "-5", "0", "Error"], answer: 0, explain: "abs gives the value without the sign." },
        { kind: "choice", prompt: "Which of these needs an import before you can use it?", options: ["None of them: they are all built in", "len", "max", "type"], answer: 0, explain: "Built-in functions are ready to use without any import." },
      ]}
    />
  );
}

/* ================================================================= 2. sorted() vs sort() */

type SortMode = "exam" | "none";

function sortFrames(a0: number[], mode: SortMode): MFrame<null>[] {
  const r = new Run(null);
  const a = [...a0];
  r.set("a", listOf(a), { tone: "main" });
  r.step(0, `a = [${a.join(", ")}]`);
  if (mode === "none") {
    a.sort((x, y) => x - y);
    r.set("a", listOf(a), { tone: "ok" });
    r.set("x", NONE, { tone: "bad" });
    r.step(1, "x = a.sort(): a is sorted in place, and x gets what sort() returns: None.", "a.sort() is a list method: it changes the list and returns None.");
    r.print([NONE]);
    r.step(2, "print(x) → None");
    r.print([listOf(a)]);
    r.step(3, `print(a) → [${a.join(", ")}]: the list itself was sorted.`);
    return r.frames;
  }
  const b = sortNum(a);
  r.set("b", listOf(b), { tone: "alt", note: "a new list" });
  r.step(1, `b = sorted(a): a brand-new sorted list [${b.join(", ")}].`, "sorted() is a built-in function. It returns a new list and leaves a unchanged.");
  r.print([listOf(a), listOf(b)]);
  r.step(2, `print(a, b) → ${repr(listOf(a))} ${repr(listOf(b))}`, undefined, undefined, { a: { tone: "main", note: "unchanged" } });
  a.sort((x, y) => x - y);
  r.set("a", listOf(a), { tone: "ok", note: "sorted in place" });
  r.step(3, "a.sort() sorts a itself.", "sort() is a list method: it changes the list in place and returns None.");
  r.print([listOf(a)]);
  r.step(4, `print(a) → [${a.join(", ")}]`);
  return r.frames;
}

export function MrSortedDemo() {
  const [text, setText] = useState("3, 1, 2");
  const [mode, setMode] = useState<SortMode>("exam");
  const a = toInts(text);
  const frames = useMemo(() => sortFrames(a, mode), [text, mode]); // eslint-disable-line react-hooks/exhaustive-deps
  const code = mode === "exam" ? `a = [${a.join(", ")}]\nb = sorted(a)\nprint(a, b)\na.sort()\nprint(a)` : `a = [${a.join(", ")}]\nx = a.sort()\nprint(x)\nprint(a)`;
  return (
    <MrDemo
      topicId="mrbuiltin"
      conceptId="mr-bi-sorted"
      title="sorted() makes a new list; sort() changes the list"
      caption="With sorted(a), a second list b appears and a stays as it was. With a.sort(), a itself changes. Switch the program to see that a.sort() returns None."
      idea={{ idea: "sorted(a) returns a new sorted list; a.sort() sorts a in place and returns None.", remember: "Never write a = a.sort(): a would become None." }}
      code={code}
      frames={frames}
      runKey={`${text}|${mode}`}
      isDefault={text === "3, 1, 2" && mode === "exam"}
      headline={mode === "exam" ? "sorted(a), then a.sort()" : "x = a.sort()"}
      controls={
        <>
          <MrModes label="Program" value={mode} onChange={setMode} options={[{ value: "exam", label: "b = sorted(a)" }, { value: "none", label: "x = a.sort()" }]} />
          <TryOwn label="List a" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 6, sample: "3, 1, 2" })} examples={[{ value: "3, 1, 2" }, { value: "9, 4, 7, 1" }]} />
        </>
      }
      predict={{ question: "What does print(a, b) show after b = sorted(a) with a = [3, 1, 2]?", options: ["[3, 1, 2] [1, 2, 3]", "[1, 2, 3] [1, 2, 3]", "[3, 1, 2] None", "[1, 2, 3] [3, 1, 2]"], answer: 0, explain: "sorted() makes a new list and leaves a unchanged." }}
      challenges={[
        { kind: "choice", prompt: "What does print([5, 2].sort()) show?", options: ["None", "[2, 5]", "[5, 2]", "Error"], answer: 0, explain: "sort() returns None; the sorted list is not returned." },
        { kind: "choice", prompt: "Which one works on a tuple, such as (3, 1, 2)?", options: ["sorted()", ".sort()", "Both", "Neither"], answer: 0, explain: "sorted() works on any sequence; sort() is a list method." },
        { kind: "choice", prompt: "Which one leaves the original list unchanged?", options: ["sorted(a)", "a.sort()", "Both", "Neither"], answer: 0, explain: "sorted() returns a new list." },
      ]}
    />
  );
}

/* ================================================================= 3. stats() (Set 2 Q8) */

const STATS_CODE = (a: string) => `def stats(numbers):\n    low = min(numbers)\n    high = max(numbers)\n    avg = sum(numbers) / len(numbers)\n    return low, high, avg\n\nlow, high, avg = stats([${a}])\nprint("Minimum:", low)\nprint("Maximum:", high)\nprint("Average:", avg)`;

function statsFrames(a: number[]): MFrame<BoxState>[] {
  const tools: Tool[] = ["min", "max", "sum", "len"].map((name) => ({ name }));
  const r = new Run<BoxState>({ tools: tools.map((t) => ({ ...t })) });
  const set = (name: string, result: string) => {
    tools.find((t) => t.name === name)!.result = result;
    return { tools: tools.map((t) => ({ ...t })), on: name };
  };
  r.set("stats", func("stats"));
  r.step(0, "def stats(numbers): defined, not run yet.");
  r.step(6, `stats([${a.join(", ")}]) is called.`);
  r.set("numbers", listOf(a), { tone: "alt" });
  r.step(0, "numbers refers to the list.");
  const lo = Math.min(...a);
  const hi = Math.max(...a);
  const total = a.reduce((x, y) => x + y, 0);
  const avg = total / a.length;
  r.set("low", int(lo), { tone: "alt" });
  r.step(1, `low = min(numbers) = ${lo}`, undefined, set("min", String(lo)), { numbers: { tone: "alt", tones: mark(a, (v) => (v === lo ? "ok" : undefined)) } });
  r.set("high", int(hi), { tone: "alt" });
  r.step(2, `high = max(numbers) = ${hi}`, undefined, set("max", String(hi)), { numbers: { tone: "alt", tones: mark(a, (v) => (v === hi ? "ok" : undefined)) } });
  set("sum", String(total));
  r.set("avg", flt(avg), { tone: "alt" });
  r.step(3, `avg = sum / len = ${total} / ${a.length} = ${repr(flt(avg))}`, "/ gives a float, so the average shows a decimal point even when it is whole.", set("len", String(a.length)));
  r.step(4, `return low, high, avg → the tuple (${lo}, ${hi}, ${repr(flt(avg))}).`, "Several values after return are packed into one tuple.");
  ["numbers", "low", "high", "avg"].forEach((n) => r.del(n));
  r.set("(returned)", tupleOf([lo, hi, flt(avg)]), { tone: "look" });
  r.step(6, "The tuple comes back to the caller.");
  r.del("(returned)");
  r.set("low", int(lo), { tone: "ok" });
  r.set("high", int(hi), { tone: "ok" });
  r.set("avg", flt(avg), { tone: "ok" });
  r.step(6, "low, high, avg = … unpacks the tuple into three variables.");
  r.print(["Minimum:", lo]);
  r.step(7, `Minimum: ${lo}`);
  r.print(["Maximum:", hi]);
  r.step(8, `Maximum: ${hi}`);
  r.print(["Average:", flt(avg)]);
  r.step(9, `Average: ${repr(flt(avg))}`);
  return r.frames;
}

export function MrStatsDemo() {
  const [text, setText] = useState("12, 7, 25, 3, 18");
  const a = toInts(text);
  const frames = useMemo(() => statsFrames(a), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MrDemo
      topicId="mrbuiltin"
      conceptId="mr-bi-stats"
      title="stats(): four built-ins, one tuple back"
      caption="Inside stats(), min, max, sum and len each do one job (the toolbox fills in). The three answers return together as a tuple and are unpacked into low, high and avg."
      idea={{ idea: "min(), max(), sum() and len() do the work; the average is sum ÷ count.", remember: "[12, 7, 25, 3, 18] → 3, 25, 13.0." }}
      code={STATS_CODE(a.join(", "))}
      frames={frames}
      runKey={text}
      isDefault={text === "12, 7, 25, 3, 18"}
      headline={`stats([${a.join(", ")}])`}
      render={(f) => <Toolbox tools={f.state.tools} on={f.state.on} />}
      controls={<TryOwn label="numbers" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 7, sample: "12, 7, 25, 3, 18" })} examples={[{ value: "12, 7, 25, 3, 18", label: "12, 7, 25, 3, 18 (exam)" }, { value: "4, 9, 1" }, { value: "10, 20" }]} />}
      predict={{ context: "def stats(numbers): low = min(numbers) → high = max(numbers) → avg = sum(numbers) / len(numbers) → return low, high, avg. The program prints \"Minimum:\", \"Maximum:\" and then \"Average:\" with these values.", question: "What is the last line printed for [12, 7, 25, 3, 18]?", options: ["Average: 13.0", "Average: 13", "Average: 65", "Average: 12.0"], answer: 0, explain: "sum = 65, len = 5, 65 / 5 = 13.0." }}
      challenges={[
        { kind: "choice", prompt: "stats(numbers) finds the smallest value, the largest value and the average of a list of numbers. Which built-ins does it use?", options: ["min, max, sum, len", "min, max, sorted, round", "sum, round, abs, len", "max, sort, len, type"], answer: 0, explain: "Smallest value → min, largest value → max, average → sum / len." },
        { kind: "choice", context: "def stats(numbers): low = min(numbers) → high = max(numbers) → avg = sum(numbers) / len(numbers) → return low, high, avg. The program prints \"Minimum:\", \"Maximum:\" and then \"Average:\" with these values.", prompt: "What does stats() return?", options: ["A tuple of three values", "Three separate lists", "Only the average", "None"], answer: 0, explain: "return low, high, avg packs a tuple." },
        { kind: "choice", context: "def stats(numbers): low = min(numbers) → high = max(numbers) → avg = sum(numbers) / len(numbers) → return low, high, avg. The program prints \"Minimum:\", \"Maximum:\" and then \"Average:\" with these values.", prompt: "For [10, 20], what is the average printed?", options: ["15.0", "15", "30", "10.0"], answer: 0, explain: "30 / 2 = 15.0; / always gives a float." },
      ]}
    />
  );
}
