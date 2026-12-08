import { useState } from "react";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { Chips, PracticeDock, PredictHint, PromptPanel } from "./genaiPractice";
import { Big, Bits, NumberBox, StepButtons, StepTable, bitsOf, sup, toBase, useSteps, valueOf, type BitState } from "./mKit";

type Op = "AND" | "OR" | "XOR";
const apply = (op: Op, a: number, b: number) => (op === "AND" ? a & b : op === "OR" ? a | b : a ^ b);
const SYM: Record<Op, string> = { AND: "&", OR: "|", XOR: "^" };
const RULE: Record<Op, string> = { AND: "1 only when both bits are 1", OR: "1 when at least one bit is 1", XOR: "1 when the bits differ" };

/* ----------------------------------------------------------------- 1. Bitwise lab */

export function LogicLabDemo() {
  const [a, setA] = useState([1, 1, 0, 0]);
  const [b, setB] = useState([1, 0, 1, 0]);
  const [op, setOp] = useState<Op>("AND");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const r = a.map((x, i) => apply(op, x, b[i]));
  const A = valueOf(a);
  const B = valueOf(b);
  const and = A & B;
  const or = A | B;
  const xor = A ^ B;

  return (
    <>
      <DemoFrame
        title="Bitwise lab: AND, OR, XOR"
        caption="Tap the bits of A and B (1100 and 1010 by default) and pick an operator. Each result column shows the rule it used."
        controls={
          <>
            <Segmented label="Operator" value={op} options={(["AND", "OR", "XOR"] as Op[]).map((o) => ({ value: o, label: `${o} ${SYM[o]}` }))} onChange={(v) => { setOp(v); setUsed(true); }} />
            <Readout>{`A ${SYM[op]} B = ${r.join("")} = ${valueOf(r)}\nOR = AND + XOR: ${or} = ${and} + ${xor}`}</Readout>
            <PredictHint spec={{ question: "1100 ^ 1010 = ?", options: ["0110", "1110", "1000"], answer: 0, explain: "XOR gives 1 where the bits differ: the middle two positions differ, so 0110.", context: "In code, & means bitwise AND, | means OR and ^ means XOR: the two numbers are compared one bit position at a time." }} guess={guess} onGuess={setGuess} revealed={op === "XOR"} />
          </>
        }
        footer={<PromptPanel label="Working" code={`A = ${a.join("")} (${A})\nB = ${b.join("")} (${B})\nA ${op} B: ${r.map((x, i) => `${a[i]} ${SYM[op]} ${b[i]} = ${x}`).join(", ")} → ${r.join("")} = ${valueOf(r)}\nIn values, OR = AND + XOR: ${or} = ${and} + ${xor}`} highlights={[r.join("")]} />}
      >
        <div className="m-forms">
          <div className="m-form"><span className="m-form-name">A<small>{A}</small></span><Bits bits={a} weights={["Bit 3", "Bit 2", "Bit 1", "Bit 0"]} onToggle={(i) => { setA(a.map((x, k) => (k === i ? 1 - x : x))); setUsed(true); }} label="A" /></div>
          <div className="m-form"><span className="m-form-name">B<small>{B}</small></span><Bits bits={b} onToggle={(i) => { setB(b.map((x, k) => (k === i ? 1 - x : x))); setUsed(true); }} label="B" /></div>
          <div className="m-form is-key">
            <span className="m-form-name">A {op} B<small>{valueOf(r)}</small></span>
            <Bits key={op + r.join("")} bits={r} states={r.map(() => "new")} weights={r.map((x, i) => `${a[i]}${SYM[op]}${b[i]}=${x}`)} label="Result" />
          </div>
        </div>
        <p className="panel-note">{op}: {RULE[op]}.</p>
      </DemoFrame>
      <PracticeDock
        topicId="mbitwise"
        conceptId="m-bw-logic"
        revealed={used}
        items={[
          { kind: "choice", prompt: "1100 | 1010 = ?", options: ["1110", "1000", "0110"], answer: 0, explain: "OR gives 1 where at least one bit is 1: 1100 | 1010 = 1110.", context: "In code, & means bitwise AND, | means OR and ^ means XOR: the two numbers are compared one bit position at a time." },
          { kind: "choice", prompt: "Which operator, used as x _ 1, tells whether x is odd?", options: ["&", "|", "^"], answer: 0, explain: "x & 1 keeps only the last bit, which is 1 exactly when x is odd.", context: "In code, & means bitwise AND, | means OR and ^ means XOR: the two numbers are compared one bit position at a time." },
          { kind: "choice", prompt: "OR = AND + XOR for 1100 and 1010 means…", options: ["14 = 8 + 6", "12 = 8 + 4"], answer: 0, explain: "OR gives 1110 = 14, AND gives 1000 = 8, XOR gives 0110 = 6, and 14 = 8 + 6.", context: "In code, & means bitwise AND, | means OR and ^ means XOR: the two numbers are compared one bit position at a time." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. NOT */

export function NotDemo() {
  const [n, setN] = useState(4);
  const [x, setX] = useState(10);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const bits = bitsOf(x, n);
  const flipped = bits.map((b) => 1 - b);
  const max = 2 ** n - 1;

  return (
    <>
      <DemoFrame
        title="NOT flips every bit"
        caption="Tap the bits of x (1010 by default). NOT flips each one. Check: NOT x = (2^n − 1) − x."
        controls={
          <>
            <Segmented label="Width" value={String(n)} options={[{ value: "4", label: "4 bits" }, { value: "8", label: "8 bits" }]} onChange={(v) => { setN(Number(v)); setX(Math.min(x, 2 ** Number(v) - 1)); setUsed(true); }} />
            <Readout>{`NOT ${x} = ${max - x}\nPython: ~${x} = ${-x - 1}`}</Readout>
            <PredictHint spec={{ question: "In Python, what does ~10 give?", options: ["5", "−11", "0101"], answer: 1, explain: "~ works on two’s complement numbers: ~x = −x − 1, so ~10 = −11.", context: "In Python, ~ is bitwise NOT (it flips every bit), and Python treats whole numbers as two’s complement numbers." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`NOT ${bits.join("")} = ${flipped.join("")}\nCheck: (2^${n} − 1) − ${x} = ${max} − ${x} = ${max - x}\nPython: ~${x} = −${x} − 1 = ${-x - 1} (two’s complement numbers)`)} highlights={[flipped.join("")]} />}
      >
        <div className="m-forms">
          <div className="m-form"><span className="m-form-name">x<small>{x}</small></span><Bits bits={bits} weights={bits.map((_, i) => 2 ** (n - 1 - i))} onToggle={(i) => { setX(x ^ (1 << (n - 1 - i))); setUsed(true); }} small={n === 8} label="x" /></div>
          <div className="m-form is-key"><span className="m-form-name">NOT x<small>{max - x}</small></span><Bits key={flipped.join("")} bits={flipped} states={flipped.map(() => "flip")} small={n === 8} label="NOT x" /></div>
        </div>
        <Big>
          NOT {x} = <strong>{max - x}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mbitwise"
        conceptId="m-bw-not"
        revealed={used}
        items={[
          { kind: "choice", prompt: "NOT is a…", options: ["unary operator", "binary operator"], answer: 0, explain: "It works on one number." },
          { kind: "choice", prompt: "4-bit NOT 1010 = ?", options: ["0101", "1011"], answer: 0, explain: "15 − 10 = 5 = 0101." },
          { kind: "choice", prompt: "Python rule for ~x?", options: ["−x − 1", "−x", "(2^n − 1) − x"], answer: 0, explain: "~x = −x − 1, so ~10 gives −11.", context: "In Python, ~ is the bitwise NOT operator (it flips every bit)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Shifts */

const SHIFT_PRESETS = [
  { x: 13, dir: "<<", k: 2 },
  { x: 45, dir: ">>", k: 2 },
  { x: 23, dir: "<<", k: 3 },
  { x: 92, dir: ">>", k: 3 },
];

export function ShiftDemo() {
  const [x, setX] = useState(13);
  const [dir, setDir] = useState<"<<" | ">>">("<<");
  const [k, setK] = useState(2);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const src = toBase(x, 2).split("").map(Number);
  const result = dir === "<<" ? x * 2 ** k : Math.floor(x / 2 ** k);
  const kept = dir === "<<" ? [...src, ...Array(k).fill(0)] : src.slice(0, Math.max(0, src.length - k));
  const dropped = dir === ">>" ? src.slice(Math.max(0, src.length - k)) : [];

  return (
    <>
      <DemoFrame
        title="Shift the bits"
        caption="Left shift adds k zeros on the right (× 2^k). Right shift drops k bits off the right end (floor ÷ 2^k); the dropped bits fade out."
        controls={
          <>
            <Chips label="Try" options={SHIFT_PRESETS.map((p) => ({ value: `${p.x}${p.dir}${p.k}`, label: `${p.x} ${p.dir} ${p.k}` }))} value={`${x}${dir}${k}`} onChange={(v) => { const p = SHIFT_PRESETS.find((q) => `${q.x}${q.dir}${q.k}` === v)!; setX(p.x); setDir(p.dir as "<<" | ">>"); setK(p.k); setUsed(true); }} />
            <Segmented label="Direction" value={dir} options={[{ value: "<<", label: "<< left" }, { value: ">>", label: ">> right" }]} onChange={(v) => { setDir(v); setUsed(true); }} />
            <Slider label="Shift amount k" value={k} min={0} max={4} onChange={(v) => { setK(v); setUsed(true); }} />
            <NumberBox label="x" value={x} min={0} max={255} onValue={(v) => { setX(v); setUsed(true); }} />
            <PredictHint spec={{ question: "45 >> 2 = ?", options: ["11", "11.25", "180"], answer: 0, explain: "Shifting right by 2 divides by 2^2 = 4 and drops the remainder: floor(45 ÷ 4) = floor(11.25) = 11.", context: "In code, x << k moves the bits of x k places to the left, and x >> k moves them k places to the right." }} guess={guess} onGuess={setGuess} revealed={x === 45 && dir === ">>"} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={sup(dir === "<<" ? `${x} = ${src.join("")}\n${x} << ${k} = ${kept.join("")} = ${result}\n= ${x} × 2^${k} = ${x} × ${2 ** k}` : `${x} = ${src.join("")}\n${x} >> ${k} = ${kept.join("") || "0"} = ${result}\n= floor(${x} ÷ 2^${k}) = floor(${x / 2 ** k})`)}
            highlights={[`= ${result}`]}
          />
        }
      >
        <div className="m-forms">
          <div className="m-form"><span className="m-form-name">x<small>{x}</small></span><Bits bits={src} small label="x" /></div>
          <div className="m-form is-key">
            <span className="m-form-name">x {dir} {k}<small>{result}</small></span>
            <div className={dir === "<<" ? "m-shift is-left" : "m-shift is-right"} key={`${x}${dir}${k}`}>
              <Bits bits={[...kept, ...dropped]} small states={[...kept.map((_, i): BitState => (dir === "<<" && i >= src.length ? "new" : null)), ...dropped.map((): BitState => "faint")]} label="Shifted" />
            </div>
          </div>
        </div>
        <Big>
          {x} {dir} {k} = <strong>{result}</strong> {dir === "<<" ? `= ${x} × ${2 ** k}` : `= floor(${x} ÷ ${2 ** k})`}
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mbitwise"
        conceptId="m-bw-shift"
        revealed={used}
        items={[
          { kind: "choice", prompt: "13 << 2 = ?", options: ["52", "26", "3"], answer: 0, explain: "13 = 1101; shifted left 2 places it is 110100 = 32 + 16 + 4 = 52 = 13 × 4.", context: "In code, x << k moves the bits of x k places to the left, and x >> k moves them k places to the right." },
          { kind: "choice", prompt: "92 >> 3 = ?", options: ["11", "11.5", "12"], answer: 0, explain: "Shifting right by 3 divides by 2^3 = 8 and drops the remainder: floor(92 ÷ 8) = floor(11.5) = 11.", context: "In code, x << k moves the bits of x k places to the left, and x >> k moves them k places to the right." },
          { kind: "choice", prompt: "23 << 3 = ?", options: ["184", "46", "69"], answer: 0, explain: "Shifting left by 3 multiplies by 2^3 = 8: 23 × 8 = 184.", context: "In code, x << k moves the bits of x k places to the left, and x >> k moves them k places to the right." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Masks */

type MaskOp = "test" | "set" | "toggle";

export function MaskDemo() {
  const [x, setX] = useState(77);
  const [k, setK] = useState(2);
  const [op, setOp] = useState<MaskOp>("test");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const width = Math.max(7, toBase(x, 2).length);
  const mask = 1 << k;
  const result = op === "test" ? x & mask : op === "set" ? x | mask : x ^ mask;
  const sym = op === "test" ? "&" : op === "set" ? "|" : "^";
  const word = op === "test" ? "AND" : op === "set" ? "OR" : "XOR";
  const xb = bitsOf(x, width);
  const mb = bitsOf(mask, width);
  const rb = bitsOf(result, width);
  const pos = width - 1 - k;

  return (
    <>
      <DemoFrame
        title="Test, set and toggle with a mask"
        caption="x = 77. Pick a bit position k: the mask 1 << k appears under x. Then Test (AND), Set (OR) or Toggle (XOR)."
        controls={
          <>
            <Chips label="Bit k" options={[0, 1, 2, 3, 4, 5, 6].map((v) => ({ value: String(v), label: `bit ${v}` }))} value={String(k)} onChange={(v) => { setK(Number(v)); setUsed(true); }} />
            <div className="en-row">
              {(["test", "set", "toggle"] as MaskOp[]).map((o) => (
                <button key={o} type="button" className={op === o ? "button button-primary ai-run" : "button button-small ai-run"} aria-pressed={op === o} onClick={() => { setOp(o); setUsed(true); }}>
                  {o === "test" ? "Test (AND)" : o === "set" ? "Set (OR)" : "Toggle (XOR)"}
                </button>
              ))}
            </div>
            <NumberBox label="x" value={x} min={0} max={127} onValue={(v) => { setX(v); setUsed(true); }} />
            <PredictHint spec={{ question: "77 ^ 1 = ?", options: ["76", "78", "77"], answer: 0, explain: "1001101 XOR 0000001 = 1001100 = 76: only the last bit flips.", context: "In code, ^ means bitwise XOR (1 where the bits differ). 77 = 1001101 in binary." }} guess={guess} onGuess={setGuess} revealed={op === "toggle" && k === 0} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={`x = ${x} = ${xb.join("")}\nmask = 1 << ${k} = ${mb.join("")} = ${mask}\n${x} ${sym} ${mask}: ${xb.join("")} ${word} ${mb.join("")} = ${rb.join("")} = ${result}${op === "test" ? (result ? ` (not 0, so bit ${k} is set)` : ` (0, so bit ${k} is not set)`) : ""}`}
            highlights={[`= ${result}`]}
          />
        }
      >
        <div className="m-forms">
          <div className="m-form"><span className="m-form-name">x<small>{x}</small></span><Bits bits={xb} small weights={xb.map((_, i) => `b${width - 1 - i}`)} states={xb.map((_, i) => (i === pos ? "on" : null))} label="x" /></div>
          <div className="m-form"><span className="m-form-name">1 &lt;&lt; {k}<small>{mask}</small></span><Bits bits={mb} small states={mb.map((_, i) => (i === pos ? "on" : "faint"))} label="Mask" /></div>
          <div className="m-form is-key"><span className="m-form-name">x {sym} mask<small>{result}</small></span><Bits key={`${op}${k}${x}`} bits={rb} small states={rb.map((_, i) => (i === pos ? "new" : null))} label="Result" /></div>
        </div>
        <Big>
          {op === "test" ? (
            <>bit {k} is <strong>{result ? "set" : "not set"}</strong> ({x} &amp; {mask} = {result})</>
          ) : (
            <>{x} {sym} {mask} = <strong>{result}</strong></>
          )}
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mbitwise"
        conceptId="m-bw-mask"
        revealed={used}
        items={[
          { kind: "choice", prompt: "77 | 2 = ?", options: ["79", "77", "75"], answer: 0, explain: "2 = 0000010; 1001101 OR 0000010 = 1001111 = 79.", context: "A mask is a number with a single 1 in the bit you care about (bits counted from 0 at the right). In code, & is AND, | is OR, and 1 << k shifts 1 left by k places. 77 = 1001101 in binary." },
          { kind: "choice", prompt: "Which mask selects bit 2?", options: ["1 << 2 = 4", "2"], answer: 0, explain: "The mask needs a single 1 at bit 2, which is 1 << 2 = 100 = 4.", context: "A mask is a number with a single 1 in the bit you care about (bits counted from 0 at the right). In code, & is AND, | is OR, and 1 << k shifts 1 left by k places. 77 = 1001101 in binary." },
          { kind: "choice", prompt: "x & (1 << k) is non-zero means…", options: ["bit k is set", "bit k is 0"], answer: 0, explain: "AND with the mask keeps only bit k; a non-zero result means bit k is 1 (set).", context: "A mask is a number with a single 1 in the bit you care about (bits counted from 0 at the right). In code, & is AND, | is OR, and 1 << k shifts 1 left by k places. 77 = 1001101 in binary." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Count set bits */

export function CountBitsDemo() {
  const [start, setStart] = useState(45);
  const rows: { num: number; lsb: number; count: number; next: number }[] = [];
  let num = start;
  let count = 0;
  while (num > 0) {
    const lsb = num & 1;
    count += lsb;
    rows.push({ num, lsb, count, next: num >> 1 });
    num >>= 1;
  }
  const steps = useSteps(rows.length);
  const [guess, setGuess] = useState<number | null>(null);
  const cur = rows[Math.max(0, steps.shown - 1)];

  return (
    <>
      <DemoFrame
        title="Count the set bits of 45"
        caption="Each Step runs the loop once: check the LSB with num & 1, add it to count, then shift num right. The loop stops when num becomes 0."
        controls={
          <>
            <StepButtons steps={steps} />
            <Chips label="num" options={[45, 6, 77].map((v) => ({ value: String(v), label: String(v) }))} value={String(start)} onChange={(v) => { setStart(Number(v)); steps.reset(); }} />
            <NumberBox label="num" value={start} min={1} max={1023} onValue={(v) => { setStart(v); steps.reset(); }} />
            <Readout>{`count = ${cur?.count ?? 0}\nnum = ${steps.done ? "0 (loop stops)" : toBase(cur?.next ?? 0, 2)}`}</Readout>
            <PredictHint spec={{ question: "For num = 6 (110), how many times does the loop run?", options: ["2", "3"], answer: 1, explain: "110 → 11 → 1 → 0: 3 times, with count = 2.", context: "A Python loop counts the 1 bits of num: while num > 0: count += num & 1, then num >>= 1 (shift num right by one place)." }} guess={guess} onGuess={setGuess} revealed={start === 6 && steps.done} />
          </>
        }
        footer={<PromptPanel label="Python" code={`num = ${start}\ncount = 0\nwhile num > 0:\n    count += num & 1\n    num >>= 1\nprint(count)${steps.done ? `\n# Output: ${rows[rows.length - 1]?.count ?? 0}` : ""}`} highlights={steps.done ? [`# Output: ${rows[rows.length - 1]?.count ?? 0}`] : []} />}
      >
        {cur ? <Bits key={steps.shown} bits={toBase(cur.num, 2).split("").map(Number)} small states={toBase(cur.num, 2).split("").map((_, i, arr) => (i === arr.length - 1 ? "on" : null))} tags={toBase(cur.num, 2).split("").map((_, i, arr) => (i === arr.length - 1 ? "LSB" : undefined))} label="num" /> : null}
        <StepTable label="Trace table" headers={["Step", "num (binary)", "num & 1", "count", "num >> 1"]} rows={rows.map((r, i) => [String(i + 1), toBase(r.num, 2), String(r.lsb), String(r.count), toBase(r.next, 2)])} shown={steps.shown} highlightCol={3} />
        {steps.done ? (
          <Big state="ok">
            {start} has <strong>{rows[rows.length - 1].count}</strong> set bits
          </Big>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="mbitwise"
        conceptId="m-bw-count"
        revealed={steps.shown > 1}
        items={[
          { kind: "choice", prompt: "How many set bits does 45 have?", options: ["4", "3", "6"], answer: 0, explain: "45 = 101101, which has four 1s.", context: "A set bit is a bit that is 1. A Python loop counts them: count += num & 1, then num >>= 1 (shift num right by one place), repeated." },
          { kind: "choice", prompt: "num & 1 gives…", options: ["1 if the LSB is set, else 0", "the MSB"], answer: 0, explain: "AND with 1 keeps only the last bit (the LSB), so the result is 1 if it is set, else 0.", context: "A set bit is a bit that is 1. A Python loop counts them: count += num & 1, then num >>= 1 (shift num right by one place), repeated." },
          { kind: "choice", prompt: "The loop terminates when…", options: ["num becomes 0", "count becomes 0"], answer: 0, explain: "Each shift makes num smaller; when num becomes 0, every bit has been shifted into the LSB position and checked.", context: "A set bit is a bit that is 1. A Python loop counts them: count += num & 1, then num >>= 1 (shift num right by one place), repeated." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. XOR swap */

export function SwapDemo() {
  const [a0, setA0] = useState(12);
  const [b0, setB0] = useState(9);
  const steps = useSteps(4);
  const [guess, setGuess] = useState<number | null>(null);
  const b4 = (v: number) => bitsOf(v, 4).join("");
  const a1 = a0 ^ b0;
  const b2 = a1 ^ b0;
  const a3 = a1 ^ b2;
  const trace = [
    { op: "Start", work: "", a: a0, b: b0 },
    { op: "a = a ^ b", work: `${b4(a0)} XOR ${b4(b0)} = ${b4(a1)}`, a: a1, b: b0 },
    { op: "b = a ^ b", work: `${b4(a1)} XOR ${b4(b0)} = ${b4(b2)}`, a: a1, b: b2 },
    { op: "a = a ^ b", work: `${b4(a1)} XOR ${b4(b2)} = ${b4(a3)}`, a: a3, b: b2 },
  ];
  const cur = trace[steps.shown - 1];

  return (
    <>
      <DemoFrame
        title="Swap with three XORs"
        caption="Step through the three XOR lines. The table shows the binary working and the values of a and b after each step."
        controls={
          <>
            <StepButtons steps={steps} />
            <NumberBox label="a (0 to 15)" value={a0} min={0} max={15} onValue={(v) => { setA0(v); steps.reset(); }} />
            <NumberBox label="b (0 to 15)" value={b0} min={0} max={15} onValue={(v) => { setB0(v); steps.reset(); }} />
            <PredictHint spec={{ question: "After step 1 (a = a ^ b), what is a?", options: ["5", "12", "9"], answer: 0, explain: "1100 XOR 1001 = 0101 = 5.", context: "Two values are swapped with XOR (^): a = 12 (1100), b = 9 (1001). Step 1: a = a ^ b. Step 2: b = a ^ b. Step 3: a = a ^ b." }} guess={guess} onGuess={setGuess} revealed={steps.shown >= 2} />
          </>
        }
        footer={<PromptPanel label="Python" code={`a, b = ${a0}, ${b0}\na = a ^ b\nb = a ^ b\na = a ^ b\nprint(a, b)${steps.done ? `\n# Output: ${a3} ${b2}` : ""}`} highlights={steps.shown > 1 ? [trace[steps.shown - 1].op] : []} />}
      >
        <div className="m-pair">
          <div className="m-card is-key"><small>a</small><Bits key={`a${cur.a}${steps.shown}`} bits={bitsOf(cur.a, 4)} small states={bitsOf(cur.a, 4).map(() => (steps.shown > 1 && cur.op.startsWith("a") ? "new" : null))} label="a" /><strong>{cur.a}</strong></div>
          <div className="m-card is-key"><small>b</small><Bits key={`b${cur.b}${steps.shown}`} bits={bitsOf(cur.b, 4)} small states={bitsOf(cur.b, 4).map(() => (cur.op.startsWith("b") ? "new" : null))} label="b" /><strong>{cur.b}</strong></div>
        </div>
        <StepTable label="Trace" headers={["Step", "Operation", "Working", "a", "b"]} rows={trace.map((t, i) => [i === 0 ? "Start" : String(i), i === 0 ? "" : t.op, t.work, `${b4(t.a)} (${t.a})`, `${b4(t.b)} (${t.b})`])} shown={steps.shown} />
        {steps.done ? (
          <Big state="ok">
            a = <strong>{a3}</strong>, b = <strong>{b2}</strong> (swapped)
          </Big>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="mbitwise"
        conceptId="m-bw-swap"
        revealed={steps.shown > 1}
        items={[
          { kind: "choice", prompt: "x ^ 0 = ?", options: ["x", "0", "1"], answer: 0, explain: "XOR has two useful rules: x ^ x = 0 and x ^ 0 = x." },
          { kind: "choice", prompt: "After the three XOR steps with a = 12, b = 9…", options: ["a = 9, b = 12", "a = 5, b = 12"], answer: 0, explain: "Step 1: a = 5. Step 2: b = 5 ^ 9 = 12. Step 3: a = 5 ^ 12 = 9. So a = 9, b = 12.", context: "Two values are swapped with XOR (^): a = 12 (1100), b = 9 (1001). Step 1: a = a ^ b. Step 2: b = a ^ b. Step 3: a = a ^ b." },
          { kind: "choice", prompt: "Step 2, b = a ^ b, gives b…", options: ["the old a", "the old b"], answer: 0, explain: "After step 1, a holds a ^ b, so step 2 gives (a ^ b) ^ b = old a (12).", context: "Two values are swapped with XOR (^): a = 12 (1100), b = 9 (1001). Step 1: a = a ^ b. Step 2: b = a ^ b. Step 3: a = a ^ b." },
        ]}
      />
    </>
  );
}
