import { useState } from "react";
import { DemoFrame } from "../components/DemoControls";
import { PracticeDock, PredictHint, PromptPanel, type Challenge, type PredictSpec } from "./genaiPractice";
import { DigitPicker, QBar, QChips, QClock, QIdea, QResult, fmt, modPow, pw, unitCycle, useHop } from "./qKit";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

/* ----------------------------------------------------------------- maths */

const ORD = ["1st", "2nd", "3rd", "4th"];

/** The one idea behind every concept in this topic. */
const IDEA = "only the units digit of the base decides the units digit of the answer, and its powers repeat in a cycle";

/** Everything needed to find the units digit of base^exp from the cycle. */
export function unitWork(base: number, exp: number) {
  const d = base % 10;
  const cycle = unitCycle(d);
  const L = cycle.length;
  const r = exp % L;
  const pos = r === 0 ? L - 1 : r - 1;
  const digit = cycle[pos];
  const check = modPow(base, exp, 10); // BigInt check: must agree with the cycle method
  return { d, cycle, L, r, pos, digit, check, q: Math.floor(exp / L) };
}

/** The question-bank style sentence for one term. */
function termSentence(base: number, exp: number) {
  const w = unitWork(base, exp);
  const head = base >= 10 ? `${pw(base, exp)} → depends on ${pw(w.d, exp)}. ` : "";
  if (w.L === 1) return base >= 10 ? `${pw(base, exp)} → every power of ${w.d} ends in ${w.d}.` : `Every power of ${w.d} ends in ${w.d}.`;
  if (w.L === 2) return `${head}Cycle of ${w.d}: ${w.cycle.join(", ")}. ${exp % 2 === 0 ? "An even" : "An odd"} power gives ${w.digit}.`;
  return `${head}Cycle of ${w.d}: ${w.cycle.join(", ")}. ${exp} ÷ 4 leaves remainder ${w.r}, so ${w.r === 0 ? `the 4th term: ${w.digit}` : `the units digit is ${w.digit}`}.`;
}

const POW_RE = /^\s*(\d{1,4})\s*\^\s*(\d{1,4})\s*$/;
function powProblem(text: string) {
  const m = POW_RE.exec(text);
  if (!m) return "Type base^power, like 7^39.";
  if (Number(m[2]) < 1) return "Use a power of 1 or more.";
  return null;
}

/* ----------------------------------------------------------------- 1. Cycle clock (concepts: cyclicity 4, 2, 1) */

function CycleClockView({
  conceptId,
  start,
  examples,
  title,
  caption,
  predict,
  challenges,
}: {
  conceptId: string;
  start: [number, number];
  examples: string[];
  title: string;
  caption: string;
  predict: PredictSpec;
  challenges: Challenge[];
}) {
  const [base, setBase] = useState(start[0]);
  const [exp, setExp] = useState(start[1]);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const w = unitWork(base, exp);
  const steps = useStepPlayer(4, "last", 1100);
  const at = steps.index;
  const hand = useHop(at >= 2 ? w.pos : null, `${base}-${exp}-${replay.key}-${at >= 2}`);
  const changed = base !== start[0] || exp !== start[1];

  const lapText =
    w.q === 0
      ? `${exp} step${exp === 1 ? "" : "s"} round the clock`
      : `${w.q} full lap${w.q === 1 ? "" : "s"} of the clock${w.r ? ` plus ${w.r} more step${w.r === 1 ? "" : "s"}` : ", ending on the last place"}`;
  const cycleLine = `Cycle of ${w.d}: ${w.cycle.join(", ")} (cyclicity ${w.L}).`;
  const divLine =
    w.L === 1
      ? `Cyclicity 1: every power of ${w.d} ends in ${w.d}, so no division is needed.`
      : w.L === 2
        ? `Cyclicity 2: ${exp} is ${exp % 2 === 0 ? "even" : "odd"}, so ${exp % 2 === 0 ? "the 2nd" : "the 1st"} term.`
        : `${exp} ÷ 4 = ${w.q} remainder ${w.r}${w.r === 0 ? " → remainder 0 means the 4th (last) term." : ` → the ${ORD[w.r - 1]} term.`}`;
  const captions = [
    `Step 1: ${base >= 10 ? `only the units digit ${w.d} of ${base} matters. ` : ""}${cycleLine}`,
    `Step 2: ${divLine}`,
    `Step 3: the pointer moves round the clock to position ${w.pos + 1}.`,
    `Step 4: ${pw(base, exp)} ends in ${w.digit}.`,
  ];

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <DigitPicker label="Base digit" value={base % 10 === base ? base : -1} options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]} onPick={(n) => { setBase(n); replay.replay(); }} />
            <TryOwn
              label="Your power (base^power)"
              value={`${base}^${exp}`}
              onValue={(v) => { const m = POW_RE.exec(v)!; setBase(Number(m[1])); setExp(Number(m[2])); replay.replay(); }}
              check={powProblem}
              maxLength={12}
              examples={examples.map((e) => ({ value: e, label: pw(e.split("^")[0], e.split("^")[1]) }))}
            />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={steps.moved || changed} />
          </>
        }
        footer={<PromptPanel label="Working" code={`${divLine}\n${termSentence(base, exp)}\nCheck (exact): ${pw(base, exp)} mod 10 = ${w.check}`} highlights={at >= 3 ? [`mod 10 = ${w.check}`] : []} />}
      >
        <div className="qa">
          <QBar>
            <p>
              The cycle of {w.d} as a clock
            </p>
            <ReplayButton onClick={() => { replay.replay(); steps.go(2); }} label="↻ Replay the pointer" />
          </QBar>
          <QIdea idea={IDEA}>
            {base >= 10 ? `${base} ends in ${w.d}, so only ${w.d} matters. ` : ""}
            {w.L === 1
              ? `Here the cycle of ${w.d} has one place, so every power ends in ${w.d}.`
              : `Here the cycle of ${w.d} has ${w.L} places, so the power ${exp} is ${lapText}.`}
          </QIdea>
          <div className="qa-two">
            <QClock
              labels={w.cycle}
              active={hand}
              visited={hand == null ? [] : Array.from({ length: hand }, (_, i) => i)}
              good={at >= 3 && hand === w.pos ? w.pos : null}
              label={`Cycle of ${w.d}: ${w.cycle.join(", ")}. Pointer at position ${(hand ?? 0) + 1}.`}
              centre={`${w.cycle.map((_, i) => pw(w.d, i + 1)).join(", ")} → then it repeats`}
              proof="clock"
            />
            <div className="qa-box" data-proof="division">
              <p className="qa-box-label">Find the position</p>
              <p className="qa-big">
                {exp} ÷ {w.L} = {w.q} <b>r {w.r}</b>
              </p>
              <p className="qa-note">
                {w.L === 1
                  ? "Every lap is one step long, so the pointer never moves: always the same digit."
                  : w.q === 0
                    ? `${exp} is less than one lap, so just count ${exp} step${exp === 1 ? "" : "s"}.`
                    : `${w.q} full lap${w.q === 1 ? "" : "s"} bring${w.q === 1 ? "s" : ""} the pointer back to where it started, so they change nothing. ${w.r === 0 ? "No extra steps: the pointer ends on the last place." : `Only the ${w.r} extra step${w.r === 1 ? "" : "s"} count${w.r === 1 ? "s" : ""}.`}`}
              </p>
              <p className="qa-note">{w.L === 4 ? "Remainder 1, 2, 3 → that term. Remainder 0 → the 4th (last) term." : w.L === 2 ? "Odd power → 1st term. Even power → 2nd term." : "Cycle length 1: always the same digit."}</p>
              <QChips label="Positions" items={w.cycle.map((c, i) => ({ text: <>{c}<small>{ORD[i]}</small></>, tone: at >= 1 && i === w.pos ? "look" : undefined, key: i }))} />
            </div>
          </div>
          {at >= 3 ? (
            <QResult proof="answer">
              units digit of {pw(base, exp)} = <b>{w.digit}</b>
            </QResult>
          ) : (
            <QResult state="wait">units digit of {pw(base, exp)} = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Find the units digit step by step" />
        </div>
      </DemoFrame>
      <PracticeDock topicId="qunit" conceptId={conceptId} revealed={steps.moved || changed} items={challenges} />
    </>
  );
}

export function CycleFourDemo() {
  return (
    <CycleClockView
      conceptId="q-un-four"
      start={[7, 39]}
      examples={["7^39", "8^55", "2^61"]}
      title="Cycle clock: 7³⁹"
      caption="Pick a base digit and a power. Its units-digit cycle appears as a clock (for 7: 7, 9, 3, 1). The power ÷ cycle length gives the position; remainder 0 points to the last position."
      predict={{ question: "39 ÷ 4 leaves remainder 3. The units digit of 7³⁹ is…", options: ["7", "9", "3", "1"], answer: 2, explain: "The 3rd term of 7, 9, 3, 1 is 3." }}
      challenges={[
        { kind: "choice", prompt: "What is the units digit of 7³⁹?", options: ["3", "7", "1", "9"], answer: 0, explain: "39 ÷ 4 leaves remainder 3, so the 3rd term of 7, 9, 3, 1: 3.", hint: "Where does the pointer stop on the 7-clock?", proof: '[data-proof="clock"]' },
        { kind: "choice", prompt: "8⁵⁵: 55 ÷ 4 leaves remainder 3. The units digit is…", options: ["2", "4", "6", "8"], answer: 0, explain: "Cycle of 8: 8, 4, 2, 6. The 3rd term is 2.", hint: "Try the 8⁵⁵ chip and read the 3rd position.", proof: '[data-proof="division"]' },
        { kind: "choice", context: "For 2, 3, 7 and 8, the units digits of their powers repeat in a cycle of 4 terms (for 7: 7, 9, 3, 1). We divide the exponent (the power) by 4 and use the remainder to pick a term.", prompt: "If the exponent ÷ 4 leaves remainder 0, use…", options: ["the 4th (last) term", "the 1st term", "the digit 0"], answer: 0, explain: "Remainder 0 means the exponent is a full number of cycles, so use the 4th term (for 7⁴: 1).", hint: "Try 7^4: the pointer goes all the way round.", proof: '[data-proof="clock"]' },
      ]}
    />
  );
}

export function CycleTwoDemo() {
  return (
    <CycleClockView
      conceptId="q-un-two"
      start={[4, 99]}
      examples={["4^99", "4^100", "9^70"]}
      title="Cycle clock: 4⁹⁹ and 4¹⁰⁰"
      caption="4 and 9 have only two positions on their clocks: odd powers land on the 1st (4 or 9), even powers on the 2nd (6 or 1)."
      predict={{ question: "4⁹⁹ ends in…", options: ["4", "6"], answer: 0, explain: "99 is odd, so the 1st term: 4." }}
      challenges={[
        { kind: "choice", prompt: "4⁹⁹ ends in…", options: ["4", "6"], answer: 0, explain: "Odd powers of 4 end in 4.", hint: "Is 99 odd or even?", proof: '[data-proof="clock"]' },
        { kind: "choice", prompt: "4¹⁰⁰ ends in…", options: ["6", "4"], answer: 0, explain: "Even powers of 4 end in 6.", hint: "Try the 4¹⁰⁰ chip.", proof: '[data-proof="clock"]' },
        { kind: "choice", prompt: "9⁷⁰ ends in…", options: ["1", "9"], answer: 0, explain: "70 is even, so the units digit is 1 (odd powers give 9, even powers give 1).", hint: "Try the 9⁷⁰ chip: odd or even?", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}

export function CycleOneDemo() {
  return (
    <CycleClockView
      conceptId="q-un-one"
      start={[6, 3]}
      examples={["6^3", "85^19", "6^2"]}
      title="Cycle clock: powers of 6"
      caption="0, 1, 5 and 6 have a clock with a single position, so every power ends in the same digit: 6¹ = 6, 6² = 36, 6³ = 216."
      predict={{ question: "6³ = 216. What does 6⁵⁰ end in?", options: ["6", "1", "it depends"], answer: 0, explain: "The cyclicity of 6 is 1: every power ends in 6." }}
      challenges={[
        { kind: "choice", prompt: "Why does every positive power of 6 end in 6?", options: ["Its cyclicity is 1", "6 is even", "6 is a perfect number"], answer: 0, explain: "The units digit never changes, so the cycle length is 1.", hint: "How many positions does the 6-clock have?", proof: '[data-proof="clock"]' },
        { kind: "choice", prompt: "What is the units digit of 85¹⁹?", options: ["5", "9", "8"], answer: 0, explain: "Every power of 5 ends in 5.", hint: "Only the units digit 5 matters. Try the 85¹⁹ chip.", proof: '[data-proof="answer"]' },
        { kind: "choice", prompt: "Which digits have cyclicity 1?", options: ["0, 1, 5 and 6", "4 and 9", "2, 3, 7 and 8"], answer: 0, explain: "Every power of these ends in the same digit.", hint: "Pick each base digit and count the clock positions.", proof: '[data-proof="clock"]' },
      ]}
    />
  );
}

/* ----------------------------------------------------------------- 2. Powers table (concept: cycles of 0 to 9) */

export function PowersTableDemo() {
  const [base, setBase] = useState(7);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const ROWS = 8;
  const steps = useStepPlayer(ROWS, "last", 650);
  const at = steps.index;
  const cycle = unitCycle(base % 10);
  const L = cycle.length;
  const rows = Array.from({ length: ROWS }, (_, i) => {
    const v = BigInt(base) ** BigInt(i + 1);
    const s = v.toString();
    return { n: i + 1, head: s.slice(0, -1), last: s.slice(-1), block: Math.floor(i / L) };
  });
  const units = rows.map((r) => r.last);
  const d = base % 10;
  // Why it cycles: the next units digit is (this units digit × d), keeping only the last digit.
  const why = rows.map((_, i) => (i === 0 ? null : { prev: Number(rows[i - 1].last), prod: Number(rows[i - 1].last) * d }));
  const whyText = (i: number) => (why[i] ? `${why[i]!.prev} × ${d} = ${why[i]!.prod} → ${rows[i].last}` : `starts at ${d}`);
  const captions = rows.map((r, i) =>
    i === 0
      ? `Step 1: ${pw(base, 1)} = ${base}${base >= 10 ? `, which ends in ${d}` : ""}. The units digit starts at ${d}.`
      : i < L
        ? `Step ${i + 1}: ${pw(base, r.n)} = ${fmt(BigInt(r.head + r.last))}. You only need the last row's units digit: ${whyText(i)}.`
        : `Step ${i + 1}: ${whyText(i)}. The units digit is back to ${r.last}, as in row ${i - L + 1}, so the cycle ${cycle.join(", ")} starts over (cyclicity ${L}).`,
  );

  return (
    <>
      <DemoFrame
        title="Powers table: watch the last digit repeat"
        caption="The first eight powers of the chosen base, worked out exactly. The middle column shows why the units digit cycles: each new units digit is the last units digit × the base’s units digit, keeping only the last digit. The tens and above never matter. As soon as a digit comes back, the same digits follow, so the cycle has length 1, 2 or 4."
        controls={
          <>
            <DigitPicker label="Base" value={base} options={[2, 3, 4, 5, 6, 7, 8, 9]} onPick={(n) => { setBase(n); replay.replay(); }} />
            <TryOwn label="Or any base (2 to 99)" value={String(base)} onValue={(v) => { setBase(Number(v)); replay.replay(); }} check={(t) => (/^\d{1,2}$/.test(t.trim()) && Number(t) >= 2 ? null : "Use a whole number from 2 to 99.")} maxLength={2} inputMode="numeric" examples={[{ value: "8" }, { value: "23" }, { value: "64" }]} />
            <PredictHint spec={{ question: "Powers of 8: 8, 64, 512, 4096. What does 8⁵ end in?", options: ["8", "6", "2"], answer: 0, explain: "The cycle 8, 4, 2, 6 starts again." }} guess={guess} onGuess={setGuess} revealed={base === 8} />
          </>
        }
        footer={<PromptPanel label="Working" code={`Powers of ${base}: ${rows.slice(0, Math.max(L, 3)).map((r) => fmt(BigInt(r.head + r.last))).join(", ")} → units digits ${units.slice(0, L).join(", ")}. Cyclicity ${L}.`} highlights={[`Cyclicity ${L}.`]} />}
      >
        <div className="qa">
          <QBar>
            <p>Cycle of {d}: {cycle.join(", ")} · cyclicity {L}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <QIdea idea={IDEA}>
            Here we see why it cycles: each units digit is the one before × {d}, so once a digit comes back, the same digits follow.
          </QIdea>
          <div className="qa-table-wrap" data-proof="table" key={`${base}-${replay.key}`}>
            <table className="qa-table">
              <thead>
                <tr>
                  <th scope="col">Power</th>
                  <th scope="col">Value</th>
                  <th scope="col">Why: last units digit × {d}</th>
                  <th scope="col">Units digit</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, at + 1).map((r, i) => (
                  <tr key={r.n} className={i === at ? "is-new is-look" : undefined}>
                    <td>{pw(base, r.n)}</td>
                    <td className="qu-val">
                      {fmt(BigInt(r.head + r.last)).slice(0, -1)}
                      <b className={`qu-last is-b${r.block % 2}`}>{r.last}</b>
                    </td>
                    <td className="qa-mono">{whyText(i)}</td>
                    <td className={r.block % 2 ? "is-main" : "is-ok"}>{r.last}{i >= L && i % L === 0 ? " ↻" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <StepPlayer steps={steps} caption={captions[at]} label="Reveal the powers one by one" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="qunit"
        conceptId="q-un-cycles"
        revealed={steps.moved || base !== 7}
        items={[
          { kind: "choice", prompt: "Which digits have a cyclicity of 1?", options: ["0, 1, 5 and 6", "4 and 9", "2, 3, 7 and 8"], answer: 0, explain: "Every power of these ends in the same digit.", hint: "Pick 5 and 6: does the last column ever change?", proof: '[data-proof="table"]' },
          { kind: "choice", prompt: "The cycle of 9 is…", options: ["9, 1", "9, 8, 7, 6", "9"], answer: 0, explain: "Cyclicity 2: 9 (cycle 9, 1).", hint: "Pick 9 and read the units digits.", proof: '[data-proof="table"]' },
          { kind: "choice", prompt: "What is the cyclicity of 8?", options: ["4", "2", "1"], answer: 0, explain: "Powers of 8: 8, 64, 512, 4096 → units digits 8, 4, 2, 6. Cyclicity 4.", hint: "Pick 8: after how many rows does the last digit repeat?", proof: '[data-proof="table"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 3. Sum and product builder */

type Term = { base: number; exp: number };
const TERM = String.raw`\d{1,4}\s*\^\s*\d{1,4}`;
const EXPR_RE = new RegExp(String.raw`^\s*${TERM}(?:\s*([+×x*])\s*${TERM}){0,2}\s*$`, "i");

function parseExpr(text: string): { terms: Term[]; op: "+" | "×" } | null {
  if (!EXPR_RE.test(text)) return null;
  const ops = text.match(/[+×x*]/gi) ?? [];
  const norm = ops.map((o) => (o === "+" ? "+" : "×"));
  if (new Set(norm).size > 1) return null;
  const terms = [...text.matchAll(/(\d{1,4})\s*\^\s*(\d{1,4})/g)].map((m) => ({ base: Number(m[1]), exp: Number(m[2]) }));
  if (terms.some((t) => t.exp < 1)) return null;
  return { terms, op: norm[0] === "×" ? "×" : "+" };
}
function exprProblem(text: string) {
  if (!EXPR_RE.test(text)) return "Write up to three powers joined by + or ×, like 23^37 + 64^28 + 85^19.";
  const ops = (text.match(/[+×x*]/gi) ?? []).map((o) => (o === "+" ? "+" : "×"));
  if (new Set(ops).size > 1) return "Use only + or only × in one expression.";
  if (!parseExpr(text)) return "Use powers of 1 or more.";
  return null;
}
const exprLabel = (terms: Term[], op: string) => terms.map((t) => pw(t.base, t.exp)).join(` ${op} `);

function BuilderView({ conceptId, start, examples, title, caption, predict, challenges }: { conceptId: string; start: string; examples: string[]; title: string; caption: string; predict: PredictSpec; challenges: Challenge[] }) {
  const [expr, setExpr] = useState(start);
  const [guess, setGuess] = useState<number | null>(null);
  const replay = useReplay();
  const { terms, op } = parseExpr(expr)!;
  const works = terms.map((t) => unitWork(t.base, t.exp));
  const digits = works.map((w) => w.digit);
  const combined = op === "+" ? digits.reduce((a, b) => a + b, 0) : digits.reduce((a, b) => a * b, 1);
  const answer = combined % 10;
  // Exact check with BigInt: (sum or product of the true powers) mod 10.
  const exact = op === "+" ? works.reduce((s, w) => s + w.check, 0) % 10 : works.reduce((s, w) => s * w.check, 1) % 10;
  const steps = useStepPlayer(terms.length + 2, "last", 1100);
  const at = steps.index;
  const label = exprLabel(terms, op);
  const combineLine = `${op === "+" ? "Add" : "Multiply"} the units digits: ${digits.join(` ${op} `)} = ${combined}${op === "×" ? `, whose units digit is ${answer}` : ""}.`;
  const captions = [
    ...terms.map((t, i) => `Step ${i + 1}: ${termSentence(t.base, t.exp)}`),
    `Step ${terms.length + 1}: ${combineLine}`,
    `Step ${terms.length + 2}: keep only the last digit of ${combined}: the units digit of ${label} is ${answer}.`,
  ];

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn label="Your sum or product" value={expr} onValue={(v) => { setExpr(v); replay.replay(); }} check={exprProblem} maxLength={40} hint="Use ^ for powers and + or × (or x) between terms." examples={examples.map((e) => ({ value: e, label: exprLabel(parseExpr(e)!.terms, parseExpr(e)!.op) }))} />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={steps.moved || expr !== start} />
          </>
        }
        footer={<PromptPanel label="Working" code={[...terms.map((t) => termSentence(t.base, t.exp)), combineLine, `Final answer: the units digit is ${answer}.`, `Check (exact, BigInt): (${label}) mod 10 = ${exact}`].join("\n")} highlights={at >= terms.length + 1 ? [`Final answer: the units digit is ${answer}.`] : []} />}
      >
        <div className="qa" key={`${expr}-${replay.key}`}>
          <QBar>
            <p className="qa-mono">{label}</p>
            <ReplayButton onClick={() => { replay.replay(); steps.play(); }} />
          </QBar>
          <QIdea idea={IDEA}>
            {at >= terms.length
              ? `Here each term shrinks to one units digit (${digits.join(", ")}), and we ${op === "+" ? "add" : "multiply"} only those.`
              : `Here each term shrinks to one units digit, and we ${op === "+" ? "add" : "multiply"} only those.`}
          </QIdea>
          <div className="qu-terms">
            {terms.map((t, i) => {
              const w = works[i];
              const on = at >= i;
              return (
                <div key={i} className={`qa-box qu-term${at === i ? " is-look" : on ? " is-main" : ""}`} data-proof={`term-${i}`}>
                  <p className="qa-box-label">{pw(t.base, t.exp)}{t.base >= 10 ? ` → ${pw(w.d, t.exp)}` : ""}</p>
                  <QChips label={`Cycle of ${w.d}`} items={w.cycle.map((c, j) => ({ text: c, tone: on && j === w.pos ? "look" : undefined, key: j }))} />
                  <p className="qa-note">{w.L === 1 ? "always the same digit" : w.L === 2 ? (t.exp % 2 ? "odd power" : "even power") : `${t.exp} ÷ 4 r ${w.r}`}</p>
                  <p className="qu-digit">{on ? w.digit : "?"}</p>
                </div>
              );
            })}
          </div>
          {at >= terms.length ? (
            <div className="qa-box" data-proof="combine">
              <p className="qa-big">
                {digits.map((g) => `(…${g})`).join(` ${op} `)} = …{at >= terms.length + 1 ? <b className="qu-keep">{answer}</b> : "?"}
              </p>
              <p className="qa-note">
                Each “…” hides a multiple of 10. {op === "+" ? "Adding" : "Multiplying"} multiples of 10 only changes the tens place and above, so the units place is decided by the units digits alone:
              </p>
              <p className="qa-big">
                {digits.join(` ${op} `)} = {String(combined).slice(0, -1)}
                <b className={at >= terms.length + 1 ? "qu-keep" : undefined}>{String(combined).slice(-1)}</b>
              </p>
            </div>
          ) : null}
          {at >= terms.length + 1 ? (
            <QResult proof="answer">
              units digit = <b>{answer}</b>
            </QResult>
          ) : (
            <QResult state="wait">units digit = ?</QResult>
          )}
          <StepPlayer steps={steps} caption={captions[at]} label="Reduce each term, then combine" />
        </div>
      </DemoFrame>
      <PracticeDock topicId="qunit" conceptId={conceptId} revealed={steps.moved || expr !== start} items={challenges} />
    </>
  );
}

export function SumDemo() {
  return (
    <BuilderView
      conceptId="q-un-sum"
      start="23^37 + 64^28 + 85^19"
      examples={["23^37 + 64^28 + 85^19", "2^61 × 3^42 × 7^23", "17^4 × 23^5 × 9^7"]}
      title="Sum builder: 23³⁷ + 64²⁸ + 85¹⁹"
      caption="Each term reduces to its units digit using its cycle. Then the digits are added, and only the last digit is kept."
      predict={{ context: "We want the units digit of 23³⁷ + 64²⁸ + 85¹⁹.", question: "The units digits are 3, 6 and 5. The units digit of the sum is…", options: ["4", "14", "5"], answer: 0, explain: "3 + 6 + 5 = 14, and only the last digit 4 is kept." }}
      challenges={[
        { kind: "choice", context: "We want the units digit of 23³⁷ + 64²⁸ + 85¹⁹.", prompt: "64²⁸ depends only on 4²⁸. Its units digit is…", options: ["6", "4", "8"], answer: 0, explain: "Cycle of 4: 4, 6. An even power gives 6.", hint: "Is 28 odd or even?", proof: '[data-proof="term-1"]' },
        { kind: "choice", context: "We want the units digit of 23³⁷ + 64²⁸ + 85¹⁹.", prompt: "23³⁷: 37 ÷ 4 leaves remainder…", options: ["1", "3", "0"], answer: 0, explain: "37 = 4 × 9 + 1, so the 1st term of 3, 9, 7, 1: 3.", hint: "Look at the first card.", proof: '[data-proof="term-0"]' },
        { kind: "choice", context: "We want the units digit of 23³⁷ + 64²⁸ + 85¹⁹.", prompt: "3 + 6 + 5 = 14. The units digit of the sum is…", options: ["4", "14", "1"], answer: 0, explain: "23³⁷, 64²⁸ and 85¹⁹ end in 3, 6 and 5; 3 + 6 + 5 = 14, and only the last digit 4 is kept.", hint: "Which digit is in the ones place of 14?", proof: '[data-proof="combine"]' },
      ]}
    />
  );
}

export function ProductDemo() {
  return (
    <BuilderView
      conceptId="q-un-product"
      start="2^61 × 3^42 × 7^23"
      examples={["2^61 × 3^42 × 7^23", "17^4 × 23^5 × 9^7", "23^37 + 64^28 + 85^19"]}
      title="Product builder: 2⁶¹ × 3⁴² × 7²³"
      caption="The units digit of a product depends only on the units digits of its factors. Reduce each term with its cycle, multiply the digits and keep the last digit."
      predict={{ question: "17⁴: 4 ÷ 4 leaves remainder 0. Its units digit is…", options: ["1", "7", "0"], answer: 0, explain: "Remainder 0 means the 4th term of 7, 9, 3, 1: 1." }}
      challenges={[
        { kind: "choice", prompt: "3⁴²: 42 ÷ 4 leaves remainder 2, so the units digit is…", options: ["9", "3", "7"], answer: 0, explain: "The 2nd term of 3, 9, 7, 1 is 9.", hint: "Read the 2nd chip in the cycle of 3.", proof: '[data-proof="term-1"]' },
        { kind: "choice", prompt: "2 × 9 × 3 = 54. The units digit of 2⁶¹ × 3⁴² × 7²³ is…", options: ["4", "54", "5"], answer: 0, explain: "Multiply: 2 × 9 × 3 = 54, whose units digit is 4.", hint: "Keep only the last digit.", proof: '[data-proof="combine"]' },
        { kind: "choice", prompt: "Units digit of 17⁴ × 23⁵ × 9⁷?", options: ["7", "1", "9"], answer: 0, explain: "1 × 3 × 9 = 27, whose units digit is 7.", hint: "Try the 17⁴ × 23⁵ × 9⁷ chip.", proof: '[data-proof="answer"]' },
      ]}
    />
  );
}
