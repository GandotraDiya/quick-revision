import "../styles/py-pynested.css";
import { useState, type CSSProperties } from "react";
import { DemoFrame, Readout, Segmented } from "../components/DemoControls";
import { PracticeDock, PredictHint, type PredictSpec } from "./genaiPractice";
import { BoolChip, outputs, runProgram, stripComment } from "./pyEngine";
import { Reduce, RunPanel, intCheck, type CodeRun } from "./pyifDemos";
import { useCodeRun } from "./shared/CodeRunner";
import { Picture } from "./shared/Picture";
import { StepPlayer } from "./shared/StepPlayer";
import { TryOwn } from "./shared/TryOwn";

const nowLine = (r: CodeRun) => (r.steps.atEnd ? null : r.line);
const condOf = (r: CodeRun, line: number) => (line in r.shown.conds ? r.shown.conds[line] : null);

/* ------------------------------------------------------------ decision tree */

/**
 * Two decisions, one inside the other. The outer question is asked first; the inner one only on its True side.
 * `now` marks the question being asked right now (amber).
 */
function NestTree({
  outerLabel,
  innerLabel,
  leaves,
  outer,
  inner,
  result,
  now,
  replayKey,
}: {
  outerLabel: string;
  innerLabel: string;
  leaves: [string, string, string];
  outer: boolean | null;
  inner: boolean | null;
  result: string | null;
  now: "outer" | "inner" | null;
  replayKey: string;
}) {
  const [innerTrue, innerFalse, outerFalse] = leaves;
  const edge = (d: string, on: boolean | null) => <path key={`${d}-${replayKey}-${String(on)}`} d={d} className={on ? "pynested-edge is-on" : on === false ? "pynested-edge is-off" : "pynested-edge"} />;
  const leaf = (x: number, y: number, label: string, w: number) => {
    const hit = result === label;
    return (
      <g className="pynested-node" style={{ opacity: result && !hit ? 0.45 : 1 }}>
        <rect x={x - w / 2} y={y - 15} width={w} height={30} rx={15} className={hit ? "pic-ok" : "pic-fill"} />
        <text x={x} y={y + 5} textAnchor="middle" className="pic-text-sm pynested-ink">
          {label}
        </text>
      </g>
    );
  };
  const question = (x: number, y: number, label: string, w: number, state: boolean | null, active: boolean, asked: boolean) => (
    <g className="pynested-node" style={{ opacity: asked ? 1 : 0.45 }}>
      <rect x={x - w / 2} y={y - 15} width={w} height={30} rx={6} className={`${state == null ? (active ? "pic-look" : "pic-fill") : state ? "pic-ok" : "pic-bad"}${active ? " pynested-now" : ""}`} />
      <text x={x} y={y + 5} textAnchor="middle" className="pic-mono">
        {label}
      </text>
    </g>
  );
  return (
    <Picture className="pyif-pic pynested-tree" label={`Decision tree. Result: ${result ?? "not decided yet"}.`} viewBox="0 0 300 164" caption="The inner question is asked only on the True side of the outer one.">
      {edge("M150 37 L92 67", outer === true ? true : outer === false ? false : null)}
      {edge("M150 37 L244 67", outer === false ? true : outer === true ? false : null)}
      {edge("M92 97 L54 127", outer && inner === true ? true : outer && inner === false ? false : null)}
      {edge("M92 97 L170 127", outer && inner === false ? true : outer && inner === true ? false : null)}
      <text x="114" y="58" textAnchor="end" className="pic-text-sm">
        True
      </text>
      <text x="206" y="58" className="pic-text-sm">
        False
      </text>
      <text x="66" y="117" textAnchor="end" className="pic-text-sm">
        True
      </text>
      <text x="140" y="114" className="pic-text-sm">
        False
      </text>
      {question(150, 22, outerLabel, 128, outer, now === "outer", true)}
      {question(92, 82, innerLabel, 150, inner, now === "inner", outer !== false)}
      {leaf(244, 82, outerFalse, 104)}
      {leaf(54, 142, innerTrue, 104)}
      {leaf(170, 142, innerFalse, 104)}
    </Picture>
  );
}

/* ------------------------------------------------------------ 1. Nested block */

const blockSource = (age: number) => `age = ${age}\nif age >= 18:\n    if age >= 60:\n        print("Senior")\n    else:\n        print("Adult")`;

const BLOCK_PREDICT: PredictSpec = {
  question: "age = 15. Is the inner condition age >= 60 checked?",
  context: 'Program: if age >= 18: (inside it: if age >= 60: print("Senior"), else: print("Adult")).',
  options: ["Yes", "No: the program never enters the outer block"],
  answer: 1,
  explain: "15 >= 18 is False, so the program never enters the outer block. The inner condition is checked only when the program enters the outer block.",
};

/** A building with a door for 18+, and inside it a second door for 60+. */
function BuildingPicture({ outer, inner, age }: { outer: boolean | null; inner: boolean | null; age: number }) {
  const spot = outer !== true ? { x: 34, y: 94 } : inner === true ? { x: 200, y: 36 } : inner === false ? { x: 200, y: 90 } : { x: 126, y: 64 };
  const tone = (state: boolean | null) => (state == null ? "pic-fill" : state ? "pic-ok" : "pic-bad");
  return (
    <Picture
      className="pyif-pic"
      label={`A building. ${outer === false ? "The person stays outside." : inner === true ? "The person reaches the Senior room." : inner === false ? "The person reaches the Adult room." : "Not decided yet."}`}
      viewBox="0 0 290 124"
      caption="The inner door is reached only through the outer door."
    >
      <rect x="74" y="6" width="210" height="112" rx="10" className="pic-fill" style={{ fillOpacity: 0.5 }} />
      <rect x="68" y="76" width="12" height="36" rx="3" className={tone(outer)} />
      <text x="34" y="62" textAnchor="middle" className="pic-mono">
        18+ ?
      </text>
      <g className="pyif-fade" style={{ opacity: outer === false ? 0.35 : 1 }}>
        <rect x="170" y="12" width="108" height="48" rx="8" className={inner === true ? "pic-ok" : "pic-fill"} />
        <rect x="164" y="20" width="12" height="32" rx="3" className={tone(outer ? inner : null)} />
        <text x="122" y="30" textAnchor="middle" className="pic-mono">
          60+ ?
        </text>
        <text x="248" y="41" textAnchor="middle" className="pic-text-sm pynested-ink" style={{ fill: "var(--ink)" }}>
          Senior
        </text>
        <rect x="170" y="66" width="108" height="48" rx="8" className={outer && inner === false ? "pic-ok" : "pic-fill"} />
        <text x="248" y="95" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
          Adult
        </text>
      </g>
      <g key={`${age}-${String(outer)}-${String(inner)}`} className="pyif-walk" style={{ "--dx": `${34 - spot.x}px`, "--dy": `${94 - spot.y}px` } as CSSProperties}>
        <rect x={spot.x - 18} y={spot.y - 13} width="36" height="26" rx="13" className="pic-main" />
        <text x={spot.x} y={spot.y + 5} textAnchor="middle" className="pic-mono">
          {age}
        </text>
      </g>
    </Picture>
  );
}

export function NestedBlockDemo() {
  const [age, setAge] = useState(20);
  const [guess, setGuess] = useState<number | null>(null);
  const source = blockSource(age);
  const r = useCodeRun(source);
  const run = r.shown;
  const outer = condOf(r, 2);
  const inner = condOf(r, 3);
  const ran = new Set(run.trace);
  const now = nowLine(r);
  const state = (on: boolean | null) => (on == null ? "is-skip" : on ? "is-true" : "is-false");
  const isNow = (line: number) => (now === line ? " is-now" : "");

  return (
    <>
      <DemoFrame
        title="A block inside a block"
        caption="Type an age and step through. The outer condition is checked first; the inner one is checked only when the program enters the outer block."
        controls={
          <>
            <TryOwn label="Age" value={String(age)} onValue={(value) => setAge(Number(value))} examples={["20", "65", "15"].map((value) => ({ value }))} check={intCheck("age", 0, 120)} inputMode="numeric" maxLength={4} />
            <PredictHint spec={BLOCK_PREDICT} guess={guess} onGuess={setGuess} revealed={age < 18} />
          </>
        }
        footer={<RunPanel r={r} empty="Nothing printed: the outer block was skipped." />}
      >
        <div className="pyif-stage">
          <div data-proof="building">
            <BuildingPicture outer={outer} inner={inner} age={age} />
          </div>
          <div className={`py-nest pynested-nest ${state(outer)}`} data-proof="nest">
            <p className={`py-nest-head${isNow(2)}`}>
              <span className="py-nest-level">level 0</span>
              <code>if age &gt;= 18:</code>
              <BoolChip key={`o${age}${String(outer)}`} value={outer} />
            </p>
            <div className={`py-nest ${outer ? state(inner) : "is-skip"}`}>
              <p className={`py-nest-head${isNow(3)}`}>
                <span className="py-nest-level">level 1</span>
                <code>if age &gt;= 60:</code>
                <BoolChip key={`i${age}${String(inner)}`} value={outer ? inner : null} />
                {outer === false ? <small>never checked</small> : null}
              </p>
              <p className={`${ran.has(4) ? "py-nest-leaf is-run" : "py-nest-leaf"}${isNow(4)}`}>
                <span className="py-nest-level">level 2</span>
                <code>print("Senior")</code>
              </p>
            </div>
            <div className={`py-nest ${outer && inner === false ? "is-true" : "is-skip"}`}>
              <p className={`py-nest-head${isNow(5)}`}>
                <span className="py-nest-level">level 1</span>
                <code>else:</code>
              </p>
              <p className={`${ran.has(6) ? "py-nest-leaf is-run" : "py-nest-leaf"}${isNow(6)}`}>
                <span className="py-nest-level">level 2</span>
                <code>print("Adult")</code>
              </p>
            </div>
          </div>
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pynested"
        conceptId="py-ns-block"
        revealed={age !== 20 || r.steps.moved}
        items={[
          { kind: "choice", prompt: "age = 20. What prints?", context: 'Program: if age >= 18: (inside it: if age >= 60: print("Senior"), else: print("Adult")).', options: ["Adult", "Senior", "Nothing"], answer: 0, explain: "20 >= 18 is True and 20 >= 60 is False, so the inner else prints Adult.", hint: "Check the outer door first (20 >= 18), then the inner door (20 >= 60).", proof: '[data-proof="building"]' },
          { kind: "choice", prompt: "How is the inner condition indented?", options: ["One level more than the outer block", "The same as the outer block"], answer: 0, explain: "It is indented one level more than the outer block.", hint: "Compare the level labels of the two if lines.", proof: '[data-proof="nest"]' },
          { kind: "choice", prompt: "What is a nested conditional block?", options: ["An if/else block written inside another if/else block", "Two separate if statements"], answer: 0, explain: "A nested conditional block is an if/else block written inside another if/else block.", hint: "Look at the boxes: is the inner if beside the outer one, or inside it?", proof: '[data-proof="nest"]' },
        ]}
      />
    </>
  );
}

/* ------------------------------------------------------- 2. Sign and parity tree */

const signSource = (typed: string | undefined) =>
  `num = int(input())${typed ? `      # user types ${typed}` : ""}\nif num > 0:\n    if num % 2 == 0:\n        print("Positive Even")\n    else:\n        print("Positive Odd")\nelse:\n    print("Not Positive")`;

const SIGN_PREDICT: PredictSpec = {
  question: "The user types -4. Is num % 2 == 0 checked?",
  context: 'Program: if num > 0: (inside it: if num % 2 == 0: print("Positive Even"), else: print("Positive Odd")). Outer else: print("Not Positive"). % gives the remainder.',
  options: ["Yes", "No: -4 > 0 is False, so the inner check is never done"],
  answer: 1,
  explain: "If the outer condition is False, print Not Positive (the inner check is never done).",
};

export function SignTreeDemo() {
  const [inputs, setInputs] = useState<string[]>(["14"]);
  const [guess, setGuess] = useState<number | null>(null);
  const r = useCodeRun(signSource(inputs[0]), inputs);
  const outer = condOf(r, 2);
  const inner = condOf(r, 3);
  const num = r.shown.env.num?.t === "int" ? (r.shown.env.num.v as number) : null;
  const result = r.steps.atEnd ? (outputs(r.full)[0] ?? null) : (outputs(r.shown)[0] ?? null);
  const now = nowLine(r);

  return (
    <>
      <DemoFrame
        title="Two decisions, one inside the other"
        caption="Type a number and step through. The path lights up through the tree: first positive?, then even? only for positive numbers."
        controls={
          <>
            <TryOwn label="The user types" value={inputs[0] ?? ""} onValue={(value) => setInputs([value.trim()])} examples={["14", "9", "-4"].map((value) => ({ value }))} check={intCheck("the number", -99999, 99999)} inputMode="numeric" maxLength={6} />
            <PredictHint spec={SIGN_PREDICT} guess={guess} onGuess={setGuess} revealed={inputs[0] === "-4"} />
          </>
        }
        footer={<RunPanel r={r} inputs={inputs} onInputs={setInputs} />}
      >
        <div className="pyif-stage">
          <div data-proof="tree">
            <NestTree outerLabel="num > 0 ?" innerLabel="num % 2 == 0 ?" leaves={["Positive Even", "Positive Odd", "Not Positive"]} outer={outer} inner={inner} result={result} now={now === 2 ? "outer" : now === 3 ? "inner" : null} replayKey={inputs[0] ?? ""} />
          </div>
          {outer != null && num != null ? <Reduce code={`${num} > 0`} label="Outer:" proof="outer" /> : <p className="pyif-wait">Outer: num &gt; 0 is checked on line 2.</p>}
          {inner != null && num != null ? <Reduce code={`${num} % 2 == 0`} label="Inner:" proof="inner" /> : outer === false ? <p className="pyif-wait">Inner: never checked, because the outer condition is False.</p> : null}
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pynested"
        conceptId="py-ns-sign"
        revealed={inputs[0] !== "14" || r.steps.moved}
        items={[
          { kind: "choice", prompt: "The user types 14. What prints?", context: 'Program: if num > 0: (inside it: if num % 2 == 0: print("Positive Even"), else: print("Positive Odd")). Outer else: print("Not Positive"). % gives the remainder.', options: ["Positive Even", "Positive Odd", "Not Positive"], answer: 0, explain: "14 > 0 is True; 14 % 2 = 0, so num % 2 == 0 is True and Positive Even prints.", hint: "Follow the green path for 14 through both questions.", proof: '[data-proof="tree"]' },
          { kind: "choice", prompt: "Which condition makes the first decision?", options: ["num > 0", "num % 2 == 0"], answer: 0, explain: "The outer condition makes the first decision: is the number positive?", hint: "Which question sits at the top of the tree?", proof: '[data-proof="tree"]' },
          { kind: "choice", prompt: "The user types 9. What does 9 % 2 give?", context: 'Program: if num > 0: (inside it: if num % 2 == 0: print("Positive Even"), else: print("Positive Odd")). Outer else: print("Not Positive"). % gives the remainder.', options: ["1", "0", "4.5"], answer: 0, explain: "9 % 2 = 1, so Positive Odd.", hint: "% gives the remainder after dividing. Try 9 and watch the inner line.", proof: '[data-proof="inner"]' },
        ]}
      />
    </>
  );
}

/* ---------------------------------------------------------------- 3. Tracing */

const traceSource = (x: string, y: string) => `x = ${x}\ny = ${y}\nif x > 5:\n    if y > 5:\n        print("A")\n    else:\n        print("B")\nelse:\n    print("C")\nprint("Done")`;

const TRACE_PREDICT: PredictSpec = {
  question: "With x = 4 and y = 8, does the value of y matter?",
  context: 'Program: if x > 5: (inside it: if y > 5: print("A"), else: print("B")). Outer else: print("C"). Last line, not indented: print("Done").',
  options: ["Yes", "No: 4 > 5 is False, so the inner if–else is skipped"],
  answer: 1,
  explain: "Outer condition x > 5: 4 > 5 is False, so the inner block is skipped (the value of y does not matter).",
};

export function TraceDemo() {
  const [x, setX] = useState("7");
  const [y, setY] = useState("3");
  const [guess, setGuess] = useState<number | null>(null);
  const source = traceSource(x, y);
  const r = useCodeRun(source);
  const run = r.shown;
  const lines = source.split("\n");
  const outer = condOf(r, 3);
  const inner = condOf(r, 4);
  const letter = outputs(run).find((text) => text !== "Done") ?? null;
  const now = nowLine(r);

  return (
    <>
      <DemoFrame
        title="Trace the nested program"
        caption="Type x and y, then step through line by line. Greyed lines never run for these values. Try (4, 8): the inner if–else is skipped, and Done always prints."
        controls={
          <>
            <TryOwn label="x" value={x} onValue={(value) => setX(value.trim())} examples={["7", "4"].map((value) => ({ value }))} check={intCheck("x", -99, 99)} inputMode="numeric" maxLength={4} />
            <TryOwn label="y" value={y} onValue={(value) => setY(value.trim())} examples={["3", "8"].map((value) => ({ value }))} check={intCheck("y", -99, 99)} inputMode="numeric" maxLength={4} />
            <PredictHint spec={TRACE_PREDICT} guess={guess} onGuess={setGuess} revealed={x === "4" && y === "8"} />
          </>
        }
        footer={<RunPanel r={r} />}
      >
        <div className="pyif-stage">
          <div data-proof="tree">
            <NestTree outerLabel="x > 5 ?" innerLabel="y > 5 ?" leaves={["A", "B", "C"]} outer={outer} inner={inner} result={letter} now={now === 3 ? "outer" : now === 4 ? "inner" : null} replayKey={`${x}|${y}`} />
          </div>
          <ol className="py-steplog pynested-log" aria-label="Lines run so far" data-proof="log">
            {run.trace.map((line, index) => {
              const code = stripComment(lines[line - 1]).trim();
              return (
                <li key={`${index}-${line}`} className={index === run.trace.length - 1 ? "is-new" : undefined}>
                  <span>line {line}</span> {code}
                  {line in run.conds ? <BoolChip value={run.conds[line]} /> : null}
                </li>
              );
            })}
          </ol>
          <StepPlayer steps={r.steps} caption={r.caption} label="Trace the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pynested"
        conceptId="py-ns-trace"
        revealed={r.steps.moved || (x === "4" && y === "8")}
        items={[
          { kind: "choice", prompt: "With x = 7 and y = 3, what is printed?", context: 'Program: if x > 5: (inside it: if y > 5: print("A"), else: print("B")). Outer else: print("C"). Last line, not indented: print("Done").', options: ["B and Done", "A and Done", "C and Done"], answer: 0, explain: "7 > 5 is True; 3 > 5 is False, so the inner else prints B, then Done.", hint: "Set x = 7 and y = 3, then follow the tree: 7 > 5 first, then 3 > 5.", proof: '[data-proof="out"]' },
          { kind: "choice", prompt: 'Why does print("Done") always run?', options: ["It is not indented, so it is outside every block", "It is inside the inner if"], answer: 0, explain: 'The last print("Done") is not indented, so it always runs.', hint: "Look at the spaces before the last line of main.py.", proof: ".pyif-run .py-row:last-child" },
          { kind: "choice", prompt: "Which condition does Python check first?", options: ["The outer condition x > 5", "The inner condition y > 5"], answer: 0, explain: "In a nested conditional, Python checks the outer condition first.", hint: "Press Reset, then ▶ until the first True/False chip appears in the log.", proof: '[data-proof="log"]' },
        ]}
      />
    </>
  );
}

/* --------------------------------------------------------- 4. Nested vs and */

const NESTED_LOGIN = 'user = input()\npwd = input()\nif user == "admin":\n    if pwd == "1234":\n        print("Login successful")\n    else:\n        print("Wrong password")\nelse:\n    print("Unknown user")';
const AND_LOGIN = 'user = input()\npwd = input()\nif user == "admin" and pwd == "1234":\n    print("Login successful")\nelse:\n    print("Login failed")';

const LOGIN_PREDICT: PredictSpec = {
  question: "Inputs admin and 999. What does the and version print?",
  context: 'The and version: if user == "admin" and pwd == "1234": print("Login successful"), else: print("Login failed").',
  options: ["Wrong password", "Login failed"],
  answer: 1,
  explain: "pwd == \"1234\" is False, so the whole and condition is False. The and version can only say Login failed, without telling which part was wrong.",
};

const textCheck = (name: string) => (text: string) => {
  if (!text.trim()) return `Type a ${name}.`;
  if (/["'\\]/.test(text)) return "Leave out quotes and backslashes, so the program can compare the text.";
  if (text.length > 12) return `Keep the ${name} to 12 characters.`;
  return null;
};

/** Nested = two doors, each with its own guard; and = one door with one combined lock. */
function DoorsPicture({ user, pwd }: { user: boolean; pwd: boolean }) {
  const mark = (ok: boolean | null, x: number) =>
    ok == null ? null : (
      <text x={x} y="54" textAnchor="middle" className={ok ? "pyif-t-ok" : "pyif-t-bad"} style={{ fontSize: 20 }}>
        {ok ? "✓" : "✗"}
      </text>
    );
  const both = user && pwd;
  return (
    <Picture className="pyif-pic" label="Nested if works like two doors, each checked on its own; and works like one door with one lock." viewBox="0 0 290 116" caption="Two doors can say which one failed. One door can only say “no”.">
      <text x="8" y="16" className="pic-text-sm" style={{ fill: "var(--accent)" }}>
        Nested: 2 doors
      </text>
      <rect x="12" y="26" width="52" height="64" rx="6" className={user ? "pic-ok" : "pic-bad"} />
      {mark(user, 38)}
      <text x="38" y="80" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
        user
      </text>
      <g className="pyif-fade" style={{ opacity: user ? 1 : 0.35 }}>
        <rect x="76" y="26" width="52" height="64" rx="6" className={user ? (pwd ? "pic-ok" : "pic-bad") : "pic-fill"} />
        {user ? mark(pwd, 102) : null}
        <text x="102" y="80" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
          pwd
        </text>
      </g>
      <line x1="146" y1="8" x2="146" y2="104" className="pic-line" />
      <text x="160" y="16" className="pic-text-sm" style={{ fill: "var(--alt)" }}>
        and: 1 door
      </text>
      <rect x="180" y="26" width="76" height="64" rx="6" className={both ? "pic-ok" : "pic-bad"} />
      {mark(both, 218)}
      <text x="218" y="80" textAnchor="middle" className="pic-text-sm" style={{ fill: "var(--ink)" }}>
        both?
      </text>
    </Picture>
  );
}

export function LoginDemo() {
  const [inputs, setInputs] = useState<string[]>(["admin", "999"]);
  const [program, setProgram] = useState<"nested" | "and">("nested");
  const [guess, setGuess] = useState<number | null>(null);
  const nested = runProgram(NESTED_LOGIN, inputs);
  const joined = runProgram(AND_LOGIN, inputs);
  const r = useCodeRun(program === "nested" ? NESTED_LOGIN : AND_LOGIN, inputs);
  const nestedOut = outputs(nested)[0];
  const andOut = outputs(joined)[0];
  const ok = (text?: string) => text === "Login successful";
  const user = inputs[0] ?? "";
  const pwd = inputs[1] ?? "";
  const safe = !/["'\\]/.test(user + pwd);

  return (
    <>
      <DemoFrame
        wide
        title="Nested if or and?"
        caption="Type a username and a password. Both programs agree when the details are right. When they are wrong, only the nested version says what went wrong. Step through either program."
        controls={
          <div className="pynested-fields">
            <TryOwn label="Username" value={user} onValue={(value) => setInputs([value, pwd])} examples={["admin", "guest"].map((value) => ({ value }))} check={textCheck("username")} maxLength={14} />
            <TryOwn label="Password" value={pwd} onValue={(value) => setInputs([user, value])} examples={["1234", "999"].map((value) => ({ value }))} check={textCheck("password")} maxLength={14} />
            <Segmented
              label="Step through"
              value={program}
              onChange={setProgram}
              options={[
                { value: "nested", label: "nested.py" },
                { value: "and", label: "and.py" },
              ]}
            />
            <PredictHint spec={LOGIN_PREDICT} guess={guess} onGuess={setGuess} revealed={inputs.join("|") !== "admin|999"} />
          </div>
        }
        footer={<RunPanel r={r} label={program === "nested" ? "nested.py" : "and.py"} inputs={inputs} onInputs={setInputs} />}
      >
        <div className="pyif-stage">
          <DoorsPicture user={user === "admin"} pwd={pwd === "1234"} />
          <div className="pynested-login">
            <section className="py-side is-nested" data-proof="nested">
              <p className="versus-title">
                Nested if <span className="py-count">specific message</span>
              </p>
              <p key={nestedOut} className={ok(nestedOut) ? "py-verdict is-ok" : "py-verdict is-bad"}>
                <span className="py-verdict-mark">{ok(nestedOut) ? "✓" : "✗"}</span>
                <span>{nestedOut ?? "…"}</span>
              </p>
              <p className="py-conds">
                <span>
                  <code>user == "admin"</code> <BoolChip key={`u${user}`} value={user === "admin"} />
                </span>
                <span style={{ opacity: user === "admin" ? 1 : 0.45 }}>
                  <code>pwd == "1234"</code> <BoolChip key={`p${pwd}${user}`} value={user === "admin" ? pwd === "1234" : null} />
                </span>
              </p>
            </section>
            <section className="py-side is-and" data-proof="and">
              <p className="versus-title">
                and operator <span className="py-count">less code</span>
              </p>
              <p key={andOut} className={ok(andOut) ? "py-verdict is-ok" : "py-verdict is-bad"}>
                <span className="py-verdict-mark">{ok(andOut) ? "✓" : "✗"}</span>
                <span>{andOut ?? "…"}</span>
              </p>
              {safe ? <Reduce code={`"${user}" == "admin" and "${pwd}" == "1234"`} /> : null}
            </section>
          </div>
          <StepPlayer steps={r.steps} caption={r.caption} label={`Run ${program === "nested" ? "nested.py" : "and.py"} step by step`} />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pynested"
        conceptId="py-ns-and"
        revealed={inputs.join("|") !== "admin|999" || r.steps.moved}
        items={[
          { kind: "choice", prompt: "Inputs guest and 1234. What does the nested version print?", context: 'The nested version: if user == "admin": (inside it: if pwd == "1234": print("Login successful"), else: print("Wrong password")). Outer else: print("Unknown user").', options: ["Unknown user", "Wrong password", "Login failed"], answer: 0, explain: "The outer if checks the username first; guest is not admin, so the outer else prints Unknown user.", hint: "Type guest: which door stops it in the nested version?", proof: '[data-proof="nested"]' },
          { kind: "choice", prompt: "What is the advantage of the nested way?", options: ["Specific error messages", "Less code"], answer: 0, explain: "Advantage of nested: specific error messages.", hint: "Try admin / 999 and compare the two messages.", proof: '[data-proof="nested"]' },
          { kind: "choice", prompt: "What is the advantage of the and way?", options: ["Less code and one simple condition", "It says which part was wrong"], answer: 0, explain: "Advantage of and: less code and one simple condition.", hint: "Step through and.py: how many if lines does it have?", proof: '[data-proof="and"]' },
        ]}
      />
    </>
  );
}

/* ----------------------------------------------------------------- 5. Leap year */

const leapSource = (typed: string | undefined) =>
  `year = int(input())${typed ? `     # user types ${typed}` : ""}\nif year % 4 == 0:\n    if year % 100 == 0:\n        if year % 400 == 0:\n            print("Leap year")\n        else:\n            print("Not a leap year")\n    else:\n        print("Leap year")\nelse:\n    print("Not a leap year")`;
const LEAP = leapSource(undefined);

const LEAP_PREDICT: PredictSpec = {
  question: "1900 is divisible by 4 and by 100. Is it a leap year?",
  context: "Leap year program: if year % 4 == 0, then if year % 100 == 0, then if year % 400 == 0 → Leap year (else Not a leap year). Divisible by 4 but not by 100 → Leap year. Not divisible by 4 → Not a leap year.",
  options: ["Yes", "No: 1900 % 400 = 300"],
  answer: 1,
  explain: "If it is divisible by 100, it is a leap year only if it is also divisible by 400.",
};

/** A calendar page for February: day 29 exists only in a leap year. */
function CalendarPicture({ year, leap }: { year: number | null; leap: boolean | null }) {
  return (
    <Picture className="pyif-pic" label={`February ${year ?? ""}: ${leap == null ? "not decided yet" : leap ? "has 29 days" : "has 28 days"}.`} viewBox="0 0 290 108" caption="A leap year has 366 days: February gets a 29th day.">
      <rect x="8" y="8" width="150" height="92" rx="8" className="pic-fill" />
      <rect x="8" y="8" width="150" height="28" rx="8" className="pic-main" />
      <text x="83" y="28" textAnchor="middle" className="pic-text">
        Feb {year ?? ""}
      </text>
      {[27, 28, 29].map((day, index) => {
        const x = 18 + index * 46;
        const last = day === 29;
        const cls = last ? (leap == null ? "pic-look" : leap ? "pic-ok" : "pic-bad") : "pic-fill";
        return (
          <g key={day} className={last ? "pyif-fade" : undefined} style={last && leap === false ? { opacity: 0.6 } : undefined}>
            <rect x={x} y="48" width="38" height="38" rx="6" className={cls} />
            <text x={x + 19} y="73" textAnchor="middle" className="pic-mono">
              {last && leap == null ? "?" : day}
            </text>
            {last && leap === false ? <line x1={x + 4} y1="82" x2={x + 34} y2="52" className="pic-bad" style={{ strokeWidth: 3 }} /> : null}
          </g>
        );
      })}
      <text x="224" y="50" textAnchor="middle" className="pic-text">
        {leap == null ? "? days" : leap ? "366 days" : "365 days"}
      </text>
      <text x="224" y="76" textAnchor="middle" className={leap == null ? "pyif-t-look" : leap ? "pyif-t-ok" : "pyif-t-bad"}>
        {leap == null ? "checking…" : leap ? "Leap year" : "Not a leap year"}
      </text>
    </Picture>
  );
}

export function LeapDemo() {
  const [inputs, setInputs] = useState<string[]>(["1900"]);
  const [tried, setTried] = useState<string[]>(["1900"]);
  const [guess, setGuess] = useState<number | null>(null);
  const r = useCodeRun(leapSource(inputs[0]), inputs);
  const run = r.shown;
  const year = run.env.year?.t === "int" ? (run.env.year.v as number) : null;
  const result = outputs(run)[0] ?? null;
  const now = nowLine(r);
  const checks = [4, 100, 400].map((by, index) => {
    const line = index + 2;
    const checked = line in run.conds;
    return { by, line, checked, ok: checked ? run.conds[line] : null, rest: year == null ? null : ((year % by) + by) % by };
  });
  const firstFalse = checks.findIndex((check) => check.ok === false);
  const update = (next: string[]) => {
    setInputs(next);
    const value = next[0]?.trim();
    if (value && /^-?\d+$/.test(value)) setTried((current) => (current.includes(value) ? current : [...current, value].slice(-6)));
  };

  return (
    <>
      <DemoFrame
        title="Leap year: three checks, one inside the next"
        caption="Type a year and step through. A later check runs only if the one above it passed. The table collects every year you try."
        controls={
          <>
            <TryOwn label="The user types a year" value={inputs[0] ?? ""} onValue={(value) => update([value.trim()])} examples={["1900", "2000", "2024", "2023"].map((value) => ({ value }))} check={intCheck("the year", 1, 9999)} inputMode="numeric" maxLength={5} />
            <Readout>{result && r.steps.atEnd ? `${year} → ${result}` : "Step through to reach the answer."}</Readout>
            <table className="py-mini-table pynested-table" aria-label="Years tried" data-proof="table">
              <thead>
                <tr>
                  <th>Input</th>
                  <th>Output</th>
                </tr>
              </thead>
              <tbody>
                {tried.map((value) => {
                  const out = outputs(runProgram(LEAP, [value]))[0];
                  return (
                    <tr key={value} className={value === inputs[0] ? "is-now is-new" : "is-new"}>
                      <td>{value}</td>
                      <td>
                        <span className={out === "Leap year" ? "py-t" : "py-f"}>{out}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <PredictHint spec={LEAP_PREDICT} guess={guess} onGuess={setGuess} revealed={tried.length >= 2} />
          </>
        }
        footer={<RunPanel r={r} inputs={inputs} onInputs={update} />}
      >
        <div className="pyif-stage">
          <CalendarPicture year={year} leap={result ? result === "Leap year" : null} />
          <ol className="py-checks pynested-checks" aria-label="Divisibility checks" data-proof="checks">
            {checks.map((check, index) => {
              const never = firstFalse !== -1 && index > firstFalse;
              const state = check.checked ? (check.ok ? "is-true" : "is-false") : never || (r.steps.atEnd && !check.checked) ? "is-skip" : "is-wait";
              return (
                <li key={`${check.by}-${inputs[0]}`} className={`py-check ${state}${now === check.line ? " is-now" : ""}`} style={{ marginLeft: `${index * 18}px` }}>
                  <code>year % {check.by} == 0</code>
                  <span className="py-check-work">
                    {check.checked && year != null ? `${year} % ${check.by} = ${check.rest}` : state === "is-skip" ? "not checked" : "waiting"}
                  </span>
                  {check.checked ? <BoolChip value={check.ok} /> : null}
                </li>
              );
            })}
          </ol>
          {result && r.steps.atEnd ? (
            <p key={`${inputs[0]}`} className={result === "Leap year" ? "py-verdict is-ok" : "py-verdict is-bad"}>
              <span className="py-verdict-mark">{result === "Leap year" ? "✓" : "✗"}</span>
              <code>{year}</code>
              <span>{result}</span>
            </p>
          ) : null}
          <StepPlayer steps={r.steps} caption={r.caption} label="Run the program step by step" />
        </div>
      </DemoFrame>
      <PracticeDock
        topicId="pynested"
        conceptId="py-ns-leap"
        revealed={tried.length >= 2 || r.steps.moved}
        items={[
          { kind: "choice", prompt: "Is 2000 a leap year?", context: "Leap year program: if year % 4 == 0, then if year % 100 == 0, then if year % 400 == 0 → Leap year (else Not a leap year). Divisible by 4 but not by 100 → Leap year. Not divisible by 4 → Not a leap year.", options: ["Yes", "No"], answer: 0, explain: "2000 % 4 = 0, 2000 % 100 = 0 and 2000 % 400 = 0.", hint: "Try 2000 and look at all three remainders.", proof: '[data-proof="checks"]' },
          { kind: "choice", prompt: "For 2023, how many checks are done?", context: "Leap year program: if year % 4 == 0, then if year % 100 == 0, then if year % 400 == 0 → Leap year (else Not a leap year). Divisible by 4 but not by 100 → Leap year. Not divisible by 4 → Not a leap year.", options: ["One: 2023 % 4 = 3, so the inner checks are skipped", "All three"], answer: 0, explain: "2023 % 4 = 3 (False) → Not a leap year.", hint: "Try 2023: which checks say “not checked”?", proof: '[data-proof="checks"]' },
          { kind: "choice", prompt: "Which operator tests divisibility?", options: ["%", "//", "/"], answer: 0, explain: "The % operator is used to test divisibility (remainder 0).", hint: "Look at the operator inside every check.", proof: '[data-proof="checks"]' },
        ]}
      />
    </>
  );
}
