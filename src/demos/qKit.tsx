import "../styles/qa.css";
import { useEffect, useState, type ReactNode } from "react";
import { reducedMotion } from "./genaiPractice";

/* ------------------------------------------------------------------------------------------------
 * Shared parts for the Quantitative Aptitude demos. All maths is done here in TypeScript
 * (BigInt where numbers get large). Colours follow the upgraded meanings: teal = main, green = correct,
 * red = wrong, amber = current step / look here, blue/purple = the second item when comparing.
 * ---------------------------------------------------------------------------------------------- */

/* ----------------------------------------------------------------- maths */

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** 39 → ³⁹ */
export const supN = (n: number | string) =>
  String(n)
    .split("")
    .map((c) => (c >= "0" && c <= "9" ? SUP[Number(c)] : c))
    .join("");
/** pw(7, 39) → 7³⁹ */
export const pw = (base: number | string, exp: number | string) => `${base}${supN(exp)}`;

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
export const gcdAll = (list: number[]) => list.reduce((g, x) => gcd(g, x));
export const lcmAll = (list: number[]) => list.reduce((l, x) => lcm(l, x));

/** Prime factors with powers, smallest prime first: 1260 → [[2,2],[3,2],[5,1],[7,1]]. */
export function factorise(n: number): [number, number][] {
  const out: [number, number][] = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    let e = 0;
    while (x % p === 0) {
      x /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (x > 1) out.push([x, 1]);
  return out;
}

/** 1260 → "2² × 3² × 5 × 7" (the question-bank style). */
export const factorStr = (n: number) =>
  n < 2 ? String(n) : factorise(n).map(([p, e]) => (e > 1 ? pw(p, e) : String(p))).join(" × ");

/** Powers written out: [[2,3],[3,1]] → "2³ × 3" */
export const powersStr = (list: [number, number][]) =>
  list.filter(([, e]) => e > 0).map(([p, e]) => (e > 1 ? pw(p, e) : String(p))).join(" × ") || "1";

export function divisors(n: number) {
  const small: number[] = [];
  const large: number[] = [];
  for (let d = 1; d * d <= n; d++) {
    if (n % d === 0) {
      small.push(d);
      if (d * d !== n) large.unshift(n / d);
    }
  }
  return [...small, ...large];
}

export const isPrime = (n: number) => n > 1 && divisors(n).length === 2;

/** base^exp mod m, exact for any size (BigInt). */
export function modPow(base: number, exp: number, m: number) {
  let result = 1n;
  let b = BigInt(base) % BigInt(m);
  let e = BigInt(exp);
  const M = BigInt(m);
  while (e > 0n) {
    if (e & 1n) result = (result * b) % M;
    b = (b * b) % M;
    e >>= 1n;
  }
  return Number(result);
}

/** The repeating cycle of base^1, base^2, … mod m (stops when a value repeats). */
export function powerCycle(base: number, m: number) {
  const seen: number[] = [];
  let v = base % m;
  while (!seen.includes(v)) {
    seen.push(v);
    v = (v * base) % m;
  }
  const start = seen.indexOf(v);
  return { values: seen, start, length: seen.length - start };
}

/** Units-digit cycle of a base digit: 7 → [7, 9, 3, 1]. */
export const unitCycle = (digit: number) => powerCycle(digit, 10).values.slice(powerCycle(digit, 10).start);

/** 139314069504 → "139,314,069,504" */
export const fmt = (n: number | bigint) => n.toLocaleString("en-US");

/** A friendly check for a whole number typed into TryOwn. */
export function wholeCheck(min: number, max: number, what = "a whole number") {
  return (text: string) => {
    const t = text.replace(/,/g, "").trim();
    if (t === "") return `Type ${what}.`;
    if (!/^\d+$/.test(t)) return `Use digits only, like ${min + 1}.`;
    const n = Number(t);
    if (n < min || n > max) return `Use ${what} from ${fmt(min)} to ${fmt(max)}.`;
    return null;
  };
}
export const toInt = (text: string) => Number(text.replace(/,/g, "").trim());

/* ----------------------------------------------------------------- step list */

/** Worked steps up to the current one; the current step is amber. */
export function QSteps({ items, at, label = "Working so far" }: { items: ReactNode[]; at: number; label?: string }) {
  return (
    <ol className="qa-steps" aria-label={label}>
      {items.slice(0, at + 1).map((item, index) => (
        <li key={index} className={index === at ? "is-now" : undefined}>
          <span aria-hidden="true">{index + 1}</span>
          <div>{item}</div>
        </li>
      ))}
    </ol>
  );
}

/** A big result line: green when it is the answer. */
export function QResult({ children, state = "ok", proof }: { children: ReactNode; state?: "ok" | "bad" | "wait"; proof?: string }) {
  return (
    <p className={`qa-result is-${state}`} data-proof={proof} aria-live="polite">
      {children}
    </p>
  );
}

/* ----------------------------------------------------------------- clock */

/**
 * Positions around a circle (a cycle, or the remainders 0 … m − 1). `active` is amber with the hand pointing at it,
 * `visited` positions are teal, `good` is green. The hand turns with a short transition.
 */
export function QClock({
  labels,
  active,
  visited = [],
  good,
  label,
  centre,
  size = 220,
  proof,
  angle: angleIn,
  tone = "main",
}: {
  labels: (string | number)[];
  active: number | null;
  visited?: number[];
  good?: number | null;
  label: string;
  centre?: ReactNode;
  size?: number;
  proof?: string;
  /** Hand angle in degrees, to keep turning clockwise past 360. Defaults to the active position. */
  angle?: number;
  /** "alt" colours the visited positions blue, for the second of two clocks. */
  tone?: "main" | "alt";
}) {
  const n = labels.length;
  const R = n > 8 ? 76 : 70;
  const r = n > 8 ? 17 : 20;
  const at = (i: number) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return { x: 110 + R * Math.cos(a), y: 110 + R * Math.sin(a) };
  };
  const angle = angleIn ?? (active == null ? 0 : (active / n) * 360);
  return (
    <figure className={tone === "alt" ? "qa-clock is-alt" : "qa-clock"} style={{ maxWidth: size }} data-proof={proof}>
      <svg viewBox="0 0 220 220" role="img" aria-label={label}>
        <circle cx={110} cy={110} r={R + r + 8} className="qa-clock-face" />
        {active != null ? (
          <g className="qa-hand" style={{ transform: `rotate(${angle}deg)` }}>
            <line x1={110} y1={110} x2={110} y2={110 - R + r + 2} />
          </g>
        ) : null}
        <circle cx={110} cy={110} r={6} className="qa-clock-pin" />
        {labels.map((text, i) => {
          const p = at(i);
          const cls = i === good ? "is-good" : i === active ? "is-now" : visited.includes(i) ? "is-done" : "";
          return (
            <g key={i} className={`qa-clock-pos ${cls}`}>
              <circle cx={p.x} cy={p.y} r={r} />
              <text x={p.x} y={p.y + 5.5} textAnchor="middle">
                {text}
              </text>
            </g>
          );
        })}
      </svg>
      {centre ? <figcaption className="qa-clock-cap">{centre}</figcaption> : null}
    </figure>
  );
}

/* ----------------------------------------------------------------- number line (HTML, so text stays readable at any width) */

export type LineMark = { value: number; label?: string; tone?: "main" | "alt" | "alt2" | "look" | "ok" | "bad" | "faint"; above?: boolean };

/** A number line from `min` to `max` with dots. Labels are HTML, so they keep their size on a phone. */
export function QLine({
  min,
  max,
  marks,
  ends = true,
  label,
  span,
  proof,
}: {
  min: number;
  max: number;
  marks: LineMark[];
  ends?: boolean;
  label: string;
  /** A highlighted stretch between two values (for example the gap between two multiples). */
  span?: { from: number; to: number; text: string };
  proof?: string;
}) {
  const pos = (v: number) => `${((v - min) / (max - min || 1)) * 100}%`;
  return (
    <div className="qa-line" role="img" aria-label={label} data-proof={proof}>
      <div className="qa-line-track" />
      {span ? (
        <div className="qa-line-span" style={{ left: pos(span.from), width: `calc(${pos(span.to)} - ${pos(span.from)})` }}>
          <span>{span.text}</span>
        </div>
      ) : null}
      {marks.map((m, i) => (
        <span key={`${m.value}-${i}`} className={`qa-line-dot is-${m.tone ?? "main"}`} style={{ left: pos(m.value) }}>
          {m.label ? <small className={m.above ? "is-above" : undefined}>{m.label}</small> : null}
        </span>
      ))}
      {ends ? (
        <>
          <small className="qa-line-end is-min">{fmt(min)}</small>
          <small className="qa-line-end is-max">{fmt(max)}</small>
        </>
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- chips */

/** A row of number chips (factors, multiples, digits). */
export function QChips({ items, label }: { items: { text: ReactNode; tone?: string; key?: string | number; proof?: string }[]; label: string }) {
  return (
    <div className="qa-chips" role="list" aria-label={label}>
      {items.map((item, i) => (
        <span key={item.key ?? i} role="listitem" className={`qa-chip${item.tone ? ` is-${item.tone}` : ""}`} data-proof={item.proof} style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}>
          {item.text}
        </span>
      ))}
    </div>
  );
}

/**
 * The one idea that links every concept in a topic, plus what this concept does with it. Shown at the top of
 * each demo in the topic, so the demos read as one story instead of separate tricks.
 * Example: idea="the nth multiple of 9 is n groups of 9", children="Here we compare two group counts."
 */
export function QIdea({ idea, children }: { idea: ReactNode; children?: ReactNode }) {
  return (
    <p className="qm-idea" data-proof="idea">
      <b>Same idea in every question here:</b> {idea}. {children ? <span>{children}</span> : null}
    </p>
  );
}

/** Toolbar row at the top of a stage (Replay etc.). */
export function QBar({ children }: { children: ReactNode }) {
  return <div className="qa-bar">{children}</div>;
}

/* ----------------------------------------------------------------- hop animation */

/**
 * Moves from 0 up to `target` one position at a time (every `every` ms), restarting when `run` changes.
 * Returns null while `target` is null. With reduced motion it jumps straight to the target.
 */
export function useHop(target: number | null, run: string | number, every = 320) {
  const [pos, setPos] = useState<number | null>(target);
  useEffect(() => {
    if (target == null) {
      setPos(null);
      return;
    }
    if (reducedMotion()) {
      setPos(target);
      return;
    }
    setPos(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setPos(Math.min(i, target));
      if (i >= target) window.clearInterval(id);
    }, every);
    return () => window.clearInterval(id);
  }, [target, run, every]);
  return pos;
}

/** Digit buttons 0–9 (or any list) that look like the Try-your-own chips. */
export function DigitPicker({ label, value, options, onPick }: { label: string; value: number; options: number[]; onPick: (n: number) => void }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="try-chips" role="group" aria-label={label}>
        {options.map((n) => (
          <button key={n} type="button" className={n === value ? "try-chip is-on" : "try-chip"} aria-pressed={n === value} onClick={() => onPick(n)}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
