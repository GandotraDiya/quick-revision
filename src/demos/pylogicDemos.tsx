import "../styles/py-pylogic.css";
import { useMemo, useState } from "react";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { Chips, PracticeDock, PredictHint, type Challenge, type PredictSpec } from "./genaiPractice";
import { BoolChip, CodeView, ExprLine, PyConsole, evalExpr, exprSteps, outputs, runProgram, viewOf, type ExprStep, type Run, type ViewLine } from "./pyEngine";
import { Picture } from "./shared/Picture";
import { StepPlayer, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";
import { VarBoxes, type VarItem } from "./shared/VarBoxes";

/* ------------------------------------------------------------------ shared bits */

const show = (x: boolean) => (x ? "True" : "False");

function Switch({ label, value, onChange }: { label: string; value: boolean; onChange: (value: boolean) => void }) {
  return (
    <button type="button" className={value ? "py-switch is-on" : "py-switch"} aria-pressed={value} onClick={() => onChange(!value)}>
      <span className="py-switch-name">{label}</span>
      <span className="py-switch-track" aria-hidden="true">
        <span className="py-switch-knob" />
      </span>
      <span className="py-switch-value">{value ? "True" : "False"}</span>
    </button>
  );
}

/** Only True, False, numbers, comparisons, and / or / not and brackets. Returns a friendly message or null. */
function checkLogic(text: string): string | null {
  const code = text.trim();
  if (!code) return "Type an expression, for example True and False.";
  if (/["']/.test(code)) return "Keep to True, False, numbers and comparisons here (no strings).";
  if (/[^\sA-Za-z0-9().<>=!]/.test(code)) return "Use only True, False, numbers, < > <= >= == !=, and, or, not and brackets.";
  const words = code.match(/[A-Za-z_]\w*/g) ?? [];
  const odd = words.find((word) => !["True", "False", "and", "or", "not"].includes(word));
  if (odd) return odd.toLowerCase() === "true" || odd.toLowerCase() === "false" ? `Python writes ${odd[0].toUpperCase()}${odd.slice(1).toLowerCase()} with a capital letter.` : `"${odd}" is not allowed here: use True, False, and, or, not.`;
  const { error } = evalExpr(code);
  if (error) return `Python would stop: ${error}`;
  return null;
}

/** The expression being worked out, in a light "working" panel. */
function Working({ step, label }: { step: ExprStep; label: string }) {
  return (
    <figure className="code pylogic-work">
      <figcaption>{label}</figcaption>
      <ExprLine step={step} />
    </figure>
  );
}

/** A tiny empty run, for an Output panel before anything is printed. */
const EMPTY: Run = runProgram("");

/* ======================================================== 1–3. and / or / not */

type LogicOp = "and" | "or" | "not";

/** The circuit picture: and = switches in a row (series), or = side by side (parallel), not = a flip box. */
function CircuitPicture({ op, a, b, focus }: { op: LogicOp; a: boolean; b: boolean; focus: "a" | "b" | "out" | null }) {
  const result = op === "and" ? a && b : op === "or" ? a || b : !a;
  const atEnd = focus === "out";
  const live = (on: boolean) => (on ? "pylogic-wire is-live" : "pylogic-wire");
  const sw = (x: number, y: number, on: boolean, name: string, lit: boolean, look: boolean) => (
    <g className={look ? "pylogic-sw is-look" : "pylogic-sw"}>
      <circle cx={x} cy={y} r={4} className="pic-fill" />
      <circle cx={x + 36} cy={y} r={4} className="pic-fill" />
      <line x1={x} y1={y} x2={x + 36} y2={y} className={`pylogic-lever${on ? " is-on" : ""}${lit ? " is-lit" : ""}`} style={{ transformOrigin: `${x}px ${y}px` }} />
      <text x={x + 18} y={y + 24} textAnchor="middle" className="pic-mono">
        {name}
      </text>
    </g>
  );
  const bulb = (x: number, y: number) => (
    <g className={focus === "out" ? "pylogic-bulb is-look" : "pylogic-bulb"}>
      {result && atEnd ? <circle cx={x} cy={y} r={22} className="pylogic-glow" /> : null}
      <circle cx={x} cy={y} r={14} className={result && atEnd ? "pic-look" : "pic-fill"} />
      <rect x={x - 6} y={y + 13} width={12} height={8} rx={2} className="pic-line" />
    </g>
  );
  const label = `${op === "not" ? `not ${show(a)}` : `${show(a)} ${op} ${show(b)}`} is ${show(result)}: the bulb is ${result ? "on" : "off"}.`;

  if (op === "and") {
    // battery → a → b → bulb, one path: both must be closed.
    const reachA = true;
    const reachB = a && focus !== "a";
    const reachBulb = a && b && atEnd;
    return (
      <Picture label={label} viewBox="0 0 300 110" className="pylogic-pic" caption="and: switches one after another. Current gets through only if both are closed.">
        <rect x={8} y={30} width={22} height={34} rx={4} className="pic-main" />
        <text x={19} y={22} textAnchor="middle" className="pic-text-sm">
          power
        </text>
        <path d="M30 40 H62" className={live(reachA)} />
        {sw(62, 40, a, "a", reachA, focus === "a")}
        <path d="M98 40 H140" className={live(reachB)} />
        {sw(140, 40, b, "b", reachB, focus === "b")}
        <path d="M176 40 H236" className={live(reachBulb)} />
        {bulb(250, 40)}
        <path d="M250 61 V98 H19 V64" className={live(reachBulb)} />
      </Picture>
    );
  }
  if (op === "or") {
    const reachBulb = (a || b) && atEnd;
    return (
      <Picture label={label} viewBox="0 0 300 120" className="pylogic-pic" caption="or: switches side by side. One closed switch is enough.">
        <rect x={8} y={36} width={22} height={34} rx={4} className="pic-main" />
        <path d="M30 52 H50 V26 H90 M50 52 V82 H90" className="pylogic-wire is-live" />
        {sw(90, 26, a, "a", true, focus === "a")}
        {sw(90, 82, b, "b", true, focus === "b")}
        <path d="M126 26 H170 V52 M126 82 H170 V52 H236" className={live(reachBulb)} />
        {bulb(250, 52)}
        <path d="M250 73 V114 H19 V70" className={live(reachBulb)} />
      </Picture>
    );
  }
  const reachBulb = !a && atEnd;
  return (
    <Picture label={label} viewBox="0 0 300 100" className="pylogic-pic" caption="not: a flip box. It turns True into False and False into True.">
      <rect x={8} y={24} width={22} height={34} rx={4} className="pic-main" />
      <path d="M30 40 H62" className="pylogic-wire is-live" />
      {sw(62, 40, a, "a", true, focus === "a")}
      <path d="M98 40 H130" className={live(a)} />
      <rect x={130} y={22} width={56} height={36} rx={8} className={focus === "out" ? "pic-look" : "pic-alt"} />
      <text x={158} y={45} textAnchor="middle" className="pic-mono">
        not
      </text>
      <text x={158} y={78} textAnchor="middle" className="pic-text-sm">
        {show(a)} → {show(!a)}
      </text>
      <path d="M186 40 H236" className={live(reachBulb)} />
      {bulb(250, 40)}
    </Picture>
  );
}

type Stage = { focus: "a" | "b" | "out" | null; caption: string };

function switchStages(op: LogicOp, a: boolean, b: boolean): Stage[] {
  if (op === "not") {
    return [
      { focus: "a", caption: `Step 1: a is ${show(a)}.` },
      { focus: "out", caption: `Step 2: not reverses it: not ${show(a)} → ${show(!a)}${!a ? ", so the bulb lights up." : ", so the bulb stays off."}` },
    ];
  }
  const result = op === "and" ? a && b : a || b;
  const why =
    op === "and"
      ? result
        ? "both are True, so and gives True"
        : `${!a && !b ? "both are" : !a ? "a is" : "b is"} False, and needs both True → False`
      : result
        ? `${a && b ? "both are" : a ? "a is" : "b is"} True, one True is enough for or → True`
        : "both are False, the only case where or gives False";
  return [
    { focus: "a", caption: `Step 1: a is ${show(a)}${a ? " (switch closed)." : " (switch open)."}` },
    { focus: "b", caption: `Step 2: b is ${show(b)}${b ? " (switch closed)." : " (switch open)."}` },
    { focus: "out", caption: `Step 3: ${show(a)} ${op} ${show(b)}: ${why}.` },
  ];
}

/** Captions for an expression's own steps: "Step 2: not False = True". */
function exprCaption(steps: ExprStep[], index: number) {
  const step = steps[index];
  if (step.error) return `Step ${index + 1}: Python stops with ${step.error}`;
  if (index === 0) return `Step 1: start with the expression as written. The highlighted part is worked out first.`;
  const last = index === steps.length - 1;
  return `Step ${index + 1}: ${step.note}${last && step.value ? ` → the answer is ${step.value.t === "bool" ? show(step.value.v) : String(step.value.v)}.` : "; the next part is highlighted."}`;
}

function SwitchesDemo({
  start,
  concept,
  predict,
  items,
  examples,
}: {
  start: LogicOp;
  concept: string;
  predict: PredictSpec;
  items: Challenge[];
  examples: string[];
}) {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [op, setOp] = useState<LogicOp>(start);
  const [own, setOwn] = useState<string | null>(null);
  const [moves, setMoves] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const value = op === "and" ? a && b : op === "or" ? a || b : !a;
  const auto = op === "not" ? `not ${show(a)}` : `${show(a)} ${op} ${show(b)}`;
  const code = own ?? auto;
  const stages = own ? null : switchStages(op, a, b);
  const steps = useMemo(() => exprSteps(code), [code]);
  const count = stages ? stages.length : steps.length;
  const player = useStepPlayer(count, "last");
  const at = Math.min(player.index, count - 1);
  const focus = stages ? stages[at].focus : "out";
  const source = `print(${code})`;
  const run = runProgram(source);
  const rows = op === "not" ? [[true], [false]] : [[true, true], [true, false], [false, true], [false, false]];
  const touch = () => setMoves((n) => n + 1);
  const finalStep = steps[steps.length - 1];
  const done = at === count - 1;

  return (
    <>
      <DemoFrame
        title="Switches and a bulb"
        caption="Flip the switches, pick an operator and step through: the current flows only when the result is True."
        controls={
          <>
            <Segmented
              label="Operator"
              value={op}
              onChange={(next) => {
                setOp(next);
                setOwn(null);
                player.go(99);
                touch();
              }}
              options={[
                { value: "and", label: "a and b" },
                { value: "or", label: "a or b" },
                { value: "not", label: "not a" },
              ]}
            />
            <Readout>{op === "and" ? "and: True only when both are True" : op === "or" ? "or: False only when both are False" : "not: reverses the value"}</Readout>
            <TryOwn
              label="Try your own expression"
              value={code}
              onValue={(next) => {
                setOwn(next.trim() === auto ? null : next.trim());
                touch();
              }}
              examples={examples.map((item) => ({ value: item }))}
              check={checkLogic}
              hint="Use True, False, numbers, comparisons, and, or, not, ( )."
              maxLength={48}
            />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={moves >= 2} />
          </>
        }
        footer={
          <div className="pylogic-foot">
            {own ? <Working key={`${code}-${at}`} step={steps[at]} label={at === 0 ? "Your expression, as written" : at === steps.length - 1 ? "Result" : `After step ${at}`} /> : null}
            <StepPlayer steps={player} caption={stages ? stages[at].caption : exprCaption(steps, at)} label="Work it out step by step" />
            <div className="pylogic-io">
              <CodeView label="main.py" lines={viewOf(source, { 1: done ? "hl" : "run" })} />
              <PyConsole run={done ? run : EMPTY} />
            </div>
          </div>
        }
      >
        <div className="pylogic-circuit">
          <div className={op === "not" ? "pylogic-switches is-one" : "pylogic-switches"}>
            <Switch
              label="a"
              value={a}
              onChange={(next) => {
                setA(next);
                setOwn(null);
                player.go(99);
                touch();
              }}
            />
            {op !== "not" ? (
              <Switch
                label="b"
                value={b}
                onChange={(next) => {
                  setB(next);
                  setOwn(null);
                  player.go(99);
                  touch();
                }}
              />
            ) : null}
            <p className="pylogic-result" data-proof="bulb">
              {op === "not" ? "not a" : `a ${op} b`} → {done || own ? <BoolChip key={`${a}${b}${op}`} value={own ? (finalStep.value?.t === "bool" ? finalStep.value.v : null) : value} /> : <BoolChip value={null} />}
              {own ? <span className="pylogic-own-note">(your expression)</span> : null}
            </p>
          </div>
          <CircuitPicture op={op} a={a} b={b} focus={own ? "out" : focus} />
        </div>
        <table className="py-mini-table py-truth pylogic-truth" data-proof="truth">
          <thead>
            <tr>
              <th>a</th>
              {op !== "not" ? <th>b</th> : null}
              <th>{op === "not" ? "not a" : `a ${op} b`}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const result = op === "and" ? row[0] && row[1] : op === "or" ? row[0] || row[1] : !row[0];
              const now = row[0] === a && (op === "not" || row[1] === b);
              return (
                <tr
                  key={row.join("-")}
                  className={now ? "is-now" : undefined}
                  onClick={() => {
                    setA(row[0]);
                    if (op !== "not") setB(row[1]);
                    setOwn(null);
                    player.go(99);
                    touch();
                  }}
                >
                  {row.map((cell, index) => (
                    <td key={index}>{show(cell)}</td>
                  ))}
                  <td>
                    <span className={result ? "py-t pylogic-t" : "py-f pylogic-f"}>{show(result)}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </DemoFrame>
      <PracticeDock topicId="pylogic" conceptId={concept} revealed={moves >= 2} items={items} />
    </>
  );
}

export function AndDemo() {
  return (
    <SwitchesDemo
      start="and"
      concept="py-lg-and"
      examples={["True and False", "True and True", "(5 > 3) and (2 > 4)"]}
      predict={{ question: "a is True and b is False. What is a and b?", options: ["True", "False"], answer: 1, explain: "and gives True only when both values are True." }}
      items={[
        {
          kind: "choice",
          prompt: "When does and give True?",
          options: ["Only when both values are True", "When at least one value is True"],
          answer: 0,
          explain: "and returns True only when both conditions are True.",
          hint: "Look at the truth table: how many rows end in True?",
          proof: '[data-proof="truth"]',
        },
        {
          kind: "choice",
          prompt: "What does True and False give?",
          options: ["False", "True"],
          answer: 0,
          explain: "One side is False, so and gives False.",
          hint: "In the picture, an open switch b stops the current.",
          proof: '[data-proof="truth"]',
        },
        {
          kind: "choice",
          prompt: "What does True and True give?",
          options: ["True", "False"],
          answer: 0,
          explain: "Both sides are True.",
          hint: "Close both switches and watch the bulb.",
          proof: '[data-proof="truth"]',
        },
      ]}
    />
  );
}

export function OrDemo() {
  return (
    <SwitchesDemo
      start="or"
      concept="py-lg-or"
      examples={["True or False", "False or False", "False or True"]}
      predict={{ question: "Turn both switches off. What is a or b?", context: "Two switches set a and b: on means True, off means False.", options: ["True", "False"], answer: 1, explain: "Both switches off means a = False and b = False. or returns False only when both values are False." }}
      items={[
        {
          kind: "choice",
          prompt: "What is the only case in which or returns False?",
          options: ["When both values are False", "When one value is False"],
          answer: 0,
          explain: "It returns False only when both values are False.",
          hint: "Find the single False row in the truth table.",
          proof: '[data-proof="truth"]',
        },
        {
          kind: "choice",
          prompt: "What does True or False give?",
          options: ["True", "False"],
          answer: 0,
          explain: "At least one value is True.",
          hint: "With side-by-side switches, one closed path is enough.",
          proof: '[data-proof="truth"]',
        },
        {
          kind: "choice",
          prompt: "What does False or False give?",
          options: ["False", "True"],
          answer: 0,
          explain: "Both values are False.",
          hint: "Open both switches: is there any path for the current?",
          proof: '[data-proof="truth"]',
        },
      ]}
    />
  );
}

export function NotDemo() {
  return (
    <SwitchesDemo
      start="not"
      concept="py-lg-not"
      examples={["not (5 > 3)", "not False", "not True"]}
      predict={{ question: "a is True. What is not a?", options: ["True", "False"], answer: 1, explain: "not reverses a Boolean value: True becomes False." }}
      items={[
        {
          kind: "choice",
          prompt: "What does print(not (5 > 3)) display?",
          options: ["False", "True"],
          answer: 0,
          explain: "5 > 3 is True and not reverses it.",
          hint: "Work out 5 > 3 first, then flip it.",
          proof: '[data-proof="truth"]',
        },
        {
          kind: "choice",
          prompt: "How many values does not work on?",
          options: ["A single value or condition", "Two values"],
          answer: 0,
          explain: "It works on a single value or condition.",
          hint: "Count the switches in the not picture.",
          proof: '[data-proof="bulb"]',
        },
        {
          kind: "choice",
          prompt: "What does not False give?",
          options: ["True", "False"],
          answer: 0,
          explain: "False becomes True.",
          hint: "The flip box turns each value into the other one.",
          proof: '[data-proof="truth"]',
        },
      ]}
    />
  );
}

/* ---------------------------------------------- 4. Order of evaluation (F3 + A2) */

const F3 = [
  { tag: "a", code: "True and False" },
  { tag: "b", code: "False or True" },
  { tag: "c", code: "not False and True" },
];
const A2 = ["(5 > 3) and (2 > 4) or not (10 == 10)", "not (4 < 2) or 3 == 4 and 1 < 2"];
const ORDER = ["( ) brackets", "comparisons", "not", "and", "or"];

function orderLevel(hl: string | null) {
  if (!hl) return -1;
  if (hl.startsWith("not ")) return 2;
  if (/ or /.test(hl)) return 4;
  if (/ and /.test(hl)) return 3;
  if (/(==|!=|<=|>=|<|>)/.test(hl)) return 1;
  return -1;
}

/** The order as a staircase: the step being worked on now is amber, the ones already used are teal. */
function LadderPicture({ level, used }: { level: number; used: Set<number> }) {
  return (
    <Picture
      label={`Order of evaluation: brackets, comparisons, not, and, or. ${level >= 0 ? `Now: ${ORDER[level]}.` : ""}`}
      viewBox="0 0 250 182"
      className="pylogic-ladder"
      caption="Climb down the stairs: brackets first, or last."
    >
      {ORDER.map((name, index) => {
        const y = 4 + index * 35;
        const x = 4 + index * 18;
        const tone = index === level ? "pic-look" : used.has(index) ? "pic-main" : "pic-fill";
        return (
          <g key={name} className={index === level ? "pylogic-rung is-now" : "pylogic-rung"}>
            <rect x={x} y={y} width={170} height={30} rx={7} className={tone} />
            <text x={x + 14} y={y + 20} className="pic-mono">
              {index + 1}
            </text>
            <text x={x + 36} y={y + 20} className="pic-text">
              {name}
            </text>
          </g>
        );
      })}
    </Picture>
  );
}

const ORDER_PREDICT: PredictSpec = {
  question: "In not False and True, which is worked out first?",
  options: ["not False", "False and True"],
  answer: 0,
  explain: "not is applied first: not False is True; then True and True is True.",
};

export function OrderDemo() {
  const [mode, setMode] = useState<"step" | "f3">("step");
  const [guesses, setGuesses] = useState<Record<number, string>>({});
  const [ran, setRan] = useState<Set<number>>(new Set());
  const [expr, setExpr] = useState(A2[0]);
  const steps = useMemo(() => exprSteps(expr), [expr]);
  const player = useStepPlayer(steps.length, "first");
  const at = Math.min(player.index, steps.length - 1);
  const [guess, setGuess] = useState<number | null>(null);
  const step = steps[at];
  const hl = step.segs.find((seg) => seg.tone === "hl")?.text ?? null;
  const level = orderLevel(hl);
  const used = new Set<number>();
  steps.slice(0, at).forEach((item) => used.add(orderLevel(item.segs.find((seg) => seg.tone === "hl")?.text ?? null)));
  if (/\(/.test(expr)) used.add(0);
  const revealed = ran.has(2) || player.moved;
  const source = mode === "f3" ? F3.map((card) => `print(${card.code})`).join("\n") : `print(${expr})`;
  const run = runProgram(source);
  const finished = mode === "f3" || at === steps.length - 1;
  const caption = step.error ? `Step ${at + 1}: Python stops with ${step.error}` : at === 0 ? `Step 1: ${level >= 0 ? `${ORDER[level]} go first here, so ${hl} is worked out first.` : "the expression as written."}` : `Step ${at + 1}: ${step.note}${at === steps.length - 1 ? " → final answer." : `. Next: ${level >= 0 ? ORDER[level] : "the next part"}.`}`;

  return (
    <>
      <DemoFrame
        title="not first, then and, then or"
        caption="Step through an expression: brackets and comparisons first, then not, then and, then or. Or predict the three F3 statements."
        controls={
          <>
            <Segmented
              label="Show"
              value={mode}
              onChange={setMode}
              options={[
                { value: "step", label: "Step through" },
                { value: "f3", label: "F3: predict and run" },
              ]}
            />
            {mode === "step" ? (
              <TryOwn
                label="Expression"
                value={expr}
                onValue={(next) => setExpr(next.trim())}
                examples={[
                  { value: A2[0], label: "A2 (a)" },
                  { value: A2[1], label: "A2 (b)" },
                  { value: F3[2].code, label: "F3 (c)" },
                ]}
                check={checkLogic}
                maxLength={60}
                hint="Type your own, e.g. not True or False."
              />
            ) : (
              <button type="button" className="button button-primary ai-run" onClick={() => setRan(new Set([0, 1, 2]))}>
                ▶ Run all
              </button>
            )}
            <PredictHint spec={ORDER_PREDICT} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={
          <div className="pylogic-foot">
            {mode === "step" ? <StepPlayer steps={player} caption={caption} label="Work it out step by step" /> : null}
            <div className="pylogic-io is-stack">
              <CodeView label="main.py" lines={viewOf(source, mode === "step" ? { 1: finished ? "hl" : "run" } : {})} />
              <PyConsole run={finished ? run : EMPTY} />
            </div>
          </div>
        }
      >
        {mode === "f3" ? (
          <ol className="py-cards pylogic-cards" data-proof="cards">
            {F3.map((card, index) => {
              const answer = outputs(runProgram(`print(${card.code})`))[0];
              const done = ran.has(index);
              const mine = guesses[index];
              const state = done && mine ? (mine === answer ? " is-right" : " is-wrong") : "";
              const parts = exprSteps(card.code);
              return (
                <li key={card.tag} className={`py-card${state}`}>
                  <p className="py-card-head">
                    <span className="py-card-tag">({card.tag})</span>
                    <code>print({card.code})</code>
                  </p>
                  <div className="py-card-picks" role="group" aria-label={`Prediction for (${card.tag})`}>
                    {["True", "False"].map((option) => (
                      <button key={option} type="button" aria-pressed={mine === option} disabled={done} onClick={() => setGuesses((current) => ({ ...current, [index]: option }))}>
                        {option}
                      </button>
                    ))}
                    {!done ? (
                      <button type="button" className="py-card-run" onClick={() => setRan((current) => new Set(current).add(index))}>
                        ▶ Run
                      </button>
                    ) : null}
                  </div>
                  {done ? (
                    <>
                      <p className={answer === "True" ? "py-card-out pylogic-out-t" : "py-card-out pylogic-out-f"}>
                        <span>{mine ? (mine === answer ? "✓" : "✕") : "→"}</span> {answer}
                      </p>
                      <ol className="pylogic-chain">
                        {parts.slice(1).map((item, i) => (
                          <li key={i} style={{ animationDelay: `${i * 220}ms` }}>
                            {item.note}
                          </li>
                        ))}
                      </ol>
                      <button
                        type="button"
                        className="button button-small"
                        onClick={() => {
                          setExpr(card.code);
                          setMode("step");
                          player.go(0);
                        }}
                      >
                        Step through ({card.tag})
                      </button>
                    </>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : (
          <div className="pylogic-order">
            <div className="pylogic-order-main" data-proof="expr">
              <Working key={`${expr}-${at}`} step={step} label={at === 0 ? "As written" : at >= steps.length - 1 ? "Result" : `After step ${at}`} />
              <ol className="pylogic-chain" aria-label="Steps so far">
                {steps.slice(1, at + 1).map((item, i) => (
                  <li key={`${expr}-${i}`}>{item.note ?? item.error}</li>
                ))}
              </ol>
            </div>
            <div data-proof="ladder">
              <LadderPicture level={step.error ? -1 : level} used={used} />
            </div>
          </div>
        )}
      </DemoFrame>
      <PracticeDock
        topicId="pylogic"
        conceptId="py-lg-order"
        revealed={revealed}
        items={[
          {
            kind: "choice",
            prompt: "What does print(not False and True) display?",
            options: ["True", "False"],
            answer: 0,
            explain: "not False is True; then True and True is True.",
            hint: "Do the not part first, then the and.",
            proof: '[data-proof="ladder"]',
          },
          {
            kind: "choice",
            prompt: "Which order does Python use for logical operators?",
            options: ["not, then and, then or", "or, then and, then not", "Left to right only"],
            answer: 0,
            explain: "not first, then and, then or. Brackets are always evaluated first.",
            hint: "Read the staircase from top to bottom.",
            proof: '[data-proof="ladder"]',
          },
          {
            kind: "choice",
            prompt: "What is the final output of (5 > 3) and (2 > 4) or not (10 == 10)?",
            options: ["False", "True"],
            answer: 0,
            explain: "True and False or False → False or False → False.",
            hint: "Pick A2 (a) and press Play all.",
            proof: '[data-proof="expr"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------------- 5. Range check */

const RANGE = "age = int(input())      # user types 25\neligible = age >= 18 and age <= 60\nprint(eligible)";

function NumberLinePicture({ age, stage }: { age: number; stage: number }) {
  const x = (value: number) => 14 + (Math.max(0, Math.min(100, value)) / 100) * 272;
  const low = age >= 18;
  const high = age <= 60;
  const inside = low && high;
  return (
    <Picture
      label={`Age ${age} on a number line from 0 to 100. The allowed range 18 to 60 is between two gates. ${inside ? "Inside" : "Outside"} the range.`}
      viewBox="0 0 300 104"
      className="pylogic-line"
      caption="Two gates: the age must pass the 18 gate and the 60 gate."
    >
      {stage >= 2 ? <rect x={x(18)} y={34} width={x(100) - x(18)} height={16} rx={4} className={low ? "pic-ok pylogic-band" : "pic-bad pylogic-band"} /> : null}
      {stage >= 3 ? <rect x={x(0)} y={52} width={x(60) - x(0)} height={8} rx={3} className={high ? "pic-ok pylogic-band" : "pic-bad pylogic-band"} /> : null}
      {stage >= 4 ? <rect x={x(18)} y={30} width={x(60) - x(18)} height={34} rx={6} className={inside ? "pic-ok pylogic-band is-both" : "pic-look pylogic-band is-both"} /> : null}
      <line x1={x(0)} y1={50} x2={x(100)} y2={50} className="pic-line" />
      {[0, 18, 60, 100].map((tick) => (
        <g key={tick}>
          <line x1={x(tick)} y1={tick === 18 || tick === 60 ? 26 : 44} x2={x(tick)} y2={56} className={tick === 18 || tick === 60 ? "pylogic-gate" : "pic-line"} />
          <text x={x(tick)} y={78} textAnchor="middle" className="pic-text-sm">
            {tick}
          </text>
        </g>
      ))}
      {stage >= 1 ? (
        <g className="pylogic-marker" style={{ transform: `translateX(${x(age)}px)` }}>
          <circle cx={0} cy={50} r={9} className={stage >= 4 ? (inside ? "pic-ok" : "pic-bad") : "pic-alt"} />
          <text x={0} y={18} textAnchor="middle" className="pic-mono">
            {age}
          </text>
        </g>
      ) : null}
    </Picture>
  );
}

const RANGE_PREDICT: PredictSpec = {
  question: "For age 65, what does age >= 18 and age <= 60 give?",
  options: ["True", "False"],
  answer: 1,
  explain: "65 >= 18 is True but 65 <= 60 is False, so True and False = False.",
};

const checkAge = (text: string) => {
  const t = text.trim();
  if (!t) return "Type an age, for example 25.";
  if (/^-/.test(t)) return "An age cannot be negative.";
  if (/\./.test(t)) return "int() needs a whole number here: 25, not 25.5.";
  if (!/^\d+$/.test(t)) return `int() cannot convert "${t}": type digits only.`;
  if (Number(t) > 120) return "Keep the age between 0 and 120.";
  return null;
};

export function RangeDemo() {
  const [inputs, setInputs] = useState<string[]>(["25"]);
  const [guess, setGuess] = useState<number | null>(null);
  const full = runProgram(RANGE, inputs);
  const age = full.env.age?.t === "int" ? (full.env.age.v as number) : null;
  const shown = age ?? 0;
  const player = useStepPlayer(6, "last");
  const at = player.index;
  // Stage numbers: 0 read text, 1 int(), 2 age >= 18, 3 age <= 60, 4 and, 5 print.
  const low = shown >= 18;
  const high = shown <= 60;
  const typed = inputs[0] ?? "";
  const captions = [
    `Step 1: input() reads what the user types: "${typed}", a string.`,
    `Step 2: int("${typed}") turns it into the number ${shown}; age gets ${shown}.`,
    `Step 3: ${shown} >= 18 → ${show(low)}${low ? ": past the 18 gate." : ": too young for the 18 gate."}`,
    `Step 4: ${shown} <= 60 → ${show(high)}${high ? ": inside the 60 gate." : ": past the 60 gate."}`,
    `Step 5: ${show(low)} and ${show(high)} → ${show(low && high)}${low && high ? ", both are True." : ", and needs both True."} eligible gets ${show(low && high)}.`,
    `Step 6: print(eligible) shows ${show(low && high)}.`,
  ];
  const consoleRun: Run = age == null || at === 5 ? full : { ...full, lines: full.lines.filter((l) => l.kind !== "out") };
  const vars: VarItem[] = [
    ...(age == null ? [] : at === 0 ? [{ name: "input()", value: `"${typed}"`, type: "str", tone: "look" as const }] : [{ name: "age", value: String(age), type: "int" }]),
    ...(at >= 4 && age != null ? [{ name: "eligible", value: show(low && high), type: "bool", tone: low && high ? ("ok" as const) : ("bad" as const) }] : []),
  ];
  const line = at <= 1 ? 1 : at <= 4 ? 2 : 3;
  const setAge = (value: string) => {
    setInputs([value]);
    player.go(5);
  };

  return (
    <>
      <DemoFrame
        title="Is the age between 18 and 60?"
        caption="Type an age or move the slider, then step through: both checks must be True for and to give True."
        controls={
          <>
            <TryOwn
              label="The user types an age"
              value={typed}
              onValue={(value) => setAge(value.trim())}
              examples={["25", "65", "18", "60"].map((value) => ({ value }))}
              check={checkAge}
              inputMode="numeric"
              maxLength={4}
            />
            <Slider label="Age" value={Math.min(100, shown)} min={0} max={100} onChange={(value) => setAge(String(value))} />
            <PredictHint spec={RANGE_PREDICT} guess={guess} onGuess={setGuess} revealed={inputs[0] === "65"} />
          </>
        }
        footer={
          <div className="pylogic-foot">
            <StepPlayer steps={player} caption={age == null ? "The program is waiting for an age: type one in the Output panel or above." : captions[at]} label="Run the check step by step" />
            <div className="pylogic-io">
              <CodeView label="main.py" lines={viewOf(RANGE, age == null ? {} : { [line]: at === 5 ? "hl" : "run" })} />
              <PyConsole run={consoleRun} inputs={inputs} onInputs={(next) => setInputs(next)} />
            </div>
          </div>
        }
      >
        <div data-proof="line">
          <NumberLinePicture age={shown} stage={age == null ? 0 : at} />
        </div>
        {age != null ? (
          <div className="py-conds pylogic-conds" data-proof="conds">
            <p className={at === 2 ? "is-look" : undefined}>
              <code>{age} &gt;= 18</code> {at >= 2 ? <BoolChip key={`a${age}`} value={low} /> : <BoolChip value={null} />}
            </p>
            <span className="py-op-badge">and</span>
            <p className={at === 3 ? "is-look" : undefined}>
              <code>{age} &lt;= 60</code> {at >= 3 ? <BoolChip key={`b${age}`} value={high} /> : <BoolChip value={null} />}
            </p>
            <span className="py-eq">=</span>
            <span className={at === 4 ? "is-look" : undefined}>{at >= 4 ? <BoolChip key={`r${age}`} value={low && high} /> : <BoolChip value={null} />}</span>
          </div>
        ) : null}
        <VarBoxes items={vars} empty="age is not set yet." />
      </DemoFrame>
      <PracticeDock
        topicId="pylogic"
        conceptId="py-lg-range"
        revealed={inputs[0] !== "25"}
        items={[
          {
            kind: "choice",
            prompt: "What does the program print for age 25?",
            context: "Program: age = int(input()), then eligible = age >= 18 and age <= 60, then print(eligible).",
            options: ["True", "False"],
            answer: 0,
            explain: "25 >= 18 is True and 25 <= 60 is True.",
            hint: "Pick 25 and check both gates.",
            proof: '[data-proof="conds"]',
          },
          {
            kind: "choice",
            prompt: "Is 60 inside the range?",
            context: "Program: age = int(input()), then eligible = age >= 18 and age <= 60, then print(eligible).",
            options: ["Yes, because <= includes 60", "No"],
            answer: 0,
            explain: "60 >= 18 is True and 60 <= 60 is True, because <= includes 60.",
            hint: "<= means less than or equal to.",
            proof: '[data-proof="line"]',
          },
          {
            kind: "choice",
            prompt: "To check that age is from 18 to 60 (age >= 18 … age <= 60), which operator joins the two conditions?",
            options: ["and", "or", "not"],
            answer: 0,
            explain: "The value must be at least the lower limit and at most the upper limit.",
            hint: "Look at the word between the two checks.",
            proof: '[data-proof="conds"]',
          },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------------- 6. Library rule */

const LIB_WITH =
  'has_id = input() == "yes"         # user types yes\nfee_paid = input() == "yes"       # user types no\nscholarship = input() == "yes"    # user types yes\nallowed = has_id and (fee_paid or scholarship)\nprint("Entry allowed:", allowed)';
const LIB_WITHOUT = LIB_WITH.replace("has_id and (fee_paid or scholarship)", "has_id and fee_paid or scholarship");

function GatePicture({ open, decided }: { open: boolean; decided: boolean }) {
  return (
    <Picture label={!decided ? "The library gate waits for the answer." : open ? "The library gate is open." : "The library gate stays closed."} viewBox="0 0 200 120" className="pylogic-gate-pic">
      <rect x={20} y={8} width={160} height={22} rx={5} className="pic-main" />
      <text x={100} y={24} textAnchor="middle" className="pic-text">
        LIBRARY
      </text>
      <rect x={20} y={30} width={10} height={82} className="pic-fill" />
      <rect x={170} y={30} width={10} height={82} className="pic-fill" />
      <rect x={30} y={34} width={140} height={78} className={decided && open ? "pic-ok" : "pic-fill"} />
      <g className="pylogic-door is-left" style={{ transform: decided && open ? "scaleX(0.14)" : "none" }}>
        <rect x={32} y={34} width={68} height={78} rx={2} className={decided && !open ? "pic-bad" : "pic-alt"} />
      </g>
      <g className="pylogic-door is-right" style={{ transform: decided && open ? "scaleX(0.14)" : "none" }}>
        <rect x={100} y={34} width={68} height={78} rx={2} className={decided && !open ? "pic-bad" : "pic-alt"} />
      </g>
      {decided ? (
        <text key={String(open)} x={100} y={82} textAnchor="middle" className={open ? "pic-text pylogic-pop pylogic-big" : "pic-text pylogic-pop pylogic-big"}>
          {open ? "✓" : "✕"}
        </text>
      ) : null}
    </Picture>
  );
}

const LIB_PREDICT: PredictSpec = {
  question: "Without brackets, a scholarship student with no ID card…",
  context: "Library rule: a student needs an ID card AND (fee paid OR a scholarship). Without brackets, the code is has_id and fee_paid or scholarship.",
  options: ["is wrongly allowed in", "is correctly kept out"],
  answer: 0,
  explain: "has_id and fee_paid or scholarship is read as (has_id and fee_paid) or scholarship, so scholarship = True alone lets the student in, even with no ID card.",
};

const PRESETS = [
  { value: "yes,no,yes", label: "ID, no fee, scholarship" },
  { value: "yes,no,no", label: "ID only" },
  { value: "no,no,yes", label: "no ID, scholarship" },
];

export function LibraryDemo() {
  const [inputs, setInputs] = useState<string[]>(["yes", "no", "yes"]);
  const [brackets, setBrackets] = useState(true);
  const [triedOff, setTriedOff] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const source = brackets ? LIB_WITH : LIB_WITHOUT;
  const run = runProgram(source, inputs);
  const yes = (index: number) => (inputs[index] ?? "") === "yes";
  const expr = brackets ? `${show(yes(0))} and (${show(yes(1))} or ${show(yes(2))})` : `${show(yes(0))} and ${show(yes(1))} or ${show(yes(2))}`;
  const steps = useMemo(() => exprSteps(expr), [expr]);
  const player = useStepPlayer(steps.length + 1, "last");
  const at = player.index;
  const final = steps[steps.length - 1];
  const allowed = final.value?.t === "bool" ? final.value.v : false;
  const correct = yes(0) && (yes(1) || yes(2));
  const decided = at >= steps.length;
  const shownStep = steps[Math.max(0, Math.min(at - 1, steps.length - 1))];
  const set = (index: number, value: boolean) => {
    setInputs((current) => [0, 1, 2].map((i) => (i === index ? (value ? "yes" : "no") : (current[i] ?? "no"))));
    player.go(99);
  };
  const names = ["has_id", "fee_paid", "scholarship"];
  const caption =
    at === 0
      ? `Step 1: each answer becomes True or False: ${names.map((name, i) => `${name} = ${show(yes(i))}`).join(", ")}.`
      : at < steps.length
        ? at === 1
          ? `Step 2: fill the answers into the rule: ${expr}. ${brackets ? "The brackets go first." : "No brackets: and goes before or."}`
          : `Step ${at + 1}: ${steps[at - 1].note}.`
        : `Step ${at + 1}: ${steps[steps.length - 1].note ?? expr} → the gate ${allowed ? "opens" : "stays shut"}${allowed !== correct ? ", but the rule says it should not!" : "."}`;
  const lines: Record<number, ViewLine["tone"]> = decided ? { 4: brackets ? "hl" : "bad", 5: "hl" } : at === 0 ? { 1: "run", 2: "run", 3: "run" } : { 4: brackets ? "run" : "bad" };

  return (
    <>
      <DemoFrame
        title="The library gate"
        caption="Answer the three questions and step through the rule. Then remove the brackets and see the gate open for the wrong person."
        controls={
          <>
            <Switch label="ID card" value={yes(0)} onChange={(value) => set(0, value)} />
            <Switch label="Fee paid" value={yes(1)} onChange={(value) => set(1, value)} />
            <Switch label="Scholarship" value={yes(2)} onChange={(value) => set(2, value)} />
            <Segmented
              label="Brackets"
              value={brackets ? "on" : "off"}
              onChange={(value) => {
                setBrackets(value === "on");
                if (value === "off") setTriedOff(true);
                player.go(99);
              }}
              options={[
                { value: "on", label: "With ( )" },
                { value: "off", label: "Without ( )" },
              ]}
            />
            <Chips
              label="Try a student"
              options={PRESETS}
              value={inputs.join(",")}
              onChange={(value) => {
                setInputs(value.split(","));
                player.go(99);
              }}
            />
            <PredictHint spec={LIB_PREDICT} guess={guess} onGuess={setGuess} revealed={triedOff && !yes(0) && yes(2)} />
          </>
        }
        footer={
          <div className="pylogic-foot">
            <StepPlayer steps={player} caption={caption} label="Check the rule step by step" />
            <div className="pylogic-io is-stack">
              <div data-proof="code">
                <CodeView label="main.py" lines={viewOf(source, lines)} />
              </div>
              <PyConsole run={decided ? run : { ...run, lines: run.lines.filter((l) => l.kind === "in") }} inputs={inputs} onInputs={setInputs} />
            </div>
          </div>
        }
      >
        <div className="pylogic-gate">
          <div data-proof="gate">
            <GatePicture open={allowed} decided={decided} />
          </div>
          <div className="py-stack">
            <div className="pylogic-answers" aria-label="The answers as Booleans">
              {names.map((name, i) => (
                <span key={name} className={yes(i) ? "pylogic-ans is-t" : "pylogic-ans is-f"}>
                  <code>{name}</code> <BoolChip key={`${name}-${yes(i)}`} value={yes(i)} />
                </span>
              ))}
            </div>
            <div data-proof="expr">
              {at === 0 ? <p className="pylogic-wait">The rule: {brackets ? "has_id and (fee_paid or scholarship)" : "has_id and fee_paid or scholarship"}</p> : <Working key={`${expr}-${at}`} step={shownStep} label={decided ? "Result" : "Working"} />}
            </div>
            {decided ? (
              allowed !== correct ? (
                <p className="board-miss pylogic-shake">Wrong result: the rule needs an ID card, but the gate opened.</p>
              ) : (
                <p className="board-ok">{allowed ? "Entry allowed." : "Entry refused."}</p>
              )
            ) : null}
          </div>
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pylogic"
        conceptId="py-lg-library"
        revealed={triedOff}
        items={[
          {
            kind: "choice",
            prompt: "Which expression matches the library rule?",
            context: "Library rule: a student may enter with an ID card AND (fee paid OR a scholarship).",
            options: ["has_id and (fee_paid or scholarship)", "has_id and fee_paid or scholarship"],
            answer: 0,
            explain: "The brackets make sure the or part is checked first.",
            hint: "Try the student with no ID card and a scholarship, without brackets.",
            proof: '[data-proof="gate"]',
          },
          {
            kind: "choice",
            prompt: "ID card = yes, fee paid = no, scholarship = yes. What prints?",
            context: 'Program: allowed = has_id and (fee_paid or scholarship), then print("Entry allowed:", allowed). Each value is True for yes and False for no.',
            options: ["Entry allowed: True", "Entry allowed: False"],
            answer: 0,
            explain: "fee_paid or scholarship is False or True = True; then has_id and True is True and True = True.",
            hint: "Work out the bracket (fee_paid or scholarship) first.",
            proof: '[data-proof="expr"]',
          },
          {
            kind: "choice",
            prompt: "What does input() == \"yes\" give when the user types no?",
            options: ["False", "True", '"no"'],
            answer: 0,
            explain: 'A relational check such as input() == "yes" turns a typed answer into a Boolean value.',
            hint: "Is the text no equal to the text yes?",
            proof: '[data-proof="code"]',
          },
        ]}
      />
    </>
  );
}

