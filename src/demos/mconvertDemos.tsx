import { useState } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { Chips, PracticeDock, PredictHint, PromptPanel } from "./genaiPractice";
import { Big, Bits, DIGITS, NumberBox, StepButtons, StepTable, Sub, divisionRows, fromBase, pad, sup, toBase, useSteps } from "./mKit";

/* ----------------------------------------------------------------- 1. Octal: chmod */

const WHO = ["Owner", "Group", "Others"];

export function ChmodDemo() {
  const [digits, setDigits] = useState([7, 5, 5]);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const rwx = (d: number) => `${d & 4 ? "r" : "-"}${d & 2 ? "w" : "-"}${d & 1 ? "x" : "-"}`;
  const names = (d: number) => [d & 4 ? "read" : "", d & 2 ? "write" : "", d & 1 ? "execute" : ""].filter(Boolean).join(", ") || "nothing";

  return (
    <>
      <DemoFrame
        title="chmod 755: octal permissions"
        caption="Each octal digit is exactly 3 bits: read (4), write (2), execute (1). Tap the r, w, x boxes for owner, group and others."
        controls={
          <>
            <Chips label="Try" options={["755", "644", "700"].map((v) => ({ value: v, label: `chmod ${v}` }))} value={digits.join("")} onChange={(v) => { setDigits(v.split("").map(Number)); setUsed(true); }} />
            <Readout>{`chmod ${digits.join("")}\n${digits.map((d, i) => `${WHO[i]}: ${d} = ${pad(toBase(d, 2), 3)} (${rwx(d)})`).join("\n")}`}</Readout>
            <PredictHint spec={{ question: "In chmod 755, what does 7 give the owner?", options: ["read, write, execute", "read, execute"], answer: 0, explain: "7 = 111 = 4 + 2 + 1: read, write and execute.", context: "On Linux, chmod sets who may read (r), write (w) or execute (x) a file. Each octal digit is 3 bits: r = 4, w = 2, x = 1. In chmod 755 the digits are for owner, group and others." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={digits.map((d, i) => `${WHO[i]}: ${d} = ${pad(toBase(d, 2), 3)} → ${names(d)}`).join("\n") + `\nBinary ${digits.map((d) => pad(toBase(d, 2), 3)).join(" ")} = (${digits.join("")})₈`} highlights={[`(${digits.join("")})₈`]} />}
      >
        <div className="m-groups">
          {digits.map((d, i) => (
            <div key={i} className="m-group">
              <Bits
                bits={pad(toBase(d, 2), 3).split("").map(Number)}
                weights={["r 4", "w 2", "x 1"]}
                onToggle={(k) => {
                  setDigits(digits.map((v, j) => (j === i ? v ^ (4 >> k) : v)));
                  setUsed(true);
                }}
                label={`${WHO[i]} permissions`}
              />
              <span className="m-bracket">{WHO[i]} · {d} · {rwx(d)}</span>
            </div>
          ))}
        </div>
        <Big>
          chmod <strong>{digits.join("")}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-octal"
        revealed={used}
        items={[
          { kind: "choice", prompt: "One octal digit stands for exactly…", options: ["3 bits", "4 bits", "2 bits"], answer: 0, explain: "One octal digit stands for exactly 3 bits." },
          { kind: "choice", prompt: "Binary 110 101 in octal?", options: ["(65)₈", "(56)₈", "(53)₈"], answer: 0, explain: "110 = 6 and 101 = 5, so (65)₈." },
          { kind: "choice", prompt: "In chmod, the digit 5 = 101 gives…", options: ["read, execute", "write, execute"], answer: 0, explain: "5 = 101 = 4 + 1: r (4) and x (1), so read and execute.", context: "On Linux, chmod sets who may read (r), write (w) or execute (x) a file. Each octal digit is 3 bits: r = 4, w = 2, x = 1. In chmod 755 the digits are for owner, group and others." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 2. Hex: colour code and address */

export function ColourDemo() {
  const [hex, setHex] = useState("FF0000");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const clean = pad(hex.toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 6), 6);
  const parts = [clean.slice(0, 2), clean.slice(2, 4), clean.slice(4, 6)];
  const vals = parts.map((p) => fromBase(p, 16) ?? 0);
  const names = ["Red", "Green", "Blue"];

  return (
    <>
      <DemoFrame
        title="#FF0000: a colour in hexadecimal"
        caption="A web colour gives red, green and blue as two hex digits each. Edit the hex digits and the swatch changes. Each hex digit is exactly 4 bits."
        controls={
          <>
            <label className="field">
              <span className="field-label">Colour code</span>
              <input className="ai-textarea m-input" value={`#${hex}`} maxLength={7} onChange={(e) => { setHex(e.target.value.replace("#", "")); setUsed(true); }} />
            </label>
            <Chips label="Try" options={["FF0000", "00FF00", "0000FF", "FFFF00"].map((v) => ({ value: v, label: `#${v}` }))} value={clean} onChange={(v) => { setHex(v); setUsed(true); }} />
            <Readout>{`0x7FFF = ${(fromBase("7FFF", 16) ?? 0)} = 0111 1111 1111 1111`}</Readout>
            <PredictHint spec={{ question: "#FF0000: how much green is there?", options: ["None (00)", "Full (FF)"], answer: 0, explain: "The middle pair is green, and it is 00 = no green.", context: "Web colours are written #RRGGBB: two hex digits for red, then two for green, then two for blue. 00 means none of that colour and FF means full." }} guess={guess} onGuess={setGuess} revealed={used} />
          </>
        }
        footer={<PromptPanel label="Working" code={parts.map((p, i) => `${names[i]}: ${p} = ${DIGITS.indexOf(p[0])} × 16 + ${DIGITS.indexOf(p[1])} = ${vals[i]} = ${pad(toBase(vals[i], 2), 8).replace(/(.{4})/, "$1 ")}`).join("\n")} highlights={vals.map(String)} />}
      >
        <div className="m-colour">
          <span className="m-swatch" style={{ background: `rgb(${vals.join(",")})` }} role="img" aria-label={`Colour #${clean}`} />
          <div className="m-pair">
            {parts.map((p, i) => (
              <p key={i} className="m-card">
                <small>{names[i]}</small>
                <strong>{p} = {vals[i]}</strong>
              </p>
            ))}
          </div>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-hex"
        revealed={used}
        items={[
          { kind: "choice", prompt: "FF in decimal?", options: ["255", "256", "15"], answer: 0, explain: "FF = 15 × 16 + 15 = 255 (full red)." },
          { kind: "choice", prompt: "Why are memory addresses shown in hex?", options: ["One hex digit is exactly 4 bits, so long addresses become short", "Hex is easier to add"], answer: 0, explain: "Long addresses become short." },
          { kind: "choice", prompt: "#FF0000 is…", options: ["pure red", "pure green", "white"], answer: 0, explain: "FF 00 00: full red, no green, no blue.", context: "Web colours are written #RRGGBB: two hex digits for red, then two for green, then two for blue. 00 means none of that colour and FF means full." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Hex digits 8 to F */

export function HexBitsDemo() {
  const [d, setD] = useState(12);
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const bits = pad(toBase(d, 2), 4).split("").map(Number);
  return (
    <>
      <DemoFrame
        title="Each hex digit is exactly 4 bits"
        caption="Pick a hex digit to see its 4 bits, or tap the bits (weights 8, 4, 2, 1) to build a digit."
        controls={
          <>
            <Chips label="Hex digit" options={DIGITS.split("").map((c, i) => ({ value: String(i), label: c }))} value={String(d)} onChange={(v) => { setD(Number(v)); setUsed(true); }} />
            <Readout>{`${DIGITS[d]} = ${d} = ${bits.join("")}\n(9C)₁₆ = 1001 1100`}</Readout>
            <PredictHint spec={{ question: "What is hex D in 4 bits?", options: ["1101", "1011", "1110"], answer: 0, explain: "D (13) = 1101." }} guess={guess} onGuess={setGuess} revealed={d === 13} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${DIGITS[d]} = ${d} = ${bits.map((b, i) => `${b} × ${8 >> i}`).join(" + ")} → ${bits.join("")}`} highlights={[bits.join("")]} />}
      >
        <Bits bits={bits} weights={[8, 4, 2, 1]} onToggle={(i) => { setD(d ^ (8 >> i)); setUsed(true); }} label="4 bits" />
        <Big>
          {DIGITS[d]}
          <Sub base={16} /> = {d} = <strong>{bits.join("")}</strong>
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-hexbits"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Hex A in 4 bits?", options: ["1010", "1100", "0101"], answer: 0, explain: "A (10) = 1010." },
          { kind: "choice", prompt: "(9C)₁₆ in binary?", options: ["1001 1100", "1001 1010", "1100 1001"], answer: 0, explain: "9 = 1001 and C = 1100." },
          { kind: "choice", prompt: "F in 4 bits?", options: ["1111", "1110"], answer: 0, explain: "F (15) = 1111." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 4. Binary to decimal */

export function BinToDecDemo() {
  const [bits, setBits] = useState("101011");
  const n = bits.length;
  const steps = useSteps(n);
  const [guess, setGuess] = useState<number | null>(null);
  const products = bits.split("").map((b, i) => Number(b) * 2 ** (n - 1 - i));
  const shownSum = products.slice(0, steps.shown).reduce((a, b) => a + b, 0);
  const value = products.reduce((a, b) => a + b, 0);

  return (
    <>
      <DemoFrame
        title="Binary to decimal, one bit at a time"
        caption="Press Step to fill the weight table one bit at a time. Tap a bit to flip it."
        controls={
          <>
            <StepButtons steps={steps} />
            <Chips label="Number" options={["101011", "10011100", "111001"].map((v) => ({ value: v, label: v }))} value={bits} onChange={(v) => { setBits(v); steps.reset(); }} />
            <Readout>{`Running sum: ${shownSum}${steps.done ? `\n(${bits})₂ = (${value})₁₀` : ""}`}</Readout>
            <PredictHint spec={{ question: "What is binary 101011 in decimal?", options: ["43", "53", "45"], answer: 0, explain: "32 + 0 + 8 + 0 + 2 + 1 = 43." }} guess={guess} onGuess={setGuess} revealed={steps.done && bits === "101011"} />
          </>
        }
        footer={<PromptPanel label="Working" code={sup(`Sum = ${products.slice(0, Math.max(1, steps.shown)).join(" + ")}${steps.done ? ` = ${value}\nCheck in Python: int("${bits}", 2) gives ${value}` : " + …"}`)} highlights={steps.done ? [String(value)] : []} />}
      >
        <Bits bits={bits.split("").map(Number)} weights={bits.split("").map((_, i) => 2 ** (n - 1 - i))} states={bits.split("").map((_, i) => (i === steps.shown - 1 ? "on" : null))} onToggle={(i) => setBits(bits.split("").map((b, k) => (k === i ? String(1 - Number(b)) : b)).join(""))} label="Bits" />
        <StepTable
          label="Weight table"
          headers={["Bit", "Position", "Weight", "Bit × Weight"]}
          rows={bits.split("").map((b, i) => [b, String(n - 1 - i), sup(`2^${n - 1 - i} = ${2 ** (n - 1 - i)}`), String(products[i])])}
          shown={steps.shown}
          highlightCol={3}
        />
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-b2d"
        revealed={steps.shown > 0}
        items={[
          { kind: "choice", prompt: "Positions are counted from 0 at the…", options: ["rightmost bit", "leftmost bit"], answer: 0, explain: "Positions are counted from 0 at the rightmost bit." },
          { kind: "choice", prompt: "In binary, weight of position 5 (positions counted from 0 at the right)?", options: ["32", "16", "5"], answer: 0, explain: "2^5 = 32." },
          { kind: "choice", prompt: "What does int(“101011”, 2) give?", options: ["43", "101011"], answer: 0, explain: "Read as binary, 101011 = 32 + 8 + 2 + 1 = 43, so int(“101011”, 2) gives 43.", context: "In Python, int(text, base) turns a text of digits into a number, reading the digits in the given base." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Decimal to binary */

export function DecToBinDemo() {
  const [num, setNum] = useState(156);
  const rows = divisionRows(num, 2);
  const steps = useSteps(rows.length);
  const [guess, setGuess] = useState<number | null>(null);
  const bits = rows.map((r) => r.r).reverse().join("");

  return (
    <>
      <DemoFrame
        title="Decimal to binary by repeated division"
        caption="Press Step to divide by 2 one row at a time. When the quotient reaches 0, read the remainders from bottom to top. Type another number to try it."
        controls={
          <>
            <StepButtons steps={steps} />
            <NumberBox label="Decimal number" value={num} min={1} max={4095} onValue={(v) => { setNum(v); steps.reset(); }} />
            <Readout>{steps.done ? `Bottom to top: ${bits}\n(${num})₁₀ = (${bits})₂` : `Row ${steps.shown} of ${rows.length}`}</Readout>
            <PredictHint spec={{ question: "Which way do you read the remainders?", options: ["Bottom to top", "Top to bottom"], answer: 0, explain: "Each remainder is the next bit from the LSB (rightmost bit) upwards, so the last remainder is the leftmost bit.", context: "To change a decimal number to binary, divide it by 2 again and again, and write down each remainder (0 or 1)." }} guess={guess} onGuess={setGuess} revealed={steps.done} />
          </>
        }
        footer={<PromptPanel label="Working" code={steps.done ? `Reading bottom to top: ${bits}\nVerification: ${bits.split("").map((b, i) => `${b} × ${2 ** (bits.length - 1 - i)}`).join(" + ")} = ${num}\nIn Python, bin(${num}) gives '0b${bits}'` : rows.slice(0, steps.shown).map((r) => `${r.n} ÷ 2 = ${r.q} remainder ${r.r}`).join("\n") || "Press Step."} highlights={steps.done ? [bits] : []} />}
      >
        <div className="m-divide">
          <StepTable label="Division table" headers={["Division", "Quotient", "Remainder"]} rows={rows.map((r) => [`${r.n} ÷ 2`, String(r.q), String(r.r)])} shown={steps.shown} highlightCol={2} />
          <span className={steps.done ? "m-read is-on" : "m-read"} aria-hidden="true">
            ↑ read
          </span>
        </div>
        <Big state={steps.done ? "ok" : null}>
          ({num})<Sub base={10} /> = <strong>{steps.done ? bits : rows.slice(0, steps.shown).map((r) => r.r).reverse().join("") || "…"}</strong>
          <Sub base={2} />
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-d2b"
        revealed={steps.shown > 0}
        items={[
          { kind: "choice", prompt: "When do you stop dividing?", options: ["When the quotient is 0", "When the remainder is 0"], answer: 0, explain: "Keep dividing by 2 until the quotient is 0.", context: "To change a decimal number to binary, divide it by 2 again and again, and write down each remainder (0 or 1)." },
          { kind: "choice", prompt: "Decimal 156 in binary?", options: ["10011100", "00111001"], answer: 0, explain: "Read the remainders bottom to top (last remainder first).", context: "To change a decimal number to binary, divide it by 2 again and again, and write down each remainder (0 or 1)." },
          { kind: "choice", prompt: "The first remainder is the…", options: ["LSB", "MSB"], answer: 0, explain: "Each remainder is the next bit from the LSB (rightmost bit) upwards.", context: "To change a decimal number to binary, divide it by 2 again and again, and write down each remainder (0 or 1)." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 6. Octal and hex */

export function OctHexDemo() {
  const [base, setBase] = useState<8 | 16>(8);
  const [digits, setDigits] = useState<Record<number, string>>({ 8: "725", 16: "3B7" });
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const raw = digits[base].toUpperCase().replace(/[^0-9A-F]/g, "").slice(0, 4) || "0";
  const value = fromBase(raw, base);
  const width = base === 8 ? 3 : 4;
  const n = raw.length;
  const groups = raw.split("").map((ch) => (DIGITS.indexOf(ch) < base ? pad(toBase(DIGITS.indexOf(ch), 2), width) : "????"));
  const binary = value == null ? "" : toBase(value, 2);

  return (
    <>
      <DemoFrame
        title="Octal and hex to decimal and binary"
        caption="Each digit expands into its 3-bit (octal) or 4-bit (hex) group. The decimal working uses powers of 8 or 16. Edit the digits to try others."
        controls={
          <>
            <Segmented label="Number" value={String(base)} options={[{ value: "8", label: "(725)₈" }, { value: "16", label: "(3B7)₁₆" }]} onChange={(v) => { setBase(Number(v) as 8 | 16); setUsed(true); }} />
            <label className="field">
              <span className="field-label">Digits (base {base})</span>
              <input className="ai-textarea m-input" value={digits[base]} maxLength={4} onChange={(e) => { setDigits({ ...digits, [base]: e.target.value }); setUsed(true); }} />
            </label>
            <PredictHint spec={{ question: "(3B7)₁₆: what is B worth?", options: ["11 × 16 = 176", "11 × 256"], answer: 0, explain: "B = 11 sits in the 16^1 place: 11 × 16 = 176." }} guess={guess} onGuess={setGuess} revealed={base === 16} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={
              value == null
                ? `A digit is not allowed in base ${base}.`
                : sup(`Decimal = ${raw.split("").map((ch, i) => `${DIGITS.indexOf(ch)} × ${base}^${n - 1 - i}`).join(" + ")} = ${raw.split("").map((ch, i) => DIGITS.indexOf(ch) * base ** (n - 1 - i)).join(" + ")} = ${value}\nBinary = ${groups.join(" ")} = ${binary}`)
            }
            highlights={value == null ? [] : [`= ${value}`]}
          />
        }
      >
        <div className="m-expand">
          {raw.split("").map((ch, i) => (
            <div key={`${base}-${i}-${ch}`} className="m-expand-col">
              <span className={DIGITS.indexOf(ch) < base ? "m-bit is-one" : "m-bit is-bad"}>{ch}</span>
              <small className="m-weight">{sup(`${base}^${n - 1 - i}`)}</small>
              <span className="m-arrow" aria-hidden="true">↓</span>
              <Bits bits={groups[i].split("")} small states={groups[i].split("").map((_, k) => (i === 0 && base === 16 && groups[0].slice(0, k + 1).split("").every((c) => c === "0") ? "faint" : "new"))} label={`${width}-bit group of ${ch}`} />
            </div>
          ))}
        </div>
        <Big state={value == null ? "bad" : null}>
          ({raw})<Sub base={base} /> = {value == null ? "not allowed" : <><strong>{value}</strong><Sub base={10} /> = {binary}<Sub base={2} /></>}
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-octhex"
        revealed={used}
        items={[
          { kind: "choice", prompt: "(725)₈ in decimal?", options: ["469", "725", "485"], answer: 0, explain: "448 + 16 + 5 = 469." },
          { kind: "choice", prompt: "(3B7)₁₆ in decimal?", options: ["951", "937", "3117"], answer: 0, explain: "768 + 176 + 7 = 951." },
          { kind: "choice", prompt: "Why does each octal digit become 3 bits?", options: ["8 = 2^3", "8 = 3 × 2"], answer: 0, explain: "Each octal digit is replaced by its 3-bit group, because 8 = 2^3." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 7. Grouping, and octal ↔ hex through binary */

function groupBits(bits: string, size: number) {
  const padded = pad(bits, Math.ceil(bits.length / size) * size);
  const lead = padded.length - bits.length;
  const groups: { bits: string; start: number }[] = [];
  for (let i = 0; i < padded.length; i += size) groups.push({ bits: padded.slice(i, i + size), start: i });
  return { groups, lead };
}

export function GroupingDemo() {
  const [mode, setMode] = useState<"3" | "4" | "o2h">("3");
  const [bits, setBits] = useState("1101011010");
  const [oct, setOct] = useState("1750");
  const [guess, setGuess] = useState<number | null>(null);
  const [used, setUsed] = useState(false);
  const clean = bits.replace(/[^01]/g, "").slice(0, 16) || "0";
  const cleanOct = oct.replace(/[^0-7]/g, "").slice(0, 5) || "0";
  const size = mode === "4" ? 4 : 3;
  const source = mode === "o2h" ? cleanOct.split("").map((d) => pad(toBase(Number(d), 2), 3)).join("") : clean;
  const { groups, lead } = groupBits(source, size);
  const hexOfOct = groupBits(source, 4);
  const value = fromBase(source, 2) ?? 0;

  return (
    <>
      <DemoFrame
        title="Group the bits"
        caption="Group bits from the right: threes for octal, fours for hex. Leading zeros (lighter) fill the last group. The third view converts octal to hex through binary."
        controls={
          <>
            <Segmented label="View" value={mode} options={[{ value: "3", label: "Groups of 3 → octal" }, { value: "4", label: "Groups of 4 → hex" }, { value: "o2h", label: "Octal → hex (A8)" }]} onChange={(v) => { setMode(v); setUsed(true); }} />
            {mode === "o2h" ? (
              <label className="field">
                <span className="field-label">Octal number</span>
                <input className="ai-textarea m-input" value={oct} maxLength={5} onChange={(e) => { setOct(e.target.value); setUsed(true); }} />
              </label>
            ) : (
              <label className="field">
                <span className="field-label">Binary number</span>
                <input className="ai-textarea m-input" value={bits} maxLength={16} onChange={(e) => { setBits(e.target.value); setUsed(true); }} />
              </label>
            )}
            <Readout>{`Decimal check: ${value}`}</Readout>
            <PredictHint spec={{ question: "Binary 1101011010 is split into groups of 4 from the right for hex. How many zeros must be added on the left?", options: ["2", "1", "0"], answer: 0, explain: "10 bits → 12 bits: 0011 0101 1010." }} guess={guess} onGuess={setGuess} revealed={mode === "4"} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={
              mode === "o2h"
                ? `(${cleanOct})₈ → ${cleanOct.split("").map((d) => `${d} → ${pad(toBase(Number(d), 2), 3)}`).join(", ")}\n= ${groupBits(source, 3).groups.map((g) => g.bits).join(" ")}\nRegroup in fours: ${hexOfOct.groups.map((g) => g.bits).join(" ")} → ${hexOfOct.groups.map((g) => toBase(fromBase(g.bits, 2) ?? 0, 16)).join(", ")}\n(${cleanOct})₈ = (${toBase(value, 16)})₁₆ = ${value}`
                : `${groups.map((g) => g.bits).join(" ")} → ${groups.map((g) => toBase(fromBase(g.bits, 2) ?? 0, size === 3 ? 8 : 16)).join("")}\n(${clean})₂ = (${toBase(value, size === 3 ? 8 : 16)})${size === 3 ? "₈" : "₁₆"} = ${value}`
            }
            highlights={[]}
          />
        }
      >
        {mode === "o2h" ? (
          <div className="m-expand">
            {cleanOct.split("").map((d, i) => (
              <div key={`o-${i}-${d}`} className="m-expand-col">
                <span className="m-bit is-one">{d}</span>
                <span className="m-arrow" aria-hidden="true">↓</span>
                <Bits bits={pad(toBase(Number(d), 2), 3).split("")} small states={["new", "new", "new"]} label={`3 bits of ${d}`} />
              </div>
            ))}
          </div>
        ) : null}
        <div className="m-expand">
          {(mode === "o2h" ? hexOfOct : { groups, lead }).groups.map((g, i) => {
            const leadHere = mode === "o2h" ? hexOfOct.lead : lead;
            const sz = mode === "o2h" ? 4 : size;
            const digit = toBase(fromBase(g.bits, 2) ?? 0, sz === 3 ? 8 : 16);
            return (
              <div key={`${mode}-${i}-${g.bits}`} className="m-expand-col">
                <Bits bits={g.bits.split("")} small states={g.bits.split("").map((_, k) => (g.start + k < leadHere ? "faint" : null))} label={`Group ${i + 1}`} />
                <span className="m-arrow" aria-hidden="true">↓</span>
                <span className="m-bit is-one">{digit}</span>
              </div>
            );
          })}
        </div>
        <Big>
          {mode === "o2h" ? (
            <>({cleanOct})<Sub base={8} /> = <strong>({toBase(value, 16)})</strong><Sub base={16} /></>
          ) : (
            <>({clean})<Sub base={2} /> = <strong>({toBase(value, size === 3 ? 8 : 16)})</strong><Sub base={size === 3 ? 8 : 16} /> = {value}</>
          )}
        </Big>
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-group"
        revealed={used}
        items={[
          { kind: "choice", prompt: "Binary 1101011010 in octal?", options: ["1532", "35A", "6532"], answer: 0, explain: "Groups of 3: 001 101 011 010 = 1, 5, 3, 2." },
          { kind: "choice", prompt: "(1750)₈ in hexadecimal?", options: ["3E8", "3F8", "1750"], answer: 0, explain: "001 111 101 000 → 0011 1110 1000 → 3, E, 8." },
          { kind: "choice", prompt: "A 32-bit value needs up to how many hex digits?", options: ["8", "11", "32"], answer: 0, explain: "Up to 11 octal digits but only 8 hex digits." },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 8. Fractions */

function fractionRows(frac: number) {
  const rows: { f: number; r: number; bit: number }[] = [];
  let f = frac;
  for (let i = 0; i < 8 && f > 0; i++) {
    const r = f * 2;
    const bit = Math.floor(r);
    rows.push({ f, r, bit });
    f = r - bit;
  }
  return rows;
}
const fmt = (x: number) => (Number.isInteger(x) ? x.toFixed(1) : String(Number(x.toFixed(6))));

export function FractionDemo() {
  const [mode, setMode] = useState<"d2b" | "b2d">("d2b");
  const [num, setNum] = useState("13.375");
  const [bits, setBits] = useState("10110.101");
  const [guess, setGuess] = useState<number | null>(null);
  const parsed = Math.max(0, Number(num) || 0);
  const int = Math.floor(parsed);
  const frac = Number((parsed - int).toFixed(6));
  const div = divisionRows(int, 2);
  const mul = fractionRows(frac);
  const steps = useSteps(div.length + mul.length);
  const shownDiv = Math.min(steps.shown, div.length);
  const shownMul = Math.max(0, steps.shown - div.length);
  const intBits = div.map((r) => r.r).reverse().join("");
  const fracBits = mul.map((r) => r.bit).join("");

  const [ip, fp = ""] = bits.replace(/[^01.]/g, "").split(".");
  const allBits = [...ip.split(""), ".", ...fp.split("")];
  const weights = [...ip.split("").map((_, i) => 2 ** (ip.length - 1 - i)), ".", ...fp.split("").map((_, i) => 2 ** -(i + 1))];
  const intVal = ip.split("").reduce((s, b, i) => s + Number(b) * 2 ** (ip.length - 1 - i), 0);
  const fracVal = fp.split("").reduce((s, b, i) => s + Number(b) * 2 ** -(i + 1), 0);

  return (
    <>
      <DemoFrame
        title="Binary fractions"
        caption="13.375: the integer part by division, the fraction part by multiplication, joined at the binary point. Switch to see 10110.101 with weights 16 to 0.125."
        controls={
          <>
            <Segmented label="Direction" value={mode} options={[{ value: "d2b", label: "13.375 → binary" }, { value: "b2d", label: "10110.101 → decimal" }]} onChange={setMode} />
            {mode === "d2b" ? (
              <>
                <StepButtons steps={steps} />
                <Chips label="Number" options={["13.375", "6.25", "2.5"].map((v) => ({ value: v, label: v }))} value={num} onChange={(v) => { setNum(v); steps.reset(); }} />
              </>
            ) : (
              <Chips label="Number" options={["10110.101", "1101.011"].map((v) => ({ value: v, label: v }))} value={bits} onChange={setBits} />
            )}
            <PredictHint spec={{ question: "0.375 × 2 = 0.75. What is the first bit after the point?", options: ["0", "1"], answer: 0, explain: "The whole-number part of 0.75 is 0, so the first bit is 0.", context: "To change the fraction 0.375 to binary, multiply by 2 again and again. The whole-number part (0 or 1) of each result is the next bit after the point." }} guess={guess} onGuess={setGuess} revealed={shownMul > 0} />
          </>
        }
        footer={
          <PromptPanel
            label="Working"
            code={
              mode === "d2b"
                ? `Integer part ${int}: bottom to top ${shownDiv === div.length ? intBits : "…"}\nFraction part ${frac}: top to bottom .${mul.slice(0, shownMul).map((r) => r.bit).join("")}${steps.done ? `\n(${num})₁₀ = (${intBits}.${fracBits})₂` : ""}`
                : `Integer part = ${ip.split("").map((b, i) => Number(b) * 2 ** (ip.length - 1 - i)).filter(Boolean).join(" + ") || 0} = ${intVal}\nFraction part = ${fp.split("").map((b, i) => Number(b) * 2 ** -(i + 1)).filter(Boolean).join(" + ") || 0} = ${fracVal}\n(${bits})₂ = (${intVal + fracVal})₁₀`
            }
            highlights={[]}
          />
        }
      >
        {mode === "d2b" ? (
          <>
            <div className="m-split">
              <div>
                <p className="field-label">Integer part {int}</p>
                <StepTable label="Division" headers={["Division", "Quotient", "Remainder"]} rows={div.map((r) => [`${r.n} ÷ 2`, String(r.q), String(r.r)])} shown={shownDiv} highlightCol={2} />
              </div>
              <div>
                <p className="field-label">Fraction part {frac}</p>
                <StepTable label="Multiplication" headers={["Multiplication", "Result", "Bit"]} rows={mul.map((r) => [`${fmt(r.f)} × 2`, fmt(r.r), String(r.bit)])} shown={shownMul} highlightCol={2} />
              </div>
            </div>
            <Big state={steps.done ? "ok" : null}>
              ({num})<Sub base={10} /> = <strong>{shownDiv === div.length ? intBits : "…"}.{mul.slice(0, shownMul).map((r) => r.bit).join("")}</strong>
              <Sub base={2} />
            </Big>
          </>
        ) : (
          <>
            <Bits bits={allBits} weights={weights} small label="Bits with weights" onToggle={(i) => { const next = allBits.map((b, k) => (k === i && b !== "." ? String(1 - Number(b)) : b)).join(""); setBits(next); }} />
            <Big>
              ({bits})<Sub base={2} /> = {intVal} + {fracVal} = <strong>{intVal + fracVal}</strong>
            </Big>
          </>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="mconvert"
        conceptId="m-cv-frac"
        revealed={steps.shown > 0 || mode === "b2d"}
        items={[
          { kind: "choice", prompt: "(13.375)₁₀ in binary?", options: ["1101.011", "1101.101", "1011.011"], answer: 0, explain: "13 = 1101 and 0.375 = .011." },
          { kind: "choice", prompt: "(10110.101)₂ in decimal?", options: ["22.625", "22.5", "21.625"], answer: 0, explain: "22 + 0.625 = 22.625." },
          { kind: "choice", prompt: "Fraction bits are read…", options: ["top to bottom", "bottom to top"], answer: 0, explain: "The whole-number parts are read top to bottom (first result first).", context: "To change a decimal fraction to binary, multiply it by 2 again and again and write down the whole-number part (0 or 1) each time." },
        ]}
      />
    </>
  );
}
