import { useMemo, useState } from "react";
import { TryOwn } from "./shared/TryOwn";
import { MrDemo, Run, intCheck, intsCheck, toInts, type MFrame } from "./mrKit";
import { func, int, listOf, tupleOf } from "./mrPy";

/* ------------------------------------------------------------------ the function machine */

type Machine = { name: string; input?: string; output?: string; active: boolean };

function FnMachine({ m }: { m: Machine }) {
  return (
    <div className={`mr-machine${m.active ? " is-on" : ""}`} data-proof="machine" role="img" aria-label={`${m.name}: in ${m.input ?? "nothing"}, out ${m.output ?? "nothing yet"}`}>
      <span className={`mr-machine-in${m.input ? " is-full" : ""}`}>{m.input ?? "in"}</span>
      <span className="mr-machine-arrow" aria-hidden="true">→</span>
      <span className="mr-machine-box">
        <b>{m.name}</b>
        <small>{m.active ? "running" : "waiting"}</small>
      </span>
      <span className="mr-machine-arrow" aria-hidden="true">→</span>
      <span className={`mr-machine-out${m.output ? " is-full" : ""}`}>{m.output ?? "out"}</span>
    </div>
  );
}

/* ================================================================= 1. def, call, return */

function squareFrames(x: number, y: number): MFrame<Machine>[] {
  const r = new Run<Machine>({ name: "square(n)", active: false });
  r.set("square", func("square"));
  r.step(0, "def square(n): the function is defined. Its body does not run yet.", "Defining only stores the code under a name; a call runs it.", { name: "square(n)", active: false });
  [x, y].forEach((v, k) => {
    const line = 4 + k;
    r.step(line, `square(${v}) is called: ${v} goes in.`, undefined, { name: "square(n)", input: String(v), active: true });
    r.set("n (inside square)", int(v), { tone: "alt" });
    r.step(0, `The parameter n takes the value ${v}.`, "Values go in through parameters.", { name: "square(n)", input: String(v), active: true });
    r.step(1, `return n * n = ${v} × ${v} = ${v * v}.`, "return sends the result back to the place of the call.", { name: "square(n)", input: String(v), output: String(v * v), active: true });
    r.del("n (inside square)");
    r.print([v * v]);
    r.step(line, `print shows ${v * v}. n was local to square and is gone.`, k === 0 ? "One definition, called again with a new value next." : undefined, { name: "square(n)", input: String(v), output: String(v * v), active: false });
  });
  return r.frames;
}

export function MrFunctionDemo() {
  const [a, setA] = useState("4");
  const [b, setB] = useState("9");
  const x = Number(a);
  const y = Number(b);
  const frames = useMemo(() => squareFrames(x, y), [x, y]);
  return (
    <MrDemo
      topicId="mrfunc"
      conceptId="mr-fn-def"
      title="The function machine: a value goes in, the result comes out"
      caption="def builds the machine once. Each call drops a value in through the parameter n, the body runs, and return hands the result back to print. The local n (blue) exists only during the call."
      idea={{ idea: "A function is a named block of code: defined once with def, called many times.", remember: "Parameters take values in; return sends the result back." }}
      code={`def square(n):\n    return n * n\n\nprint(square(${x}))\nprint(square(${y}))`}
      frames={frames}
      runKey={`${x}|${y}`}
      isDefault={x === 4 && y === 9}
      headline={`square(${x}), square(${y})`}
      render={(f) => <FnMachine m={f.state} />}
      controls={
        <div className="dz-two">
          <TryOwn label="First call" value={a} onValue={setA} inputMode="numeric" maxLength={3} check={intCheck(-99, 99, "the number")} examples={[{ value: "4" }]} />
          <TryOwn label="Second call" value={b} onValue={setB} inputMode="numeric" maxLength={3} check={intCheck(-99, 99, "the number")} examples={[{ value: "9" }, { value: "-3" }]} />
        </div>
      }
      predict={{ context: "def square(n): return n * n", question: "What does print(square(4)) show?", options: ["16", "8", "4", "None"], answer: 0, explain: "return n * n with n = 4 gives 16." }}
      challenges={[
        { kind: "choice", prompt: "When does the body of square run?", options: ["Only when square(...) is called", "When def is read", "Once, at the start", "Never"], answer: 0, explain: "def only defines the function; each call runs the body." },
        { kind: "choice", prompt: "In def square(n):, what is n?", options: ["A parameter", "A return value", "A keyword", "A global variable"], answer: 0, explain: "Values go into a function through its parameters." },
        { kind: "choice", context: "def square(n): return n * n", prompt: "What does square(-3) return?", options: ["9", "-9", "6", "-6"], answer: 0, explain: "−3 × −3 = 9." },
      ]}
    />
  );
}

/* ================================================================= 2. Returning several values */

function minMaxFrames(a: number[]): MFrame<Machine>[] {
  const lo = Math.min(...a);
  const hi = Math.max(...a);
  const show = `[${a.join(", ")}]`;
  const r = new Run<Machine>({ name: "min_max(a)", active: false });
  r.set("min_max", func("min_max"));
  r.step(0, "def min_max(a): defined, not run yet.", undefined, { name: "min_max(a)", active: false });
  r.step(3, `min_max(${show}) is called.`, undefined, { name: "min_max(a)", input: show, active: true });
  r.set("a (inside)", listOf(a), { tone: "alt" });
  r.step(1, `return min(a), max(a) → ${lo}, ${hi}.`, "Values written with commas after return are packed into one tuple.", { name: "min_max(a)", input: show, output: `(${lo}, ${hi})`, active: true });
  r.del("a (inside)");
  r.set("(returned)", tupleOf([lo, hi]), { tone: "look", note: "one tuple comes back" });
  r.step(3, `The call gives back the tuple (${lo}, ${hi}).`, undefined, { name: "min_max(a)", input: show, output: `(${lo}, ${hi})`, active: false });
  r.del("(returned)");
  r.set("lo", int(lo), { tone: "ok" });
  r.set("hi", int(hi), { tone: "ok" });
  r.step(3, `lo, hi = … unpacks it: lo = ${lo}, hi = ${hi}.`, "Unpacking puts each item of the tuple into its own variable, left to right.", { name: "min_max(a)", input: show, output: `(${lo}, ${hi})`, active: false });
  r.print([lo, hi]);
  r.step(4, `print(lo, hi) → ${lo} ${hi}`, undefined, { name: "min_max(a)", input: show, output: `(${lo}, ${hi})`, active: false });
  r.print([tupleOf([lo, hi])]);
  r.step(5, `print(min_max(${show})) shows the tuple itself: (${lo}, ${hi}).`, "Without unpacking, you see the tuple with its round brackets.", { name: "min_max(a)", input: show, output: `(${lo}, ${hi})`, active: false });
  return r.frames;
}

export function MrMinMaxDemo() {
  const [text, setText] = useState("4, 9, 1");
  const a = toInts(text);
  const frames = useMemo(() => minMaxFrames(a), [text]); // eslint-disable-line react-hooks/exhaustive-deps
  const show = `[${a.join(", ")}]`;
  return (
    <MrDemo
      topicId="mrfunc"
      conceptId="mr-fn-multi"
      title="return two values: packed into a tuple, unpacked into two names"
      caption="The machine returns two values. They travel back as one tuple (locked row), then lo, hi = … unpacks them into two variables. Printing the call directly shows the tuple."
      idea={{ idea: "return x, y packs a tuple; a, b = f() unpacks it.", remember: "print(min_max([4, 9, 1])) → (1, 9)." }}
      code={`def min_max(a):\n    return min(a), max(a)\n\nlo, hi = min_max(${show})\nprint(lo, hi)\nprint(min_max(${show}))`}
      frames={frames}
      runKey={text}
      isDefault={text === "4, 9, 1"}
      headline={`min_max(${show})`}
      render={(f) => <FnMachine m={f.state} />}
      controls={<TryOwn label="List" value={text} onValue={setText} check={intsCheck({ min: -99, max: 99, maxLen: 6, sample: "4, 9, 1" })} examples={[{ value: "4, 9, 1" }, { value: "12, 7, 25, 3, 18" }]} />}
      predict={{ context: "def min_max(a): return min(a), max(a)", question: "What does print(min_max([4, 9, 1])) show?", options: ["(1, 9)", "1 9", "[1, 9]", "(9, 1)"], answer: 0, explain: "The two values come back packed in a tuple, in the order written after return." }}
      challenges={[
        { kind: "choice", prompt: "What does return min(a), max(a) actually return?", options: ["One tuple", "Two separate objects", "A list", "Only the first value"], answer: 0, explain: "Python packs the comma-separated values into a tuple." },
        { kind: "choice", prompt: "lo, hi = (1, 9). What is hi?", options: ["9", "1", "(1, 9)", "Error"], answer: 0, explain: "Unpacking goes left to right: lo gets 1, hi gets 9." },
        { kind: "choice", context: "def min_max(a): return min(a), max(a). The program runs lo, hi = min_max(a) and then print(lo, hi).", prompt: "For [12, 7, 25, 3, 18], what does print(lo, hi) show?", options: ["3 25", "(3, 25)", "12 18", "7 25"], answer: 0, explain: "min is 3 and max is 25; print separates them with a space." },
      ]}
    />
  );
}

/* ================================================================= 3. Mutable objects (Set 1 Q8) */

const MOD_CODE = "def modify(data):\n    data.append(4)\n    data = [10, 20]\n    print(data)\n\nnums = [1, 2, 3]\nmodify(nums)\nprint(nums)";

function modifyFrames(extra: number): MFrame<null>[] {
  const r = new Run(null);
  r.set("modify", func("modify"));
  r.step(0, "def modify(data): defined, not run yet.");
  const nums = [1, 2, 3];
  r.set("nums", listOf(nums), { ref: 1 });
  r.step(5, "nums = [1, 2, 3]: nums points to a list object.");
  r.set("data (inside)", listOf(nums), { ref: 1 });
  r.step(6, "modify(nums): the parameter data now points to the SAME list as nums.", "A list is passed as a reference to the same object, not as a copy.");
  r.step(0, "Inside modify: data and nums are two names for one list.");
  nums.push(extra);
  r.set("nums", listOf(nums), { ref: 1, tones: nums.map((_, i) => (i === nums.length - 1 ? "ok" : undefined)) });
  r.set("data (inside)", listOf(nums), { ref: 1, tones: nums.map((_, i) => (i === nums.length - 1 ? "ok" : undefined)) });
  r.step(1, `data.append(${extra}) changes that one list → [${nums.join(", ")}].`, "Lists are mutable, so the change happens to the shared object: nums sees it too.");
  r.set("nums", listOf(nums), { ref: 1 });
  r.set("data (inside)", listOf([10, 20]), { ref: 2, tone: "alt" });
  r.step(2, "data = [10, 20] makes a NEW list and points data at it.", "This only rebinds the local name data. nums still points to the old list.");
  r.print([listOf([10, 20])]);
  r.step(3, "print(data) → [10, 20] (the new list).");
  r.del("data (inside)");
  r.print([listOf(nums)]);
  r.step(7, `Back outside: print(nums) → [${nums.join(", ")}].`, "The append changed the caller's list; the rebinding did not.", undefined, { nums: { tone: "ok" } });
  return r.frames;
}

export function MrMutableArgDemo() {
  const [v, setV] = useState("4");
  const extra = Number(v);
  const frames = useMemo(() => modifyFrames(extra), [extra]);
  return (
    <MrDemo
      topicId="mrfunc"
      conceptId="mr-fn-mutable"
      title="Same list, two names, then a new list for one of them"
      caption="Watch the memory panel. While nums and data share one box, they point to the same list: append changes it for both. Then data = [10, 20] gives data its own new box, and nums keeps the changed list."
      idea={{ idea: "Lists are passed as a reference to the same object. Changing the object is seen by the caller; rebinding the name is not.", remember: "Output: [10, 20] then [1, 2, 3, 4]." }}
      code={extra === 4 ? MOD_CODE : MOD_CODE.replace("append(4)", `append(${extra})`)}
      frames={frames}
      runKey={v}
      isDefault={extra === 4}
      headline="modify(nums)"
      controls={<TryOwn label="Value to append" value={v} onValue={setV} inputMode="numeric" maxLength={3} check={intCheck(-99, 99, "the value")} examples={[{ value: "4", label: "4 (exam)" }, { value: "99" }]} />}
      predict={{ context: "def modify(data): data.append(4) → data = [10, 20] → print(data). Main program: nums = [1, 2, 3] → modify(nums) → print(nums).", question: "What does the last line, print(nums), show?", options: ["[1, 2, 3, 4]", "[10, 20]", "[1, 2, 3]", "[10, 20, 4]"], answer: 0, explain: "append changed the shared list; data = [10, 20] only rebound the local name." }}
      challenges={[
        { kind: "choice", context: "def modify(data): data.append(4) → data = [10, 20] → print(data). Main program: nums = [1, 2, 3] → modify(nums) → print(nums).", prompt: "Why does data.append(4) change nums?", options: ["data and nums refer to the same list object", "append always changes every list", "Python copies data back into nums", "nums is a global variable"], answer: 0, explain: "A list is passed as a reference to the same object." },
        { kind: "choice", context: "def modify(data): data.append(4) → data = [10, 20] → print(data). Main program: nums = [1, 2, 3] → modify(nums) → print(nums).", prompt: "Why does data = [10, 20] NOT change nums?", options: ["It only rebinds the local name data to a new list", "Lists are immutable", "= is not allowed inside functions", "print(data) undoes it"], answer: 0, explain: "Assignment makes data point elsewhere; the old list, which nums still points to, is untouched." },
        { kind: "choice", context: "def modify(data): data.append(4) → data = [10, 20] → print(data). Main program: nums = [1, 2, 3] → modify(nums) → print(nums).", prompt: "What does print(data) inside modify show?", options: ["[10, 20]", "[1, 2, 3, 4]", "[1, 2, 3]", "[10, 20, 4]"], answer: 0, explain: "By then data points to the new list [10, 20]." },
      ]}
    />
  );
}
