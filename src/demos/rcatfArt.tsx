/**
 * Illustrations for the Prompt Engineering with RCATF demos. Same style as genaiArt.tsx:
 * inline SVG, coloured by theme tokens through the .art-* classes.
 */

import { Art, Arrow, ArrowHeads, Robot } from "./genaiArt";

/* ------------------------------------------------- 1. attempts needed */

export function AttemptsArt({ vague, focused }: { vague: number; focused: number }) {
  const stack = (x: number, title: string, count: number, good: boolean) => (
    <g transform={`translate(${x} 8)`}>
      <rect width={146} height={104} rx={10} className={good && count ? "art-soft-line" : "art-panel"} />
      <text x={12} y={20} className="art-text art-small">
        {title}
      </text>
      {Array.from({ length: Math.min(count, 4) }, (_, index) => (
        <g key={index} className="art-pop">
          <rect x={12} y={30 + index * 16} width={good ? 120 : 70 + (index % 2) * 40} height={11} rx={5} className={good ? "art-accent" : "art-muted"} />
        </g>
      ))}
      <text x={134} y={96} textAnchor="end" className="art-text">
        {count} {count === 1 ? "attempt" : "attempts"}
      </text>
    </g>
  );
  return (
    <Art label={`Attempts needed: vague prompt ${vague}, focused prompt ${focused}.`} viewBox="0 0 320 120">
      {stack(8, "Vague prompt", vague, false)}
      {stack(166, "Focused prompt", focused, true)}
    </Art>
  );
}

/* ---------------------------------------------------- 2. RCATF slots */

const LETTERS = ["R", "C", "A", "T", "F"];
const WORDS = ["Role", "Context", "Task", "Tone", "Format"];

export function SlotsArt({ filled }: { filled: boolean[] }) {
  return (
    <Art label={`RCATF slots filled: ${filled.filter(Boolean).length} of 5.`} viewBox="0 0 320 110">
      <line x1={36} y1={44} x2={284} y2={44} className="art-line" />
      {LETTERS.map((letter, index) => {
        const cx = 36 + index * 62;
        const on = filled[index];
        return (
          <g key={letter}>
            <circle cx={cx} cy={44} r={22} className={on ? "art-accent" : "art-panel"} />
            <text x={cx} y={50} textAnchor="middle" className={on ? "art-text art-on-accent-text" : "art-text art-dim"} style={{ fontSize: 18 }}>
              {letter}
            </text>
            <text x={cx} y={90} textAnchor="middle" className="art-text art-small">
              {WORDS[index]}
            </text>
          </g>
        );
      })}
    </Art>
  );
}

/* ------------------------------------------------------- 3. focus target */

export function TargetArt({ level }: { level: number }) {
  const spots = [
    [
      [52, 18],
      [150, 30],
      [44, 98],
    ],
    [
      [70, 36],
      [128, 42],
      [66, 84],
    ],
    [
      [84, 48],
      [112, 52],
      [82, 74],
    ],
    [
      [96, 58],
      [102, 62],
      [98, 66],
    ],
  ][Math.max(0, Math.min(3, level))];
  return (
    <Art label={`Focus of the answer: ${level} of 3 details added.`} viewBox="0 0 320 120">
      {[54, 38, 22].map((r, index) => (
        <circle key={r} cx={100} cy={60} r={r} className={index === 2 ? "art-soft-line" : "art-panel"} />
      ))}
      <circle cx={100} cy={60} r={7} className="art-accent" />
      {spots.map(([x, y], index) => (
        <circle key={index} cx={x} cy={y} r={5} className="art-ink art-move" />
      ))}
      <text x={184} y={42} className="art-text">
        {level === 3 ? "On target" : level === 0 ? "Generic" : "Getting closer"}
      </text>
      <text x={184} y={64} className="art-text art-small art-dim">
        Details added: {level} of 3
      </text>
      <text x={184} y={84} className="art-text art-small art-dim">
        audience · constraint · goal
      </text>
    </Art>
  );
}

/* -------------------------------------------------------- 4. context cards */

export function ContextArt({ context }: { context: boolean }) {
  const facts = ["Vegetarian", "Football daily", "Mess + 1 snack"];
  return (
    <Art label={context ? "The AI knows three facts: vegetarian, football daily, mess food plus one snack." : "The AI has no context, so it guesses."} viewBox="0 0 320 120">
      <ArrowHeads />
      {context
        ? facts.map((fact, index) => (
            <g key={fact} className="art-pop">
              <rect x={10} y={10 + index * 34} width={124} height={26} rx={7} className="art-soft-line" />
              <text x={20} y={27 + index * 34} className="art-text art-small">
                {fact}
              </text>
            </g>
          ))
        : ["?", "?", "?"].map((mark, index) => (
            <text key={index} x={40 + index * 34} y={48 + (index % 2) * 26} className="art-text art-dim" style={{ fontSize: 28 }}>
              {mark}
            </text>
          ))}
      <Arrow d="M140 60 H176" tone={context ? "accent" : "muted"} flowing={false} />
      <Robot x={186} y={36} size={46} mood={context ? "happy" : "busy"} />
      <text x={209} y={108} textAnchor="middle" className="art-text art-small">
        {context ? "Fits the real situation" : "Guessing"}
      </text>
    </Art>
  );
}

/* ---------------------------------------------------------- 5. two dials */

function Dial({ x, label, value, left, on }: { x: number; label: string; value: string; left: string; on: boolean }) {
  const angle = value === left ? -45 : 45;
  return (
    <g transform={`translate(${x} 0)`}>
      <circle cx={0} cy={56} r={34} className={on ? "art-soft-line" : "art-panel"} />
      <line x1={0} y1={56} x2={0} y2={30} className="art-stroke-ink art-tilt" style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${x}px 56px` }} />
      <circle cx={0} cy={56} r={5} className="art-accent" />
      <text x={0} y={14} textAnchor="middle" className="art-text art-small">
        {label}
      </text>
      <text x={0} y={108} textAnchor="middle" className="art-text art-small">
        {value}
      </text>
    </g>
  );
}

export function DialsArt({ role, tone, changed }: { role: string; tone: string; changed: "role" | "tone" | null }) {
  return (
    <Art label={`Role dial: ${role}. Tone dial: ${tone}.`} viewBox="0 0 320 116">
      <Dial x={90} label="Role (what)" value={role} left="Doctor" on={changed === "role"} />
      <Dial x={230} label="Tone (how)" value={tone} left="Formal" on={changed === "tone"} />
    </Art>
  );
}

/* ---------------------------------------------------------- 6. the email */

export function EmailArt({ parts, total, subject }: { parts: number; total: number; subject: boolean }) {
  return (
    <Art label={`An email improving as parts are added: ${parts} of ${total}.`} viewBox="0 0 320 110">
      <rect x={60} y={8} width={200} height={94} rx={8} className={parts === total ? "art-soft-line" : "art-panel"} />
      <path d="M60 16 L160 58 L260 16" className="art-line" />
      {subject ? <rect x={76} y={22} width={90} height={8} rx={4} className="art-ink art-pop" /> : null}
      {Array.from({ length: parts }, (_, index) => (
        <rect key={index} x={76} y={40 + index * 8} width={index % 2 ? 130 : 160} height={4} rx={2} className="art-accent art-pop" />
      ))}
      <text x={284} y={60} textAnchor="middle" className="art-text art-small">
        {parts}/{total}
      </text>
    </Art>
  );
}

/* ------------------------------------------------- 7. template and values */

export function TemplateArt({ filled }: { filled: boolean[] }) {
  const slots = ["CONCEPT", "LEVEL", "WORD_LIMIT"];
  return (
    <Art label={`A prompt template with three placeholders, ${filled.filter(Boolean).length} filled.`} viewBox="0 0 320 120">
      <ArrowHeads />
      <rect x={110} y={8} width={202} height={104} rx={10} className="art-panel" />
      <text x={122} y={26} className="art-text art-small art-dim">
        Fixed instructions
      </text>
      {slots.map((slot, index) => (
        <g key={slot}>
          <rect x={122} y={36 + index * 24} width={70} height={5} rx={2.5} className="art-muted" />
          <rect x={198} y={30 + index * 24} width={104} height={17} rx={5} className={filled[index] ? "art-soft-line" : "art-sunken"} />
          <text x={250} y={42 + index * 24} textAnchor="middle" className="art-text art-small">
            {filled[index] ? "✓ filled" : slot}
          </text>
          <g transform={`translate(8 ${30 + index * 24})`}>
            <rect width={72} height={17} rx={8} className={filled[index] ? "art-accent" : "art-panel"} />
            <text x={36} y={12.5} textAnchor="middle" className={filled[index] ? "art-text art-small art-on-accent-text" : "art-text art-small art-dim"}>
              value
            </text>
          </g>
          <Arrow d={`M84 ${38 + index * 24} H118`} tone={filled[index] ? "accent" : "muted"} flowing={false} />
        </g>
      ))}
    </Art>
  );
}
