import { useEffect, useState } from "react";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import type { Challenge } from "./genaiPractice";
import { Chips, PracticeDock, PredictHint, PromptPanel, type PredictSpec } from "./genaiPractice";
import { Big, Bits, DIGITS, NumberBox, Sub, fromBase, sup, toBase, type BitState } from "./mKit";

const BASES = [2, 8, 10, 16];

/** "2 × 8^1 + 5 × 8^0 = 16 + 5 = 21" */
export function expand(digits: string, base: number) {
  const n = digits.length;
  const terms = digits.split("").map((ch, i) => `${DIGITS.indexOf(ch.toUpperCase())} × ${base}^${n - 1 - i}`);
  const parts = digits.split("").map((ch, i) => DIGITS.indexOf(ch.toUpperCase()) * base ** (n - 1 - i));
  const value = parts.reduce((a, b) => a + b, 0);
  return `${terms.join(" + ")} = ${parts.join(" + ")} = ${value}`;
}

/* ----------------------------------------------------------------- 1. Base switcher (concept 7) */

function BaseSwitcher({
  conceptId,
  start,
  startBase,
  presets,
  showSymbols = false,
  title,
  caption,
  predict,
  challenges,
}: {
  conceptId: string;
  start: string;
  startBase: number;
  presets: string[];
  showSymbols?: boolean;
  title: string;
  caption: string;
  predict: PredictSpec;
  challenges: Challenge[];
}) {
  const [digits, setDigits] = useState(start);
  const [base, setBase] = useState(startBase);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const clean = digits.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 6) || "0";
  const value = fromBase(clean, base);
  const bad = clean.split("").map((ch) => DIGITS.indexOf(ch) >= base);
  const n = clean.length;

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <Segmented label="Base" value={String(base)} options={BASES.map((b) => ({ value: String(b), label: `base ${b}` }))} onChange={(v) => { setBase(Number(v)); setUsed(true); }} />
            <Chips label="Digit string" options={presets.map((p) => ({ value: p, label: p }))} value={clean} onChange={(v) => { setDigits(v); setUsed(true); }} />
            <label className="field">
              <span className="field-label">Or type digits (0–9, A–F)</span>
              <input className="ai-textarea m-input" value={digits} maxLength={6} onChange={(e) => { setDigits(e.target.value); setUsed(true); }} />
            </label>
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={value == null ? `(${clean})${base}: ${clean.split("").filter((_, i) => bad[i]).join(", ")} is not a base-${base} symbol (largest is ${DIGITS[base - 1]}).` : sup(`(${clean}) in base ${base} = ${expand(clean, base)}`)} highlights={value == null ? [] : [`= ${value}`]} />}
      >
        <Bits
          bits={clean.split("")}
          weights={clean.split("").map((_, i) => sup(`${base}^${n - 1 - i} = ${base ** (n - 1 - i)}`))}
          states={bad.map((b) => (b ? "bad" : null))}
          label="Digits with their weights"
          onToggle={(i) => {
            const chars = clean.split("");
            chars[i] = DIGITS[(DIGITS.indexOf(chars[i]) + 1) % base];
            setDigits(chars.join(""));
            setUsed(true);
          }}
        />
        <Big state={value == null ? "bad" : null}>
          ({clean})<Sub base={base} /> = {value == null ? "not allowed" : <strong>{value}</strong>}
        </Big>
        {showSymbols ? (
          <div className="m-symbols" aria-label={`Symbols of base ${base}`}>
            {DIGITS.split("").map((ch, i) => (
              <span key={ch} className={i < base ? (i === base - 1 ? "m-sym is-top" : "m-sym") : "m-sym is-out"} title={i >= 10 ? `${ch} = ${i}` : undefined}>
                {ch}
                {i >= 10 && i < base ? <small>{i}</small> : null}
              </span>
            ))}
          </div>
        ) : null}
        <p className="m-row-values">
          {BASES.map((b) => {
            const v = fromBase(clean, b);
            return (
              <span key={b} className={b === base ? "m-chipv is-on" : "m-chipv"}>
                ({clean})<Sub base={b} /> = {v == null ? "—" : v}
              </span>
            );
          })}
        </p>
      </DemoFrame>
      <PracticeDock topicId="mnumsys" conceptId={conceptId} revealed={used} items={challenges} />
    </>
  );
}

/* ----------------------------------------------------------------- 1a. What decides a digit's value: base × position */

const WHAT_ORDER: Record<number, string> = { 2: "352", 1: "532", 0: "523" };

export function WhatDemo() {
  const [base, setBase] = useState(10);
  const [pos, setPos] = useState(2);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const digits = WHAT_ORDER[pos];
  const n = digits.length;
  const worth = 3 * base ** pos;
  const value = fromBase(digits, base) ?? 0;
  const place = ["ones", base === 10 ? "tens" : `${base}s`, base === 10 ? "hundreds" : `${base * base}s`][pos];
  const go = (b: number, p: number) => {
    setBase(b);
    setPos(p);
    setUsed(true);
  };

  return (
    <>
      <DemoFrame
        title="What decides a digit’s value?"
        caption="The digits 3, 5 and 2 are the symbols. Move the 3 to another place, or change the base: the same symbol is worth a different amount. Its worth is always digit × base^position."
        controls={
          <>
            <Segmented label="Base" value={String(base)} options={[8, 10, 16].map((b) => ({ value: String(b), label: `base ${b}` }))} onChange={(v) => go(Number(v), pos)} />
            <Segmented label="Position of the 3" value={String(pos)} options={[2, 1, 0].map((p) => ({ value: String(p), label: `position ${p}` }))} onChange={(v) => go(base, Number(v))} />
            <PredictHint spec={{ question: "In (352)₈, what is the 3 worth?", options: ["300", "192", "24"], answer: 1, explain: "3 × 8^2 = 3 × 64 = 192." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`(${digits}) in base ${base}: the 3 is in position ${pos}\n3 × ${base}^${pos} = 3 × ${base ** pos} = ${worth}\nWhole number: ${expand(digits, base)}`)} highlights={[`= ${worth}`]} />}
      >
        <Bits
          bits={digits.split("")}
          weights={digits.split("").map((_, i) => sup(`${base}^${n - 1 - i} = ${base ** (n - 1 - i)}`))}
          states={digits.split("").map((ch) => (ch === "3" ? "ok" : "faint"))}
          tags={digits.split("").map((ch) => (ch === "3" ? `worth ${worth}` : undefined))}
          label="Tap a place to move the 3 there"
          onToggle={(i) => go(base, n - 1 - i)}
        />
        <Big state="ok">
          3 in the {place} place of ({digits})<Sub base={base} /> = 3 × {sup(`${base}^${pos}`)} = <strong>{worth}</strong>
        </Big>
        <div className="table-wrap">
          <table className="m-what-table">
            <caption className="panel-note">What the 3 is worth: base × position</caption>
            <thead>
              <tr>
                <th scope="col">Base</th>
                {[2, 1, 0].map((p) => (
                  <th key={p} scope="col">
                    position {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[8, 10, 16].map((b) => (
                <tr key={b}>
                  <th scope="row">{b}</th>
                  {[2, 1, 0].map((p) => (
                    <td key={p} className={b === base && p === pos ? "is-on" : undefined}>
                      <button type="button" className="m-what-cell" aria-pressed={b === base && p === pos} onClick={() => go(b, p)}>
                        {3 * b ** p}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="panel-note">
          Same symbol 3, different value: it depends on (i) the base and (ii) the position. Whole number ({digits})<Sub base={base} /> = {value}.
        </p>
      </DemoFrame>
      <PracticeDock
        topicId="mnumsys"
        conceptId="m-ns-what"
        revealed={used}
        items={[
          { kind: "choice", prompt: "In decimal 352, the 3 is worth…", options: ["300", "3", "30"], answer: 0, explain: "3 × 10^2 = 300." },
          { kind: "choice", prompt: "The value of a digit depends on…", options: ["the base and its position", "only the digit"], answer: 0, explain: "(i) the base (radix) and (ii) the position of the digit." },
          { kind: "choice", prompt: "Binary uses which digits?", options: ["0 and 1", "0 to 9", "1 and 2"], answer: 0, explain: "Binary uses only 0 and 1." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 1b. Base and symbols: count until the symbols run out */

export function BaseSymbolsDemo() {
  const [base, setBase] = useState(8);
  const [count, setCount] = useState(7);
  const [playing, setPlaying] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const top = DIGITS[base - 1];
  const shown = toBase(count, base).padStart(3, "0").slice(-3);
  const last = count % base;
  const max = base ** 3 - 1;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      const next = count >= max ? 0 : count + 1;
      setCount(next);
      if (next % base === 0) setPlaying(false); // stop right after a roll-over
    }, 450);
    return () => window.clearTimeout(id);
  }, [playing, count, base, max]);

  const note =
    last === base - 1
      ? `${top} is the largest symbol in base ${base} (base − 1 = ${base - 1}). Press +1: there is no bigger symbol, so the last digit rolls back to 0 and carries 1.`
      : last === 0 && count > 0
        ? `Rolled over: base ${base} has only ${base} symbols (0 to ${top}), so after ${top} the last digit goes back to 0 and 1 is carried to the next place.`
        : `Base ${base} uses ${base} symbols: 0 to ${top}. Keep counting until the last digit reaches ${top}.`;

  return (
    <>
      <DemoFrame
        title="Count until the symbols run out"
        caption="A base is the number of symbols. Count up one at a time: the last digit runs through every symbol of the base, and after the largest one (base − 1) it rolls over to 0 and carries."
        controls={
          <>
            <Segmented
              label="Base"
              value={String(base)}
              options={BASES.map((b) => ({ value: String(b), label: `base ${b}` }))}
              onChange={(v) => {
                const b = Number(v);
                setBase(b);
                setCount(b - 1);
                setPlaying(false);
                setUsed(true);
              }}
            />
            <div className="stepper-bar">
              <button
                type="button"
                className="button button-primary"
                onClick={() => {
                  setCount((c) => (c >= max ? 0 : c + 1));
                  setUsed(true);
                }}
              >
                +1
              </button>
              <button
                type="button"
                className="button"
                onClick={() => {
                  setPlaying((p) => !p);
                  setUsed(true);
                }}
              >
                {playing ? "Pause" : "▶ Count to the next roll-over"}
              </button>
              <button
                type="button"
                className="button"
                onClick={() => {
                  setCount(0);
                  setPlaying(false);
                }}
              >
                Reset
              </button>
            </div>
            <PredictHint spec={{ question: "In octal, what comes after 7?", options: ["8", "10", "0"], answer: 1, explain: "Octal has no symbol 8: after 7 it rolls over to 10, meaning one 8 and no ones." }} guess={guess} onGuess={setGuess} revealed={used && base === 8 && count >= 8} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Base ${base}: number of symbols = ${base}; largest symbol = ${base} − 1 = ${top}${base > 10 ? ` (${top} = ${base - 1})` : ""}\nCount ${count} is written (${toBase(count, base)}) in base ${base}`} highlights={[`largest symbol = ${base} − 1 = ${top}`]} />}
      >
        <Bits
          bits={shown.split("")}
          weights={[2, 1, 0].map((k) => sup(`${base}^${k} = ${base ** k}`))}
          states={shown.split("").map((_, i) => (i === 2 ? (last === base - 1 ? "ok" : last === 0 && count > 0 ? "new" : "on") : null))}
          label={`Counter in base ${base}`}
        />
        <Big>
          count {count} = ({toBase(count, base)})<Sub base={base} />
        </Big>
        <div className="m-symbols" aria-label={`Symbols of base ${base}`}>
          {DIGITS.split("").map((ch, i) => (
            <span key={ch} className={i >= base ? "m-sym is-out" : i === last ? "m-sym is-top" : "m-sym"} title={i >= 10 ? `${ch} = ${i}` : undefined}>
              {ch}
              {i >= 10 && i < base ? <small>{i}</small> : null}
            </span>
          ))}
        </div>
        <p className="panel-note" role="status">
          {note}
        </p>
      </DemoFrame>
      <PracticeDock
        topicId="mnumsys"
        conceptId="m-ns-base"
        revealed={used}
        items={[
          { kind: "choice", prompt: "The largest symbol in base 16 is…", options: ["F (15)", "16", "9"], answer: 0, explain: "The largest symbol is always base − 1." },
          { kind: "choice", prompt: "In hexadecimal, C stands for…", options: ["12", "13", "11"], answer: 0, explain: "A = 10, B = 11, C = 12, D = 13, E = 14, F = 15." },
          { kind: "choice", prompt: "How many symbols does octal use?", options: ["8", "7", "10"], answer: 0, explain: "Octal (base 8): 0, 1, 2, 3, 4, 5, 6, 7." },
        ]}
      />
    </>
  );
}

export function SameDigitsDemo() {
  return (
    <BaseSwitcher
      conceptId="m-ns-same"
      start="101"
      startBase={2}
      presets={["101", "25"]}
      title="101 in four bases"
      caption="The digits 1, 0, 1 never change, but the base changes the weight of each place. Switch the base and compare all four values."
      predict={{ question: "What is (101)₈ in decimal?", options: ["5", "65", "101"], answer: 1, explain: "1 × 64 + 0 × 8 + 1 × 1 = 65." }}
      challenges={[
        { kind: "choice", prompt: "What is (101)₂ in decimal?", options: ["5", "3", "101"], answer: 0, explain: "1 × 4 + 0 × 2 + 1 × 1 = 5." },
        { kind: "choice", prompt: "What is (101)₁₆ in decimal?", options: ["257", "161", "65"], answer: 0, explain: "1 × 256 + 0 × 16 + 1 × 1 = 257." },
        { kind: "choice", prompt: "For any base b, (101)_b = …", options: ["b^2 + 1", "b + 1", "2b + 1"], answer: 0, explain: "1 × b^2 + 0 × b^1 + 1 × b^0 = b^2 + 1." },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Place value */

export function PlaceValueDemo() {
  const [num, setNum] = useState(4725);
  const [pick, setPick] = useState(1);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const digits = String(num).split("");
  const i = Math.min(pick, digits.length - 1);
  const pos = digits.length - 1 - i;
  const face = Number(digits[i]);
  const weight = 10 ** pos;
  const names = ["ones", "tens", "hundreds", "thousands", "ten-thousands", "lakhs"];

  return (
    <>
      <DemoFrame
        title="Face value and place value"
        caption="Tap a digit of 4725. Its face value is the digit itself; its place value is the digit × the weight of its position."
        controls={
          <>
            <NumberBox label="Number" value={num} min={1} max={999999} onValue={(v) => { setNum(v); setUsed(true); }} />
            <Readout>{`Digit ${face} · ${names[pos] ?? `10^${pos}`} position\nFace value: ${face}\nPlace value: ${face * weight}`}</Readout>
            <PredictHint spec={{ question: "In 4725, what is the place value of 2?", options: ["2", "20", "200"], answer: 1, explain: "2 is in the tens position: 2 × 10 = 20." }} guess={guess} onGuess={setGuess} revealed={num === 4725 && i === 2} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`Face value of ${face} = ${face}\nPlace value = ${face} × 10^${pos} = ${face} × ${weight} = ${face * weight}\n${num} = ${digits.map((d, k) => Number(d) * 10 ** (digits.length - 1 - k)).join(" + ")}`)} highlights={[String(face * weight)]} />}
      >
        <Bits
          bits={digits}
          weights={digits.map((_, k) => 10 ** (digits.length - 1 - k))}
          states={digits.map((_, k) => (k === i ? "on" : null))}
          onToggle={(k) => { setPick(k); setUsed(true); }}
          label="Digits"
        />
        <div className="m-pair">
          <p className="m-card"><small>Face value</small><strong>{face}</strong></p>
          <p className="m-card is-key"><small>Place value</small><strong>{face} × {weight} = {face * weight}</strong></p>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="mnumsys"
        conceptId="m-ns-place"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Face value of 7 in 4725?", options: ["7", "700"], answer: 0, explain: "The face value is simply the digit itself." },
          { kind: "choice", prompt: "Place value of 4 in 4725?", options: ["4000", "400", "4"], answer: 0, explain: "4 × 1000 = 4000." },
          { kind: "choice", prompt: "Decimal weights from the right are…", options: ["1, 10, 100, 1000", "1, 2, 4, 8"], answer: 0, explain: "Each position has a weight that is a power of the base." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Bit, nibble, byte */

export function BitsDemo() {
  const [bits, setBits] = useState([1, 0, 1, 1, 0, 0, 1, 0]);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const weights = [128, 64, 32, 16, 8, 4, 2, 1];
  const value = bits.reduce((s, b, i) => s + b * weights[i], 0);
  const toggle = (i: number) => { setBits(bits.map((b, k) => (k === i ? 1 - b : b))); setUsed(true); };

  return (
    <>
      <DemoFrame
        title="Bit, nibble and byte"
        caption="The byte 10110010 from F4. Tap a bit to flip it. The brackets show the two nibbles and the byte; the MSB and LSB are labelled with their weights."
        controls={
          <>
            <Readout>{`Byte: ${bits.join("")}\nValue: ${value}\nMSB = ${bits[0]} (weight 128)\nLSB = ${bits[7]} (weight 1)`}</Readout>
            <button type="button" className="button button-small ai-run" onClick={() => setBits([1, 0, 1, 1, 0, 0, 1, 0])}>Back to 10110010</button>
            <PredictHint spec={{ question: "In 10110010, what is the LSB?", options: ["1", "0"], answer: 1, explain: "The LSB is the rightmost bit: 0." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`${bits.map((b, i) => `${b} × 2^${7 - i}`).join(" + ")}\n= ${value}\nMSB: leftmost bit, weight 2^7 = 128 · LSB: rightmost bit, weight 2^0 = 1`)} highlights={[]} />}
      >
        <div className="m-byte">
          <div className="m-nibbles">
            {[0, 4].map((start) => (
              <div key={start} className="m-nibble">
                <Bits
                  bits={bits.slice(start, start + 4)}
                  weights={weights.slice(start, start + 4)}
                  tags={start === 0 ? ["MSB"] : [undefined, undefined, undefined, "LSB"]}
                  states={start === 0 ? ["on"] : [null, null, null, "on"]}
                  onToggle={(i) => toggle(start + i)}
                  label={`Nibble ${start === 0 ? 1 : 2}`}
                />
                <span className="m-bracket">nibble · {bits.slice(start, start + 4).join("")}</span>
              </div>
            ))}
          </div>
          <span className="m-bracket is-wide">byte · 8 bits · {bits.join("")}</span>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="mnumsys"
        conceptId="m-ns-bits"
        revealed={used}
        items={[
          { kind: "choice", prompt: "A byte is…", options: ["8 bits", "4 bits", "16 bits"], answer: 0, explain: "Byte: a group of 8 bits." },
          { kind: "choice", prompt: "Weight of the MSB of a byte?", options: ["128", "256", "1"], answer: 0, explain: "2^7 = 128." },
          { kind: "choice", prompt: "The smallest unit of data in a computer is the…", options: ["bit", "nibble", "byte"], answer: 0, explain: "Bit: a single binary digit, 0 or 1." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Largest value */

export function LargestDemo() {
  const [base, setBase] = useState(2);
  const [n, setN] = useState(4);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const patterns = base ** n;
  const largest = patterns - 1;
  const top = DIGITS[base - 1];

  return (
    <>
      <DemoFrame
        title="The largest value with n digits"
        caption="Choose a base and a number of digits. The largest value is b^n − 1, written with the largest symbol in every place."
        controls={
          <>
            <Slider label="Base b" value={base} min={2} max={16} onChange={(v) => { setBase(v); setUsed(true); }} />
            <Slider label="Digits n" value={n} min={1} max={6} onChange={(v) => { setN(v); setUsed(true); }} />
            <Chips label="Examples" options={[{ value: "2-4", label: "4 binary digits" }, { value: "10-3", label: "3 decimal digits" }]} value={`${base}-${n}`} onChange={(v) => { const [b, d] = v.split("-").map(Number); setBase(b); setN(d); setUsed(true); }} />
            <PredictHint spec={{ question: "Largest value with 3 decimal digits?", options: ["1000", "999", "99"], answer: 1, explain: "10^3 − 1 = 1000 − 1 = 999." }} guess={guess} onGuess={setGuess} revealed={base === 10 && n === 3} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`${base}^${n} = ${patterns} patterns (0 to ${largest})\nLargest = ${base}^${n} − 1 = ${patterns} − 1 = ${largest}\nWritten in base ${base}: ${top.repeat(n)}`)} highlights={[String(largest)]} />}
      >
        <Bits bits={top.repeat(n).split("")} weights={Array.from({ length: n }, (_, i) => base ** (n - 1 - i))} states={Array(n).fill("on" as BitState)} label="Largest symbol in every place" />
        <Big>
          {top.repeat(n)}
          <Sub base={base} /> = {sup(`${base}^${n}`)} − 1 = <strong>{largest}</strong>
        </Big>
        <p className="panel-note">{patterns} different patterns, from 0 up to {largest}.</p>
      </DemoFrame>
      <PracticeDock
        topicId="mnumsys"
        conceptId="m-ns-largest"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Largest value with 4 binary digits?", options: ["15", "16", "1111 (decimal)"], answer: 0, explain: "2^4 − 1 = 15, written 1111." },
          { kind: "choice", prompt: "How many patterns do n digits in base b give?", options: ["b^n", "b × n", "n^b"], answer: 0, explain: "With n digits in base b there are b^n different patterns." },
          { kind: "choice", prompt: "Largest 2-digit octal number in decimal?", options: ["63", "64", "77"], answer: 0, explain: "8^2 − 1 = 63, written 77 in octal." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Binary in full */

const BIN_PRESETS = ["1101", "10011", "111001", "101"];

export function BinaryFullDemo() {
  const [bits, setBits] = useState("1101");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const n = bits.length;
  const weights = bits.split("").map((_, i) => 2 ** (n - 1 - i));
  const value = bits.split("").reduce((s, b, i) => s + Number(b) * weights[i], 0);
  let running = 0;
  const sums = bits.split("").map((b, i) => (running += Number(b) * weights[i]));

  return (
    <>
      <DemoFrame
        title="Binary: weights and a running sum"
        caption="Tap bits to flip them. Each 1 adds its weight to the running sum. “Add 0 on the right” moves every bit one place left, so the value doubles."
        controls={
          <>
            <Chips label="Number" options={BIN_PRESETS.map((p) => ({ value: p, label: p }))} value={bits} onChange={(v) => { setBits(v); setUsed(true); }} />
            <div className="en-row">
              <button type="button" className="button button-primary ai-run" onClick={() => { setBits(bits.length < 10 ? `${bits}0` : bits); setUsed(true); }}>Add 0 on the right</button>
              <button type="button" className="button button-small ai-run" onClick={() => { setBits(bits.length > 1 ? bits.slice(0, -1) : bits); setUsed(true); }}>Remove the last bit</button>
            </div>
            <Readout>{`(${bits})₂ = ${value}`}</Readout>
            <PredictHint spec={{ question: "In binary, 101 = 5. What is 1010?", options: ["10", "6", "15"], answer: 0, explain: "Adding a 0 on the right doubles the value: 1010 = 10." }} guess={guess} onGuess={setGuess} revealed={bits === "1010"} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`${bits} = ${bits.split("").map((b, i) => `${b} × 2^${n - 1 - i}`).join(" + ")}\n= ${bits.split("").map((b, i) => Number(b) * weights[i]).join(" + ")} = ${value}`)} highlights={[`= ${value}`]} />}
      >
        <Bits bits={bits.split("").map(Number)} weights={weights} onToggle={(i) => { setBits(bits.split("").map((b, k) => (k === i ? String(1 - Number(b)) : b)).join("")); setUsed(true); }} label="Bits" />
        <div className="m-bits is-small" aria-label="Running sum">
          {sums.map((s, i) => (
            <span key={i} className="m-bit-col">
              <span className={bits[i] === "1" ? "m-run is-add" : "m-run"}>{s}</span>
            </span>
          ))}
        </div>
        <Big>
          ({bits})<Sub base={2} /> = <strong>{value}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mnumsys"
        conceptId="m-ns-binary"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Binary 10011 in decimal?", options: ["19", "35", "11"], answer: 0, explain: "16 + 0 + 0 + 2 + 1 = 19." },
          { kind: "choice", prompt: "Binary 1101 in decimal?", options: ["13", "11", "26"], answer: 0, explain: "8 + 4 + 0 + 1 = 13." },
          { kind: "choice", prompt: "Why is binary used in computers?", options: ["Hardware has exactly two stable states", "It uses fewer digits"], answer: 0, explain: "Two stable states map directly to the two symbols 0 and 1." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Same value in four systems (concepts 6, 8) */

function FourSystems({ conceptId, start, title, caption, predict, challenges }: { conceptId: string; start: number; title: string; caption: string; predict: PredictSpec; challenges: Challenge[] }) {
  const [num, setNum] = useState(start);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const rows = BASES.map((b) => ({ b, text: toBase(num, b) }));
  const longest = Math.max(...rows.map((r) => r.text.length));
  const names: Record<number, string> = { 2: "Binary", 8: "Octal", 10: "Decimal", 16: "Hexadecimal" };

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <NumberBox label="Decimal value" value={num} min={0} max={65535} onValue={(v) => { setNum(v); setUsed(true); }} />
            <Chips label="Try" options={[100, 25, 255, 1000].map((v) => ({ value: String(v), label: String(v) }))} value={String(num)} onChange={(v) => { setNum(Number(v)); setUsed(true); }} />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(rows.map((r) => `${names[r.b]}: ${r.text} → ${expand(r.text, r.b)}`).join("\n"))} highlights={[]} />}
      >
        <div className="m-systems">
          {rows.map((r) => (
            <div key={r.b} className="m-system">
              <span className="m-system-name">{names[r.b]}</span>
              <span className="m-system-value">({r.text})<Sub base={r.b} /></span>
              <span className="m-system-bar" aria-label={`${r.text.length} digits`}>
                <span style={{ width: `${(r.text.length / longest) * 100}%` }} />
              </span>
              <small>{r.text.length} {r.text.length === 1 ? "digit" : "digits"}</small>
            </div>
          ))}
        </div>
        <p className="panel-note">The larger the base, the fewer digits are needed.</p>
      </DemoFrame>
      <PracticeDock topicId="mnumsys" conceptId={conceptId} revealed={used} items={challenges} />
    </>
  );
}

export function ComponentsDemo() {
  return (
    <FourSystems
      conceptId="m-ns-components"
      start={25}
      title="One value, four representations"
      caption="Representation is the way one value is written in a given system. Decimal 25 is written differently in each base. Type another value."
      predict={{ question: "How is decimal 25 written in hexadecimal?", options: ["25", "19", "31"], answer: 1, explain: "Decimal 25 is 19 in hexadecimal (1 × 16 + 9)." }}
      challenges={[
        { kind: "choice", prompt: "Decimal 25 in binary is…", options: ["11001", "10101", "11010"], answer: 0, explain: "16 + 8 + 1 = 25." },
        { kind: "choice", prompt: "Decimal 25 in octal is…", options: ["31", "25", "21"], answer: 0, explain: "3 × 8 + 1 = 25." },
        { kind: "choice", prompt: "What is (25)₁₆ in decimal?", options: ["37", "21", "25"], answer: 0, explain: "2 × 16 + 5 = 37." },
      ]}
    />
  );
}

export function CompareDemo() {
  return (
    <FourSystems
      conceptId="m-ns-compare"
      start={100}
      title="Decimal 100 in four systems"
      caption="The same value in binary, octal, decimal and hexadecimal. The bars compare how many digits each needs. Type another value."
      predict={{ question: "How many binary digits does 100 need?", options: ["3", "7", "10"], answer: 1, explain: "100 = 1100100: 7 binary digits." }}
      challenges={[
        { kind: "choice", prompt: "Decimal 100 in octal?", options: ["144", "64", "1100100"], answer: 0, explain: "1 × 64 + 4 × 8 + 4 = 100." },
        { kind: "choice", prompt: "Decimal 100 in hexadecimal?", options: ["64", "100", "144"], answer: 0, explain: "6 × 16 + 4 = 100." },
        { kind: "choice", prompt: "Weight of the 3rd position from the right in hexadecimal?", options: ["256", "64", "100"], answer: 0, explain: "base^2 = 16^2 = 256." },
      ]}
    />
  );
}
