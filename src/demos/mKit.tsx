import { useState, type ReactNode } from "react";

/* ------------------------------------------------------------------------------------------------
 * Shared parts for the Mathematics for Computer Science demos. All maths is done here in TypeScript.
 * Bits are clickable boxes with their weight underneath; step tables fill in one row per "Step".
 * Green (--good) is used only for correct, red (--bad) only for wrong or overflow.
 * ---------------------------------------------------------------------------------------------- */

export const DIGITS = "0123456789ABCDEF";

/** Value of a digit string in base b, or null if a digit is not allowed in that base. */
export function fromBase(text: string, base: number): number | null {
  if (!text) return null;
  let value = 0;
  for (const ch of text.toUpperCase()) {
    const d = DIGITS.indexOf(ch);
    if (d < 0 || d >= base) return null;
    value = value * base + d;
  }
  return value;
}

export function toBase(value: number, base: number): string {
  if (value === 0) return "0";
  let out = "";
  let n = Math.floor(Math.abs(value));
  while (n > 0) {
    out = DIGITS[n % base] + out;
    n = Math.floor(n / base);
  }
  return out;
}

export const pad = (text: string, width: number) => text.padStart(width, "0");

/** Bits of a value, MSB first, in a fixed width. */
export const bitsOf = (value: number, width: number) => pad(toBase(value, 2), width).slice(-width).split("").map(Number);
export const valueOf = (bits: number[]) => bits.reduce((sum, bit) => sum * 2 + bit, 0);
export const spaced = (bits: number[] | string, every = 4) => {
  const s = typeof bits === "string" ? bits : bits.join("");
  const out: string[] = [];
  for (let i = s.length; i > 0; i -= every) out.unshift(s.slice(Math.max(0, i - every), i));
  return out.join(" ");
};

/** Repeated division by `base`: one row per division. */
export function divisionRows(n: number, base: number) {
  const rows: { n: number; q: number; r: number }[] = [];
  let x = n;
  do {
    rows.push({ n: x, q: Math.floor(x / base), r: x % base });
    x = Math.floor(x / base);
  } while (x > 0);
  return rows;
}

/** Shows ^ powers as superscripts, for demo panels only (the question bank keeps 2^5 as written). */
const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻", n: "ⁿ", k: "ᵏ" };
export const sup = (text: string) => text.replace(/\^\(?([−\-]?[0-9nk]+)\)?/g, (_, p: string) => p.split("").map((c) => SUP[c] ?? c).join(""));

/* ------------------------------------------------------------------------ bit boxes */

export type BitState = "on" | "ok" | "bad" | "new" | "faint" | "flip" | null;

export function Bits({
  bits,
  weights,
  onToggle,
  states = [],
  label,
  tags = [],
  small = false,
}: {
  bits: (number | string)[];
  weights?: (number | string)[];
  onToggle?: (index: number) => void;
  states?: BitState[];
  label?: string;
  tags?: (string | undefined)[];
  small?: boolean;
}) {
  return (
    <div className={small ? "m-bits is-small" : "m-bits"} role="group" aria-label={label ?? "Bits"}>
      {bits.map((bit, index) => {
        const state = states[index];
        const on = bit === 1 || bit === "1";
        const cls = ["m-bit", on ? "is-one" : "", state ? `is-${state}` : "", bit === "." ? "is-point" : ""].filter(Boolean).join(" ");
        const box = onToggle && bit !== "." ? (
          <button type="button" className={cls} aria-pressed={on} aria-label={`Bit ${index + 1}: ${bit}${weights ? `, weight ${weights[index]}` : ""}`} onClick={() => onToggle(index)}>
            {bit}
          </button>
        ) : (
          <span className={cls}>{bit}</span>
        );
        return (
          <span key={index} className="m-bit-col">
            {tags[index] ? <small className="m-bit-tag">{tags[index]}</small> : null}
            {box}
            {weights ? <small className="m-weight">{weights[index]}</small> : null}
          </span>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------------ step tables */

/** Rows shown in a step table. It starts (and restarts) with the first row visible, so the stage is never empty. */
export function useSteps(total: number, start = 1) {
  const [shown, setShown] = useState(start);
  const n = Math.min(shown, total);
  return {
    shown: n,
    done: n >= total,
    step: () => setShown((value) => Math.min(total, value + 1)),
    all: () => setShown(total),
    reset: () => setShown(start),
    set: setShown,
  };
}

/** A table that shows its first `shown` rows; the newest row is highlighted. */
export function StepTable({ headers, rows, shown, label, highlightCol }: { headers: string[]; rows: ReactNode[][]; shown: number; label: string; highlightCol?: number }) {
  return (
    <div className="m-table-wrap" role="region" aria-label={label} tabIndex={0}>
      <table className="m-table">
        <thead>
          <tr>
            {headers.map((header, index) => (
              <th key={index} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className={index < shown ? (index === shown - 1 ? "is-new" : undefined) : "is-hidden"} aria-hidden={index >= shown}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className={cellIndex === highlightCol ? "is-key" : undefined}>
                  {index < shown ? cell : " "}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Step / Show all / Reset buttons for a step table. Never disabled: Step at the end simply starts again. */
export function StepButtons({ steps, label = "Step ▶" }: { steps: ReturnType<typeof useSteps>; label?: string }) {
  return (
    <div className="en-row">
      <button type="button" className="button button-primary ai-run" onClick={() => (steps.done ? steps.reset() : steps.step())}>
        {steps.done ? "↻ Start again" : label}
      </button>
      <button type="button" className="button button-small ai-run" onClick={steps.all}>
        Show all
      </button>
    </div>
  );
}

/** A small number box. Keeps whatever the student types; `onValue` gets a whole number or null. */
export function NumberBox({ label, value, onValue, min = 0, max = 100000, width = "7rem" }: { label: string; value: number; onValue: (value: number) => void; min?: number; max?: number; width?: string }) {
  const [text, setText] = useState(String(value));
  const [last, setLast] = useState(value);
  if (value !== last) {
    setLast(value);
    setText(String(value));
  }
  const n = Number(text);
  const bad = text.trim() === "" || !Number.isInteger(n) || n < min || n > max;
  return (
    <label className="field m-numbox">
      <span className="field-label">{label}</span>
      <input
        className={bad ? "ai-textarea m-input is-bad" : "ai-textarea m-input"}
        style={{ width }}
        inputMode="numeric"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          const v = Number(event.target.value);
          if (event.target.value.trim() !== "" && Number.isInteger(v) && v >= min && v <= max) {
            setLast(v);
            onValue(v);
          }
        }}
      />
      {bad ? <small className="m-hint">Whole number from {min} to {max}</small> : null}
    </label>
  );
}

export function Big({ children, state }: { children: ReactNode; state?: "ok" | "bad" | null }) {
  return <p className={state ? `m-big is-${state}` : "m-big"}>{children}</p>;
}

export function Sub({ base }: { base: number | string }) {
  return <sub className="m-sub">{base}</sub>;
}
