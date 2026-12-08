import { useState } from "react";
import { DemoFrame, Readout, Slider } from "../components/DemoControls";
import type { Challenge } from "./genaiPractice";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";
import { Big, Bits, NumberBox, StepButtons, bitsOf, spaced, sup, useSteps, valueOf, type BitState } from "./mKit";

/* ----------------------------------------------------------------- signed maths */

export const smBits = (x: number, n: number) => (Math.abs(x) > 2 ** (n - 1) - 1 ? null : [x < 0 ? 1 : 0, ...bitsOf(Math.abs(x), n - 1)]);
export const onesBits = (x: number, n: number) => (Math.abs(x) > 2 ** (n - 1) - 1 ? null : x >= 0 ? bitsOf(x, n) : bitsOf(-x, n).map((b) => 1 - b));
export const twosBits = (x: number, n: number) => (x < -(2 ** (n - 1)) || x > 2 ** (n - 1) - 1 ? null : bitsOf((x + 2 ** n) % 2 ** n, n));
export const readTwos = (bits: number[]) => valueOf(bits) - (bits[0] ? 2 ** bits.length : 0);
export const readSm = (bits: number[]) => (bits[0] ? -1 : 1) * valueOf(bits.slice(1));
export const readOnes = (bits: number[]) => (bits[0] ? -valueOf(bits.map((b) => 1 - b)) : valueOf(bits));
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "0");
const W8 = [128, 64, 32, 16, 8, 4, 2, 1];

/** Adds two bit arrays of the same width; returns the n-bit sum, the carry into each column and the carry out. */
function addBits(a: number[], b: number[]) {
  const n = a.length;
  const sum = Array(n).fill(0);
  const carries = Array(n).fill(0);
  let c = 0;
  for (let i = n - 1; i >= 0; i--) {
    carries[i] = c;
    const s = a[i] + b[i] + c;
    sum[i] = s % 2;
    c = s >> 1;
  }
  return { sum, carries, out: c };
}

/* ----------------------------------------------------------------- 1. Three forms (concepts SM, 1's, −45) */

const FORMS = [
  { key: "sm", name: "Sign-magnitude", how: "change the MSB to 1", fn: smBits },
  { key: "ones", name: "One’s complement", how: "invert every bit", fn: onesBits },
  { key: "twos", name: "Two’s complement", how: "invert and add 1", fn: twosBits },
] as const;

function ThreeForms({ conceptId, start, focus, title, caption, predict, challenges }: { conceptId: string; start: number; focus: string | null; title: string; caption: string; predict: PredictSpec; challenges: Challenge[] }) {
  const [x, setX] = useState(start);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const plus = bitsOf(Math.abs(x), 8);

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <NumberBox label="Number (−127 to 127)" value={x} min={-127} max={127} onValue={(v) => { setX(v); setUsed(true); }} />
            <Chips label="Try" options={[-45, -5, -18, -44].map((v) => ({ value: String(v), label: signed(v) }))} value={String(x)} onChange={(v) => { setX(Number(v)); setUsed(true); }} />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={`+${Math.abs(x)} = ${spaced(plus)} (${plus.map((b, i) => b * W8[i]).filter(Boolean).join(" + ") || 0} = ${Math.abs(x)})\n` + FORMS.map((f) => `${f.name}: ${x < 0 ? f.how : "same as +x"} → ${spaced(f.fn(x, 8) ?? [])}`).join("\n") + (x < 0 ? `\nCheck: 256 − ${-x} = ${256 + x} = ${spaced(bitsOf(256 + x, 8))}` : "")}
            highlights={[]}
          />
        }
      >
        <div className="m-forms">
          <div className="m-form">
            <span className="m-form-name">+{Math.abs(x)}</span>
            <Bits bits={plus} small label={`+${Math.abs(x)}`} />
          </div>
          {FORMS.map((f) => {
            const bits = f.fn(x, 8) ?? [];
            return (
              <div key={f.key} className={focus === f.key ? "m-form is-key" : "m-form"}>
                <span className="m-form-name">
                  {f.name}
                  <small>{x < 0 ? f.how : "positive: ordinary binary"}</small>
                </span>
                <Bits key={`${f.key}-${x}`} bits={bits} small states={bits.map((b, i) => (b !== plus[i] ? "flip" : null) as BitState)} label={`${f.name} of ${x}`} />
              </div>
            );
          })}
        </div>
        <Big>{signed(x)} in 8 bits</Big>
      </DemoFrame>
      <PracticeDock topicId="msigned" conceptId={conceptId} revealed={used} items={challenges} />
    </>
  );
}

export function SignMagnitudeDemo() {
  return (
    <ThreeForms
      conceptId="m-sg-sm"
      start={-5}
      focus="sm"
      title="Sign-magnitude: −5"
      caption="Sign-magnitude keeps the magnitude and only sets the sign bit (the MSB). Changed bits are highlighted. Compare it with the other two forms."
      predict={{ question: "How many bits change from +5 to −5 in sign-magnitude?", options: ["1", "All 8"], answer: 0, explain: "Only the sign bit: 0000 0101 → 1000 0101." }}
      challenges={[
        { kind: "choice", prompt: "−5 in 8-bit sign-magnitude?", options: ["1000 0101", "1111 1011"], answer: 0, explain: "Keep the magnitude and set the sign bit to 1." },
        { kind: "choice", prompt: "Sign-magnitude has…", options: ["two zeros", "one zero"], answer: 0, explain: "+0 = 0000 0000 and −0 = 1000 0000." },
        { kind: "choice", prompt: "In sign-magnitude, MSB 1 means…", options: ["negative", "positive"], answer: 0, explain: "0 = positive, 1 = negative." },
      ]}
    />
  );
}

export function OnesDemo() {
  return (
    <ThreeForms
      conceptId="m-sg-ones"
      start={-18}
      focus="ones"
      title="One’s complement: −18"
      caption="One’s complement inverts every bit of the positive form. Changed bits are highlighted. Type another number."
      predict={{ question: "+18 = 0001 0010. What is −18 in one’s complement?", options: ["1110 1101", "1001 0010"], answer: 0, explain: "Invert all bits." }}
      challenges={[
        { kind: "choice", prompt: "−0 in 8-bit one’s complement?", options: ["1111 1111", "1000 0000"], answer: 0, explain: "It also has two zeros, 0000 0000 (+0) and 1111 1111 (−0)." },
        { kind: "choice", prompt: "Positive numbers in one’s complement are…", options: ["ordinary binary", "inverted"], answer: 0, explain: "Positive numbers are written in ordinary binary." },
        { kind: "choice", prompt: "−18 in one’s complement?", options: ["1110 1101", "1110 1110"], answer: 0, explain: "Invert 0001 0010." },
      ]}
    />
  );
}

export function ThreeFormsDemo() {
  return (
    <ThreeForms
      conceptId="m-sg-three"
      start={-45}
      focus={null}
      title="−45 three ways"
      caption="Type a number (−45 by default). The three forms sit side by side; bits that differ from +45 are highlighted."
      predict={{ question: "−45 in two’s complement?", options: ["1101 0011", "1101 0010", "1010 1101"], answer: 0, explain: "Invert +45 (0010 1101) → 1101 0010, add 1 → 1101 0011." }}
      challenges={[
        { kind: "choice", prompt: "−45 in sign-magnitude?", options: ["1010 1101", "1101 0011"], answer: 0, explain: "Change the MSB of 0010 1101 to 1." },
        { kind: "choice", prompt: "−45 in one’s complement?", options: ["1101 0010", "1101 0011"], answer: 0, explain: "Invert every bit of +45." },
        { kind: "choice", prompt: "Check for −45 in two’s complement: 256 − 45 = …", options: ["211", "201", "210"], answer: 0, explain: "211 = 1101 0011." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Invert and add 1 */

export function InvertAddDemo() {
  const [x, setX] = useState(44);
  const steps = useSteps(4);
  const [guess, setGuess] = useState<number | null>(null);
  const n = 8;
  const plus = bitsOf(x, n);
  const inv = plus.map((b) => 1 - b);
  const { sum, carries } = addBits(inv, bitsOf(1, n));
  const back = addBits(plus, sum);

  return (
    <>
      <DemoFrame
        title="Invert, then add 1"
        caption="Step through: write x, flip every bit, add 1 (carries shown), then check with 2^n − x. 0010 1100 (+44) is the F4 example; +100 is A3."
        controls={
          <>
            <StepButtons steps={steps} />
            <Chips label="x" options={[44, 100, 38].map((v) => ({ value: String(v), label: `+${v}` }))} value={String(x)} onChange={(v) => { setX(Number(v)); steps.reset(); }} />
            <NumberBox label="x (0 to 127)" value={x} min={0} max={127} onValue={(v) => { setX(v); steps.reset(); }} />
            <PredictHint spec={{ question: "Two’s complement of 0010 1100?", options: ["1101 0100", "1101 0011"], answer: 0, explain: "Invert → 1101 0011, add 1 → 1101 0100." }} guess={guess} onGuess={setGuess} revealed={steps.shown >= 3} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={sup(`+${x} = ${spaced(plus)}\nInvert → ${spaced(inv)}\nAdd 1 → ${spaced(sum)}\nCheck: 2^${n} − x = ${2 ** n} − ${x} = ${2 ** n - x} = ${spaced(bitsOf(2 ** n - x, n))}\nx + (−x) = 1 ${spaced(back.sum)} → drop the carry → ${spaced(back.sum)} = 0`)}
            highlights={steps.done ? [spaced(sum)] : []}
          />
        }
      >
        <div className="m-forms">
          <div className="m-form">
            <span className="m-form-name">x = +{x}</span>
            <Bits bits={plus} small label="x" />
          </div>
          {steps.shown >= 2 ? (
            <div className="m-form">
              <span className="m-form-name">Invert<small>one’s complement</small></span>
              <Bits key={`inv-${x}`} bits={inv} small states={inv.map(() => "flip")} label="Inverted" />
            </div>
          ) : null}
          {steps.shown >= 3 ? (
            <div className="m-form">
              <span className="m-form-name">+ 1<small>carries in teal</small></span>
              <Bits bits={carries.map((c, i) => (i === n - 1 ? "+1" : c ? "¹" : ""))} small states={carries.map((c) => (c ? "on" : "faint"))} label="Carries" />
            </div>
          ) : null}
          {steps.shown >= 3 ? (
            <div className="m-form is-key">
              <span className="m-form-name">−{x}<small>two’s complement</small></span>
              <Bits key={`sum-${x}`} bits={sum} small states={sum.map(() => "new")} label="Result" />
            </div>
          ) : null}
        </div>
        {steps.shown >= 4 ? (
          <Big state="ok">
            {sup(`2^${n}`)} − {x} = <strong>{2 ** n - x}</strong> = {spaced(bitsOf(2 ** n - x, n))} ✓
          </Big>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="msigned"
        conceptId="m-sg-twos"
        revealed={steps.shown > 1}
        items={[
          { kind: "choice", prompt: "8-bit two’s complement of +100?", options: ["1001 1100", "1001 1011"], answer: 0, explain: "2^8 − 100 = 156 = 1001 1100." },
          { kind: "choice", prompt: "Inverted x equals…", options: ["(2^n − 1) − x", "2^n − x"], answer: 0, explain: "x + (inverted x) has every bit 1, which is 2^n − 1, so inverted x = (2^n − 1) − x.", context: "x is an n-bit binary number. Inverting x means flipping every bit: 0 becomes 1 and 1 becomes 0." },
          { kind: "choice", prompt: "+100 + (−100) in 8 bits gives…", options: ["0 after dropping the carry", "256"], answer: 0, explain: "The 9-bit sum is 1 0000 0000; dropping the carry leaves 0." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Range */

export function RangeDemo() {
  const [n, setN] = useState(8);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const lo = -(2 ** (n - 1));
  const hi = 2 ** (n - 1) - 1;
  const fmt = (v: number) => String(v).replace("-", "−");

  return (
    <>
      <DemoFrame
        title="Two’s complement range"
        caption="Slide the bit width. Two’s complement stores −2^(n−1) to +(2^(n−1) − 1); sign-magnitude and one’s complement lose one value to a second zero."
        controls={
          <>
            <Slider label="Bits n" value={n} min={4} max={16} onChange={(v) => { setN(v); setUsed(true); }} />
            <Chips label="Try" options={[4, 6, 8, 16].map((v) => ({ value: String(v), label: `${v} bits` }))} value={String(n)} onChange={(v) => { setN(Number(v)); setUsed(true); }} />
            <PredictHint spec={{ question: "16-bit two’s complement range?", options: ["−32768 to +32767", "−32767 to +32767"], answer: 0, explain: "−2^15 to +(2^15 − 1), 65536 values." }} guess={guess} onGuess={setGuess} revealed={n === 16} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`Two’s complement: −2^(${n}−1) to +(2^(${n}−1) − 1) = ${fmt(lo)} to +${fmt(hi)}\nValues: 2^${n} = ${fmt(2 ** n)} (one zero)\nSign-magnitude / one’s complement: −${fmt(hi)} to +${fmt(hi)} = ${fmt(2 ** n - 1)} values (two zeros)`)} highlights={[]} />}
      >
        <div className="m-ranges">
          <div className="m-range is-key">
            <span className="m-range-name">Two’s complement</span>
            <span className="m-range-bar"><span style={{ left: 0, right: 0 }} /></span>
            <span className="m-range-ends"><b>{fmt(lo)}</b><b>+{fmt(hi)}</b></span>
            <small>{fmt(2 ** n)} values · one zero · {fmt(lo)} has no positive partner</small>
          </div>
          <div className="m-range">
            <span className="m-range-name">Sign-magnitude / one’s complement</span>
            <span className="m-range-bar"><span style={{ left: `${(1 / 2 ** n) * 100}%`, right: 0 }} /></span>
            <span className="m-range-ends"><b>−{fmt(hi)}</b><b>+{fmt(hi)}</b></span>
            <small>{fmt(2 ** n - 1)} values · two zeros</small>
          </div>
        </div>
        <Big>
          {n} bits: <strong>{fmt(lo)} to +{fmt(hi)}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="msigned"
        conceptId="m-sg-range"
        revealed={used}
        items={[
          { kind: "choice", prompt: "8-bit two’s complement range?", options: ["−128 to +127", "−127 to +128"], answer: 0, explain: "8 bits: −128 to +127, which is 256 values." },
          { kind: "choice", prompt: "Two’s complement has one more negative value than positive (8 bits: −128 to +127). Why?", options: ["Two’s complement has only one zero", "The MSB is larger"], answer: 0, explain: "1000 0000 stands for −128 and has no positive partner." },
          { kind: "choice", prompt: "How many values in 16 bits?", options: ["65536", "65535", "32768"], answer: 0, explain: "2^16 = 65536." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Same range, 6 bits */

export function SameRangeDemo() {
  const [x, setX] = useState(-31);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const rows = [
    { name: "Sign-magnitude", plus0: "000000", minus0: "100000", bits: smBits(x, 6) },
    { name: "One’s complement", plus0: "000000", minus0: "111111", bits: onesBits(x, 6) },
  ];

  return (
    <>
      <DemoFrame
        title="Same range in 6 bits"
        caption="Slide a value from −31 to +31 and see it in both schemes. Each scheme has two zeros (highlighted), so both store 63 values."
        controls={
          <>
            <Slider label="Value" value={x} min={-31} max={31} onChange={(v) => { setX(v); setUsed(true); }} />
            <Chips label="Try" options={[31, -31, 0].map((v) => ({ value: String(v), label: signed(v) }))} value={String(x)} onChange={(v) => { setX(Number(v)); setUsed(true); }} />
            <PredictHint spec={{ question: "Which scheme can store more values in 6 bits?", options: ["Sign-magnitude", "One’s complement", "Neither: both store 63"], answer: 2, explain: "Both have 64 patterns with one wasted second zero: −31 to +31." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`Magnitude bits: 6 − 1 = 5 → largest 2^5 − 1 = 31\nPatterns: 2^6 = 64; one is a second zero → 63 values\nRange: −31 to +31 in both (two’s complement: −32 to +31)`)} highlights={["63 values"]} />}
      >
        {rows.map((r) => (
          <div key={r.name} className="m-form">
            <span className="m-form-name">{r.name}<small>{signed(x)}</small></span>
            <Bits bits={r.bits ?? []} small label={`${r.name} of ${x}`} />
            <span className="m-zeros">
              <span className="m-zero">+0 = {r.plus0}</span>
              <span className="m-zero">−0 = {r.minus0}</span>
            </span>
          </div>
        ))}
        <Big>
          Both: <strong>−31 to +31</strong> (63 values)
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="msigned"
        conceptId="m-sg-same"
        revealed={used}
        items={[
          { kind: "choice", prompt: "−31 in 6-bit one’s complement?", options: ["100000", "111111"], answer: 0, explain: "Invert 011111." },
          { kind: "choice", prompt: "−0 in 6-bit sign-magnitude?", options: ["100000", "111111"], answer: 0, explain: "Sign-magnitude: +0 = 000000 and −0 = 100000." },
          { kind: "choice", prompt: "6-bit two’s complement range?", options: ["−32 to +31", "−31 to +31"], answer: 0, explain: "Two’s complement is the one that differs." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Subtraction */

export function SubtractDemo() {
  const [a, setA] = useState(25);
  const [b, setB] = useState(38);
  const steps = useSteps(4);
  const [guess, setGuess] = useState<number | null>(null);
  const A = bitsOf(a, 8);
  const B = bitsOf(b, 8);
  const negB = twosBits(-b, 8) ?? [];
  const { sum, carries, out } = addBits(A, negB);
  const result = readTwos(sum);
  const ok = result === a - b;

  return (
    <>
      <DemoFrame
        title="25 − 38 by adding"
        caption="Step through A − B = A + (−B): write both numbers, make −B, add with carries, then read the result."
        controls={
          <>
            <StepButtons steps={steps} />
            <NumberBox label="A" value={a} min={0} max={127} onValue={(v) => { setA(v); steps.reset(); }} />
            <NumberBox label="B" value={b} min={0} max={127} onValue={(v) => { setB(v); steps.reset(); }} />
            <PredictHint spec={{ question: "The sum 1111 0011 has MSB 1. The answer is…", options: ["negative", "positive"], answer: 0, explain: "In two’s complement, MSB 1 means negative; its size is found by taking the two’s complement (here 13, so the answer is −13).", context: "In 8-bit two’s complement, 25 − 38 is done as 25 + (−38): 0001 1001 + 1101 1010 = 1111 0011." }} guess={guess} onGuess={setGuess} revealed={steps.shown >= 4} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={[
              `${a} = ${spaced(A)} and ${b} = ${spaced(B)}.`,
              steps.shown >= 2 ? `Invert ${b}: ${spaced(B.map((x) => 1 - x))}; add 1: ${spaced(negB)} = −${b}.` : "",
              steps.shown >= 3 ? `Sum: ${spaced(sum)}${out ? " (carry out dropped)" : ". There is no carry out of the 8 bits."}` : "",
              steps.shown >= 4 ? (sum[0] ? `MSB is 1, so the result is negative. Two’s complement of ${spaced(sum)} → ${spaced(bitsOf(-result, 8))} = ${-result}.\nCheck: ${a} − ${b} = ${a - b}.` : `MSB is 0, so the result is positive: ${result}.\nCheck: ${a} − ${b} = ${a - b}.`) : "",
            ].filter(Boolean).join("\n")}
            highlights={steps.shown >= 4 ? [`= ${a - b}`] : []}
          />
        }
      >
        <div className="m-forms">
          <div className="m-form">
            <span className="m-form-name">+{a}</span>
            <Bits bits={A} small label="A" />
          </div>
          {steps.shown >= 3 ? (
            <div className="m-form">
              <span className="m-form-name">carries</span>
              <Bits bits={carries.map((c) => (c ? "¹" : ""))} small states={carries.map((c) => (c ? "on" : "faint"))} label="Carries" />
            </div>
          ) : null}
          <div className="m-form">
            <span className="m-form-name">{steps.shown >= 2 ? `−${b}` : `+${b}`}<small>{steps.shown >= 2 ? "invert and add 1" : "B"}</small></span>
            <Bits key={`b-${steps.shown >= 2}`} bits={steps.shown >= 2 ? negB : B} small states={steps.shown >= 2 ? negB.map(() => "flip") : []} label="B" />
          </div>
          {steps.shown >= 3 ? (
            <div className="m-form is-key">
              <span className="m-form-name">Sum</span>
              <Bits bits={sum} small states={sum.map(() => "new")} label="Sum" />
            </div>
          ) : null}
        </div>
        {steps.shown >= 4 ? (
          <Big state={ok ? "ok" : "bad"}>
            {a} − {b} = {spaced(sum)} = <strong>{signed(result)}</strong>
          </Big>
        ) : null}
      </DemoFrame>
      <PracticeDock
        topicId="msigned"
        conceptId="m-sg-sub"
        revealed={steps.shown > 1}
        items={[
          { kind: "choice", prompt: "−38 in 8-bit two’s complement?", options: ["1101 1010", "1101 1001"], answer: 0, explain: "Invert 38: 1101 1001; add 1: 1101 1010." },
          { kind: "choice", prompt: "A − B is done as…", options: ["A + (−B)", "B − A"], answer: 0, explain: "−B is the two’s complement of B." },
          { kind: "choice", prompt: "1111 0011 in two’s complement is…", options: ["−13", "−12", "243"], answer: 0, explain: "Invert → 0000 1100, add 1 → 0000 1101 = 13, so −13." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. One pattern, four meanings */

export function FourMeaningsDemo() {
  const [bits, setBits] = useState([1, 0, 1, 1, 0, 1, 1, 0]);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const unsigned = valueOf(bits);
  const values = [
    { name: "Unsigned", v: unsigned, how: `${bits.map((b, i) => b * W8[i]).filter(Boolean).join(" + ") || 0} = ${unsigned}` },
    { name: "Sign-magnitude", v: readSm(bits), how: `sign ${bits[0]}, magnitude ${bits.slice(1).join("")} = ${valueOf(bits.slice(1))}` },
    { name: "One’s complement", v: readOnes(bits), how: bits[0] ? `invert → ${spaced(bits.map((b) => 1 - b))} = ${valueOf(bits.map((b) => 1 - b))}` : "MSB 0: ordinary binary" },
    { name: "Two’s complement", v: readTwos(bits), how: bits[0] ? sup(`${unsigned} − 2^8 = ${unsigned} − 256 = ${unsigned - 256}`) : "MSB 0: ordinary binary" },
  ];

  return (
    <>
      <DemoFrame
        title="One pattern, four meanings"
        caption="Tap the bits (1011 0110 by default). The four readouts update live: the same bits mean different values in different representations."
        controls={
          <>
            <Readout>{values.map((v) => `${v.name}: ${signed(v.v).replace(/^\+/, "")}`).join("\n")}</Readout>
            <button type="button" className="button button-small ai-run" onClick={() => setBits([1, 0, 1, 1, 0, 1, 1, 0])}>Back to 1011 0110</button>
            <PredictHint spec={{ question: "1011 0110 as two’s complement?", options: ["−74", "−73", "−54"], answer: 0, explain: "182 − 256 = −74." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Pattern ${spaced(bits)}\n${values.map((v) => `${v.name}: ${v.how} → ${signed(v.v).replace(/^\+/, "")}`).join("\n")}`} highlights={[]} />}
      >
        <Bits bits={bits} weights={W8} onToggle={(i) => { setBits(bits.map((b, k) => (k === i ? 1 - b : b))); setUsed(true); }} label="Pattern" />
        <div className="m-pair">
          {values.map((v) => (
            <p key={v.name} className="m-card">
              <small>{v.name}</small>
              <strong>{signed(v.v).replace(/^\+/, "")}</strong>
            </p>
          ))}
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="msigned"
        conceptId="m-sg-read"
        revealed={used}
        items={[
          { kind: "choice", prompt: "1011 0110 unsigned?", options: ["182", "54", "74"], answer: 0, explain: "128 + 32 + 16 + 4 + 2 = 182." },
          { kind: "choice", prompt: "1011 0110 as sign-magnitude?", options: ["−54", "−74"], answer: 0, explain: "Magnitude 011 0110 = 54." },
          { kind: "choice", prompt: "1011 0110 as one’s complement?", options: ["−73", "−74"], answer: 0, explain: "Invert → 0100 1001 = 73." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 7. Overflow checker */

const SUMS: [number, number][] = [
  [5, 4],
  [-6, -3],
  [7, -2],
  [5, 3],
];

export function OverflowDemo() {
  const [a, setA] = useState(5);
  const [b, setB] = useState(4);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const A = twosBits(a, 4) ?? [0, 0, 0, 0];
  const B = twosBits(b, 4) ?? [0, 0, 0, 0];
  const { sum, carries, out } = addBits(A, B);
  const reads = readTwos(sum);
  const trueV = a + b;
  const overflow = trueV < -8 || trueV > 7;
  const sameSign = Math.sign(a) === Math.sign(b) || a === 0 || b === 0;

  return (
    <>
      <DemoFrame
        title="4-bit overflow checker"
        caption="Pick two 4-bit numbers (−8 to +7). The adder shows the bits, the 4-bit result, the true value and whether overflow happened."
        controls={
          <>
            <Chips label="Quick sums" options={SUMS.map(([x, y]) => ({ value: `${x},${y}`, label: `(${signed(x)}) + (${signed(y)})` }))} value={`${a},${b}`} onChange={(v) => { const [x, y] = v.split(",").map(Number); setA(x); setB(y); setUsed(true); }} />
            <Slider label="First number" value={a} min={-8} max={7} onChange={(v) => { setA(v); setUsed(true); }} />
            <Slider label="Second number" value={b} min={-8} max={7} onChange={(v) => { setB(v); setUsed(true); }} />
            <PredictHint spec={{ question: "(+7) + (−2) in 4 bits: overflow?", options: ["Yes", "No"], answer: 1, explain: "+7 and −2 have opposite signs, and opposite signs never overflow: the true answer +5 fits in −8 to +7.", context: "Numbers are stored in 4-bit two’s complement, which can hold only −8 to +7. Overflow means the true answer does not fit in that range." }} guess={guess} onGuess={setGuess} revealed={a === 7 && b === -2} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={`(${signed(a)}) + (${signed(b)}): ${A.join("")} + ${B.join("")} = ${sum.join("")} (reads ${signed(reads)}${out ? ", carry dropped" : ""})\nTrue value: ${signed(trueV)} · 4-bit range −8 to +7\n${overflow ? (a > 0 ? "Two positives gave MSB 1" : "Two negatives gave MSB 0") + " → overflow" : sameSign ? "Same signs, result fits → no overflow" : "Opposite signs → no overflow"}`}
            highlights={[overflow ? "overflow" : "no overflow"]}
          />
        }
      >
        <div className="m-forms">
          <div className="m-form">
            <span className="m-form-name">carries</span>
            <Bits bits={carries.map((c) => (c ? "¹" : ""))} small states={carries.map((c) => (c ? "on" : "faint"))} label="Carries" />
            {out ? <span className="m-zero">carry out dropped</span> : null}
          </div>
          <div className="m-form">
            <span className="m-form-name">{signed(a)}</span>
            <Bits bits={A} small weights={["−8", 4, 2, 1]} label="First" />
          </div>
          <div className="m-form">
            <span className="m-form-name">{signed(b)}</span>
            <Bits bits={B} small label="Second" />
          </div>
          <div className={overflow ? "m-form is-bad" : "m-form is-ok"}>
            <span className="m-form-name">result<small>reads {signed(reads)}</small></span>
            <Bits key={sum.join("")} bits={sum} small states={sum.map(() => (overflow ? "bad" : "ok"))} label="4-bit result" />
          </div>
        </div>
        <p className={overflow ? "m-badge is-bad" : "m-badge is-ok"} role="status">
          {overflow ? "✗ Overflow" : "✓ No overflow"} · true value {signed(trueV)}
        </p>
      </DemoFrame>
      <PracticeDock
        topicId="msigned"
        conceptId="m-sg-overflow"
        revealed={used}
        items={[
          { kind: "choice", prompt: "(+5) + (+3) in 4 bits gives 1000. Overflow?", options: ["Yes: it reads −8", "No"], answer: 0, explain: "5 + 3 = 8 is more than +7, so it does not fit and 1000 reads as −8.", context: "Numbers are stored in 4-bit two’s complement, which can hold only −8 to +7. Overflow means the true answer does not fit in that range." },
          { kind: "choice", prompt: "Is a carry out of the MSB an overflow?", options: ["No: it is simply dropped", "Yes, always"], answer: 0, explain: "A carry out of the MSB (leftmost bit) is simply dropped; it is not itself an overflow.", context: "Numbers are stored in 4-bit two’s complement, which can hold only −8 to +7. Overflow means the true answer does not fit in that range." },
          { kind: "choice", prompt: "(−6) + (−3) in 4 bits?", options: ["Overflow: reads +7", "No overflow"], answer: 0, explain: "The true answer −9 is less than −8, so it does not fit: two negatives gave MSB 0 (reads +7).", context: "Numbers are stored in 4-bit two’s complement, which can hold only −8 to +7. Overflow means the true answer does not fit in that range." },
        ]}
      />
    </>
  );
}
