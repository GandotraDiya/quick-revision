import "../styles/py-pyops.css";
import { useState } from "react";
import { DemoFrame, Segmented, Slider } from "../components/DemoControls";
import { Chips, PracticeDock, PredictHint, type Challenge, type PredictSpec } from "./genaiPractice";
import { BoolChip, CodeView, ExprLine, PyConsole, evalExpr, exprSteps, fmt, outputs, runProgram, viewOf, type ExprStep } from "./pyEngine";
import { useCodeRun } from "./shared/CodeRunner";
import { Picture } from "./shared/Picture";
import { StepPlayer, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";
import { VarBoxes } from "./shared/VarBoxes";

/* ------------------------------------------------- shared: step-through panel */

/** The worked steps so far, oldest first. (Also used by the Logical Operators and Nested if topics.) */
export function StepLog({ steps, at }: { steps: ExprStep[]; at: number }) {
  const done = steps.slice(1, at + 1).filter((step) => step.note);
  return (
    <ol className="py-steplog" aria-label="Steps so far">
      {done.map((step, index) => (
        <li key={`${index}-${step.note}`} className={index === done.length - 1 ? "is-new" : undefined}>
          <span>{index + 1}</span> {step.note}
        </li>
      ))}
      {done.length === 0 ? <li className="is-empty">Press Step to work out the highlighted part.</li> : null}
    </ol>
  );
}

export function StepButtons({ at, last, onStep, onReset, onEnd }: { at: number; last: number; onStep: () => void; onReset: () => void; onEnd: () => void }) {
  return (
    <div className="stepper-bar">
      <button type="button" className="button button-primary ai-run" onClick={onStep}>
        {at >= last ? "⟲ Step from the start" : `Step ▶ ${at + 1} of ${last}`}
      </button>
      <button type="button" className="button button-small" onClick={at === 0 ? onEnd : onReset}>
        {at === 0 ? "Show the answer" : "Start over"}
      </button>
    </div>
  );
}

const EMPTY_RUN = runProgram("");
const NUM_RE = /^-?\d{1,6}(\.\d{1,3})?$/;
const numProblem = (text: string) => (NUM_RE.test(text.trim()) ? null : "Type a number, like 5 or 5.0.");

/* ------------------------------------------------------------- 1. /, // and % */

const DIV_PREDICT: PredictSpec = {
  question: "7 sweets for 2 children. What does 7 // 2 give?",
  options: ["3.5", "3", "1"],
  answer: 1,
  explain: "// keeps only the whole-number part: each child gets 3 whole sweets.",
};

const DIV_RE = /^\s*(\d{1,2})\s*(\/\/|\/|%)\s*(\d{1,2})\s*$/;

function divProblem(text: string): string | null {
  const m = DIV_RE.exec(text);
  if (!m) return "Write it like 7 // 2 (use /, // or %).";
  const a = Number(m[1]);
  const b = Number(m[3]);
  if (b === 0) return "Nobody to share with: dividing by 0 is a ZeroDivisionError. Use 1 to 6 children.";
  if (a < 1 || a > 20) return "Use 1 to 20 sweets.";
  if (b > 6) return "Use 1 to 6 children.";
  return null;
}

export function DivisionDemo() {
  const [sweets, setSweets] = useState(7);
  const [kids, setKids] = useState(2);
  const [op, setOp] = useState("//");
  const [guess, setGuess] = useState<number | null>(null);
  const source = `print(${sweets} / ${kids})\nprint(${sweets} // ${kids})\nprint(${sweets} % ${kids})`;
  const run = runProgram(source);
  const [exact, whole, left] = outputs(run);
  const each = Math.floor(sweets / kids);
  const rest = sweets % kids;
  const steps = useStepPlayer(each + 2, "last");
  const at = steps.index;
  const final = at >= each + 1;
  const round = Math.min(at, each);
  const bag = sweets - round * kids;
  const changed = sweets !== 7 || kids !== 2;
  const typed = `${sweets} ${op} ${kids}`;
  const opLine = op === "/" ? 1 : op === "//" ? 2 : 3;

  const caption =
    at === 0
      ? `Step 1: ${sweets} sweets in the bag and ${kids} ${kids === 1 ? "child" : "children"}. Hand out one sweet each, round by round.`
      : !final
        ? `Step ${at + 1}: round ${at} → each child now has ${at}, and ${bag} ${bag === 1 ? "is" : "are"} left in the bag.${at === each ? ` ${bag} is not enough for another round.` : ""}`
        : `Step ${at + 1}: ${sweets} // ${kids} = ${whole} whole each, ${sweets} % ${kids} = ${left} left over, and ${sweets} / ${kids} = ${exact} if the rest is cut into pieces.`;

  return (
    <>
      <DemoFrame
        title="Share the sweets"
        caption="Share the sweets round by round. // counts the whole sweets each child gets, % counts the sweets left over, / gives the exact share."
        controls={
          <>
            <TryOwn
              label="Your division"
              value={typed}
              onValue={(text) => {
                const m = DIV_RE.exec(text)!;
                setSweets(Number(m[1]));
                setOp(m[2]);
                setKids(Number(m[3]));
              }}
              check={divProblem}
              maxLength={12}
              examples={["7 // 2", "7 % 2", "10 // 3"].map((value) => ({ value }))}
            />
            <Slider label="Sweets" value={sweets} min={1} max={20} onChange={setSweets} />
            <Slider label="Children" value={kids} min={1} max={6} onChange={setKids} />
            <PredictHint spec={DIV_PREDICT} guess={guess} onGuess={setGuess} revealed={changed} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={viewOf(source, final ? { [opLine]: "hl" } : {})} />
            <PyConsole run={final ? run : EMPTY_RUN} empty="Step to the end to print the answers." />
          </div>
        }
      >
        <div className="po po-stage">
          <div className="py-share po-share" aria-label={`${sweets} sweets for ${kids} children: ${each} each, ${rest} left over.`}>
            {Array.from({ length: kids }, (_, kid) => (
              <div key={kid} className="py-kid">
                <span className="py-kid-face" aria-hidden="true" />
                <span className="py-kid-sweets">
                  {Array.from({ length: round }, (_, index) => (
                    <i key={`${sweets}-${kids}-${index}`} className="py-sweet" style={{ animationDelay: `${kid * 60}ms` }} />
                  ))}
                </span>
                <small>{round} each</small>
              </div>
            ))}
            <div className={final ? "py-kid is-left po-jar is-done" : "py-kid is-left po-jar"} data-proof="jar">
              <span className="py-kid-face is-jar" aria-hidden="true" />
              <span className="py-kid-sweets">
                {Array.from({ length: bag }, (_, index) => (
                  <i key={`${sweets}-${kids}-r${index}`} className="py-sweet is-left" />
                ))}
              </span>
              <small>{final ? `${rest} left` : `${bag} in bag`}</small>
            </div>
          </div>
          <div className="po-trio" data-proof="trio">
            {[
              { o: "/", t: "exact share", v: exact },
              { o: "//", t: "whole sweets each", v: whole },
              { o: "%", t: "left over", v: left },
            ].map((item) => (
              <p key={item.o} className={item.o === op ? "is-mine" : undefined}>
                <b>{item.o}</b> {item.t}{" "}
                <code key={`${final}-${item.v}`} className={final ? "is-on" : undefined}>
                  {final ? item.v : "?"}
                </code>
              </p>
            ))}
          </div>
          <StepPlayer steps={steps} caption={caption} label="Share the sweets step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyops"
        conceptId="py-op-div"
        revealed={changed || steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "Which operator gives the remainder after division?",
            options: ["%", "//", "/"],
            answer: 0,
            explain: "% (modulus) gives the remainder after division.",
            hint: "Which result matches the sweets left in the jar?",
            proof: '[data-proof="jar"]',
          },
          {
            kind: "choice",
            prompt: "What does 7 / 2 give?",
            options: ["3.5", "3", "1"],
            answer: 0,
            explain: "/ divides and always gives a float.",
            hint: "/ gives the exact share, even half a sweet.",
            proof: '[data-proof="trio"]',
          },
          {
            kind: "choice",
            prompt: "What does 10 // 3 give?",
            options: ["3", "3.3333333333333335", "1"],
            answer: 0,
            explain: "// keeps only the whole-number part.",
            hint: "Try the 10 // 3 chip: how many whole sweets does each child get?",
            proof: '[data-proof="trio"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------------- 2. = vs == */

const EQ_PREDICT: PredictSpec = {
  question: "After x = 5, what does print(x == 8) display?",
  options: ["True", "False", "8"],
  answer: 1,
  explain: "== checks whether two values are equal; 5 and 8 are not, so it gives False.",
};

/** A balance: == checks whether both sides hold the same value. */
function ScalePic({ left, right, equal, ready }: { left: string | null; right: string; equal: boolean; ready: boolean }) {
  const tilt = !ready || equal ? 0 : Number(left) > Number(right) ? -8 : 8;
  return (
    <Picture
      className="po-pic"
      label={`Comparing ${left ?? "x"} and ${right}: ${ready ? (equal ? "balanced, True" : "not balanced, False") : "not compared yet"}.`}
      viewBox="0 0 220 122"
      caption="A balance: == checks if both sides hold the same value."
    >
      <rect x={104} y={32} width={12} height={74} rx={3} className="pic-fill" />
      <rect x={70} y={104} width={80} height={12} rx={4} className="pic-fill" />
      <g className="po-tilt" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "110px 32px" }}>
        <rect x={20} y={28} width={180} height={7} rx={3} className="pic-main" />
        <rect x={12} y={44} width={64} height={36} rx={8} className="pic-alt" />
        <text key={`l-${left}`} x={44} y={68} textAnchor="middle" className="pic-mono po-pop">
          {left ?? "?"}
        </text>
        <rect x={144} y={44} width={64} height={36} rx={8} className={ready ? (equal ? "pic-ok" : "pic-bad") : "pic-fill"} />
        <text key={`r-${right}-${ready}`} x={176} y={68} textAnchor="middle" className="pic-mono po-pop">
          {ready ? right : "?"}
        </text>
      </g>
      <circle cx={110} cy={31} r={8} className={ready ? (equal ? "pic-ok" : "pic-bad") : "pic-look"} />
    </Picture>
  );
}

export function EqualsDemo() {
  const [mode, setMode] = useState<"assign" | "compare">("compare");
  const [x, setX] = useState("5");
  const [other, setOther] = useState("8");
  const [guess, setGuess] = useState<number | null>(null);
  const source = mode === "assign" ? `x = ${x}\nprint(x)` : `x = ${x}\nprint(x == ${other})`;
  const run = runProgram(source);
  const result = outputs(run)[0] ?? "";
  const equal = result === "True";
  const steps = useStepPlayer(mode === "assign" ? 2 : 4, "last");
  const at = steps.index;
  const final = at >= steps.last;

  const caption =
    at === 0
      ? `Step 1: x = ${x} → one = stores: the value ${x} goes into the box x.`
      : mode === "assign"
        ? `Step 2: print(x) looks inside the box → ${result}.`
        : at === 1
          ? `Step 2: x == ${other} first reads the box: x is ${x}.`
          : at === 2
            ? `Step 3: two == compare ${x} and ${other} → ${equal ? "the same value, so True" : "different values, so False"}.`
            : `Step 4: print shows ${result}.`;

  return (
    <>
      <DemoFrame
        title="One = stores, two == compare"
        caption="Step through: with = the value goes into the box called x. With == the balance compares two values and gives True or False."
        controls={
          <>
            <Segmented
              label="Operator"
              value={mode}
              onChange={setMode}
              options={[
                { value: "assign", label: "x = value" },
                { value: "compare", label: "x == value" },
              ]}
            />
            <TryOwn label="x = …" value={x} onValue={(text) => setX(text.trim())} check={numProblem} inputMode="decimal" maxLength={10} examples={["5", "8"].map((value) => ({ value }))} />
            {mode === "compare" ? (
              <TryOwn label="Compare with x == …" value={other} onValue={(text) => setOther(text.trim())} check={numProblem} inputMode="decimal" maxLength={10} examples={["5", "8", "5.0"].map((value) => ({ value }))} />
            ) : null}
            <PredictHint spec={EQ_PREDICT} guess={guess} onGuess={setGuess} revealed={mode === "compare" && x === "5" && other === "8"} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={viewOf(source, { [at === 0 ? 1 : 2]: final ? "hl" : "run" })} />
            <PyConsole run={final ? run : EMPTY_RUN} empty="Step to the end to print." />
          </div>
        }
      >
        <div className="po po-stage">
          <div className="po-eq">
            <div className="py-assign po-assign" data-proof="box" aria-label={`x = ${x}: the value ${x} is stored in x`}>
              <span key={`${x}-${at === 0}`} className="py-assign-val po-val">
                {x}
              </span>
              <span className="py-assign-arrow" aria-hidden="true">
                →
              </span>
              <span className={at >= 1 && mode === "compare" && at < 3 ? "po-box is-look" : "po-box"}>
                <span className="po-box-label">x</span>
                <code key={x} className="po-box-value">
                  {x}
                </code>
              </span>
            </div>
            {mode === "compare" ? (
              <div data-proof="scale" className="po-scale">
                <ScalePic left={at >= 1 ? x : null} right={other} equal={equal} ready={at >= 2} />
                <p className="py-center po-verdict">
                  <code>x == {other}</code> → <BoolChip key={`${at >= 2}-${result}`} value={at >= 2 ? equal : null} />
                </p>
              </div>
            ) : null}
          </div>
          <StepPlayer steps={steps} caption={caption} label="Run it step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyops"
        conceptId="py-op-eq"
        revealed={mode === "compare" && other === "8"}
        items={[
          {
            kind: "choice",
            prompt: "Which operator stores a value in a variable?",
            options: ["=", "=="],
            answer: 0,
            explain: "= is the assignment operator.",
            hint: "Which line puts a value into the box x?",
            proof: '[data-proof="box"]',
          },
          {
            kind: "choice",
            prompt: "After x = 5, what does x == 5 give?",
            options: ["True", "5"],
            answer: 0,
            explain: "== checks whether two values are equal and returns True or False.",
            hint: "== asks a yes/no question. Set Compare with to 5 and look at the balance.",
            proof: '[data-proof="scale"]',
          },
          {
            kind: "choice",
            prompt: "What kind of operator is ==?",
            options: ["A relational operator", "The assignment operator"],
            answer: 0,
            explain: "== is a relational operator.",
            hint: "== compares two values, like <, > and != do.",
            proof: '[data-proof="scale"]',
          },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------- 3 and 4. Stepping expressions */

/** Which level of the order the highlighted part belongs to: 0 brackets, 1 powers, 2 * / // %, 3 + -. */
function levelAt(step: ExprStep | undefined): number {
  if (!step) return -1;
  const i = step.segs.findIndex((seg) => seg.tone === "hl");
  if (i < 0) return -1;
  if (step.segs[i - 1]?.text.endsWith("(")) return 0;
  const text = ` ${step.segs[i].text} `;
  if (text.includes(" ** ")) return 1;
  if (/\s(\*|\/\/|\/|%)\s/.test(text)) return 2;
  if (/\s(\+|-)\s/.test(text)) return 3;
  return -1;
}

const LEVEL_WHY = ["brackets come first", "powers come first", "* / // % come before + and −, left to right", "only + and − are left, left to right"];

function opNote(note: string) {
  const left = note.split(" = ")[0] ?? "";
  if (/\s\/\/\s/.test(left)) return " → // keeps the whole part";
  if (/\s\/\s/.test(left)) return " → / always gives a float";
  if (/\s%\s/.test(left)) return " → % gives the remainder";
  if (/\s\*\*\s/.test(left)) return " → a power";
  return "";
}

function exprCaption(steps: ExprStep[], at: number) {
  const step = steps[at];
  const hl = step.segs.find((seg) => seg.tone === "hl")?.text;
  if (step.error) return `Step ${at + 1}: Python stops → ${step.error}.`;
  if (at === 0) return hl ? `Step 1: as written. Python works out ${hl} first, because ${LEVEL_WHY[levelAt(step)] ?? "it is next"}.` : "Step 1: a single value, nothing to work out.";
  const next = hl ? ` Next: ${hl} (${LEVEL_WHY[levelAt(step)] ?? "next"}).` : " That is the answer.";
  return `Step ${at + 1}: ${step.note}${opNote(step.note ?? "")}.${next}`;
}

function exprProblem(text: string): string | null {
  if (!text.trim()) return "Type a calculation, like 18 / 3 * 2 + 1.";
  if (/[^0-9+\-*/%().\s]/.test(text)) return "Use only numbers, brackets and + - * / // % **.";
  const steps = exprSteps(text);
  if (steps.length === 1 && steps[0].error) return "Not complete yet: check the numbers, operators and brackets.";
  if (steps.length === 1) return "Add an operator, like 2 + 3.";
  if (steps.length > 9) return "Keep it to 8 operations or fewer.";
  return null;
}

/** Stairs of priority: Python works on the top step that still has work. */
function LadderPic({ levels, on }: { levels: string[]; on: number }) {
  return (
    <Picture className="po-pic po-ladder" label={`Order of operations. Now: ${levels[on] ?? "done"}.`} viewBox={`0 0 240 ${levels.length * 32 + 4}`} caption="Go down the stairs: the top step that still has work goes first.">
      {levels.map((label, i) => (
        <g key={label}>
          <rect x={4 + i * 10} y={4 + i * 32} width={232 - i * 10} height={28} rx={6} className={i === on ? "pic-look po-rung is-on" : "pic-fill po-rung"} />
          <text x={14 + i * 10} y={23 + i * 32} className={i === on ? "pic-text" : "pic-text-sm po-rung-text"}>
            {label}
          </text>
        </g>
      ))}
    </Picture>
  );
}

function StepDemo({
  title,
  caption,
  options,
  predict,
  revealedWhen,
  concept,
  items,
  levels,
}: {
  title: string;
  caption: string;
  options: { value: string; label: string }[];
  predict: PredictSpec;
  revealedWhen: (picked: Set<string>, stepped: boolean) => boolean;
  concept: string;
  items: Challenge[];
  levels: string[];
}) {
  const [expr, setExpr] = useState(options[0].value);
  const [picked, setPicked] = useState<Set<string>>(new Set([options[0].value]));
  const [guess, setGuess] = useState<number | null>(null);
  const ex = exprSteps(expr);
  const steps = useStepPlayer(ex.length, "last");
  const at = Math.min(steps.index, ex.length - 1);
  const step = ex[at];
  const final = at >= ex.length - 1;
  const source = `print(${expr.trim()})`;
  const run = runProgram(source);
  const revealed = revealedWhen(picked, steps.moved);

  return (
    <>
      <DemoFrame
        title={title}
        caption={caption}
        controls={
          <>
            <TryOwn
              label="Your calculation"
              value={expr}
              onValue={(text) => {
                setExpr(text);
                setPicked((current) => new Set(current).add(text.trim()));
              }}
              check={exprProblem}
              maxLength={30}
              examples={options.map((option) => ({ value: option.value }))}
            />
            <PredictHint spec={predict} guess={guess} onGuess={setGuess} revealed={revealed} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={viewOf(source, { 1: final ? (run.errorLine ? "bad" : "ok") : "run" })} />
            <PyConsole run={final ? run : EMPTY_RUN} empty="Step to the end to print the answer." />
          </div>
        }
      >
        <div className="po po-stage">
          <div data-proof="ladder">
            <LadderPic levels={levels} on={levelAt(step)} />
          </div>
          <div data-proof="expr" className="po-expr">
            <ExprLine key={`${expr}-${at}`} step={step} label={at === 0 ? "As written" : final ? "Result" : `After step ${at}`} />
          </div>
          <div data-proof="log">
            <StepLog steps={ex} at={at} />
          </div>
          <StepPlayer steps={steps} caption={exprCaption(ex, at)} label="Work it out step by step" />
        </div>
      </DemoFrame>
      <PracticeDock topicId="pyops" conceptId={concept} revealed={revealed} items={items} />
    </>
  );
}

export function BodmasDemo() {
  return (
    <StepDemo
      title="Work it out step by step"
      caption="Step through the calculation: the amber part is worked out next. Switch the brackets on or off and watch the order, and the answer, change."
      options={[
        { value: "18 / 3 * 2 + 1", label: "No brackets" },
        { value: "18 / (3 * 2) + 1", label: "With brackets" },
      ]}
      levels={["B  Brackets ( )", "O  Orders (powers) **", "DM  / * // %  left to right", "AS  + −  left to right"]}
      predict={{
        question: "With brackets, 18 / (3 * 2) + 1 gives…",
        options: ["13.0", "4.0", "4"],
        answer: 1,
        explain: "Brackets first: 3 * 2 = 6, then 18 / 6 = 3.0, then 3.0 + 1 = 4.0.",
      }}
      revealedWhen={(picked) => picked.has("18 / (3 * 2) + 1")}
      concept="py-op-bodmas"
      items={[
        {
          kind: "choice",
          prompt: "In 18 / 3 * 2 + 1, what is worked out first?",
          options: ["18 / 3 (left to right)", "3 * 2", "2 + 1"],
          answer: 0,
          explain: "Division and multiplication have equal priority and are done from left to right.",
          hint: "/ and * are on the same step of the stairs, so go left to right.",
          proof: '[data-proof="ladder"]',
        },
        {
          kind: "choice",
          prompt: "Why is the answer 13.0 and not 13?",
          options: ["The / operator always gives a float", "Python rounds the answer"],
          answer: 0,
          explain: "The / operator always gives a float.",
          hint: "Look at the first worked step: what does 18 / 3 give?",
          proof: '[data-proof="log"]',
        },
        {
          kind: "choice",
          prompt: "What does 18 / (3 * 2) + 1 give?",
          options: ["4.0", "13.0"],
          answer: 0,
          explain: "Brackets first: 3 * 2 = 6, 18 / 6 = 3.0, 3.0 + 1 = 4.0.",
          hint: "Pick the 18 / (3 * 2) + 1 chip and step through.",
          proof: '[data-proof="expr"]',
        },
      ]}
    />
  );
}

export function PrecedenceDemo() {
  return (
    <StepDemo
      title="Powers first, then * / // %, then + -"
      caption="Step through example (a) 2 + 3 ** 2 * 4 // 5 - 1 and (b) 20 % 6 + 10 / 4. The stairs light up the level being worked out. Then type your own calculation."
      options={[
        { value: "2 + 3 ** 2 * 4 // 5 - 1", label: "(a)" },
        { value: "20 % 6 + 10 / 4", label: "(b)" },
      ]}
      levels={["( )  brackets", "**  powers", "* / // %  left to right", "+ −  left to right"]}
      predict={{
        question: "In 2 + 3 ** 2 * 4 // 5 - 1, what is worked out first?",
        options: ["3 ** 2", "2 + 3", "4 // 5"],
        answer: 0,
        explain: "Powers ** come first.",
      }}
      revealedWhen={(_, stepped) => stepped}
      concept="py-op-prec"
      items={[
        {
          kind: "choice",
          prompt: "What does 20 % 6 give?",
          options: ["2", "3", "3.3333333333333335"],
          answer: 0,
          explain: "% gives the remainder: 20 % 6 = 2.",
          hint: "Take out as many whole 6s from 20 as you can: what is left? Try the 20 % 6 + 10 / 4 chip.",
          proof: '[data-proof="log"]',
        },
        {
          kind: "choice",
          prompt: "What is the final output of (a) 2 + 3 ** 2 * 4 // 5 - 1?",
          options: ["8", "9", "7"],
          answer: 0,
          explain: "9, then 36, then 7, then 9, then 8.",
          hint: "Pick the 2 + 3 ** 2 * 4 // 5 - 1 chip and step to the end.",
          proof: '[data-proof="expr"]',
        },
        {
          kind: "choice",
          prompt: "Which comes first in Python's order of operations?",
          options: ["**", "*", "+"],
          answer: 0,
          explain: "Brackets first, then powers **.",
          hint: "Which operator is on the highest step after brackets?",
          proof: '[data-proof="ladder"]',
        },
      ]}
    />
  );
}

/* --------------------------------------------------------- 5. Relational operators */

const SIX = [
  { op: "==", name: "equal to", q: "are they equal" },
  { op: "!=", name: "not equal to", q: "are they different" },
  { op: "<", name: "less than", q: "is the left one smaller" },
  { op: ">", name: "greater than", q: "is the left one bigger" },
  { op: "<=", name: "less than or equal to", q: "is the left one smaller or the same" },
  { op: ">=", name: "greater than or equal to", q: "is the left one bigger or the same" },
];
const PAIRS = [
  { a: "8", b: "8.0", op: "==" },
  { a: "15", b: "12", op: "<=" },
  { a: "3.75", b: "3.7", op: ">" },
  { a: "9", b: "9", op: "!=" },
];

const REL_PREDICT: PredictSpec = {
  question: "What does 8 == 8.0 give?",
  options: ["True", "False"],
  answer: 0,
  explain: "An integer and a float with the same value are treated as equal.",
};

/** A number line: the value further right is bigger. */
function NumberLinePic({ a, b }: { a: string; b: string }) {
  const x = Number(a);
  const y = Number(b);
  const lo = Math.min(x, y);
  const hi = Math.max(x, y);
  const pad = hi - lo ? (hi - lo) * 0.35 : Math.max(1, Math.abs(lo) * 0.2);
  const pos = (v: number) => 20 + ((v - (lo - pad)) / (hi - lo + 2 * pad)) * 200;
  const px = pos(x);
  const py = pos(y);
  return (
    <Picture className="po-pic" label={`Number line: a = ${a}, b = ${b}.`} viewBox="0 0 240 100" caption="Further right on the number line means bigger.">
      <path d="M10 50 H230" className="pic-line" />
      <path d="M222 44 L230 50 L222 56" className="pic-line" />
      <g className="po-move" style={{ transform: `translateX(${px}px)` }}>
        <circle cx={0} cy={50} r={7} className="pic-main" />
        <text x={0} y={30} textAnchor="middle" className="pic-mono">
          a={a}
        </text>
      </g>
      <g className="po-move" style={{ transform: `translateX(${py}px)` }}>
        <circle cx={0} cy={50} r={x === y ? 4 : 7} className="pic-alt" />
        <text x={0} y={84} textAnchor="middle" className="pic-mono">
          b={b}
        </text>
      </g>
    </Picture>
  );
}

export function RelationalDemo() {
  const [a, setA] = useState("15");
  const [b, setB] = useState("20");
  const [focus, setFocus] = useState<string | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const steps = useStepPlayer(6, "last");
  const at = steps.index;
  const source = `a = ${a}\nb = ${b}\nprint(a == b, a != b, a < b)\nprint(a > b, a <= b, a >= b)`;
  const run = runProgram(source);
  const pairKey = `${a}|${b}`;
  const results = SIX.map((item) => {
    const { value } = evalExpr(`${a} ${item.op} ${b}`);
    return value && value.t === "bool" ? value.v : null;
  });
  const now = SIX[at];
  const caption = `Step ${at + 1}: ${a} ${now.op} ${b} asks “${now.q}?” → ${results[at] ? "yes, so True" : "no, so False"}.`;

  return (
    <>
      <DemoFrame
        title="Six ways to compare"
        caption="Type two numbers and step through the six relational operators. Each one asks a yes/no question and gives True or False."
        controls={
          <>
            <div className="po-two">
              <TryOwn label="a" value={a} onValue={(text) => setA(text.trim())} check={numProblem} inputMode="decimal" maxLength={10} />
              <TryOwn label="b" value={b} onValue={(text) => setB(text.trim())} check={numProblem} inputMode="decimal" maxLength={10} />
            </div>
            <Chips
              label="A2 pairs"
              options={PAIRS.map((pair) => ({ value: `${pair.a}|${pair.b}`, label: `${pair.a} ${pair.op} ${pair.b}` }))}
              value={PAIRS.some((pair) => `${pair.a}|${pair.b}` === pairKey) ? pairKey : null}
              onChange={(value) => {
                const pair = PAIRS.find((item) => `${item.a}|${item.b}` === value)!;
                setA(pair.a);
                setB(pair.b);
                setFocus(pair.op);
                steps.go(SIX.findIndex((item) => item.op === pair.op));
              }}
            />
            <button
              type="button"
              className="button button-small ai-run"
              onClick={() => {
                setA("15");
                setB("20");
                setFocus(null);
              }}
            >
              Back to 15 and 20
            </button>
            <PredictHint spec={REL_PREDICT} guess={guess} onGuess={setGuess} revealed={pairKey === "8|8.0"} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={viewOf(source, { [at < 3 ? 3 : 4]: "hl" })} />
            <PyConsole run={run} />
          </div>
        }
      >
        <div className="po po-stage">
          <div data-proof="line">
            <NumberLinePic a={a} b={b} />
          </div>
          <table className="py-rel po-rel" data-proof="table">
            <tbody>
              {SIX.map((item, i) => {
                const hot = focus === item.op && PAIRS.some((pair) => pair.op === item.op && `${pair.a}|${pair.b}` === pairKey);
                return (
                  <tr key={item.op} className={i === at ? "is-now" : hot ? "is-focus" : i > at ? "is-later" : undefined}>
                    <th scope="row">
                      <code>{item.op}</code>
                    </th>
                    <td className="py-rel-name">{item.name}</td>
                    <td>
                      <code>
                        {a} {item.op} {b}
                      </code>
                    </td>
                    <td>
                      <BoolChip key={`${pairKey}-${item.op}-${i <= at}`} value={i <= at ? results[i] : null} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <StepPlayer steps={steps} caption={caption} label="Compare one operator at a time" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyops"
        conceptId="py-op-rel"
        revealed={pairKey !== "15|20" || steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "What does 15 <= 12 give?",
            options: ["False", "True"],
            answer: 0,
            explain: "15 is greater than 12, so the result is False.",
            hint: "Pick the 15 <= 12 pair: is 15 to the left of 12 on the number line?",
            proof: '[data-proof="line"]',
          },
          {
            kind: "choice",
            prompt: "What does 9 != 9 give?",
            options: ["False", "True"],
            answer: 0,
            explain: "Both values are the same, so the result is False.",
            hint: "!= asks “are they different?”",
            proof: '[data-proof="table"]',
          },
          {
            kind: "choice",
            prompt: "What do relational operators always return?",
            options: ["True or False", "A number"],
            answer: 0,
            explain: "They always return a Boolean result, True or False.",
            hint: "Look down the last column of the table.",
            proof: '[data-proof="table"]',
          },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------------ 6. Bill split */

const BILL = 'bill = int(input())      # user types 1250\nn = int(input())         # user types 4\nprint("Exact share:", bill / n)\nprint("Whole share:", bill // n)\nprint("Left over:", bill % n)';
const BILLS = [
  ["1250", "4"],
  ["1000", "3"],
  ["99", "4"],
];

const BILL_PREDICT: PredictSpec = {
  question: "A bill of 1250 for 4 friends. What does 1250 % 4 give?",
  options: ["2", "312", "312.5"],
  answer: 0,
  explain: "312 × 4 = 1248 and 1250 − 1248 = 2.",
};

/** A restaurant receipt: the two values the program reads. */
function ReceiptPic({ bill, n, at }: { bill: string | null; n: string | null; at: number }) {
  return (
    <Picture className="po-pic" label={`Receipt: bill ${bill ?? "not read yet"}, friends ${n ?? "not read yet"}.`} viewBox="0 0 240 96" caption="The bill and the number of friends come from input().">
      <path d="M40 4 H200 V84 L188 92 L176 84 L164 92 L152 84 L140 92 L128 84 L116 92 L104 84 L92 92 L80 84 L68 92 L56 84 L40 92 Z" className="pic-fill" />
      <text x={54} y={30} className="pic-text-sm">
        Bill
      </text>
      <text key={`b-${bill}`} x={186} y={30} textAnchor="end" className={at === 0 ? "pic-text po-pop po-now" : "pic-text po-pop"}>
        {bill != null ? `₹${bill}` : "?"}
      </text>
      <path d="M54 42 H186" className="pic-line po-dash" />
      <text x={54} y={66} className="pic-text-sm">
        Friends
      </text>
      <text key={`n-${n}`} x={186} y={66} textAnchor="end" className={at === 1 ? "pic-text po-pop po-now" : "pic-text po-pop"}>
        {n ?? "?"}
      </text>
    </Picture>
  );
}

export function BillDemo() {
  const [inputs, setInputs] = useState<string[]>(["1250", "4"]);
  const [guess, setGuess] = useState<number | null>(null);
  const r = useCodeRun(BILL, inputs, "last");
  const ran = new Set(r.shown.trace);
  const env = r.shown.env;
  const bill = env.bill;
  const n = env.n;
  const ready = bill?.t === "int" && n?.t === "int" && n.v > 0 && !r.full.errorLine;
  const whole = ready ? Math.floor(bill.v / n.v) : 0;
  const left = ready ? bill.v - whole * n.v : 0;
  const friends = ready ? Math.min(n.v, 8) : 0;
  const changed = inputs.join("|") !== "1250|4";

  return (
    <>
      <DemoFrame
        title="Split the bill"
        caption="Step through the program: input() reads the bill and the friends, int() makes them numbers, then / // and % share the bill. Type your own values in the Output panel."
        controls={
          <>
            <Chips label="Bill and friends" options={BILLS.map(([x, y]) => ({ value: `${x}|${y}`, label: `₹${x} ÷ ${y}` }))} value={inputs.join("|")} onChange={(value) => setInputs(value.split("|"))} />
            <dl className="measures po-measures">
              <div>
                <dt>Exact share (/)</dt>
                <dd>{ready && ran.has(3) ? fmt({ t: "float", v: bill.v / n.v }) : "–"}</dd>
              </div>
              <div>
                <dt>Whole share (//)</dt>
                <dd>{ready && ran.has(4) ? whole : "–"}</dd>
              </div>
              <div>
                <dt>Left over (%)</dt>
                <dd>{ready && ran.has(5) ? left : "–"}</dd>
              </div>
            </dl>
            <PredictHint spec={BILL_PREDICT} guess={guess} onGuess={setGuess} revealed={changed || r.steps.moved} />
          </>
        }
        footer={
          <div className="py-pair">
            <CodeView label="main.py" lines={r.lines} />
            <div data-proof="out">
              <PyConsole run={r.shown} inputs={inputs} onInputs={setInputs} />
            </div>
          </div>
        }
      >
        <div className="po po-stage">
          <ReceiptPic bill={bill ? fmt(bill) : null} n={n ? fmt(n) : null} at={r.steps.index} />
          <VarBoxes items={r.vars} empty="No variables yet: input() is waiting." />
          {ready && ran.has(4) ? (
            <div className="py-share po-share" aria-label={`Each friend pays ${whole} rupees; ${left} rupees left over.`}>
              <div className="po-coins" data-proof="coins">
                {Array.from({ length: friends }, (_, index) => (
                  <div key={`${inputs.join("-")}-${index}`} className="py-kid">
                    <span className="py-coin-stack po-coin-stack" style={{ animationDelay: `${index * 80}ms` }}>
                      ₹
                    </span>
                    <small>₹{whole}</small>
                  </div>
                ))}
                {n.v > friends ? <span className="py-dim-ink">+{n.v - friends} more</span> : null}
              </div>
              {ran.has(5) ? (
                <div className="py-kid is-left po-left" data-proof="left">
                  <span className="py-kid-sweets">
                    {Array.from({ length: Math.min(left, 12) }, (_, index) => (
                      <i key={`${inputs.join("-")}-c${index}`} className="py-coin po-coin" style={{ animationDelay: `${index * 80}ms` }} />
                    ))}
                  </span>
                  <small>₹{left} left</small>
                </div>
              ) : null}
            </div>
          ) : !ready && r.full.done === false && !r.full.waiting && r.full.errorLine ? (
            <p className="board-miss">Enter whole numbers for the bill and the friends (not 0).</p>
          ) : r.full.waiting ? (
            <p className="board-miss">Type the bill and the number of friends in the Output panel.</p>
          ) : (
            <p className="po-wait">Step on to line 4 to share the bill.</p>
          )}
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyops"
        conceptId="py-op-bill"
        revealed={changed || r.steps.moved}
        items={[
          {
            kind: "choice",
            prompt: "What does 1250 // 4 give?",
            context: "A bill of ₹1250 is split equally among 4 friends.",
            options: ["312", "312.5", "2"],
            answer: 0,
            explain: "// gives only the whole-number part.",
            hint: "// gives whole rupees only: look at each friend's coins.",
            proof: '[data-proof="coins"]',
          },
          {
            kind: "choice",
            prompt: "Which operator gives the exact share as a float?",
            context: "A bill of ₹1250 is split equally among 4 friends.",
            options: ["/", "//", "%"],
            answer: 0,
            explain: "/ gives the exact answer as a float: 1250 / 4 = 312.5.",
            hint: "Which line of the Output shows 312.5?",
            proof: '[data-proof="out"]',
          },
          {
            kind: "choice",
            prompt: "Each friend pays ₹312. How much remains to be paid?",
            context: "A bill of ₹1250 is split equally among 4 friends.",
            options: ["₹2", "₹0", "₹0.5"],
            answer: 0,
            explain: "4 × 312 = 1248, and 1250 % 4 = 2, so ₹2 remains to be paid.",
            hint: "Look at the coins left over after everyone pays.",
            proof: '[data-proof="left"]',
          },
        ]}
      />
    </>
  );
}
