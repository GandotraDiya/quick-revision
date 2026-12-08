import "../styles/py-pyif.css";
import { Fragment, useState, type CSSProperties } from "react";
import { DemoFrame, Readout, Segmented, Slider } from "../components/DemoControls";
import { Chips, PracticeDock, PredictHint, type PredictSpec } from "./genaiPractice";
import { BoolChip, CodeEditor, CodeView, PyConsole, exprSteps, outputs, runProgram, stripComment, type Run, type ViewLine } from "./pyEngine";
import { useCodeRun } from "./shared/CodeRunner";
import { Picture } from "./shared/Picture";
import { ReplayButton, StepPlayer, useReplay, useStepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";
import { VarBoxes } from "./shared/VarBoxes";

/* --------------------------------------------------------------- shared parts */

/** Lines that ran stay normal, lines that never ran are greyed, an error line is red. */
export function ranTones(source: string, run: Run, mark: "ok" | null = null): Record<number, ViewLine["tone"]> {
  const ran = new Set(run.trace);
  const tones: Record<number, ViewLine["tone"]> = {};
  source.split("\n").forEach((raw, index) => {
    const code = stripComment(raw).trim();
    if (!code) return;
    if (!ran.has(index + 1)) tones[index + 1] = "skip";
    else if (mark && /^print\(/.test(code)) tones[index + 1] = mark;
  });
  if (run.errorLine) tones[run.errorLine] = "bad";
  return tones;
}

/** `out` is an optional short label for pictures (for example "Grade: B"). */
export type Branch = { cond: string | null; block: string; line: number; out?: string };
type BranchState = "true" | "false" | "skip";

export function branchStates(branches: Branch[], run: Run): BranchState[] {
  return branches.map((branch) => {
    if (branch.cond == null) return run.trace.includes(branch.line) ? "true" : "skip";
    if (!(branch.line in run.conds)) return "skip";
    return run.conds[branch.line] ? "true" : "false";
  });
}

/**
 * A flowchart of an if / elif / else chain: each condition, its block, and the path the program took.
 * `current` is the line running right now (amber outline); `finished` is false while stepping, so rows not reached yet say "waiting".
 * `endLine` is the line the end pill stands for, so it can light up when the program reaches it.
 */
export function Chain({
  branches,
  run,
  end = "Next line",
  current = null,
  finished = true,
  endLine,
}: {
  branches: Branch[];
  run: Run;
  end?: string;
  current?: number | null;
  finished?: boolean;
  endLine?: number;
}) {
  const states = branchStates(branches, run);
  const taken = states.indexOf("true");
  const skippedAll = branches.every((branch) => branch.cond != null) && states.every((state) => state === "false");
  return (
    <ol className="py-flow pyif-chain" aria-label="Flowchart">
      {branches.map((branch, index) => {
        const state = states[index];
        const later = taken !== -1 && index > taken;
        const waiting = state === "skip" && !later && !finished;
        const note =
          state === "true"
            ? run.trace.includes(branch.line + 1)
              ? "runs"
              : "runs next"
            : state === "false"
              ? "skipped"
              : later
                ? branch.cond == null
                  ? "skipped"
                  : "not checked"
                : waiting
                  ? "waiting"
                  : "not checked";
        const now = current === branch.line ? " is-now" : current === branch.line + 1 ? " is-now-block" : "";
        return (
          <li key={`${branch.line}-${branch.cond}`} className={`py-flow-row is-${waiting ? "wait" : state}${now}`}>
            <span className={branch.cond == null ? "py-flow-cond is-else" : "py-flow-cond"}>
              <code>{branch.cond ?? "else"}</code>
              {branch.cond != null ? <BoolChip key={`${state}-${run.trace.length}`} value={state === "skip" ? null : state === "true"} /> : null}
            </span>
            <span className="py-flow-arrow" aria-hidden="true">
              {state === "true" ? "→" : "·"}
            </span>
            <span className="py-flow-block">
              <code>{branch.block}</code>
              <small>{note}</small>
            </span>
          </li>
        );
      })}
      <li className={`py-flow-end${skippedAll ? " is-true" : ""}${endLine != null && current === endLine ? " is-now" : ""}`}>
        <span>
          {skippedAll ? "Block skipped → " : ""}
          {end}
        </span>
      </li>
    </ol>
  );
}

/** Friendly check for a whole-number input, so int() never gets something it cannot convert. */
export function intCheck(name: string, min: number, max: number) {
  return (text: string) => {
    const value = text.trim();
    if (!value) return `Type a whole number for ${name}.`;
    if (!/^-?\d+$/.test(value)) return `“${value}” is not a whole number. int() would stop with a ValueError, so try something like ${Math.max(min, 0) + 7}.`;
    const number = Number(value);
    if (number < min || number > max) return `Keep ${name} between ${min} and ${max}.`;
    return null;
  };
}

/** The values used by a step run, as returned by useCodeRun. */
export type CodeRun = ReturnType<typeof useCodeRun>;

/** Code with the running line, variable lockers and Output, side by side under the stage. */
export function RunPanel({
  r,
  label = "main.py",
  inputs,
  onInputs,
  empty,
  showVars = true,
}: {
  r: CodeRun;
  label?: string;
  inputs?: string[];
  onInputs?: (inputs: string[]) => void;
  empty?: string;
  showVars?: boolean;
}) {
  return (
    <div className="pyif-run">
      <CodeView label={label} lines={r.lines} />
      <div className="pyif-run-side" data-proof="out">
        {showVars ? <VarBoxes items={r.vars} /> : null}
        <PyConsole run={r.shown} inputs={inputs} onInputs={onInputs} empty={r.steps.atEnd ? empty : "Nothing printed yet."} />
      </div>
    </div>
  );
}

/** An expression shrinking to one value, one stage at a time: 42 % 5 == 0 → 2 == 0 → False. */
export function Reduce({ code, label, proof }: { code: string; label?: string; proof?: string }) {
  const stages = exprSteps(code);
  const replay = useReplay();
  return (
    <p key={`${code}-${replay.key}`} className="pyif-reduce" data-proof={proof} aria-label={`${code} works out step by step`}>
      {label ? <span className="pyif-reduce-label">{label}</span> : null}
      {stages.map((stage, index) => {
        const last = index === stages.length - 1;
        const text = stage.error ?? stage.segs.map((seg) => seg.text).join("");
        const tone = last && stage.value?.t === "bool" ? (stage.value.v ? " is-true" : " is-false") : "";
        return (
          <Fragment key={index}>
            {index ? (
              <span className="pyif-reduce-arrow" style={{ animationDelay: `${index * 380 - 120}ms` }} aria-hidden="true">
                →
              </span>
            ) : null}
            <code className={`pyif-reduce-stage${tone}`} style={{ animationDelay: `${index * 380}ms` }}>
              {text}
            </code>
          </Fragment>
        );
      })}
      {stages.length > 1 ? <ReplayButton onClick={replay.replay} /> : null}
    </p>
  );
}

const nowLine = (r: CodeRun) => (r.steps.atEnd ? null : r.line);

/* -------------------------------------------------------------------- 1. if */

const ifSource = (marks: number) => `marks = ${marks}\nif marks >= 35:\n    print("Pass")`;

const IF_PREDICT: PredictSpec = {
  question: "marks = 20. What does the program print?",
  context: 'Program: if marks >= 35: print("Pass"). There is no else.',
  options: ["Pass", "Nothing: the block is skipped", "Fail"],
  answer: 1,
  explain: "20 >= 35 is False, so the block is skipped and nothing prints.",
};

/** An exam gate: it opens only when marks >= 35 is True. */
function GatePicture({ cond, marks }: { cond: boolean | null; marks: number }) {
  const open = cond === true;
  const tone = cond == null ? "pic-look" : open ? "pic-ok" : "pic-bad";
  const x = cond == null ? 46 : open ? 190 : 100;
  return (
    <Picture
      className="pyif-pic"
      label={`Exam gate. ${cond == null ? "Not checked yet." : open ? "The gate is open: Pass." : "The gate stays shut: the block is skipped."}`}
      viewBox="0 -6 280 118"
      caption={cond == null ? "The gate checks marks >= 35 first." : open ? "True: the gate opens, the block runs." : "False: the gate stays shut, the block is skipped."}
    >
      <line x1="8" y1="98" x2="272" y2="98" className="pic-line" />
      <text x="66" y="22" textAnchor="middle" className="pic-mono">
        marks &gt;= 35 ?
      </text>
      <rect x="132" y="44" width="12" height="54" rx="3" className="pic-fill" />
      <g className="pyif-arm" style={{ transformOrigin: "138px 56px", transform: open ? "rotate(-80deg)" : "none" }}>
        <rect x="138" y="51" width="64" height="10" rx="5" className={tone} />
      </g>
      <g className={open ? "pyif-fade" : "pyif-fade pyif-dim"}>
        <rect x="226" y="60" width="48" height="30" rx="6" className="pic-ok" />
        <text x="250" y="80" textAnchor="middle" className="pic-text">
          Pass
        </text>
      </g>
      <g key={`${marks}-${String(cond)}`} className="pyif-walk" style={{ "--dx": `${46 - x}px` } as CSSProperties}>
        <rect x={x - 20} y="66" width="40" height="26" rx="13" className="pic-main" />
        <text x={x} y="84" textAnchor="middle" className="pic-mono">
          {marks}
        </text>
      </g>
    </Picture>
  );
}

export function IfDemo() {
  const [marks, setMarks] = useState(45);
  const [guess, setGuess] = useState<number | null>(null);
  const source = ifSource(marks);
  const r = useCodeRun(source);
  const run = r.shown;
  const cond = 2 in run.conds ? run.conds[2] : null;

  return (
    <>
      <DemoFrame
        title="Run the block, or skip it"
        caption="Type marks or drag the slider, then step through. When marks >= 35 is True the gate opens and Pass is printed; when it is False the block is skipped."
        controls={
          <>
            <TryOwn label="Your marks (0 to 100)" value={String(marks)} onValue={(value) => setMarks(Number(value))} examples={["45", "35", "20"].map((value) => ({ value }))} check={intCheck("marks", 0, 100)} inputMode="numeric" maxLength={4} />
            <Slider label="marks" value={marks} min={0} max={100} onChange={setMarks} />
            <PredictHint spec={IF_PREDICT} guess={guess} onGuess={setGuess} revealed={marks < 35} />
          </>
        }
        footer={<RunPanel r={r} empty="Nothing printed: the block was skipped." />}
      >
        <div className="pyif-stage">
          <div data-proof="gate">
            <GatePicture cond={cond} marks={marks} />
          </div>
          {cond != null ? <Reduce code={`${marks} >= 35`} label="Condition:" proof="cond" /> : <p className="pyif-wait">Condition: marks &gt;= 35 is checked on line 2.</p>}
          <Chain branches={[{ cond: "marks >= 35", block: 'print("Pass")', line: 2 }]} run={run} current={nowLine(r)} finished={r.steps.atEnd} end="End of program" />
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyif"
        conceptId="py-if-if"
        revealed={marks !== 45 || r.steps.moved}
        items={[
          { kind: "choice", prompt: "marks = 45. What does the program print?", context: 'Program: if marks >= 35: print("Pass"). There is no else.', options: ["Pass", "Nothing"], answer: 0, explain: "45 >= 35 is True.", hint: "Work out 45 >= 35 first: is 45 at least 35?", proof: '[data-proof="cond"]' },
          { kind: "choice", prompt: "What must follow the condition in an if statement?", options: ["A colon :", "A semicolon ;"], answer: 0, explain: "The condition is followed by a colon :.", hint: "Look at the very end of line 2 in main.py.", proof: ".pyif-run .py-row:nth-child(2)" },
          { kind: "choice", prompt: "If the condition is False, the block is…", options: ["Skipped", "Run twice", "Run once"], answer: 0, explain: "If the condition is False, the block is skipped.", hint: "Try 20 and watch what the gate does.", proof: '[data-proof="gate"]' },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------------------ 2. Indentation */

const INDENTED = 'x = 5\nif x > 0:\n    print("Positive")';
const FLAT = 'x = 5\nif x > 0:\nprint("Positive")';
const OUTSIDE = 'x = -3\nif x > 0:\n    print("Positive")\nprint("Done")';

const INDENT_PREDICT: PredictSpec = {
  question: "You remove the 4 spaces before print(). What happens?",
  context: 'Program: line 1 is if x > 0: and line 2 is print("Positive") with 4 spaces in front.',
  options: ["It still prints Positive", "IndentationError"],
  answer: 1,
  explain: "If the statement after if condition: is not indented, Python stops with an IndentationError.",
};

type IndentStep = { line: number | null; text: string };

/** How Python reads the lines one by one: the spaces at the start decide which block a line belongs to. */
function indentSteps(source: string, run: Run): IndentStep[] {
  const steps: IndentStep[] = [];
  const err = run.lines.find((line) => line.kind === "err");
  const errText = err && err.kind === "err" ? err.text : null;
  let colonAbove = false;
  const lines = source.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index];
    const code = stripComment(raw).trim();
    if (!code) continue;
    const n = index + 1;
    const spaces = raw.length - raw.trimStart().length;
    if (run.errorLine === n && errText?.startsWith("IndentationError")) {
      steps.push({
        line: n,
        text: colonAbove
          ? `Line ${n} has ${spaces} spaces, but the line above ends with a colon, so this line must be indented → IndentationError.`
          : `Line ${n} has ${spaces} spaces, which do not match any block above → IndentationError.`,
      });
      break;
    }
    let text = colonAbove
      ? `Line ${n} has ${spaces} spaces → it is indented, so it is inside the block of the line above.`
      : spaces === 0
        ? `Line ${n} starts at the left edge (0 spaces) → it is not inside any block.`
        : `Line ${n} has ${spaces} spaces → it stays in the same block as the line above.`;
    if (/:$/.test(code)) text += " It ends with a colon, so the next line must be indented.";
    steps.push({ line: n, text });
    if (run.errorLine === n && run.trace.length === 0) break;
    colonAbove = /:$/.test(code);
  }
  const outs = outputs(run);
  steps.push({
    line: null,
    text: errText ? `Result: Python stops before running anything → ${errText}` : `Result: the program runs${outs.length ? ` and prints ${outs.join(", ")}` : " and prints nothing"}.`,
  });
  return steps;
}

/** A to-do note: the indented step belongs to the heading above it. */
function NotePicture({ flat }: { flat: boolean }) {
  return (
    <Picture
      className="pyif-pic"
      label={flat ? "A to-do note where the umbrella step is not indented, so it does not belong to If it rains." : "A to-do note where the umbrella step is indented under If it rains."}
      viewBox="0 0 280 108"
      caption={flat ? "Not indented: which step belongs to “If it rains”? Python cannot tell." : "Indented: the step belongs to “If it rains:”."}
    >
      <rect x="6" y="6" width="268" height="96" rx="10" className="pic-fill" />
      <text x="22" y="38" className="pic-text">
        If it rains:
      </text>
      <g className="pyif-fade" style={{ opacity: flat ? 0 : 1 }}>
        <path d="M18 46 V 64 H 26" className="pic-ok" style={{ fill: "none" }} />
        {[30, 38, 46, 54].map((cx) => (
          <circle key={cx} cx={cx} cy="68" r="3" className="pyif-dot-main" />
        ))}
      </g>
      <g className="pyif-move" style={{ transform: flat ? "translateX(-44px)" : "none" }}>
        <text x="66" y="74" className={flat ? "pyif-t-bad" : "pic-text"}>
          take an umbrella
        </text>
      </g>
      {flat ? (
        <text x="250" y="74" textAnchor="middle" className="pyif-t-bad">
          ?
        </text>
      ) : null}
    </Picture>
  );
}

export function IndentDemo() {
  const [source, setSource] = useState(INDENTED);
  const [guess, setGuess] = useState<number | null>(null);
  const run = runProgram(source);
  const steps = indentSteps(source, run);
  const player = useStepPlayer(steps.length, "last");
  const step = steps[player.index];
  const reached = step.line ?? Number.MAX_SAFE_INTEGER;
  const lines = source.split("\n");
  const err = run.lines.find((line) => line.kind === "err");
  const flat = err?.kind === "err" && err.text.startsWith("IndentationError");
  const showRun = player.atEnd ? run : { ...run, lines: [] };

  return (
    <>
      <DemoFrame
        title="The 4 spaces that make a block"
        caption="Each teal dot is one space at the start of a line. Step through to see how Python reads the spaces. Remove the 4 spaces, pick an example, or edit the code yourself."
        controls={
          <>
            <button type="button" className="button button-primary ai-run" onClick={() => setSource(source === FLAT ? INDENTED : FLAT)}>
              {source === FLAT ? "Add the 4 spaces back" : "Remove the 4 spaces"}
            </button>
            <Chips
              label="Try a program"
              options={[
                { value: INDENTED, label: "4 spaces" },
                { value: FLAT, label: "No spaces" },
                { value: OUTSIDE, label: "A line outside" },
              ]}
              value={source}
              onChange={setSource}
            />
            <Readout>{flat ? "IndentationError: print() is not inside the if block" : run.errorLine ? "The program has an error" : "print() is inside the if block"}</Readout>
            <PredictHint spec={INDENT_PREDICT} guess={guess} onGuess={setGuess} revealed={source !== INDENTED} />
          </>
        }
        footer={
          <div className="pyif-run">
            <CodeEditor value={source} onChange={setSource} />
            <div className="pyif-run-side" data-proof="out">
              <PyConsole run={showRun} empty="Press ▶ to reach the result." />
            </div>
          </div>
        }
      >
        <div className="pyif-stage">
          <NotePicture flat={!!flat} />
          <ol className="py-indent pyif-indent" aria-label="Indentation of each line" data-proof="lines">
            {lines.map((line, index) => {
              const n = index + 1;
              const spaces = line.length - line.trimStart().length;
              const inBlock = index > 0 && spaces > 0;
              const bad = run.errorLine === n && n <= reached;
              const later = n > reached;
              const cls = [bad ? "is-bad" : inBlock && !later ? "is-block" : "", step.line === n ? "is-now" : "", later ? "is-later" : ""].filter(Boolean).join(" ");
              return (
                <li key={`${index}-${spaces}`} className={cls || undefined}>
                  <span className="py-indent-ln">{n}</span>
                  <span className="py-indent-dots" aria-label={`${spaces} spaces`}>
                    {Array.from({ length: Math.min(spaces, 12) }, (_, dot) => (
                      <i key={dot} style={{ animationDelay: `${dot * 70}ms` }} />
                    ))}
                  </span>
                  <code>{line.trim() || " "}</code>
                  <small>{bad ? "needs 4 spaces" : later ? "" : inBlock ? "inside the if block" : spaces === 0 && /:\s*$/.test(line) ? "if condition:" : ""}</small>
                </li>
              );
            })}
          </ol>
          <StepPlayer steps={player} caption={`Step ${player.index + 1}: ${step.text}`} label="How Python reads the spaces" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyif"
        conceptId="py-if-indent"
        revealed={source !== INDENTED || player.moved}
        items={[
          { kind: "choice", prompt: "How many spaces are usually used for indentation?", options: ["4", "1", "8"], answer: 0, explain: "Indentation means the spaces at the start of a line (usually 4 spaces).", hint: "Count the teal dots before print() on line 3.", proof: '[data-proof="lines"]' },
          { kind: "choice", prompt: "What does indentation show?", options: ["Which statements belong to the if block and which to the else block", "How fast the code runs"], answer: 0, explain: "It shows which statements belong to the if block and which belong to the else block.", hint: "Look at the note picture: what does indenting the umbrella step tell you?", proof: ".pyif-pic" },
          { kind: "choice", prompt: "Which error do you get when the line after if x > 0: is not indented?", options: ["IndentationError", "TypeError", "NameError"], answer: 0, explain: "Python stops with an IndentationError.", hint: "Press “Remove the 4 spaces” and read the Output.", proof: '[data-proof="out"]' },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------------------------- 3. if-else */

const multSource = (typed: string | undefined) =>
  `num = int(input())${typed ? `      # user types ${typed}` : ""}\nif num % 5 == 0:\n    print("Multiple of 5")\nelse:\n    print("Not a multiple of 5")`;
const MULT_BRANCHES: Branch[] = [
  { cond: "num % 5 == 0", block: 'print("Multiple of 5")', line: 2 },
  { cond: null, block: 'print("Not a multiple of 5")', line: 4 },
];

const MULT_PREDICT: PredictSpec = {
  question: "The user types 42. Which block runs?",
  context: 'Program: num = int(input()). if num % 5 == 0: print("Multiple of 5"), else: print("Not a multiple of 5"). (% gives the remainder.)',
  options: ["The if block: Multiple of 5", "The else block: Not a multiple of 5"],
  answer: 1,
  explain: "42 % 5 = 2, so the condition is False and the else block runs.",
};

/** A road that forks: one way for True (if), one way for False (else). */
function ForkPicture({ cond, num }: { cond: boolean | null; num: number | null }) {
  const end = cond == null ? { x: 40, y: 62 } : cond ? { x: 166, y: 24 } : { x: 166, y: 100 };
  const roadTop = cond == null ? "pyif-road" : cond ? "pyif-road is-on" : "pyif-road is-off";
  const roadBottom = cond == null ? "pyif-road" : cond ? "pyif-road is-off" : "pyif-road is-on";
  return (
    <Picture
      className="pyif-pic"
      label={`A road that forks. ${cond == null ? "Not checked yet." : cond ? "The car takes the if road." : "The car takes the else road."}`}
      viewBox="0 0 290 124"
      caption={cond == null ? "One road in, two roads out." : "Exactly one road is taken."}
    >
      <path d="M14 62 H86" className={cond == null ? "pyif-road" : "pyif-road is-on"} />
      <path d="M96 58 C 130 58, 130 24, 166 24 H 176" className={roadTop} />
      <path d="M96 66 C 130 66, 130 100, 166 100 H 176" className={roadBottom} />
      <polygon points="92,44 110,62 92,80 74,62" className={cond == null ? "pic-look" : cond ? "pic-ok" : "pic-bad"} />
      <text x="134" y="16" textAnchor="middle" className="pic-text-sm">
        if
      </text>
      <text x="134" y="122" textAnchor="middle" className="pic-text-sm">
        else
      </text>
      <rect x="178" y="8" width="108" height="32" rx="6" className={cond ? "pic-ok" : "pic-fill"} />
      <text x="232" y="29" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
        Multiple of 5
      </text>
      <rect x="178" y="84" width="108" height="32" rx="6" className={cond === false ? "pic-ok" : "pic-fill"} />
      <text x="232" y="105" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
        Not a multiple
      </text>
      <g key={`${num}-${String(cond)}`} className="pyif-walk" style={{ "--dx": `${92 - end.x}px`, "--dy": `${62 - end.y}px` } as CSSProperties}>
        <circle cx={end.x} cy={end.y} r="9" className="pyif-dot-main" />
      </g>
      {num != null ? (
        <text x="40" y="48" textAnchor="middle" className="pic-mono">
          {num}
        </text>
      ) : null}
    </Picture>
  );
}

export function IfElseDemo() {
  const [inputs, setInputs] = useState<string[]>(["35"]);
  const [guess, setGuess] = useState<number | null>(null);
  const source = multSource(inputs[0]);
  const r = useCodeRun(source, inputs);
  const run = r.shown;
  const num = run.env.num?.t === "int" ? (run.env.num.v as number) : null;
  const cond = 2 in run.conds ? run.conds[2] : null;

  return (
    <>
      <DemoFrame
        title="Two paths: if or else"
        caption="Type a number (or type it in the Output box). The remainder from % 5 decides which of the two roads the program takes."
        controls={
          <>
            <TryOwn label="The user types" value={inputs[0] ?? ""} onValue={(value) => setInputs([value.trim()])} examples={["35", "42", "50"].map((value) => ({ value }))} check={intCheck("the number", -99999, 99999)} inputMode="numeric" maxLength={6} />
            <PredictHint spec={MULT_PREDICT} guess={guess} onGuess={setGuess} revealed={inputs[0] === "42"} />
          </>
        }
        footer={<RunPanel r={r} inputs={inputs} onInputs={setInputs} />}
      >
        <div className="pyif-stage">
          <ForkPicture cond={cond} num={num} />
          {cond != null && num != null ? <Reduce code={`${num} % 5 == 0`} label="Condition:" proof="cond" /> : <p className="pyif-wait">Condition: num % 5 == 0 is checked on line 2.</p>}
          <Chain branches={MULT_BRANCHES} run={run} current={nowLine(r)} finished={r.steps.atEnd} />
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyif"
        conceptId="py-if-else"
        revealed={inputs[0] !== "35" || r.steps.moved}
        items={[
          { kind: "choice", prompt: "What does 35 % 5 give?", options: ["0", "7", "5"], answer: 0, explain: "35 is divisible by 5, so the remainder is 0.", hint: "% gives the remainder, not the answer of the division. Pick 35 and watch the condition shrink.", proof: '[data-proof="cond"]' },
          { kind: "choice", prompt: "The user types 42. What prints?", context: 'Program: num = int(input()). if num % 5 == 0: print("Multiple of 5"), else: print("Not a multiple of 5"). (% gives the remainder.)', options: ["Not a multiple of 5", "Multiple of 5"], answer: 0, explain: "42 % 5 = 2, so num % 5 == 0 is False and the else block prints Not a multiple of 5.", hint: "Pick 42: is the remainder 0?", proof: '[data-proof="out"]' },
          { kind: "choice", prompt: "How many of the two blocks run each time?", options: ["Exactly one", "Both", "Neither"], answer: 0, explain: "If the condition is True the if block runs; otherwise the else block runs.", hint: "Watch the fork: how many roads does the car take?", proof: ".pyif-chain" },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------------------- 4. if-elif-else */

const signSource = (typed: string | undefined) =>
  `num = int(input())${typed ? `      # user types ${typed}` : ""}\nif num > 0:\n    print("Positive")\nelif num < 0:\n    print("Negative")\nelse:\n    print("Zero")`;
const SIGN_BRANCHES: Branch[] = [
  { cond: "num > 0", block: 'print("Positive")', line: 2, out: "Positive" },
  { cond: "num < 0", block: 'print("Negative")', line: 4, out: "Negative" },
  { cond: null, block: 'print("Zero")', line: 6, out: "Zero" },
];
const gradeSource = (typed: string | undefined) =>
  `marks = int(input())${typed ? `    # user types ${typed}` : ""}\nif marks >= 90:\n    print("Grade: A")\nelif marks >= 75:\n    print("Grade: B")\nelif marks >= 50:\n    print("Grade: C")\nelse:\n    print("Grade: Fail")`;
const GRADE_BRANCHES: Branch[] = [
  { cond: "marks >= 90", block: 'print("Grade: A")', line: 2, out: "A" },
  { cond: "marks >= 75", block: 'print("Grade: B")', line: 4, out: "B" },
  { cond: "marks >= 50", block: 'print("Grade: C")', line: 6, out: "C" },
  { cond: null, block: 'print("Grade: Fail")', line: 8, out: "Fail" },
];

const ELIF_PREDICT: PredictSpec = {
  question: "In the grade program the user types 82. Is marks >= 50 checked?",
  context: "The grade program checks from top to bottom: if marks >= 90 → Grade: A, elif marks >= 75 → Grade: B, elif marks >= 50 → Grade: C, else → Grade: Fail.",
  options: ["Yes, every condition is checked", "No: marks >= 75 was already True, so the rest are skipped"],
  answer: 1,
  explain: "As soon as one condition is True, its block runs and the remaining conditions are skipped.",
};

/** A coin sorter: the coin drops past each gate from the top and falls into the first open one. */
function SorterPicture({ branches, run, value }: { branches: Branch[]; run: Run; value: string }) {
  const states = branchStates(branches, run);
  const taken = states.indexOf("true");
  const rowY = (index: number) => 12 + index * 32;
  const height = 12 + branches.length * 32 + 4;
  return (
    <Picture
      className="pyif-pic"
      label={`Sorter. ${taken === -1 ? "Not sorted yet." : `It falls into ${branches[taken].out}.`}`}
      viewBox={`0 0 290 ${height}`}
      caption="Gates are tried from the top. The first open gate wins."
    >
      <line x1="184" y1="4" x2="184" y2={height - 4} className="pic-line" style={{ strokeDasharray: "3 5" }} />
      {branches.map((branch, index) => {
        const state = states[index];
        const tone = state === "true" ? "pic-ok" : state === "false" ? "pic-bad" : "pic-fill";
        const y = rowY(index);
        return (
          <g key={branch.line} className={state === "skip" ? "pyif-fade pyif-dim" : "pyif-fade"}>
            <rect x="6" y={y} width="160" height="26" rx="6" className={tone} />
            <text x="86" y={y + 18} textAnchor="middle" className="pic-mono">
              {branch.cond ?? "else"}
            </text>
            <rect x="204" y={y} width="80" height="26" rx="13" className={state === "true" ? "pic-ok" : "pic-fill"} />
            <text x="244" y={y + 18} textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
              {branch.out}
            </text>
          </g>
        );
      })}
      {taken !== -1 ? (
        <g key={`${value}-${taken}`} className="pyif-drop" style={{ "--dy": `${-rowY(taken) - 10}px` } as CSSProperties}>
          <circle cx="184" cy={rowY(taken) + 13} r="9" className="pyif-dot-look" />
        </g>
      ) : null}
    </Picture>
  );
}

export function ElifDemo() {
  const [program, setProgram] = useState<"sign" | "grade">("sign");
  const [signInputs, setSignInputs] = useState<string[]>(["-8"]);
  const [gradeInputs, setGradeInputs] = useState<string[]>(["82"]);
  const [tried, setTried] = useState<Set<string>>(new Set(["-8"]));
  const [guess, setGuess] = useState<number | null>(null);
  const sign = program === "sign";
  const inputs = sign ? signInputs : gradeInputs;
  const source = sign ? signSource(inputs[0]) : gradeSource(inputs[0]);
  const branches = sign ? SIGN_BRANCHES : GRADE_BRANCHES;
  const r = useCodeRun(source, inputs);
  const setInputs = (next: string[]) => {
    (sign ? setSignInputs : setGradeInputs)(next);
    if (next[0]) setTried((current) => new Set(current).add(`${program}:${next[0]}`).add(next[0]));
  };
  const pick = (value: string) => {
    setInputs([value.trim()]);
  };

  return (
    <>
      <DemoFrame
        title="Checked from the top, first True wins"
        caption="Pick a program and type a value. Step through: each condition is checked from the top, the first True one runs its block, and the rest are not checked."
        controls={
          <>
            <Segmented
              label="Program"
              value={program}
              onChange={setProgram}
              options={[
                { value: "sign", label: "A2 sign check" },
                { value: "grade", label: "A3 grade" },
              ]}
            />
            <TryOwn
              key={program}
              label={sign ? "The user types a number" : "The user types marks (0 to 100)"}
              value={inputs[0] ?? ""}
              onValue={pick}
              examples={(sign ? ["-8", "0", "12"] : ["82", "47", "95"]).map((value) => ({ value }))}
              check={sign ? intCheck("the number", -99999, 99999) : intCheck("marks", 0, 100)}
              inputMode="numeric"
              maxLength={6}
            />
            <PredictHint spec={ELIF_PREDICT} guess={guess} onGuess={setGuess} revealed={tried.has("82") || (!sign && gradeInputs[0] === "82" && r.steps.moved)} />
          </>
        }
        footer={<RunPanel r={r} inputs={inputs} onInputs={setInputs} />}
      >
        <div className="pyif-stage">
          <SorterPicture branches={branches} run={r.shown} value={`${program}${inputs[0]}`} />
          <Chain branches={branches} run={r.shown} current={nowLine(r)} finished={r.steps.atEnd} />
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyif"
        conceptId="py-if-elif"
        revealed={tried.size >= 2 || r.steps.moved}
        items={[
          { kind: "choice", prompt: "The user types 0 in the sign program. What prints?", context: 'Program: num = int(input()). if num > 0: print("Positive"), elif num < 0: print("Negative"), else: print("Zero").', options: ["Zero", "Positive", "Negative"], answer: 0, explain: "0 > 0 and 0 < 0 are both False, so the else block prints Zero.", hint: "Is 0 > 0? Is 0 < 0? Try 0 in the sign program.", proof: ".pyif-chain" },
          { kind: "choice", prompt: "The user types 47 in the grade program. What prints?", context: "The grade program checks from top to bottom: if marks >= 90 → Grade: A, elif marks >= 75 → Grade: B, elif marks >= 50 → Grade: C, else → Grade: Fail.", options: ["Grade: Fail", "Grade: C"], answer: 0, explain: "47 >= 90, 47 >= 75 and 47 >= 50 are all False, so the else block prints Grade: Fail.", hint: "Check 47 >= 50 carefully. Try 47 in the grade program.", proof: ".pyif-pic" },
          { kind: "choice", prompt: "When is elif used?", options: ["When there are more than two possible outcomes", "Only when there are two outcomes"], answer: 0, explain: "When there are more than two possible outcomes, elif (else if) is used.", hint: "Count the bins in the sorter: how many outcomes are there?", proof: ".pyif-pic" },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------- 5. Separate ifs vs elif */

const fullSource = (marks: number) =>
  `marks = ${marks}\nif marks >= 90:\n    print("Excellent")\nif marks >= 75:\n    print("Good")\nprint("---")\nif marks >= 90:\n    print("Excellent")\nelif marks >= 75:\n    print("Good")`;
const SEP_BRANCHES: Branch[] = [
  { cond: "marks >= 90", block: 'print("Excellent")', line: 2 },
  { cond: "marks >= 75", block: 'print("Good")', line: 4 },
];
const ELIF_BRANCHES: Branch[] = [
  { cond: "marks >= 90", block: 'print("Excellent")', line: 7 },
  { cond: "marks >= 75", block: 'print("Good")', line: 9 },
];

const VS_PREDICT: PredictSpec = {
  question: "marks = 95. How many messages do the separate ifs print?",
  context: 'Program: if marks >= 90: print("Excellent"). Then a separate if marks >= 75: print("Good").',
  options: ["One", "Two"],
  answer: 1,
  explain: "Separate ifs are independent: both 95 >= 90 and 95 >= 75 are True.",
};

/** Separate ifs are a checklist (tick every box that fits); an elif chain is a single choice (pick one). */
function ChoicePicture({ sep, chain }: { sep: (boolean | null)[]; chain: BranchState[] }) {
  const labels = ["Excellent", "Good"];
  const picked = chain.indexOf("true");
  return (
    <Picture className="pyif-pic" label="Separate ifs work like a checklist, an elif chain like a single choice." viewBox="0 0 290 110" caption="Checklist: tick every box that fits. elif: pick only one.">
      <text x="8" y="18" className="pic-text-sm" style={{ fill: "var(--alt)" }}>
        Separate ifs
      </text>
      {labels.map((label, index) => {
        const y = 34 + index * 34;
        const on = sep[index];
        return (
          <g key={label}>
            <rect x="8" y={y} width="22" height="22" rx="4" className={on ? "pic-ok" : on === false ? "pic-bad" : "pic-fill"} />
            {on ? (
              <text key={`t${index}${String(on)}`} x="19" y={y + 17} textAnchor="middle" className="pyif-t-ok pyif-walk" style={{ "--dx": "0px", "--dy": "-6px" } as CSSProperties}>
                ✓
              </text>
            ) : null}
            <text x="38" y={y + 17} className="pic-text-sm" style={{ fill: "var(--ink)" }}>
              {label}
            </text>
          </g>
        );
      })}
      <line x1="146" y1="8" x2="146" y2="102" className="pic-line" />
      <text x="158" y="18" className="pic-text-sm" style={{ fill: "var(--accent)" }}>
        if-elif chain
      </text>
      {labels.map((label, index) => {
        const y = 45 + index * 34;
        const on = picked === index;
        return (
          <g key={label} className={chain[index] === "skip" ? "pyif-dim" : undefined}>
            <circle cx="169" cy={y} r="11" className={on ? "pic-ok" : "pic-fill"} />
            {on ? <circle key={`c${index}`} cx="169" cy={y} r="5" className="pyif-dot-main pyif-walk" style={{ "--dx": "0px" } as CSSProperties} /> : null}
            <text x="188" y={y + 5} className="pic-text-sm" style={{ fill: "var(--ink)" }}>
              {label}
            </text>
          </g>
        );
      })}
    </Picture>
  );
}

export function VsElifDemo() {
  const [marks, setMarks] = useState(95);
  const [guess, setGuess] = useState<number | null>(null);
  const full = fullSource(marks);
  const r = useCodeRun(full);
  const run = r.shown;
  const chainStates = branchStates(ELIF_BRANCHES, run);
  const outs = outputs(run);
  const cut = outs.indexOf("---");
  const sepCount = cut === -1 ? outs.length : cut;
  const chainCount = cut === -1 ? 0 : outs.length - cut - 1;
  const now = nowLine(r);

  return (
    <>
      <DemoFrame
        wide
        title="Separate ifs vs an if-elif chain"
        caption="The same marks go into both programs. Step through: the separate ifs check every condition; the elif chain stops at the first True one."
        controls={
          <>
            <TryOwn label="Your marks (0 to 100)" value={String(marks)} onValue={(value) => setMarks(Number(value))} examples={["95", "80", "60"].map((value) => ({ value }))} check={intCheck("marks", 0, 100)} inputMode="numeric" maxLength={4} />
            <Slider label="marks" value={marks} min={0} max={100} onChange={setMarks} />
            <PredictHint spec={VS_PREDICT} guess={guess} onGuess={setGuess} revealed={marks !== 95 || r.steps.moved} />
          </>
        }
        footer={<RunPanel r={r} label="a4.py (full program)" showVars={false} />}
      >
        <div className="pyif-stage">
          <ChoicePicture sep={SEP_BRANCHES.map((branch) => (branch.line in run.conds ? run.conds[branch.line] : null))} chain={chainStates} />
          <div className="pyif-vs">
            <section className="py-side pyif-side-sep" data-proof="sep">
              <p className="versus-title">
                Separate ifs{" "}
                <span className={sepCount > 1 ? "py-count is-bad" : "py-count"}>
                  {sepCount} {sepCount === 1 ? "block runs" : "blocks run"}
                </span>
              </p>
              <ol className="pyif-sep" aria-label="Separate ifs">
                {SEP_BRANCHES.map((branch, index) => (
                  <li key={branch.line}>
                    <Chain branches={[branch]} run={run} current={now} finished={r.steps.atEnd} end={index === 0 ? "next if is still checked" : "print(\"---\")"} endLine={index === 0 ? 4 : 6} />
                  </li>
                ))}
              </ol>
            </section>
            <section className="py-side pyif-side-elif" data-proof="chain">
              <p className="versus-title">
                if-elif chain{" "}
                <span className="py-count">
                  {chainCount} {chainCount === 1 ? "block runs" : "blocks run"}
                </span>
              </p>
              <Chain branches={ELIF_BRANCHES} run={run} current={now} finished={r.steps.atEnd} end="End of chain" />
            </section>
          </div>
          <StepPlayer steps={r.steps} caption={r.caption} label="Run both programs step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyif"
        conceptId="py-if-vs"
        revealed={marks !== 95 || r.steps.moved}
        items={[
          { kind: "choice", prompt: "With marks = 95, what does the if-elif chain print?", context: 'The chain: if marks >= 90: print("Excellent"), elif marks >= 75: print("Good").', options: ["Excellent", "Excellent and Good"], answer: 0, explain: "95 >= 90 is True, so Excellent prints. The elif is skipped because a condition above it was already True.", hint: "Set marks to 95 and look at the if-elif side only.", proof: '[data-proof="chain"]' },
          { kind: "choice", prompt: "Which structure checks every condition?", options: ["Separate ifs", "An if-elif chain"], answer: 0, explain: "Separate if statements are independent: Python checks every one of them.", hint: "Which side shows a True or False chip on every condition?", proof: '[data-proof="sep"]' },
          { kind: "choice", prompt: "When should you use elif?", options: ["When only one outcome should happen", "When every condition must be checked on its own"], answer: 0, explain: "Use elif when only one outcome should happen.", hint: "In the picture, the elif chain is the single choice.", proof: ".pyif-pic" },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------- 6. Electricity bill */

const elecSource = (typed: string | undefined, swapped: boolean) => {
  const head = `units = int(input())${typed ? `    # user types ${typed}` : ""}`;
  const chain = swapped ? "if units <= 200:\n    rate = 7\nelif units <= 100:\n    rate = 5" : "if units <= 100:\n    rate = 5\nelif units <= 200:\n    rate = 7";
  return `${head}\n${chain}\nelse:\n    rate = 10\nbill = units * rate\nprint("Bill amount:", bill)`;
};

const ELEC_PREDICT: PredictSpec = {
  question: "With units <= 200 checked first, what does 80 units cost?",
  context: "Bill program: if units <= 100, rate = 5; elif units <= 200, rate = 7; else rate = 10. Then bill = units * rate.",
  options: ["400", "560"],
  answer: 1,
  explain: "80 would also match units <= 200 and be charged ₹7 per unit (560) instead of ₹5.",
};

/** A number line of units with the three price bands; the amber bracket shows which range is checked first. */
function MeterPicture({ units, rate, wrong, swapped }: { units: number | null; rate: number | null; wrong: boolean; swapped: boolean }) {
  const x = (value: number) => 14 + (Math.max(0, Math.min(300, value)) / 300) * 262;
  const bands = [
    { from: 0, to: 100, rate: 5 },
    { from: 100, to: 200, rate: 7 },
    { from: 200, to: 300, rate: 10 },
  ];
  const first = swapped ? 200 : 100;
  return (
    <Picture
      className="pyif-pic"
      label={`Units number line with price bands. ${units != null ? `${units} units` : ""}`}
      viewBox="0 0 290 112"
      caption={swapped ? "“<= 200” is checked first, so it also catches 0 to 100." : "The smallest range is checked first."}
    >
      <path d={`M${x(0)} 40 V 32 H ${x(first)} V 40`} className="pic-look" style={{ fill: "none" }} />
      <text x={(x(0) + x(first)) / 2} y="24" textAnchor="middle" className="pyif-t-look">
        checked first
      </text>
      {bands.map((band) => {
        const on = rate === band.rate;
        return (
          <g key={band.rate}>
            <rect x={x(band.from) + 1} y="46" width={x(band.to) - x(band.from) - 2} height="26" rx="5" className={`pyif-band ${on ? (wrong ? "pic-bad" : "pic-ok") : "pic-fill"}`} />
            <text x={(x(band.from) + x(band.to)) / 2} y="64" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
              ₹{band.rate}
            </text>
          </g>
        );
      })}
      {[0, 100, 200, 300].map((tick) => (
        <text key={tick} x={x(tick)} y="106" textAnchor="middle" className="pic-text-sm">
          {tick === 300 ? "300+" : tick}
        </text>
      ))}
      {units != null ? (
        <g className="pyif-move" style={{ transform: `translateX(${x(units)}px)` }}>
          <polygon points="-7,90 7,90 0,75" className="pic-main" />
        </g>
      ) : null}
    </Picture>
  );
}

export function ElectricityDemo() {
  const [inputs, setInputs] = useState<string[]>(["150"]);
  const [swapped, setSwapped] = useState(false);
  const [guess, setGuess] = useState<number | null>(null);
  const source = elecSource(inputs[0], swapped);
  const r = useCodeRun(source, inputs);
  const full = r.full;
  const units = full.env.units?.t === "int" ? (full.env.units.v as number) : null;
  const shownRate = r.shown.env.rate?.t === "int" ? (r.shown.env.rate.v as number) : null;
  const rate = full.env.rate?.t === "int" ? (full.env.rate.v as number) : null;
  const rightRate = units == null ? null : units <= 100 ? 5 : units <= 200 ? 7 : 10;
  const wrong = rate != null && rightRate != null && rate !== rightRate;
  const branches: Branch[] = swapped
    ? [
        { cond: "units <= 200", block: "rate = 7", line: 2 },
        { cond: "units <= 100", block: "rate = 5", line: 4 },
        { cond: null, block: "rate = 10", line: 6 },
      ]
    : [
        { cond: "units <= 100", block: "rate = 5", line: 2 },
        { cond: "units <= 200", block: "rate = 7", line: 4 },
        { cond: null, block: "rate = 10", line: 6 },
      ];
  const billShown = r.shown.env.bill != null;

  return (
    <>
      <DemoFrame
        title="The electricity bill"
        caption="Type the units and step through. The first True condition sets the rate, then bill = units × rate. Swap the order to see the wrong bill."
        controls={
          <>
            <TryOwn label="Units used" value={inputs[0] ?? ""} onValue={(value) => setInputs([value.trim()])} examples={["80", "150", "250"].map((value) => ({ value }))} check={intCheck("units", 0, 10000)} inputMode="numeric" maxLength={6} />
            <Slider label="units" value={units == null ? 0 : Math.max(0, Math.min(300, units))} min={0} max={300} onChange={(value) => setInputs([String(value)])} />
            <Segmented
              label="Order of conditions"
              value={swapped ? "swap" : "right"}
              onChange={(value) => setSwapped(value === "swap")}
              options={[
                { value: "right", label: "<= 100 first" },
                { value: "swap", label: "Swap: <= 200 first" },
              ]}
            />
            <PredictHint spec={ELEC_PREDICT} guess={guess} onGuess={setGuess} revealed={swapped && units != null && units <= 100} />
          </>
        }
        footer={<RunPanel r={r} inputs={inputs} onInputs={setInputs} />}
      >
        <div className="pyif-stage">
          <div data-proof="meter">
            <MeterPicture units={units} rate={shownRate} wrong={wrong && shownRate != null} swapped={swapped} />
          </div>
          <Chain branches={branches} run={r.shown} current={nowLine(r)} finished={r.steps.atEnd} end="bill = units × rate" endLine={8} />
          {billShown && units != null && rate != null ? (
            <p key={`${units}-${rate}`} className={wrong ? "pyif-bill is-wrong" : "pyif-bill"} data-proof="bill">
              bill = {units} × {rate} = {units * rate}
            </p>
          ) : null}
          {wrong && units != null && rightRate != null && billShown ? (
            <p className="board-miss">
              Wrong rate: {units} units should be charged ₹{rightRate} per unit ({units * rightRate}), not ₹{rate} ({units * (rate ?? 0)}). The smallest range must be checked first.
            </p>
          ) : null}
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pyif"
        conceptId="py-if-order"
        revealed={swapped || inputs[0] !== "150" || r.steps.moved}
        items={[
          { kind: "choice", prompt: "What is the bill for 80 units?", context: "Electricity bill: up to 100 units costs ₹5 per unit, 101 to 200 units ₹7, above 200 units ₹10. bill = units × rate.", options: ["400", "560", "800"], answer: 0, explain: "80 <= 100, so bill = 80 × 5 = 400.", hint: "Which band does 80 fall in? Multiply 80 by that rate.", proof: '[data-proof="meter"]' },
          { kind: "choice", prompt: "What is the bill for 250 units?", context: "Electricity bill: up to 100 units costs ₹5 per unit, 101 to 200 units ₹7, above 200 units ₹10. bill = units × rate.", options: ["2500", "1750"], answer: 0, explain: "250 is above 200, so units <= 100 and units <= 200 are both False and the else rate ₹10 is used: bill = 250 × 10 = 2500.", hint: "Is 250 <= 200? If not, the else rate is used.", proof: ".pyif-chain" },
          { kind: "choice", prompt: "Which range must be checked first?", context: "Electricity bill: up to 100 units costs ₹5 per unit, 101 to 200 units ₹7, above 200 units ₹10. bill = units × rate.", options: ["The smallest range", "The largest range"], answer: 0, explain: "The smallest range must be checked first. If units <= 200 came first, 80 units would be charged ₹7 (560) instead of ₹5 (400).", hint: "Swap the order and try 80 units: which bill is wrong?", proof: '[data-proof="meter"]' },
        ]}
      />
    </>
  );
}
